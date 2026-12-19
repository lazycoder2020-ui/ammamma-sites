import { esc } from './lib.js';
import { TYPES, UNITS } from './shop.js';
import qrcode from 'qrcode-generator';

const THEMES = {
  green: { paper: '#F4F1EA', ink: '#18201A', accent: '#2F5D3A', muted: '#5F6A5A', line: '#DAD5C7', panel: '#2F5D3A', panelInk: '#F4F1EA' },
  turmeric: { paper: '#F7F1E6', ink: '#1F1A14', accent: '#9A3B1B', muted: '#6B5E4E', line: '#E2D7C3', panel: '#9A3B1B', panelInk: '#F7F1E6' },
  indigo: { paper: '#F5F2EC', ink: '#191A22', accent: '#7A5A22', muted: '#5F5D66', line: '#E0D9CB', panel: '#191A22', panelInk: '#E9DFC8' },
  blue: { paper: '#F3F4F6', ink: '#111827', accent: '#1D4ED8', muted: '#5B6472', line: '#DFE3EA', panel: '#111827', panelInk: '#F3F4F6' },
  rose: { paper: '#FBF4F2', ink: '#2A1A1F', accent: '#8E3B5A', muted: '#6E5A60', line: '#EBDAD6', panel: '#8E3B5A', panelInk: '#FBF4F2' },
};

const FONT = `<link rel="preload" href="/fonts/tiro-telugu-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/fonts/fonts.css">`;

export const SHOP_CSP =
  "default-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'self'";
export const shopCsp = (n) => SHOP_CSP.replace("default-src 'none';", `default-src 'none'; script-src 'nonce-${n}';`);

const icon = {
  wa: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
  call: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
};

const waLink = (num, text) => `https://wa.me/91${num}?text=${encodeURIComponent(text)}`;
const fmtPhone = (n) => `+91 ${n.slice(0, 5)} ${n.slice(5)}`;

export function renderShop(slug, d, { origin, preview = false, nonce = '' } = {}) {
  const t = THEMES[TYPES[d.type]?.theme] || THEMES.green;
  const type = TYPES[d.type] || TYPES.other;
  const title = d.nameAlt ? `${d.name} · ${d.nameAlt}` : d.name;
  const eyebrow = type.en;
  const orderAll = waLink(d.whatsapp, `నమస్తే ${d.name}! నేను order చేయాలనుకుంటున్నా. Hi, I'd like to order:`);
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.name + ' ' + d.area)}`;
  const row = (it) => {
    const unit = it.unit && it.unit !== 'none' ? `<span class="unit">per ${esc(it.unit)}</span>` : '';
    const price = it.price ? `<span class="price">₹${esc(it.price)}</span>` : '';
    const pic = it.photo ? `<img class="thumb" src="/${esc(it.photo)}" alt="" loading="lazy" width="56" height="56">` : '';
    const body = `${pic}<span class="iname">${esc(it.name)}${it.inStock ? '' : '<span class="soldtag">అయిపోయింది · Sold out</span>'}</span><span class="ipr">${price}${unit}</span>`;
    return it.inStock
      ? `<li><a class="row" href="${esc(waLink(d.whatsapp, `నమస్తే ${d.name}! నాకు ${it.name} కావాలి. Hi, I'd like: ${it.name}`))}" aria-label="Order ${esc(it.name)} on WhatsApp">${body}<span class="add">${icon.plus}</span></a></li>`
      : `<li><div class="row sold">${body}<span class="add ghost"></span></div></li>`;
  };
  const groups = [];
  for (const it of d.items) {
    const key = it.cat || '';
    let g = groups.find((x) => x.key === key);
    if (!g) groups.push((g = { key, items: [] }));
    g.items.push(it);
  }
  const many = d.items.length > 12;
  const named = groups.filter((g) => g.key).length > 1;
  const sections = groups.map((g, i) => `<div class="grp" id="s-${i}">${named && g.key ? `<h3>${esc(g.key)}</h3>` : ''}<ul class="list">${g.items.map((it) => row(it).replace('<li>', `<li data-n="${esc(it.name.toLowerCase())}">`)).join('')}</ul></div>`).join('');
  const tools = many
    ? `<div class="tools"><input id="q" type="search" placeholder="వెతుకు · Search ${d.items.length} items" aria-label="Search items" autocomplete="off">${named ? `<nav class="chips" aria-label="Sections">${groups.map((g, i) => (g.key ? `<a href="#s-${i}">${esc(g.key)}</a>` : '')).join('')}</nav>` : ''}</div><p id="none" class="none" hidden>ఏమీ దొరకలే · Nothing found</p>`
    : '';
  const script = many && nonce
    ? `<script nonce="${nonce}">(()=>{const q=document.getElementById('q'),none=document.getElementById('none');q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();let shown=0;document.querySelectorAll('.list li').forEach(li=>{const ok=!v||li.dataset.n.includes(v);li.hidden=!ok;if(ok)shown++});document.querySelectorAll('.grp').forEach(g=>{g.hidden=!g.querySelector('li:not([hidden])')});none.hidden=shown>0})})()</script>`
    : '';
  const hero = d.cover
    ? `<figure class="hero"><img src="/${esc(d.cover)}" alt="${esc(d.name)}" width="520" height="416"></figure>
