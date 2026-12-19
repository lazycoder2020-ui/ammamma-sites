// Shared item tools for the builder and the editor: voice, paste a list, common items.
// Everything the owner adds is shown back for review before it is used.
(() => {
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
      else if (k === 'text') el.textContent = v;
      else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null) el.append(k.nodeType ? k : document.createTextNode(k));
    return el;
  };
  const UNIT_LABEL = { kg: 'kg', piece: 'piece', packet: 'packet', litre: 'litre', none: '' };

  function sheet(title, sub, body, actions) {
    const box = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
    const close = () => { box.remove(); document.body.style.overflow = ''; };
    const panel = h('div', { class: 'panel' },
      h('div', { class: 'phead' }, h('div', {}, h('h2', { text: title }), sub ? h('div', { class: 'sub', text: sub }) : null),
        h('button', { class: 'x', type: 'button', 'aria-label': 'Close', text: '✕', on: { click: close } })),
      h('div', { class: 'pbody' }, body), h('div', { class: 'pfoot' }, actions(close)));
    box.append(panel);
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    document.body.append(box); document.body.style.overflow = 'hidden';
    return close;
  }

  const btn = (te, en, fn, cls = 'cta') => h('button', { class: cls, type: 'button', on: { click: fn } }, h('b', { text: te }), en ? h('small', { text: en }) : null);
  const errBox = () => h('div', { class: 'msg bad', role: 'alert', hidden: true });
  const show = (box, o) => { box.hidden = false; box.className = 'msg ' + (o.good ? 'good' : 'bad'); box.textContent = o.text || `${o.te} · ${o.en}`; };

  let KNOWN = () => [];
  async function toItems(payload, isAudio) {
    const r = await fetch('/api/voice', isAudio
      ? { method: 'POST', headers: { 'Content-Type': payload.type || 'audio/webm' }, body: payload }
      : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: payload, known: KNOWN() }) });
    return r.json();
  }

  // Review: every item ticked; owner unticks or edits, then adds.
  function review(items, onAdd) {
    const rows = items.map((it) => ({ it, on: true }));
    const list = h('div', { class: 'rlist' });
    rows.forEach((r) => {
      const cb = h('input', { type: 'checkbox', checked: true, 'aria-label': `Add ${r.it.name}` });
      cb.addEventListener('change', () => { r.on = cb.checked; });
      const name = h('input', { class: 'rname', maxlength: 50, 'aria-label': 'Item name' }); name.value = r.it.name;
      name.addEventListener('input', () => { r.it.name = name.value; });
      const price = h('input', { class: 'rprice', inputmode: 'numeric', maxlength: 6, placeholder: '₹', 'aria-label': 'Price' }); price.value = r.it.price;
      price.addEventListener('input', () => { price.value = price.value.replace(/\D/g, ''); r.it.price = price.value; });
      list.append(h('label', { class: 'rrow' }, cb, name, price, h('span', { class: 'runit', text: UNIT_LABEL[r.it.unit] || '' })));
    });
    sheet(`${items.length} items దొరికాయి`, 'Check them, fix anything wrong, then add', list, (close) => [
      btn('Add చెయ్యి', 'Add to my list', () => { onAdd(rows.filter((r) => r.on && r.it.name.trim()).map((r) => r.it)); close(); }),
    ]);
  }

  function voice(onAdd) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const live = h('div', { class: 'live', 'aria-live': 'polite', text: 'వింటున్నా… Listening…' });
    const tip = h('div', { class: 'hint', text: 'ఉదా: "ఆవకాయ కిలో నూట ఎనభై, గోంగూర నూట అరవై…" · Say each item and its price' });
    const err = errBox();
    let finalText = '', rec = null, media = null, chunks = [], stopTimer = null;
    const body = h('div', { class: 'vbody' }, h('div', { class: 'mic', 'aria-hidden': 'true' }), live, tip, err);
    const finish = async (close) => {
      doneBtn.disabled = true; live.textContent = 'అర్థం చేసుకుంటున్నా… Understanding…';
      try {
        let o;
        if (rec) { rec.stop(); o = finalText.trim() ? await toItems(finalText.trim(), false) : { te: 'ఏమీ వినిపించలే', en: "Didn't hear anything" }; }
        else if (media) {
          const blob = await new Promise((res) => { media.onstop = () => res(new Blob(chunks, { type: media.mimeType || 'audio/webm' })); media.stop(); });
          media.stream.getTracks().forEach((t) => t.stop());
          o = await toItems(blob, true);
        }
        if (!o || !o.ok) { doneBtn.disabled = false; live.textContent = finalText.trim() || 'మళ్ళీ చెప్పు · Speak again'; return show(err, o || { te: 'మళ్ళీ try చెయ్యి', en: 'Please try again' }); }
        close(); review(o.items, onAdd);
      } catch (e) { doneBtn.disabled = false; show(err, { te: 'Internet చూడు', en: 'Check your internet' }); }
    };
    let doneBtn;
    sheet('మాట్లాడు · Speak your items', 'Telugu, English, ఏదైనా · any language', body, (close) => {
      doneBtn = btn('అయిపోయింది', 'Done', () => finish(close));
      return [doneBtn];
    });
    if (SR) {
      rec = new SR(); rec.lang = 'te-IN'; rec.continuous = true; rec.interimResults = true;
      rec.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) finalText += e.results[i][0].transcript + ', ';
          else interim += e.results[i][0].transcript;
        }
        live.textContent = (finalText + interim).trim() || 'వింటున్నా… Listening…';
      };
      rec.onerror = (e) => { if (e.error === 'not-allowed') show(err, { te: 'Mic కి permission ఇవ్వు', en: 'Please allow the microphone' }); };
      rec.onend = () => { if (!doneBtn.disabled) try { rec.start(); } catch (x) {} };
      try { rec.start(); } catch (x) {}
    } else if (navigator.mediaDevices && window.MediaRecorder) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        media = new MediaRecorder(stream); chunks = [];
        media.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        media.start(); live.textContent = 'Recording… మాట్లాడు, తర్వాత Done నొక్కు';
        stopTimer = setTimeout(() => doneBtn && !doneBtn.disabled && doneBtn.click(), 60000);
      }).catch(() => show(err, { te: 'Mic కి permission ఇవ్వు', en: 'Please allow the microphone' }));
    } else {
      show(err, { te: 'ఈ phone లో voice పని చేయదు, List paste వాడు', en: 'Voice is not supported here, use Paste a list' });
    }
  }

  // "Toor dal 140 kg" style lines are read on the phone; anything messier goes to the AI.
  const UNIT_WORDS = [['kg', /^(kg|kgs|kilo|kilos|కిలో|కేజీ)$/i], ['litre', /^(l|ltr|litre|liter|లీటర్)$/i], ['packet', /^(packet|pkt|pack|ప్యాకెట్)$/i], ['piece', /^(piece|pc|pcs|each|ఒక్కటి)$/i]];
  function parseLines(text) {
    const out = [];
    for (const raw of text.split(/\n|;/)) {
      const line = raw.replace(/[–—]/g, '-').trim();
      if (!line) continue;
      const m = line.match(/^(.+?)[\s\-:,=]*(?:₹|rs\.?|rs)?\s*(\d{1,6})(?:\s*\/?\s*(?:per\s+)?([^\d\s]+))?\s*$/i);
      if (!m) return null;
      const unit = (UNIT_WORDS.find(([, re]) => re.test(m[3] || '')) || ['none'])[0];
      if (m[3] && unit === 'none') return null;
      out.push({ name: m[1].replace(/[\-:,=]+$/, '').trim().slice(0, 50), price: m[2], unit, cat: '', inStock: true, photo: '' });
    }
    return out.length ? out : null;
  }

  function paste(onAdd) {
    const ta = h('textarea', { class: 'paste', rows: 10, placeholder: 'Sona Masoori rice 62 kg\nToor dal 140 kg\nSunflower oil 165 litre\nఆవకాయ కిలో 180' });
    const err = errBox();
    sheet('List paste చెయ్యి', 'One item per line, or paste your WhatsApp price list', h('div', {}, ta, err), (close) => {
      const b = btn('చూడు', 'Read my list', async () => {
        const text = ta.value.trim(); if (!text) return;
        const local = parseLines(text);
        if (local) { close(); return review(local, onAdd); }
        b.disabled = true;
        try { const o = await toItems(text, false); b.disabled = false; if (!o.ok) return show(err, o); close(); review(o.items, onAdd); }
        catch (e) { b.disabled = false; show(err, { te: 'Internet చూడు', en: 'Check your internet' }); }
      });
      return [b];
    });
    setTimeout(() => ta.focus(), 50);
  }

  function common(list, onAdd) {
    if (!list || !list.length) return;
    const picked = new Set();
    const body = h('div', { class: 'clist' });
    let last = null;
    list.forEach(([name, unit, cat], i) => {
      if (cat !== last) { body.append(h('h3', { text: cat })); last = cat; }
      const cb = h('input', { type: 'checkbox', 'aria-label': name });
      cb.addEventListener('change', () => (cb.checked ? picked.add(i) : picked.delete(i)));
      body.append(h('label', { class: 'crow' }, cb, h('span', { text: name })));
    });
    sheet('మామూలు items', 'Tick what you sell, add prices after', body, (close) => [
      btn('Add చెయ్యి', 'Add ticked items', () => { onAdd([...picked].sort((a, b) => a - b).map((i) => ({ name: list[i][0], price: '', unit: list[i][1], cat: list[i][2], inStock: true, photo: '' }))); close(); }),
    ]);
  }

  // Adds new items; an item with the same name updates the existing price instead.
  const norm = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const keys = (name) => [name, ...String(name).split('·')].map(norm).filter((k) => k.length > 1);
  function merge(items, incoming) {
    for (const it of incoming) {
      const mine = keys(it.name);
      const hit = items.find((x) => keys(x.name).some((k) => mine.includes(k)));
      if (hit) { if (it.price) hit.price = it.price; if (it.unit !== 'none') hit.unit = it.unit; if (it.cat && !hit.cat) hit.cat = it.cat; }
      else items.push(it);
    }
    return items.filter((x) => x.name.trim()).slice(0, 300);
  }

  // The three buttons shown above an item list.
  function bar({ type, items, onAdd, lists }) {
    KNOWN = () => items().map((x) => x.name).filter(Boolean);
    const list = lists[type] || [];
    return h('div', { class: 'tools' },
      h('button', { class: 'speak', type: 'button', on: { click: () => voice(onAdd) } }, h('span', { class: 'micdot', 'aria-hidden': 'true' }), h('span', {}, h('b', { text: 'మాట్లాడు' }), h('small', { text: 'Speak your items and prices' }))),
      h('div', { class: 'tools2' },
        h('button', { class: 'tool', type: 'button', on: { click: () => paste(onAdd) } }, h('b', { text: 'List paste' }), h('small', { text: 'From WhatsApp or notes' })),
        list.length ? h('button', { class: 'tool', type: 'button', on: { click: () => common(list, onAdd) } }, h('b', { text: 'మామూలు items' }), h('small', { text: `Tick from ${list.length}` })) : null));
  }

  window.AS = { voice, paste, common, merge, bar };
})();
