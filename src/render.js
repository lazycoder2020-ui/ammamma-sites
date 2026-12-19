import { esc } from './lib.js';
import { TYPES, UNITS } from './shop.js';
import qrcode from 'qrcode-generator';

const THEMES = {
  green: { a: '#1E6B45', soft: '#E6F2EA', bg: '#FFF8EC', card: '#F3E3C3' },
  turmeric: { a: '#8A4B08', soft: '#FBEBD0', bg: '#FFF8EC', card: '#F3E3C3' },
  indigo: { a: '#3B3F8F', soft: '#E7E8F6', bg: '#FAF8F3', card: '#E9E4D8' },
  blue: { a: '#155E8C', soft: '#E3F0F8', bg: '#F7FAFC', card: '#E2EAF0' },
  rose: { a: '#9B2C55', soft: '#F8E4EC', bg: '#FFF8F8', card: '#F2DDE3' },
};

const FONT = `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;600;700&display=swap">`;

export const SHOP_CSP =
  "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; form-action 'self'; base-uri 'none'; frame-ancestors 'self'";

const icon = {
  wa: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z"/></svg>',
  call: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  map: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
  pin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
};

const waLink = (num, text) => `https://wa.me/91${num}?text=${encodeURIComponent(text)}`;

export function renderShop(slug, d, { origin, preview = false } = {}) {
  const t = THEMES[TYPES[d.type]?.theme] || THEMES.green;
  const title = d.nameAlt ? `${d.name} · ${d.nameAlt}` : d.name;
  const orderAll = waLink(d.whatsapp, `నమస్తే ${d.name}! నేను order చేయాలనుకుంటున్నా. Hi, I want to order:`);
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.name + ' ' + d.area)}`;
  const items = d.items
    .map((it) => {
      const unit = UNITS[it.unit] ? ` / ${esc(it.unit === 'none' ? '' : it.unit)}` : '';
      const price = it.price ? `<span class="price">₹ ${esc(it.price)}${unit}</span>` : '';
      const pic = it.photo ? `<img class="thumb" src="/${esc(it.photo)}" alt="" loading="lazy" width="72" height="72">` : '';
      const btn = it.inStock
        ? `<a class="order" href="${esc(waLink(d.whatsapp, `నమస్తే ${d.name}! నాకు ${it.name} కావాలి. Hi, I want: ${it.name}`))}">Order</a>`
        : `<span class="sold">అయిపోయింది<br>Sold out</span>`;
      return `<li class="item${it.inStock ? '' : ' out'}">${pic}<div class="it"><b>${esc(it.name)}</b>${price}</div>${btn}</li>`;
    })
    .join('');
  const cover = d.cover
    ? `<img class="cover" src="/${esc(d.cover)}" alt="${esc(d.name)}" width="480" height="260">`
    : `<div class="cover blank" aria-hidden="true">${esc((d.name || '?').slice(0, 1))}</div>`;
  const report = preview
    ? ''
    : `<form method="post" action="/r/${esc(slug)}" class="report"><button type="submit">ఈ page తప్పుగా ఉందా? Report</button></form>`;
  return `<!doctype html><html lang="te"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc([d.about, d.area].filter(Boolean).join(' · ') || d.name)}">
