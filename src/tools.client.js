// Shared item tools for the builder and the editor: voice, paste a list, common items.
// Everything the owner adds is shown back for review before it is used.
(() => {
  // English-only mode: every "తెలుగు · English" pair shows just the English part.
  const isEN = () => { try { return localStorage.getItem('as-lang') === 'en'; } catch (e) { return false; } };
  const TE = /[\u0C00-\u0C7F]/;
  const tx = (v) => {
    if (!isEN() || typeof v !== 'string' || !TE.test(v)) return v;
    for (const sep of [' · ', ' / ']) if (v.includes(sep)) { const keep = v.split(sep).filter((x) => !TE.test(x)); if (keep.length) return keep.join(sep); }
    return /[A-Za-z]/.test(v) ? v : '';
  };
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
      else if (k === 'text') el.textContent = tx(v);
      else if ((k === 'placeholder' || k === 'aria-label') && typeof v === 'string') el.setAttribute(k, tx(v));
      else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null) el.append(k.nodeType ? k : document.createTextNode(tx(k)));
    return el;
  };
  const UNIT_LABEL = { kg: 'kg', piece: 'piece', packet: 'packet', litre: 'litre', none: '' };

  function sheet(title, sub, body, actions, onClose) {
    const box = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
    let gone = false;
    const shut = () => { if (gone) return; gone = true; window.removeEventListener('popstate', onPop); box.remove(); document.body.style.overflow = ''; if (onClose) onClose(); };
    const onPop = () => shut();                                     // phone Back closes the pop-up
    const close = () => new Promise((res) => {               // resolves once the history step is gone
      const mine = history.state && history.state.sheet; shut();
      if (!mine) return res();
      const t = setTimeout(res, 400); window.addEventListener('popstate', () => { clearTimeout(t); setTimeout(res, 0); }, { once: true }); history.back();
    });
    history.pushState({ ...(history.state || {}), sheet: 1, i: ((history.state && history.state.i) || 0) + 1 }, '');
    window.addEventListener('popstate', onPop);
    const panel = h('div', { class: 'panel' },
      h('div', { class: 'phead' }, h('div', {}, h('h2', { text: title }), sub ? h('div', { class: 'sub', text: sub }) : null),
        h('button', { class: 'x', type: 'button', 'aria-label': 'Close', text: '✕', on: { click: close } })),
      h('div', { class: 'pbody' }, body), h('div', { class: 'pfoot' }, actions(close)));
    box.append(panel);
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    document.body.append(box); document.body.style.overflow = 'hidden';
    return close;
  }

  const btn = (te, en, fn, cls = 'cta') => h('button', { class: cls, type: 'button', on: { click: fn } }, h('b', { text: isEN() && en ? en : te }), en && !isEN() ? h('small', { text: en }) : null);
  const errBox = () => h('div', { class: 'msg bad', role: 'alert', hidden: true });
  const show = (box, o) => { box.hidden = false; box.className = 'msg ' + (o.good ? 'good' : 'bad'); box.textContent = o.text || (isEN() ? o.en : `${o.te} · ${o.en}`); };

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
    sheet(isEN() ? `Found ${items.length} items` : `${items.length} items దొరికాయి`, 'Check them, fix anything wrong, then add', list, (close) => [
      btn('Add చెయ్యి', 'Add to my list', () => { onAdd(rows.filter((r) => r.on && r.it.name.trim()).map((r) => r.it)); close(); }),
    ]);
  }

  // Voice: Chrome on Android writes the words live on the phone (free). Everywhere else, or if that
  // fails or hears nothing, the phone records the voice and the server turns it into text.
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function voice(onAdd) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const mic = h('div', { class: 'mic', 'aria-hidden': 'true' });
    const live = h('div', { class: 'live', 'aria-live': 'polite', text: 'వింటున్నా… Listening…' });
    const tip = h('div', { class: 'hint', text: 'ఉదా: "ఆవకాయ కిలో నూట ఎనభై, గోంగూర నూట అరవై…" · Say each item and its price' });
    const err = errBox();
    let finalText = '', rec = null, media = null, chunks = [], stream = null, timer = null, meter = null, heard = false, closed = false, doneBtn;
    const body = h('div', { class: 'vbody' }, mic, live, tip, err);
    const stopAll = () => {
      clearTimeout(timer); if (meter) { cancelAnimationFrame(meter.raf); try { meter.ctx.close(); } catch (e) {} meter = null; }
      if (rec) { rec.onend = null; rec.onerror = null; try { rec.abort(); } catch (e) {} rec = null; }
      if (media && media.state !== 'inactive') try { media.stop(); } catch (e) {}
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
    const noMic = (why) => {
      stopAll(); mic.style.animation = 'none'; mic.style.opacity = '.35';
      live.textContent = 'Mic పని చేయట్లే · The mic is not working here';
      show(err, why === 'denied'
        ? { te: 'Mic కి permission ఇవ్వు (Settings లో). లేదా List paste లో keyboard 🎤 నొక్కి మాట్లాడు', en: 'Allow the microphone in Settings, or use List paste and tap 🎤 on your keyboard' }
        : { te: 'ఈ browser లో mic రాదు. Chrome / Safari లో open చెయ్యి, లేదా List paste లో keyboard 🎤 వాడు', en: 'Open this page in Chrome or Safari, or use List paste and tap 🎤 on your keyboard' });
    };
    function startRecorder() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return noMic('unsupported');
      live.textContent = 'Mic open అవుతుంది… Opening mic…';
      navigator.mediaDevices.getUserMedia({ audio: true }).then((st) => {
        if (closed) return st.getTracks().forEach((t) => t.stop());
        stream = st;
        const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac'].find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
        media = type ? new MediaRecorder(st, { mimeType: type }) : new MediaRecorder(st); chunks = [];
        media.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        media.start(250);
        const t0 = Date.now();
        try {
          const AC = window.AudioContext || window.webkitAudioContext; const ctx = new AC(); const an = ctx.createAnalyser(); an.fftSize = 256;
          ctx.createMediaStreamSource(st).connect(an); const buf = new Uint8Array(an.fftSize);
          meter = { ctx, raf: 0 };
          const tick = () => {
            an.getByteTimeDomainData(buf); let peak = 0; for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
            mic.style.transform = `scale(${1 + Math.min(0.5, peak / 90)})`;
            const sec = Math.floor((Date.now() - t0) / 1000);
            live.textContent = `మాట్లాడు… తర్వాత అయిపోయింది నొక్కు · Speak, then tap Done  0:${String(sec).padStart(2, '0')}`;
            if (meter) meter.raf = requestAnimationFrame(tick);
          };
          mic.style.animation = 'none'; tick();
        } catch (e) { live.textContent = 'Recording… మాట్లాడు, తర్వాత Done నొక్కు'; }
        timer = setTimeout(() => doneBtn && !doneBtn.disabled && doneBtn.click(), 60000);
      }).catch((e) => noMic(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'denied' : 'unsupported'));
    }
    function startLive() {
      rec = new SR(); rec.lang = 'te-IN'; rec.continuous = true; rec.interimResults = true;
      rec.onresult = (e) => {
        heard = true; let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) finalText += e.results[i][0].transcript + ', ';
          else interim += e.results[i][0].transcript;
        }
        live.textContent = (finalText + interim).trim() || 'వింటున్నా… Listening…';
      };
      const fallback = () => { if (closed || heard || !rec) return; rec.onend = null; rec.onerror = null; try { rec.abort(); } catch (x) {} rec = null; startRecorder(); };
      rec.onerror = (e) => {
        if (e.error === 'no-speech' || e.error === 'aborted') return;
        if (e.error === 'not-allowed' && !heard) { rec = null; return noMic('denied'); }
        fallback();
      };
      rec.onend = () => { if (closed || !rec) return; if (!heard) return fallback(); try { rec.start(); } catch (x) {} };
      timer = setTimeout(fallback, 7000);
      try { rec.start(); } catch (x) { fallback(); }
    }
    const finish = async (close) => {
      doneBtn.disabled = true; live.textContent = 'అర్థం చేసుకుంటున్నా… Understanding…';
      try {
        let o;
        if (rec) {
          clearTimeout(timer); rec.onend = null; try { rec.stop(); } catch (x) {} rec = null;
          o = finalText.trim() ? await toItems(finalText.trim(), false) : { te: 'ఏమీ వినిపించలే', en: "Didn't hear anything" };
        } else if (media) {
          clearTimeout(timer); if (meter) { cancelAnimationFrame(meter.raf); try { meter.ctx.close(); } catch (x) {} meter = null; }
          const blob = media.state === 'inactive' ? new Blob(chunks, { type: media.mimeType || 'audio/webm' })
            : await new Promise((res) => { media.onstop = () => res(new Blob(chunks, { type: media.mimeType || 'audio/webm' })); media.stop(); });
          if (stream) stream.getTracks().forEach((t) => t.stop());
          o = blob.size > 1500 ? await toItems(blob, true) : { te: 'ఏమీ వినిపించలే', en: "Didn't hear anything" };
          media = null;
        } else { doneBtn.disabled = false; return; }
        if (!o || !o.ok) { doneBtn.disabled = false; live.textContent = 'మళ్ళీ try చెయ్యి · Close and try again'; return show(err, o || { te: 'మళ్ళీ try చెయ్యి', en: 'Please try again' }); }
        closed = true; await close(); review(o.items, onAdd);
      } catch (e) { doneBtn.disabled = false; show(err, { te: 'Internet చూడు', en: 'Check your internet' }); }
    };
    sheet('మాట్లాడు · Speak your items', isEN() ? 'Telugu or English, either is fine' : 'Telugu, English, ఏదైనా · any language', body, (close) => {
      doneBtn = btn('అయిపోయింది', 'Done', () => finish(close));
      return [doneBtn];
    }, () => { closed = true; stopAll(); });
    if (SR && !IOS) startLive(); else startRecorder();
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
    const kb = h('div', { class: 'hint', text: 'Keyboard లో 🎤 నొక్కి మాట్లాడినా సరే · You can also tap 🎤 on your keyboard and speak' });
    const err = errBox();
    sheet(isEN() ? 'Paste a list' : 'List paste చెయ్యి', 'One item per line, or paste your WhatsApp price list', h('div', {}, ta, kb, err), (close) => {
      const b = btn('చూడు', 'Read my list', async () => {
        const text = ta.value.trim(); if (!text) return;
        const local = parseLines(text);
        if (local) { await close(); return review(local, onAdd); }
        b.disabled = true;
        try { const o = await toItems(text, false); b.disabled = false; if (!o.ok) return show(err, o); await close(); review(o.items, onAdd); }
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
    sheet(isEN() ? 'Common items' : 'మామూలు items', 'Tick what you sell, add prices after', body, (close) => [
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
      h('button', { class: 'speak', type: 'button', on: { click: () => voice(onAdd) } }, h('span', { class: 'micdot', 'aria-hidden': 'true' }), h('span', {}, h('b', { text: isEN() ? 'Speak' : 'మాట్లాడు' }), h('small', { text: 'Speak your items and prices' }))),
      h('div', { class: 'tools2' },
        h('button', { class: 'tool', type: 'button', on: { click: () => paste(onAdd) } }, h('b', { text: 'List paste' }), h('small', { text: 'From WhatsApp or notes' })),
        list.length ? h('button', { class: 'tool', type: 'button', on: { click: () => common(list, onAdd) } }, h('b', { text: isEN() ? 'Common items' : 'మామూలు items' }), h('small', { text: `Tick from ${list.length}` })) : null));
  }

  // "Use my location": an optional pin for the map. get() returns {lat,lng}|null, set(v) stores it.
  function geo(get, set, service) {
    const box = h('div', { class: 'geo' });
    const draw = () => {
      box.replaceChildren();
      const g = get();
      if (g) {
        box.append(h('div', { class: 'geo-ok' }, h('b', { text: '📍 Location సేవ్ అయింది · Location saved' }),
          h('span', { text: service ? 'Map లో మీ ఇంటి దగ్గర ప్రాంతం మాత్రమే చూపిస్తాం · The public map shows only your rough area, not your house' : 'Map లో, Directions లో మీ shop కనిపిస్తుంది · Customers see your shop on the map and get directions' }),
          h('button', { type: 'button', class: 'linkbtn', text: 'తీసేయి · Remove', on: { click: () => { set(null); draw(); } } })));
      } else {
        const b = h('button', { type: 'button', class: 'btn ghost geo-btn', text: service ? '📍 నేను ఇక్కడ ఉంటా · Use my location' : '📍 Shop దగ్గర ఉన్నా · I am at my shop — use this location' });
        const note = h('span', { class: 'geo-note', text: 'Optional. ఊర్లో map లో మీ dot కనిపిస్తుంది · Optional. Puts you on the town map' });
        b.addEventListener('click', () => {
          if (!navigator.geolocation) { note.textContent = tx('ఈ phone లో location లేదు · Location is not available on this phone'); return; }
          b.disabled = true; b.textContent = tx('వెతుకుతున్నా… · Finding you…');
          navigator.geolocation.getCurrentPosition((pos) => {
            set({ lat: Math.round(pos.coords.latitude * 1e5) / 1e5, lng: Math.round(pos.coords.longitude * 1e5) / 1e5 }); draw();
          }, (e) => {
            b.disabled = false; b.textContent = tx(service ? '📍 నేను ఇక్కడ ఉంటా · Use my location' : '📍 Shop దగ్గర ఉన్నా · I am at my shop — use this location');
            note.textContent = tx(e.code === 1 ? 'Location కి permission ఇవ్వు (Settings లో) · Allow location in your phone settings and try again' : 'Location దొరకలే, బయటకు వెళ్లి మళ్ళీ try చెయ్యి · Could not find you, try again near a window');
          }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
        });
        box.append(b, note);
      }
    };
    draw();
    return box;
  }

  window.AS = { voice, paste, common, merge, bar, geo };
})();
