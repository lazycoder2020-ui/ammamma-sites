// The public website of one shop or service. Server-rendered, works without JavaScript;
// a small script (with a nonce) adds the order basket and search. Every piece of owner
// text goes through esc().
import { esc } from './lib.js';
import { TYPES } from './shop.js';
import { PALETTES, DEFAULT_LINE, heroArt, itemArt } from './art.js';

const FONT = `<link rel="preload" href="/fonts/fraunces-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/fonts/fonts.css">`;
const I = (d, s = 20, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ic = {
  wa: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
  call: I('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
  arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>', 18),
  plus: I('<path d="M12 5v14M5 12h14"/>', 18, 2.4),
  share: I('<path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>'),
  pin: I('<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>', 16),
};
const waLink = (num, text) => `https://wa.me/91${num}?text=${encodeURIComponent(text)}`;
const UNIT_EN = { kg: 'kg', piece: 'piece', packet: 'packet', litre: 'litre', dozen: 'dozen', visit: 'visit', hour: 'hour', month: 'month', quintal: 'quintal', plate: 'plate', km: 'km', day: 'day' };

function price(it) {
  if (!it.price) return '';
  if (it.unit === 'from') return `<span class="pf">from</span> ₹${esc(it.price)}`;
  const u = UNIT_EN[it.unit];
  return `₹${esc(it.price)}${u ? `<span class="pu"> / ${u}</span>` : ''}`;
}
// Times are the shop's own clock: India Standard Time.
const istNow = () => { const t = new Date(Date.now() + 330 * 60000); return { day: t.getUTCDay(), min: t.getUTCHours() * 60 + t.getUTCMinutes(), date: t.toISOString().slice(0, 10) }; };
const mins = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
const fmt12 = (hm) => { let [h, m] = hm.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return m ? `${h}:${String(m).padStart(2, '0')} ${ap}` : `${h} ${ap}`; };
export function openState(d) {
  const t = d.times || {};
  if (!t.open || !t.close) return { open: d.open !== false, label: d.hours || '' };
  const now = istNow();
  const hours = d.hours || `${fmt12(t.open)} – ${fmt12(t.close)}`;
  if (d.open === false || (t.off || []).includes(now.day)) return { open: false, label: 'Closed today', hours };
  const o = mins(t.open), c = mins(t.close);
  const inside = c > o ? now.min >= o && now.min < c : now.min >= o || now.min < c;
  return inside ? { open: true, now: true, label: `Open now · closes ${fmt12(t.close)}`, hours } : { open: false, now: true, label: `Closed now · opens ${fmt12(t.open)}`, hours };
}
const fmtDate = (ymd) => { const [y, m, dd] = ymd.split('-').map(Number); return `${dd} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]}`; };

const headline = (d) => {
  if (!d.tagline) return DEFAULT_LINE[d.type] || DEFAULT_LINE.other;
  const m = d.tagline.match(/^(.*[.!?])\s+(.+)$/);
  return m ? [m[1], m[2]] : [d.tagline, ''];
};

export function renderShop(slug, data, { origin = '', preview = false, nonce = '', home = '/' } = {}) {
  // Sites saved before v2 have none of the newer fields.
  const d = { area: '', hours: '', about: '', nameAlt: '', tagline: '', story: '', owner: '', cover: '', years: 0, areas: [], gallery: [], items: [], upi: '', delivery: { pickup: true, home: false, charge: '', min: '' }, offer: { text: '', until: '' }, times: { open: '', close: '', off: [] }, ...data };
  const OS = openState(d);
  if (!d.hours && OS.hours) d.hours = OS.hours;
  const T = TYPES[d.type] || TYPES.other;
  const EN = d.lang === 'en', HI = d.lang === 'hi';
  // te: Telugu + English, en: English only, hi: Hindi + English
  const L = (te, en, hi) => (EN ? en : HI ? (hi ?? en) : te);
  const TYPE_HI = { kirana: 'किराना', food: 'अचार और खाना', mobile: 'मोबाइल शॉप', clothes: 'कपड़े', farmer: 'किसान', hotel: 'होटल और टिफ़िन', milk: 'दूध और डेयरी', other: 'दुकान', electrician: 'इलेक्ट्रीशियन', tailor: 'दर्ज़ी', beauty: 'ब्यूटी पार्लर', tutor: 'ट्यूशन', repair: 'रिपेयर', driver: 'ड्राइवर और किराया', rent: 'किराया और बिक्री', service: 'सेवा' };
  const service = (d.kind || T.kind) === 'service';
  const p = PALETTES[d.type] || PALETTES.other;
  const title = d.nameAlt && d.lang !== 'en' ? `${d.name} · ${d.nameAlt}` : d.name;
  const hello = EN ? `Hi ${d.name}! ` : HI ? `नमस्ते ${d.name}! ` : `నమస్తే ${d.name}! `;
  const orderAll = waLink(d.whatsapp, service ? `${hello}I'd like to book a visit.` : `${hello}I'd like to order:`);
  const maps = d.geo && !service ? `https://www.google.com/maps/dir/?api=1&destination=${d.geo.lat},${d.geo.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${d.name} ${d.area}`)}`;
  const town = (d.area.split(',').pop() || '').trim();
  const items = d.items.map((it, i) => ({ ...it, i }));
  const live = items.filter((it) => it.inStock);
  const [h1a, h1b] = headline(d);

  // --- strip of words that scrolls along the top
  const words = [T.en, service ? L('WhatsApp లో book చెయ్యి', 'Book on WhatsApp', 'WhatsApp पर बुक करें') : L('WhatsApp లో order', 'Order on WhatsApp', 'WhatsApp पर ऑर्डर'), town, EN ? d.about : HI ? (d.nameAlt || TYPE_HI[d.type]) : (d.nameAlt || T.te), d.hours].filter(Boolean);
  const strip = words.length >= 3 ? `<div class="strip" aria-hidden="true"><div class="mq">${[...words, ...words].map((w) => `<span>${esc(w)}</span><i>✺</i>`).join('')}</div></div>` : '';

  // --- offer banner, hidden after its end date
  const offerOn = d.offer.text && (!d.offer.until || d.offer.until >= istNow().date);
  const offerHtml = offerOn ? `<div class="offer"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg><b>${esc(d.offer.text)}</b>${d.offer.until ? `<small>till ${fmtDate(d.offer.until)}</small>` : ''}</div>` : '';
  const del = d.delivery || {};
  const delChips = !service ? [del.pickup !== false ? 'Pickup from shop' : '', del.home ? `Home delivery${del.charge ? ` · ₹${esc(del.charge)}` : del.charge === '0' ? ' · free' : ''}` : '', del.home && del.min ? `Min order ₹${esc(del.min)}` : ''].filter(Boolean) : [];
  const delHtml = delChips.length ? `<div class="del">${delChips.map((c) => `<span>${c}</span>`).join('')}</div>` : '';
  // --- UPI: the customer's own UPI app opens with the shop's ID (and the basket total)
  const upiBase = d.upi ? `upi://pay?pa=${encodeURIComponent(d.upi)}&pn=${encodeURIComponent(d.name)}&cu=INR` : '';
  const payHtml = d.upi ? `<section class="pay"><div><b>Pay by UPI</b><span>${service ? 'After the work is done' : 'After the shop confirms your order'}</span></div><div class="upi"><code id="upiid">${esc(d.upi)}</code><button type="button" id="copyupi" class="cp2">Copy</button></div><a class="paybtn" id="paybtn" href="${esc(upiBase)}">Open UPI app</a><small>GPay · PhonePe · Paytm · any UPI app</small></section>` : '';

  // --- hero: owner's photo if they gave one, otherwise the drawings for their trade
  const heroPic = d.cover
    ? `<div class="hpic"><img src="/${esc(d.cover)}" alt="${esc(d.name)}" width="342" height="270"></div>`
    : `<div class="hart">${heroArt(d.type, p)}${d.owner ? `<img class="face" src="/${esc(d.owner)}" alt="" width="80" height="80">` : ''}</div>`;
  const badge = service
    ? `<span class="badge"><span class="dot${OS.open ? '' : ' off'}"></span>${OS.now ? esc(OS.label.replace('Open now', 'Available now').replace('Closed now', 'Back')) : (OS.open ? 'Available today' : 'Not available today')}</span>`
    : `<span class="eyebrow">${esc(T.en.toUpperCase())}${town ? ` · ${esc(town.toUpperCase())}` : ''}</span>`;
  const hero = `<section class="hero"><div class="hin">${badge}
<h1>${esc(h1a)}${h1b ? `<br><em>${esc(h1b)}</em>` : ''}</h1>
${EN ? (d.about ? `<p class="tel en">${esc(d.about)}</p>` : '') : HI ? `<p class="tel hi">${esc(d.nameAlt || d.about || TYPE_HI[d.type] || '')}</p>` : `<p class="tel">${esc(d.nameAlt || d.about || T.te)}</p>`}
<div class="cta"><a class="b1" href="${esc(orderAll)}">${ic.wa}${service ? 'Book a visit' : 'Order now'}</a>${service
    ? `<a class="b2" href="tel:+91${esc(d.whatsapp)}">${ic.call}Call</a>`
    : (items.length ? `<a class="b2" href="#menu">Prices${ic.arrow}</a>` : '')}</div></div>${heroPic}</section>`;

  // --- status line under the hero
  const status = service ? '' : `<div class="status"><span class="st"><span class="dot${OS.open ? '' : ' off'}"></span><b>${OS.now ? esc(OS.label) : (OS.open ? 'Open today' : 'Closed today')}</b>${d.hours && !OS.now ? `<span>${esc(d.hours)}</span>` : ''}</span>${d.area || d.geo ? `<a href="${esc(maps)}">Directions${ic.arrow}</a>` : ''}</div>`;

  // --- service: quick facts
  const facts = service ? [
    d.years ? [`${d.years} yrs`, 'experience'] : null,
    d.areas.length && d.type !== 'rent' ? [`${d.areas.length} areas`, d.type === 'driver' ? 'I drive to' : 'home visits'] : (d.area ? [esc(town || d.area), 'based in'] : null),
    EN ? null : HI ? ['हिंदी', 'Hindi · Telugu · English'] : ['తెలుగు', 'Telugu · Hindi · English'],
  ].filter(Boolean) : [];
  const factsHtml = facts.length > 1 ? `<div class="facts">${facts.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>` : '';

  const vg = (it) => (it.veg ? `<span class="vg ${it.veg}" role="img" aria-label="${it.veg === 'veg' ? 'Veg' : 'Non-veg'}"></span>` : '');
  const plusBtn = (it) => `<a class="add" data-add="${it.i}" href="${esc(waLink(d.whatsapp, `${hello}${service ? 'I want to book' : 'I want'}: ${it.name}`))}" aria-label="${service ? 'Book' : 'Add'} ${esc(it.name)}">${ic.plus}</a>`;
  const pic = (it, k) => it.photo ? `<img class="ph" src="/${esc(it.photo)}" alt="" loading="lazy" width="200" height="200">` : `<div class="art">${itemArt(d.type, k, p)}</div>`;

  // --- shop: best sellers as big cards
  let best = live.filter((it) => it.best);
  const flagged = best.length > 0;
  if (!flagged) best = live.filter((it) => it.price).slice(0, 4);
  const bestHtml = !service && best.length >= 2 ? `<section class="sec"><div class="sh"><h2>Best <em>sellers</em></h2>${L('<span class="te">ఎక్కువ అమ్ముడయ్యేవి</span>', '', '<span class="te">सबसे ज़्यादा बिकने वाले</span>')}</div>
<div class="cards">${best.slice(0, 6).map((it, k) => `<article class="card" style="background:${p.cards[k % 4]}">${flagged ? '<span class="tag">Best seller</span>' : ''}${pic(it, k)}<h3>${vg(it)}${esc(it.name)}</h3>${it.cat ? `<p class="cat">${esc(it.cat)}</p>` : ''}<div class="cp"><span class="pr">${price(it)}</span>${plusBtn(it)}</div></article>`).join('')}</div></section>` : '';

  // --- service: what I do
  const doTitle = { driver: ['Rides &', 'rates'], rent: ['What is', 'available'], electrician: ['What I', 'fix'], repair: ['What we', 'fix'], tailor: ['What I', 'stitch'], beauty: ['Our', 'services'], tutor: ['My', 'classes'] }[d.type] || ['What I', 'do'];
  const svcHtml = service && items.length ? `<section class="sec" id="menu"><div class="sh"><h2>${doTitle[0]} <em>${doTitle[1]}</em></h2>${L(`<span class="te">${{ rent: 'అందుబాటులో', driver: 'రేట్లు' }[d.type] || 'నేను చేసే పనులు'}</span>`, '', `<span class="te">${{ rent: 'उपलब्ध', driver: 'रेट' }[d.type] || 'मेरे काम'}</span>`)}</div>
<div class="grid">${items.map((it, k) => `<article class="svc${it.inStock ? '' : ' off'}" style="background:${p.cards[k % 4]}">${pic(it, k)}<h3>${esc(it.name)}</h3>${it.cat ? `<p class="cat">${esc(it.cat)}</p>` : ''}<div class="cp"><span class="pr">${it.inStock ? price(it) : (d.type === 'rent' ? 'Taken' : 'Not now')}</span>${it.inStock ? plusBtn(it) : ''}</div></article>`).join('')}</div>
${items.some((it) => it.unit === 'from') ? `<p class="note">${L('Final price after seeing the work. · పని చూసాక ఫైనల్ ధర.', 'Final price after seeing the work.', 'Final price after seeing the work. · काम देखकर फाइनल दाम।')}</p>` : ''}</section>` : '';

  // --- owner's story
  const storyHtml = d.story ? `<section class="story"><span class="eyebrow">${L('OUR STORY · మా కథ', 'OUR STORY', 'OUR STORY · हमारी कहानी')}</span><div class="sq">${d.owner && d.cover ? `<img class="face" src="/${esc(d.owner)}" alt="" width="84" height="84">` : ''}<p>“${esc(d.story)}”</p></div></section>` : '';

  // --- work photos
  const galHtml = d.gallery.length ? `<section class="sec"><div class="sh"><h2>${service ? 'My' : 'Our'} <em>work</em></h2>${EN ? '' : `<span class="te">${HI ? (service ? 'मेरा काम' : 'हमारी दुकान') : (service ? 'నా పని' : 'మా shop')}</span>`}</div><div class="gal">${d.gallery.map((k) => `<img src="/${esc(k)}" alt="" loading="lazy" width="240" height="240">`).join('')}</div></section>` : '';

  // --- shop: full menu with search for big lists
  const groups = [];
  for (const it of items) { let g = groups.find((x) => x.key === (it.cat || '')); if (!g) groups.push((g = { key: it.cat || '', items: [] })); g.items.push(it); }
  const named = groups.filter((g) => g.key).length > 1;
  const many = items.length > 12;
  const menuRows = groups.map((g, gi) => `<div class="grp" id="s-${gi}">${named && g.key ? `<h3 class="gh">${esc(g.key)}</h3>` : ''}${g.items.map((it) => `<div class="row${it.inStock ? '' : ' sold'}" data-n="${esc(it.name.toLowerCase())}"><span class="rn">${vg(it)}${esc(it.name)}${it.inStock ? '' : `<small>${L('అయిపోయింది · Sold out', 'Sold out', 'खत्म · Sold out')}</small>`}</span><span class="lead"></span><span class="rp">${price(it)}</span>${it.inStock ? plusBtn(it) : '<span class="add ghost"></span>'}</div>`).join('')}</div>`).join('');
  const tools = many ? `<div class="tools"><input id="q" type="search" placeholder="${L('వెతుకు · Search', 'Search', 'खोजें · Search')} ${items.length} items" aria-label="Search items" autocomplete="off">${named ? `<nav class="chips" aria-label="Sections">${groups.map((g, gi) => (g.key ? `<a href="#s-${gi}">${esc(g.key)}</a>` : '')).join('')}</nav>` : ''}</div><p id="none" class="none" hidden>${L('ఏమీ దొరకలే · Nothing found', 'Nothing found', 'कुछ नहीं मिला · Nothing found')}</p>` : '';
  const menuHtml = !service && items.length ? `<section class="sec" id="menu"><div class="sh"><h2>The <em>menu</em></h2>${L('<span class="te">ధరలు</span>', '', '<span class="te">दाम</span>')}</div>${tools}<div class="menu">${menuRows}</div></section>` : '';

  // --- how it works
  const steps = d.type === 'rent' ? [['Message or call', 'Ask about the place'], ['Come and see', 'Fix a time to visit'], ['Decide', 'Take your time']]
    : d.type === 'driver' ? [['Call or message', 'Tell me where and when'], ['I pick you up', 'At your door'], ['Pay at the end', 'Cash or UPI']]
    : service
    ? [['Message or call', 'Tell what you need, send a photo'], ['Fix a time', 'Today, or a day that suits you'], ['Done', 'Pay by cash or UPI']]
    : [['Pick', 'Tap + on what you want'], ['Send', 'Your list opens in WhatsApp'], ['Collect', del.home ? (del.pickup !== false ? 'Pick up, or get it delivered' : 'We deliver to your home') : 'Pick up from the shop']];
  const howHtml = `<section class="how"><h2>How it <em>works</em></h2>${steps.map(([a, b], k) => `<div class="step"><span class="n">${k + 1}</span><div><b>${a}</b><span>${b}</span></div></div>`).join('')}</section>`;

  // --- areas / visit card
  const areasHtml = service && (d.areas.length || d.area) ? `<section class="sec"><div class="sh"><h2>${d.type === 'rent' ? 'Where <em>it is</em>' : d.type === 'driver' ? 'Where I <em>go</em>' : 'Areas I <em>come to</em>'}</h2></div><div class="areas">${(d.areas.length ? d.areas : [d.area]).map((a, k) => `<span>${k === 0 ? ic.pin : ''}${esc(a)}</span>`).join('')}</div></section>` : '';
  const timeHtml = service && d.hours ? `<section class="time"><b>${L('Timings · సమయం', 'Timings', 'Timings · समय')}</b><span>${esc(d.hours)}</span></section>` : '';
  const visitHtml = !service && d.area ? `<section class="visit"><svg width="100%" height="140" viewBox="0 0 366 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="366" height="140" fill="${p.soft}"/><path d="M-10 36L380 64M-10 112L380 90M90-10L118 150M252-10L232 150" stroke="${p.cream}" stroke-width="14"/><path d="M-10 36L380 64" stroke="#fff" stroke-width="2" stroke-dasharray="8 8" opacity=".7"/><circle cx="180" cy="72" r="22" fill="${p.hero}"/><path d="M180 56Q192 56 192 68Q192 78 180 92Q168 78 168 68Q168 56 180 56Z" fill="${p.cream}"/><circle cx="180" cy="68" r="5" fill="${p.hero}"/></svg><div class="vin"><b>${esc(d.area)}</b>${d.hours ? `<span>${esc(d.hours)}</span>` : ''}<a href="${esc(maps)}">Get directions${ic.arrow}</a></div></section>` : '';

  const foot = `<footer><div class="big">${esc(d.name)}</div>${d.nameAlt && !EN ? `<div class="te2">${esc(d.nameAlt)}</div>` : ''}${d.listed !== false && d.town ? `<a class="more" href="${esc(home)}town/${esc(d.town)}">More in ${esc(d.town.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()))}${ic.arrow}</a>` : ''}${d.listed !== false && d.geo ? `<a class="more" href="${esc(home)}map">See on the live map${ic.arrow}</a>` : ''}<a class="made" href="${esc(home)}">Made free with Ammamma Sites</a><a class="made" href="${esc(home)}edit/${esc(slug)}">✏️ ${L('యజమాని? మార్చు', 'Owner? Edit', 'मालिक? बदलें')}</a>${preview ? '' : `<form method="post" action="/r/${esc(slug)}" class="report"><button type="submit">Report this page</button></form>`}</footer>`;

  const bar = service
    ? `<nav class="bar" aria-label="Book"><div class="bin"><div class="bt"><small>${esc(T.en)}${town ? ` · ${esc(town)}` : ''}</small><b>${esc(d.name)}</b></div><a class="bc" href="tel:+91${esc(d.whatsapp)}" aria-label="Call">${ic.call}</a><a class="bs" href="${esc(orderAll)}">${ic.wa}Book</a></div></nav>`
    : `<nav class="bar" aria-label="Order"><div class="bin"><div class="bt"><small id="bn">Tap + to add items</small><b id="bt">Your order</b></div><a class="bc" href="tel:+91${esc(d.whatsapp)}" aria-label="Call">${ic.call}</a><a class="bs" id="send" href="${esc(orderAll)}">${ic.wa}Send</a></div></nav>`;

  // --- read aloud: one script in the site's language, plus English for phones without that voice
  const UW = {
    te: { kg: 'కిలో', litre: 'లీటర్', piece: 'ఒక్కటి', plate: 'ప్లేట్', month: 'నెలకు', km: 'కిలోమీటర్‌కు', day: 'రోజుకు', hour: 'గంటకు', visit: 'ఒక్కసారికి', quintal: 'క్వింటాల్', dozen: 'డజన్', packet: 'ప్యాకెట్' },
    hi: { kg: 'प्रति किलो', litre: 'प्रति लीटर', piece: 'एक का', plate: 'प्रति प्लेट', month: 'महीने का', km: 'प्रति किलोमीटर', day: 'प्रति दिन', hour: 'प्रति घंटा', visit: 'प्रति विज़िट', quintal: 'प्रति क्विंटल', dozen: 'प्रति दर्जन', packet: 'प्रति पैकेट' },
    en: { kg: 'per kilo', litre: 'per litre', piece: 'each', plate: 'per plate', month: 'per month', km: 'per kilometre', day: 'per day', hour: 'per hour', visit: 'per visit', quintal: 'per quintal', dozen: 'per dozen', packet: 'per packet' },
  };
  const SCRIPT = { te: /[\u0C00-\u0C7F]/, hi: /[\u0900-\u097F]/, en: /[A-Za-z]/ };
  const pickName = (n, lg) => { const parts = n.split('·').map((x) => x.trim()).filter(Boolean); return parts.find((x) => SCRIPT[lg].test(x)) || parts.find((x) => SCRIPT.en.test(x)) || parts[0] || n; };
  const spoken = (lg) => {
    const rs = { te: 'రూపాయలు', hi: 'रुपये', en: 'rupees' }[lg];
    const from = { te: (p) => `${p} రూపాయల నుంచి`, hi: (p) => `${p} रुपये से शुरू`, en: (p) => `from ${p} rupees` }[lg];
    const parts = [lg === 'en' ? d.name : (d.nameAlt && SCRIPT[lg].test(d.nameAlt) ? d.nameAlt : d.name)];
    if (offerOn) parts.push(d.offer.text);
    parts.push(OS.label || '');
    for (const it of items.filter((x) => x.inStock).slice(0, 30)) {
      const nm = pickName(it.name, lg);
      parts.push(!it.price ? nm : it.unit === 'from' ? `${nm}, ${from(it.price)}` : `${nm}, ${it.price} ${rs} ${UW[lg][it.unit] || ''}`);
    }
    return parts.filter(Boolean).join('. ');
  };
  const SAY = JSON.stringify({ lang: EN ? 'en' : HI ? 'hi' : 'te', text: spoken(EN ? 'en' : HI ? 'hi' : 'te'), en: spoken('en') }).replace(/</g, '\\u003c');
  const cart = JSON.stringify(items.map((it) => ({ n: it.name, p: Number(it.price) || 0, u: it.unit }))).replace(/</g, '\\u003c');
  const script = preview || !nonce ? '' : `<script type="application/json" id="cart">${cart}</script><script type="application/json" id="say-data">${SAY}</script><script nonce="${nonce}">
(()=>{const I=JSON.parse(document.getElementById('cart').textContent),W=${JSON.stringify(d.whatsapp)},H=${JSON.stringify(hello)},S=${service};
const q={},U={kg:'kg',piece:'pc',packet:'pkt',litre:'L',dozen:'dozen'};
const bn=document.getElementById('bn'),bt=document.getElementById('bt'),send=document.getElementById('send');
function link(){const ks=Object.keys(q).filter(k=>q[k]>0);if(!ks.length)return 'https://wa.me/91'+W+'?text='+encodeURIComponent(H+"I'd like to order:");let tot=0;const lines=ks.map(k=>{const it=I[k],n=q[k],u=U[it.u]?' ('+U[it.u]+')':'';tot+=it.p*n;return '• '+it.n+u+' × '+n+(it.p?' = ₹'+it.p*n:'')});return 'https://wa.me/91'+W+'?text='+encodeURIComponent(H+'My order:\\n'+lines.join('\\n')+(tot?'\\nTotal: ₹'+tot:''))}
const pb=document.getElementById('paybtn'),PB=pb&&pb.getAttribute('href');
function paint(){let c=0,t=0;for(const k in q){c+=q[k];t+=q[k]*I[k].p}if(pb){pb.href=t?PB+'&am='+t:PB;pb.textContent=t?'Pay ₹'+t+' by UPI':'Open UPI app'}if(bn){bn.textContent=c?c+(c>1?' items':' item')+(t?' · ₹'+t:''):'Tap + to add items';bt.textContent=c?'Send order':'Your order';send.href=link()}
document.querySelectorAll('[data-add]').forEach(a=>{const n=q[a.dataset.add]||0;a.classList.toggle('on',n>0);a.dataset.n=n||''})}
if(!S)document.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(!a)return;e.preventDefault();const k=a.dataset.add;q[k]=(q[k]||0)+1;paint();a.animate&&a.animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:220})});
if(!S&&bn)document.querySelector('.bt').addEventListener('click',()=>{for(const k in q)delete q[k];paint()});
const s=document.getElementById('q');if(s){const none=document.getElementById('none');s.addEventListener('input',()=>{const v=s.value.trim().toLowerCase();let n=0;document.querySelectorAll('.menu .row').forEach(r=>{const ok=!v||r.dataset.n.includes(v);r.hidden=!ok;if(ok)n++});document.querySelectorAll('.grp').forEach(g=>{g.hidden=!g.querySelector('.row:not([hidden])')});none.hidden=n>0})}
const cu=document.getElementById('copyupi');if(cu)cu.addEventListener('click',()=>{const v=document.getElementById('upiid').textContent;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>{cu.textContent='Copied'},()=>{cu.textContent='Hold to copy'})});
const sb=document.getElementById('say');if(sb&&'speechSynthesis' in window){sb.hidden=false;const D=JSON.parse(document.getElementById('say-data').textContent);
sb.addEventListener('click',()=>{const ss=speechSynthesis;if(ss.speaking){ss.cancel();sb.classList.remove('on');return}
const vs=ss.getVoices(),f=l=>vs.find(v=>v.lang.replace('_','-').toLowerCase().startsWith(l));let v=f(D.lang+'-in')||f(D.lang),t=D.text;if(!v&&D.lang!=='en'){v=f('en-in')||f('en');t=D.en}
const u=new SpeechSynthesisUtterance(t);if(v){u.voice=v;u.lang=v.lang}else u.lang=D.lang+'-IN';u.rate=.95;u.onend=u.onerror=()=>sb.classList.remove('on');sb.classList.add('on');ss.speak(u)});
speechSynthesis.getVoices()}
paint()})()</script>`;

  return `<!doctype html><html lang="${EN ? 'en' : HI ? 'hi' : 'te'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc([d.tagline || d.about, T.en, d.area].filter(Boolean).join(' · '))}">
<meta name="theme-color" content="${p.cream}"><meta property="og:title" content="${esc(title)}">${d.cover && origin ? `<meta property="og:image" content="${esc(origin + '/' + d.cover)}">` : ''}
${FONT}<style>
:root{--hero:${p.hero};--acc:${p.accent};--ink:${p.ink};--cream:${p.cream};--soft:${p.soft};--mut:color-mix(in srgb,${p.ink} 62%,${p.cream})}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-padding-top:90px;scroll-behavior:smooth}
body{margin:0;background:var(--cream);color:var(--ink);font:400 16px/1.5 'Anek Telugu',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:560px;margin:0 auto;padding-bottom:calc(110px + env(safe-area-inset-bottom));overflow:hidden}
a{color:inherit}img{display:block}
h1,h2,h3,.big,.pr,.rp,.facts b,.step b,.vin b{font-family:Fraunces,'Tiro Telugu',Georgia,serif}
em{font-style:italic;font-weight:500}
.strip{background:var(--ink);color:var(--cream);height:36px;overflow:hidden;display:flex;align-items:center;font-size:13px;font-weight:500;letter-spacing:.02em}
.mq{display:flex;gap:14px;white-space:nowrap;padding-left:16px;animation:mq 26s linear infinite}.mq i{color:var(--acc);font-style:normal}
@keyframes mq{to{transform:translateX(-50%)}}
.top{height:64px;padding:0 12px 0 18px;display:flex;align-items:center;justify-content:space-between}
.logo{display:flex;align-items:center;gap:10px;text-decoration:none}.mk{width:40px;height:40px;border-radius:20px;background:var(--hero);color:var(--cream);display:flex;align-items:center;justify-content:center;font:700 19px Fraunces,'Tiro Telugu',serif}
.logo b{display:block;font:700 18px/1.1 Fraunces,'Tiro Telugu',serif}.logo small{font-size:12px;color:var(--mut)}
.say.on{background:var(--hero);color:#fff;border-color:var(--hero)}
.ib{width:44px;height:44px;border-radius:22px;border:1px solid color-mix(in srgb,var(--ink) 15%,transparent);background:transparent;color:var(--ink);display:flex;align-items:center;justify-content:center}
.hero{margin:4px 12px 0;background:var(--hero);color:var(--cream);border-radius:36px;overflow:hidden;position:relative}
.hero:before{content:"";position:absolute;right:-140px;bottom:-140px;width:420px;height:420px;border-radius:50%;box-shadow:0 0 0 2px rgba(255,255,255,.1),0 0 0 50px rgba(255,255,255,.03),0 0 0 52px rgba(255,255,255,.1),0 0 0 100px rgba(255,255,255,.02),0 0 0 102px rgba(255,255,255,.08)}
.hin{position:relative;padding:28px 24px 0;display:flex;flex-direction:column;gap:12px}
.eyebrow{font-size:13px;letter-spacing:.15em;font-weight:600;color:var(--acc)}
.badge{align-self:flex-start;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.14);padding:7px 12px;border-radius:16px;font-size:14px;font-weight:600}
h1{margin:0;font-size:46px;line-height:1;font-weight:700;letter-spacing:-.02em;overflow-wrap:anywhere}h1 em{color:var(--acc)}
.tel{margin:0;font:400 21px/1.4 'Tiro Telugu',serif}.tel.hi{font:500 21px/1.45 'Noto Sans Devanagari',system-ui,sans-serif}.tel.en{font:400 19px/1.45 'Anek Telugu',sans-serif;opacity:.9}
.cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:6px}
.cta a{height:52px;padding:0 20px;border-radius:26px;display:flex;align-items:center;gap:8px;font-size:16px;font-weight:700;text-decoration:none}
.b1{background:var(--cream);color:var(--hero)}.b2{border:1.5px solid rgba(255,255,255,.55);color:var(--cream)}
.hart{position:relative;height:290px;margin-top:14px}.hx{position:absolute}
.hpic{padding:20px 16px 16px}.hpic img{width:100%;aspect-ratio:5/4;object-fit:cover;border-radius:24px;border:3px solid var(--acc)}
.face{position:absolute;right:20px;top:150px;width:80px;height:80px;border-radius:50%;object-fit:cover;border:3px solid var(--acc)}
.dot{width:10px;height:10px;border-radius:5px;background:#2E8B57;box-shadow:0 0 0 4px rgba(46,139,87,.2);flex-shrink:0}.dot.off{background:#C0442B;box-shadow:0 0 0 4px rgba(192,68,43,.2)}
.badge .dot{background:#4ADE80}
.status{padding:22px 18px 0;display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:15px}
.st{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.st span{color:var(--mut)}
.status a{color:var(--hero);font-weight:600;text-decoration:none;display:flex;align-items:center;gap:4px;min-height:44px}
.facts{margin:18px 12px 0;display:grid;grid-template-columns:repeat(${facts.length},1fr);background:#fff;border-radius:24px;border:1px solid color-mix(in srgb,var(--ink) 10%,transparent)}
.facts div{padding:16px 8px;text-align:center;display:flex;flex-direction:column}.facts div+div{border-left:1px solid color-mix(in srgb,var(--ink) 10%,transparent)}
.facts b{font-size:22px}.facts span{font-size:13px;color:var(--mut)}
.sec{padding:34px 0 0}
.sh{padding:0 18px;display:flex;align-items:flex-end;justify-content:space-between;gap:10px}
h2{margin:0;font-size:34px;line-height:1;font-weight:700;letter-spacing:-.01em}h2 em{color:var(--hero)}
.te{font:400 16px 'Tiro Telugu',serif;color:var(--mut);text-align:right}
.cards{display:flex;gap:14px;overflow-x:auto;padding:18px 18px 6px;scroll-snap-type:x mandatory;scrollbar-width:none}.cards::-webkit-scrollbar{display:none}
.card{flex:0 0 236px;scroll-snap-align:start;border-radius:28px;padding:16px 16px 18px;display:flex;flex-direction:column;gap:6px}
.tag{align-self:flex-start;background:var(--ink);color:var(--cream);font-size:12px;font-weight:600;padding:5px 10px;border-radius:12px}
.art{height:200px;display:flex;align-items:center;justify-content:center}.art svg{max-width:100%;max-height:100%}
.ph{width:100%;aspect-ratio:1;object-fit:cover;border-radius:20px}
.card h3,.svc h3{margin:6px 0 0;font-size:22px;line-height:1.15;font-weight:600}
.cat{margin:0;font-size:14px;color:var(--mut)}
.cp{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;padding-top:6px}
.pr{font-size:24px;font-weight:700}.pu{font:400 14px 'Anek Telugu',sans-serif;color:var(--mut)}.pf{font:500 14px 'Anek Telugu',sans-serif;color:var(--mut)}
.add{position:relative;width:48px;height:48px;border-radius:24px;background:var(--hero);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;text-decoration:none}
.add.on:after{content:attr(data-n);position:absolute;top:-6px;right:-6px;min-width:22px;height:22px;border-radius:11px;background:var(--acc);color:var(--ink);font:700 13px/22px 'Anek Telugu',sans-serif;text-align:center;padding:0 5px;border:2px solid var(--cream)}
.add.ghost{background:none}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:16px 12px 0}
.svc{border-radius:26px;padding:14px;display:flex;flex-direction:column;gap:4px;min-height:220px}.svc .art{height:96px;justify-content:flex-start}.svc .ph{aspect-ratio:4/3}
.svc h3{font-size:19px}.svc .pr{font-size:18px}.svc .add{width:44px;height:44px}.svc.off{opacity:.6}
.note{padding:10px 18px 0;margin:0;font-size:14px;color:var(--mut)}
.story{margin:34px 12px 0;background:var(--ink);color:var(--cream);border-radius:36px;padding:28px 24px}
.sq{display:flex;gap:16px;align-items:center;margin-top:14px}.sq .face{position:static;flex:0 0 84px;width:84px;height:84px}
.sq p{margin:0;font:italic 500 21px/1.35 Fraunces,'Tiro Telugu',serif}
.gal{display:flex;gap:10px;overflow-x:auto;padding:16px 18px 0;scrollbar-width:none}.gal::-webkit-scrollbar{display:none}
.gal img{flex:0 0 220px;height:220px;object-fit:cover;border-radius:22px}
.menu{padding:6px 18px 0}
.gh{margin:22px 0 0;font:600 13px 'Anek Telugu',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--hero)}
.row{display:flex;align-items:center;gap:8px;min-height:60px;padding:6px 0}
.rn{font:400 18px/1.25 Fraunces,'Anek Telugu',serif;max-width:60%}.rn small{display:block;font:600 12px 'Anek Telugu',sans-serif;color:#B4472B}
.lead{flex:1;border-bottom:2px dotted color-mix(in srgb,var(--ink) 25%,transparent);transform:translateY(4px);min-width:12px}
.rp{font-size:18px;font-weight:600;white-space:nowrap}.row .add{width:40px;height:40px;background:transparent;color:var(--hero);border:1.5px solid color-mix(in srgb,var(--hero) 40%,transparent)}
.row .add.on{background:var(--hero);color:#fff}
.sold .rn,.sold .rp{color:var(--mut)}.sold .rp{text-decoration:line-through}
.tools{position:sticky;top:0;z-index:2;background:var(--cream);padding:14px 18px 8px}
#q{width:100%;font:inherit;font-size:17px;color:var(--ink);background:#fff;border:1px solid color-mix(in srgb,var(--ink) 15%,transparent);border-radius:999px;padding:12px 18px;min-height:48px}
.chips{display:flex;gap:8px;overflow-x:auto;padding-top:10px;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}
.chips a{flex-shrink:0;padding:8px 14px;border-radius:999px;text-decoration:none;font-size:14px;font-weight:600;background:#fff;border:1px solid color-mix(in srgb,var(--ink) 12%,transparent)}
.none{padding:12px 18px;color:var(--mut)}[hidden]{display:none!important}
.how{margin:34px 12px 0;padding:28px 22px;border-radius:36px;background:var(--soft);display:flex;flex-direction:column;gap:16px}
.how h2{font-size:30px}.step{display:flex;gap:14px;align-items:flex-start}
.n{flex:0 0 44px;height:44px;border-radius:22px;background:var(--acc);color:var(--ink);display:flex;align-items:center;justify-content:center;font:700 20px Fraunces,serif}
.step b{display:block;font-size:20px;font-weight:600}.step span{color:var(--mut);font-size:15px}
.areas{display:flex;flex-wrap:wrap;gap:8px;padding:16px 18px 0}
.areas span{min-height:40px;padding:0 14px;border-radius:20px;background:#fff;border:1px solid color-mix(in srgb,var(--ink) 14%,transparent);display:flex;align-items:center;gap:6px;font-size:14px;font-weight:600}
.time{margin:28px 12px 0;padding:20px 22px;border-radius:28px;background:var(--soft);display:flex;flex-direction:column;gap:4px}.time b{font:600 20px Fraunces,'Tiro Telugu',serif}
.visit{margin:34px 12px 0;border-radius:32px;overflow:hidden;background:var(--soft)}.visit svg{display:block}
.vin{padding:18px 20px 22px;display:flex;flex-direction:column;gap:6px}.vin b{font-size:22px;font-weight:600}.vin span{color:var(--mut)}
.vin a{margin-top:6px;align-self:flex-start;min-height:46px;padding:0 18px;border-radius:23px;background:var(--ink);color:var(--cream);display:flex;align-items:center;gap:8px;font-weight:600;text-decoration:none}
footer{padding:44px 18px 0;text-align:center}.more{margin:18px auto 0;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 18px;border-radius:22px;background:var(--soft);text-decoration:none;font-weight:600}.more+.made{display:block;width:max-content;margin:14px auto 0}
.big{font-size:44px;font-weight:700;line-height:1;color:var(--hero);overflow-wrap:anywhere}.te2{font:400 20px 'Tiro Telugu',serif;margin-top:8px}
.made{display:inline-block;margin-top:18px;font-size:12px;color:var(--mut);text-decoration:none;border-bottom:1px solid color-mix(in srgb,var(--ink) 20%,transparent)}
.report button{background:none;border:0;padding:10px;color:var(--mut);font:inherit;font-size:12px;text-decoration:underline}
.bar{position:fixed;left:0;right:0;bottom:0;padding:0 12px calc(14px + env(safe-area-inset-bottom));pointer-events:none}
.bin{pointer-events:auto;max-width:536px;margin:0 auto;height:64px;border-radius:32px;background:var(--ink);color:var(--cream);display:flex;align-items:center;padding:0 8px 0 22px;gap:10px;box-shadow:0 10px 30px rgba(0,0,0,.22)}
.bt{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.15;cursor:default}.bt small{font-size:13px;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bt b{font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bc{width:48px;height:48px;border-radius:24px;border:1px solid rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.bs{height:48px;padding:0 18px;border-radius:24px;background:#25A35A;color:#fff;display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;text-decoration:none;flex-shrink:0}
.offer{margin:10px 12px 0;padding:12px 16px;border-radius:18px;background:var(--acc);color:var(--ink);display:flex;align-items:center;gap:10px;font-size:16px}.offer b{flex:1}.offer small{font-size:13px;opacity:.8;white-space:nowrap}
.del{display:flex;flex-wrap:wrap;gap:8px;padding:12px 18px 0}.del span{min-height:34px;padding:0 12px;border-radius:17px;background:var(--soft);display:flex;align-items:center;font-size:14px;font-weight:600}
.pay{margin:34px 12px 0;padding:22px;border-radius:32px;background:#fff;border:1px solid color-mix(in srgb,var(--ink) 12%,transparent);display:flex;flex-direction:column;gap:12px}
.pay b{display:block;font:600 22px Fraunces,'Tiro Telugu',serif}.pay span{color:var(--mut);font-size:15px}.pay small{color:var(--mut);font-size:13px;text-align:center}
.upi{display:flex;align-items:center;gap:8px;background:var(--soft);border-radius:16px;padding:6px 6px 6px 14px}.upi code{flex:1;font:600 16px ui-monospace,monospace;overflow-wrap:anywhere}
.cp2{min-height:44px;padding:0 16px;border-radius:12px;border:0;background:var(--ink);color:var(--cream);font:inherit;font-weight:600}
.paybtn{min-height:52px;border-radius:26px;background:var(--hero);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;text-decoration:none;font-size:16px}
.vg{display:inline-block;width:14px;height:14px;border:2px solid #2E8B57;border-radius:3px;margin-right:7px;position:relative;top:1px;vertical-align:baseline}.vg:after{content:"";position:absolute;inset:2px;border-radius:50%;background:#2E8B57}.vg.nonveg{border-color:#B4472B}.vg.nonveg:after{background:#B4472B;border-radius:0;clip-path:polygon(50% 0,100% 100%,0 100%)}
@media (prefers-reduced-motion:reduce){.mq{animation:none}html{scroll-behavior:auto}}
@media (min-width:700px){main{padding-top:20px}.hero{margin:4px 0 0}}
</style></head><body><main>
${strip}
<header class="top"><a class="logo" href="#"><span class="mk">${esc((d.name.trim()[0] || '·').toUpperCase())}</span><span><b>${esc(d.name)}</b><small>${esc(T.en)}${town ? ` · ${esc(town)}` : ''}</small></span></a><button class="ib say" id="say" type="button" hidden aria-label="${L('చదివి వినిపించు · Read aloud', 'Read this page aloud', 'पढ़कर सुनाएँ · Read aloud')}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg></button></header>
${offerHtml}${hero}${status}${delHtml}${factsHtml}${bestHtml}${svcHtml}${galHtml}${storyHtml}${menuHtml}${howHtml}${areasHtml}${timeHtml}${payHtml}${visitHtml}
${foot}
</main>${bar}${script}</body></html>`;
}