<meta property="og:title" content="${esc(title)}">${d.cover ? `<meta property="og:image" content="${esc(origin + '/' + d.cover)}">` : ''}
${FONT}<style>
*{box-sizing:border-box}body{margin:0;background:${t.bg};color:#2B2118;font:16px/1.45 system-ui,-apple-system,'Noto Sans Telugu',sans-serif}
main{max-width:480px;margin:0 auto;padding-bottom:24px}
.cover{display:block;width:100%;height:240px;object-fit:cover}
.blank{display:flex;align-items:center;justify-content:center;background:${t.card};font-size:96px;font-weight:700;color:${t.a}}
.head{padding:18px 20px 0}.badge{display:inline-block;border-radius:20px;padding:4px 10px;font-size:13px;font-weight:600}
.on{background:${t.soft};color:${t.a}}.offb{background:#FBE6E0;color:#8A2D12}
h1{margin:8px 0 0;font-size:28px;line-height:1.25}.alt{font-size:18px;font-weight:600;color:#6B5B4B}
.area{display:flex;gap:6px;align-items:center;color:#6B5B4B;font-size:14px;margin-top:4px}.about{margin:10px 0 0;color:#4A3B2E}
.acts{padding:18px 20px 0;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;border-radius:14px;text-decoration:none;font-weight:700;font-size:15px}
.wa{grid-column:1/-1;min-height:64px;background:#1E7A4C;color:#fff;font-size:18px}.wa small{display:block;font-size:13px;font-weight:400;opacity:.92}
.ghost{background:#fff;border:1.5px solid ${t.a};color:${t.a}}
h2{margin:26px 20px 10px;font-size:20px}h2 span{font-weight:400;font-size:15px;color:#6B5B4B}
ul{list-style:none;margin:0;padding:0 20px;display:flex;flex-direction:column;gap:10px}
.item{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid #EADBC4;border-radius:14px;padding:10px}
.thumb{width:72px;height:72px;border-radius:10px;object-fit:cover;flex-shrink:0}.it{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}
.price{font-weight:700;color:${t.a}}.order{min-height:44px;display:flex;align-items:center;padding:0 14px;border-radius:10px;background:${t.soft};color:${t.a};font-weight:700;text-decoration:none;font-size:14px}
.out{opacity:.7}.sold{font-size:12px;font-weight:700;color:#8A2D12;text-align:center;line-height:1.3}
.info{margin:18px 20px 0;display:grid;grid-template-columns:1fr 1fr;gap:10px}.info div{background:#fff;border:1px solid #EADBC4;border-radius:14px;padding:12px 14px;font-size:14px;color:#6B5B4B}.info b{display:block;color:#2B2118;font-size:15px}
footer{margin-top:28px;padding:20px;background:${t.card};text-align:center;font-size:13px;color:#5C4A2E}footer a{color:${t.a};font-weight:600}
.report{text-align:center;margin-top:10px}.report button{background:none;border:0;color:#6B5B4B;font-size:12px;text-decoration:underline;padding:8px}
</style></head><body><main>
${cover}
<div class="head"><span class="badge ${d.open ? 'on' : 'offb'}">${d.open ? 'ఇవాళ open · Open today' : 'ఇవాళ మూసి ఉంది · Closed today'}</span>
<h1>${esc(d.name)}</h1>${d.nameAlt ? `<div class="alt">${esc(d.nameAlt)}</div>` : ''}
${d.area ? `<div class="area">${icon.pin}${esc(d.area)}</div>` : ''}${d.about ? `<p class="about">${esc(d.about)}</p>` : ''}</div>
<div class="acts"><a class="btn wa" href="${esc(orderAll)}">${icon.wa}<span>WhatsApp లో order<small>Order on WhatsApp</small></span></a>
<a class="btn ghost" href="tel:+91${esc(d.whatsapp)}">${icon.call}కాల్ · Call</a><a class="btn ghost" href="${esc(maps)}">${icon.map}దారి · Directions</a></div>
${d.items.length ? `<h2>మా items <span>· Our items</span></h2><ul>${items}</ul>` : ''}
<div class="info">${d.hours ? `<div><b>సమయం · Timings</b>${esc(d.hours)}</div>` : ''}${d.area ? `<div><b>చిరునామా · Address</b>${esc(d.area)}</div>` : ''}</div>
<footer>Free website by <b>Ammamma Sites</b><br><a href="/">నువ్వూ నీ shop website చేసుకో · Make yours free</a>${report}</footer>
</main></body></html>`;
}

export function renderPoster(slug, d, origin) {
  const url = `${origin}/s/${slug}`;
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const svg = qr.createSvgTag({ cellSize: 10, margin: 2, scalable: true });
  return `<!doctype html><html lang="te"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>QR poster · ${esc(d.name)}</title>${FONT}<style>
@page{size:A4;margin:12mm}*{box-sizing:border-box}body{margin:0;font:16px/1.4 system-ui,'Noto Sans Telugu',sans-serif;color:#2B2118;background:#fff}
.p{max-width:620px;margin:0 auto;padding:28px;text-align:center;border:6px solid #1E6B45;border-radius:28px}
h1{font-size:44px;margin:8px 0}.alt{font-size:26px;color:#6B5B4B;font-weight:600}.qr{width:70%;margin:18px auto}.qr svg{width:100%;height:auto}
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