<header class="intro"><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(d.name)}</h1>${d.nameAlt ? `<p class="alt">${esc(d.nameAlt)}</p>` : ''}</header>`
    : `<header class="panel"><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(d.name)}</h1>${d.nameAlt ? `<p class="alt">${esc(d.nameAlt)}</p>` : ''}</header>`;
  return `<!doctype html><html lang="te"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc([d.about, d.area].filter(Boolean).join(' · ') || d.name)}">
<meta name="theme-color" content="${t.paper}"><meta property="og:title" content="${esc(title)}">${d.cover ? `<meta property="og:image" content="${esc(origin + '/' + d.cover)}">` : ''}
${FONT}<style>
:root{--paper:${t.paper};--ink:${t.ink};--accent:${t.accent};--muted:${t.muted};--line:${t.line}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font:400 17px/1.5 'Anek Telugu',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:560px;margin:0 auto;padding-bottom:calc(104px + env(safe-area-inset-bottom))}
a{color:inherit}
.hero{margin:0}.hero img{display:block;width:100%;aspect-ratio:5/4;object-fit:cover}
.intro{padding:28px 24px 0}
.panel{background:${t.panel};color:${t.panelInk};padding:72px 24px 40px;--muted:${t.panelInk}}
.panel .eyebrow,.panel .alt{opacity:.78}
.eyebrow{margin:0 0 12px;font-size:12px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
h1{margin:0;font:400 44px/1.04 'Tiro Telugu',Georgia,serif;letter-spacing:-.01em}
.alt{margin:8px 0 0;font:400 22px/1.3 'Tiro Telugu',Georgia,serif;color:var(--muted)}
.meta{padding:20px 24px 0;display:flex;flex-wrap:wrap;gap:8px 18px;font-size:15px;color:var(--muted)}
.meta .st{display:inline-flex;align-items:center;gap:8px;color:var(--ink);font-weight:500}
.dot{width:8px;height:8px;border-radius:50%;background:#2E8B57;box-shadow:0 0 0 4px rgba(46,139,87,.15)}.dot.off{background:#B4472B;box-shadow:0 0 0 4px rgba(180,71,43,.15)}
.about{padding:16px 24px 0;margin:0;font-size:18px;line-height:1.55;max-width:34ch}
section{padding:40px 24px 0}
h2{margin:0 0 6px;font-size:12px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.list{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.grp+.grp{margin-top:28px}h3{margin:0 0 4px;font:400 22px/1.2 'Tiro Telugu',Georgia,serif}
.tools{position:sticky;top:0;z-index:2;background:var(--paper);padding:10px 0 12px;margin:0 0 6px}
#q{width:100%;font:inherit;font-size:17px;color:var(--ink);background:#fff;border:1px solid var(--line);border-radius:999px;padding:12px 18px;min-height:48px}
#q:focus{outline:none;border-color:var(--ink)}
.chips{display:flex;gap:8px;overflow-x:auto;padding-top:10px;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}
.chips a{flex-shrink:0;padding:8px 14px;border:1px solid var(--line);border-radius:999px;text-decoration:none;font-size:14px;white-space:nowrap;background:#fff}
.none{color:var(--muted);padding:12px 0}.grp[hidden],li[hidden]{display:none}
html{scroll-padding-top:120px}
.list li{border-bottom:1px solid var(--line)}
.row{display:flex;align-items:center;gap:14px;min-height:72px;padding:14px 0;text-decoration:none}
.thumb{width:56px;height:56px;border-radius:12px;object-fit:cover;flex-shrink:0}
.iname{flex:1;min-width:0;font-size:18px;font-weight:500;line-height:1.3}
.ipr{display:flex;flex-direction:column;align-items:flex-end;font-variant-numeric:tabular-nums;white-space:nowrap}
.price{font-size:18px;font-weight:600}.unit{font-size:13px;color:var(--muted)}
.add{width:32px;height:32px;border-radius:50%;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:var(--accent)}
.add.ghost{border-color:transparent}
a.row:active .add{background:var(--accent);color:var(--paper);border-color:var(--accent)}
.sold .iname,.sold .ipr{color:var(--muted)}.sold .price{text-decoration:line-through}
.soldtag{display:block;margin-top:2px;font-size:12px;font-weight:600;letter-spacing:.06em;color:#B4472B}
.info{margin:0;border-top:1px solid var(--line)}
.info div{display:grid;grid-template-columns:96px 1fr;gap:12px;padding:16px 0;border-bottom:1px solid var(--line)}
.info dt{font-size:13px;color:var(--muted);padding-top:2px}.info dd{margin:0}
.link{display:inline-flex;align-items:center;gap:6px;margin-top:6px;color:var(--accent);font-weight:600;text-decoration:none;font-size:15px}
footer{padding:44px 24px 12px;text-align:center;font-size:13px;color:var(--muted)}
footer a{text-decoration:none;border-bottom:1px solid var(--line)}
.report{margin:14px 0 0}.report button{background:none;border:0;padding:8px;color:var(--muted);font:inherit;font-size:12px;opacity:.8;text-decoration:underline}
.bar{position:fixed;left:0;right:0;bottom:0;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--paper) 88%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-top:1px solid var(--line)}
.bar .in{max-width:528px;margin:0 auto;display:flex;gap:10px}
.btn{display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;border-radius:999px;text-decoration:none;font-weight:600;font-size:17px}
.order{flex:1;background:var(--ink);color:var(--paper)}.order small{font-weight:400;opacity:.75;font-size:14px}
.call{width:56px;border:1px solid var(--line);background:var(--paper);color:var(--ink)}
@media (min-width:700px){main{padding-top:24px}.hero img{border-radius:20px}h1{font-size:56px}}
</style></head><body><main>
${hero}
<div class="meta"><span class="st"><span class="dot${d.open ? '' : ' off'}"></span>${d.open ? 'Open today · ఇవాళ open' : 'Closed today · ఇవాళ బంద్'}</span>${d.hours ? `<span>${esc(d.hours)}</span>` : ''}</div>
${d.about ? `<p class="about">${esc(d.about)}</p>` : ''}
${d.items.length ? `<section aria-labelledby="pl"><h2 id="pl">ధరలు · Price list</h2>${tools}${sections}</section>` : ''}
<section aria-labelledby="vs"><h2 id="vs">Visit · మా shop</h2><dl class="info">
${d.area ? `<div><dt>Address</dt><dd>${esc(d.area)}<br><a class="link" href="${esc(maps)}">Directions · దారి ${icon.arrow}</a></dd></div>` : ''}
<div><dt>Phone</dt><dd><a class="link" style="margin:0" href="tel:+91${esc(d.whatsapp)}">${esc(fmtPhone(d.whatsapp))}</a></dd></div>
</dl></section>
<footer><a href="/">Made free with Ammamma Sites</a>${preview ? '' : `<form method="post" action="/r/${esc(slug)}" class="report"><button type="submit">Report this page</button></form>`}</footer>
</main>
<nav class="bar" aria-label="Order"><div class="in"><a class="btn order" href="${esc(orderAll)}">${icon.wa}<span>Order on WhatsApp</span></a><a class="btn call" href="tel:+91${esc(d.whatsapp)}" aria-label="Call ${esc(d.name)}">${icon.call}</a></div></nav>
${script}</body></html>`;
}

export function renderPoster(slug, d, origin) {
  const url = `${origin}/s/${slug}`;
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const svg = qr.createSvgTag({ cellSize: 10, margin: 2, scalable: true });
  return `<!doctype html><html lang="te"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>QR poster · ${esc(d.name)}</title>${FONT}<style>
@page{size:A4;margin:12mm}*{box-sizing:border-box}body{margin:0;font:17px/1.45 'Anek Telugu',system-ui,sans-serif;color:#1F1A14;background:#fff}
.p{max-width:620px;margin:0 auto;padding:28px;text-align:center;border:6px solid #1E6B45;border-radius:28px}
h1{font:400 48px/1.05 'Tiro Telugu',Georgia,serif;margin:8px 0}.alt{font-size:26px;color:#6B5B4B;font-weight:600}.qr{width:70%;margin:18px auto}.qr svg{width:100%;height:auto}
.big{font-size:28px;font-weight:700;margin-top:6px}.sm{font-size:20px;color:#4A3B2E}.url{margin-top:12px;font-size:16px;color:#6B5B4B;word-break:break-all}
.hint{margin:18px auto 0;max-width:620px;text-align:center;color:#6B5B4B;font-size:14px}@media print{.hint{display:none}}
</style></head><body><div class="p"><h1>${esc(d.name)}</h1>${d.nameAlt ? `<div class="alt">${esc(d.nameAlt)}</div>` : ''}
<div class="qr">${svg}</div><div class="big">Scan చెయ్యి · ధరలు చూడు · WhatsApp లో order</div>
<div class="sm">Scan for prices and WhatsApp orders</div><div class="url">${esc(url)}</div></div>
<p class="hint">Phone లో Share → Print / Save as PDF చేసి, print తీసి shop కాడ అంటించు.<br>Share → Print or Save as PDF, then stick it at your counter.</p></body></html>`;
}

export function simplePage(title, te, en, status = 404) {
  return `<!doctype html><html lang="te"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style>body{margin:0;background:#FFF8EC;color:#2B2118;font:16px/1.5 system-ui,'Noto Sans Telugu',sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:24px}a{color:#1E6B45;font-weight:700}</style>
</head><body><div><h1 style="font-size:24px">${esc(te)}</h1><p>${esc(en)}</p><p><a href="/">Ammamma Sites</a></p></div></body></html>`;
}
