// Town directory pages and the WhatsApp status picture.
import { esc } from './lib.js';
import { TYPES } from './shop.js';
import { PALETTES, DEFAULT_LINE, heroArt } from './art.js';

const FONT = '<link rel="stylesheet" href="/fonts/fonts.css">';
const titleCase = (t) => t.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

// ---------- directory ----------
export function renderTown(town, shops, { siteUrl, filter = '', nonce = '' }) {
  const name = titleCase(town);
  const kinds = [...new Set(shops.map((s) => s.d.type))];
  const list = filter ? shops.filter((s) => s.d.type === filter) : shops;
  const chip = (t, label, n) => `<a class="chip${filter === t ? ' on' : ''}" href="?t=${esc(t)}">${esc(label)} <span>${n}</span></a>`;
  const chips = `<a class="chip${filter ? '' : ' on'}" href="?">All <span>${shops.length}</span></a>${kinds.map((t) => chip(t, (TYPES[t] || TYPES.other).en, shops.filter((s) => s.d.type === t).length)).join('')}`;
  const cards = list.map(({ slug, d }) => {
    const p = PALETTES[d.type] || PALETTES.other;
    const T = TYPES[d.type] || TYPES.other;
    const line = d.tagline || (DEFAULT_LINE[d.type] || DEFAULT_LINE.other).join(' ');
    return `<a class="card" href="${esc(siteUrl(slug))}" data-n="${esc((d.name + ' ' + T.en + ' ' + (d.nameAlt || '')).toLowerCase())}">
<span class="mk" style="background:${p.hero};color:${p.cream}">${esc((d.name.trim()[0] || '·').toUpperCase())}</span>
<span class="tx"><b>${esc(d.name)}</b><small>${esc(T.en)}${d.nameAlt && d.lang !== 'en' ? ` · ${esc(d.nameAlt)}` : ''}</small><em>${esc(line)}</em></span>
<span class="go" style="color:${p.hero}">›</span></a>`;
  }).join('');
  return `<!doctype html><html lang="te"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Shops in ${esc(name)} · Ammamma Sites</title><meta name="description" content="Local shops and services in ${esc(name)}. Order on WhatsApp.">${FONT}
<style>
*{box-sizing:border-box}body{margin:0;background:#F6F2EA;color:#18201A;font:16px/1.5 'Anek Telugu',system-ui,sans-serif}
main{max-width:560px;margin:0 auto;padding:0 0 40px}
.mapl{display:inline-block;margin-top:14px;color:#F2B33D;font-weight:700;text-decoration:none}.hero{margin:12px;border-radius:36px;background:#18201A;color:#F6F2EA;padding:30px 24px 26px}
.hero small{font-size:13px;letter-spacing:.15em;font-weight:600;color:#F2B33D}
h1{margin:8px 0 0;font:700 44px/1 Fraunces,Georgia,serif;letter-spacing:-.02em}h1 em{font-weight:500;color:#F2B33D}
.hero p{margin:12px 0 0;opacity:.8}
#q{margin:16px 12px 0;width:calc(100% - 24px);font:inherit;font-size:17px;border:1px solid #DED7C9;border-radius:999px;padding:12px 18px;min-height:48px;background:#fff}
.chips{display:flex;gap:8px;overflow-x:auto;padding:12px 12px 4px;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}
.chip{flex-shrink:0;min-height:40px;padding:0 14px;border-radius:20px;background:#fff;border:1px solid #DED7C9;display:flex;align-items:center;gap:6px;text-decoration:none;color:inherit;font-weight:600;font-size:14px}
.chip span{color:#6B6A63;font-weight:500}.chip.on{background:#18201A;color:#fff;border-color:#18201A}.chip.on span{color:#cfc8b8}
.list{display:flex;flex-direction:column;gap:10px;padding:12px}
.card{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:24px;background:#fff;text-decoration:none;color:inherit;border:1px solid #E7E0D2}
.mk{flex:0 0 52px;height:52px;border-radius:26px;display:flex;align-items:center;justify-content:center;font:700 22px Fraunces,serif}
.tx{flex:1;min-width:0;display:flex;flex-direction:column}.tx b{font:600 19px/1.2 Fraunces,'Tiro Telugu',serif}.tx small{color:#6B6A63;font-size:13px}.tx em{font-style:italic;font-size:14px;color:#3d443c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.go{font-size:30px;line-height:1}
.empty{padding:30px 20px;text-align:center;color:#6B6A63}
.add{margin:10px 12px 0;display:flex;align-items:center;justify-content:center;min-height:56px;border-radius:28px;background:#18201A;color:#fff;text-decoration:none;font-weight:700}
[hidden]{display:none!important}
</style></head><body><main>
<section class="hero"><small>AMMAMMA SITES · DIRECTORY</small><h1>Shops in<br><em>${esc(name)}</em></h1><p>${shops.length} local ${shops.length === 1 ? 'business' : 'businesses'}. Tap one to see prices and order on WhatsApp.</p><a class="mapl" href="${esc(siteUrl(''))}map">🗺 See everyone on the live map →</a></section>
<input id="q" type="search" placeholder="Search ${esc(name)}…" aria-label="Search shops" autocomplete="off">
<nav class="chips" aria-label="Trades">${chips}</nav>
<div class="list">${cards || '<p class="empty">No shops here yet.</p>'}</div>
<a class="add" href="${esc(siteUrl(''))}">Make your own free website</a>
</main>${nonce ? `<script nonce="${nonce}">(()=>{const q=document.getElementById('q');q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();document.querySelectorAll('.card').forEach(c=>{c.hidden=!!v&&!c.dataset.n.includes(v)})})})()</script>` : ''}</body></html>`;
}

// ---------- status picture (1080 x 1920 SVG; the phone turns it into a PNG) ----------
const svgArt = (type, p, scale) =>
  heroArt(type, p).replace(/<div class="hx" style="left:(-?\d+)px;top:(-?\d+)px">([\s\S]*?)<\/div>/g, (_, x, y, inner) => `<g transform="translate(${x * scale} ${y * scale}) scale(${scale})">${inner}</g>`);

function wrap(text, max) {
  const out = []; let line = '';
  for (const w of text.split(/\s+/)) { if ((line + ' ' + w).trim().length > max && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); }
  if (line) out.push(line);
  return out.slice(0, 3);
}

export function statusSvg(d, siteHost, offerOn) {
  const p = PALETTES[d.type] || PALETTES.other;
  const T = TYPES[d.type] || TYPES.other;
  const service = (d.kind || T.kind) === 'service';
  const [a, b] = d.tagline ? [d.tagline, ''] : (DEFAULT_LINE[d.type] || DEFAULT_LINE.other);
  const serif = `Fraunces, 'Noto Serif Telugu', Georgia, serif`;
  const sans = `'Anek Telugu', 'Noto Sans Telugu', system-ui, sans-serif`;
  const head = [...wrap(a, 16)].map((l, i) => `<text x="110" y="${330 + i * 104}" font-family="${serif}" font-size="96" font-weight="700" fill="${p.cream}">${esc(l)}</text>`).join('');
  const lines = wrap(a, 16).length;
  const italic = b ? `<text x="110" y="${330 + lines * 104}" font-family="${serif}" font-size="92" font-style="italic" font-weight="500" fill="${p.accent}">${esc(b)}</text>` : '';
  const items = d.items.filter((it) => it.inStock && it.price).slice(0, 4);
  const unit = (it) => (it.unit === 'from' ? 'from ' : '') + `₹${it.price}` + ({ kg: ' / kg', litre: ' / litre', piece: ' / piece', plate: ' / plate', month: ' / month', km: ' / km', day: ' / day', hour: ' / hour', visit: ' / visit', quintal: ' / quintal', dozen: ' / dozen', packet: ' / packet' }[it.unit] || '');
  const rows = items.map((it, i) => {
    const y = 1340 + i * 90;
    const nm = it.name.length > 26 ? it.name.slice(0, 25) + '…' : it.name;
    return `<text x="110" y="${y}" font-family="${serif}" font-size="44" fill="${p.ink}">${esc(nm)}</text><text x="970" y="${y}" text-anchor="end" font-family="${serif}" font-size="44" font-weight="700" fill="${p.ink}">${esc(unit(it))}</text><line x1="110" y1="${y + 28}" x2="970" y2="${y + 28}" stroke="${p.ink}" stroke-opacity=".12" stroke-width="2"/>`;
  }).join('');
  const offer = offerOn ? `<rect x="60" y="1060" width="960" height="100" rx="50" fill="${p.accent}"/><text x="540" y="1124" text-anchor="middle" font-family="${sans}" font-size="42" font-weight="700" fill="${p.ink}">${esc(d.offer.text)}</text>` : '';
  const top = 60;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
<rect width="1080" height="1920" fill="${p.cream}"/>
${offer}
<defs><clipPath id="card"><rect x="60" y="60" width="960" height="${offerOn ? 980 : 1100}" rx="80"/></clipPath></defs>
<rect x="60" y="60" width="960" height="${offerOn ? 980 : 1100}" rx="80" fill="${p.hero}"/>
<g transform="translate(0 ${top - 60})">
<text x="110" y="200" font-family="${sans}" font-size="36" font-weight="600" letter-spacing="5" fill="${p.accent}">${esc(T.en.toUpperCase())}</text>
<text x="110" y="250" font-family="${sans}" font-size="38" fill="${p.cream}" opacity=".85">${esc(d.name)}</text>
${head}${italic}
<g clip-path="url(#card)"><g transform="translate(${offerOn ? 200 : 150} ${330 + lines * 104 + (b ? 80 : 0)})">${svgArt(d.type, p, offerOn ? 2 : 2.25)}</g></g>
</g>
<text x="110" y="${offerOn ? 1250 : 1250}" font-family="${serif}" font-size="52" font-weight="700" fill="${p.ink}">${service ? 'Services' : 'Today\u2019s prices'}</text>
${rows}
<rect x="60" y="1700" width="960" height="150" rx="75" fill="${p.ink}"/>
<text x="540" y="1765" text-anchor="middle" font-family="${sans}" font-size="44" font-weight="700" fill="${p.cream}">${service ? 'Book on WhatsApp' : 'Order on WhatsApp'}</text>
<text x="540" y="1818" text-anchor="middle" font-family="${sans}" font-size="34" fill="${p.accent}">${esc(siteHost)}</text>
</svg>`;
}

export function statusPage(d, svgUrl, nonce) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Status picture · ${esc(d.name)}</title>${FONT}
<style>body{margin:0;background:#F6F2EA;color:#18201A;font:16px/1.5 'Anek Telugu',system-ui,sans-serif}main{max-width:480px;margin:0 auto;padding:20px 16px 40px;display:flex;flex-direction:column;gap:14px}
h1{margin:0;font:700 30px/1.1 Fraunces,Georgia,serif}p{margin:0;color:#5F6A5A}img{width:100%;height:auto;border-radius:22px;box-shadow:0 10px 30px rgba(0,0,0,.15)}
button,a.b{min-height:56px;border-radius:28px;border:0;font:inherit;font-size:17px;font-weight:700;display:flex;align-items:center;justify-content:center;text-decoration:none}
#share{background:#25A35A;color:#fff}#dl{background:#18201A;color:#fff}#msg{font-size:14px;color:#5F6A5A;text-align:center}</style></head>
<body><main><h1>WhatsApp status picture</h1><p>Share it on your status every day. Prices update by themselves when you change them.</p>
<img id="img" src="${esc(svgUrl)}" alt="Status picture for ${esc(d.name)}" width="1080" height="1920">
<button id="share" type="button">Share to WhatsApp</button><a class="b" id="dl" href="#" download="status.png">Save picture</a><div id="msg" role="status"></div></main>
<script nonce="${nonce}">
(async()=>{const img=document.getElementById('img'),msg=document.getElementById('msg'),dl=document.getElementById('dl'),sh=document.getElementById('share');
try{await img.decode()}catch(e){}
const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');
try{await document.fonts.ready}catch(e){}
x.drawImage(img,0,0,1080,1920);
const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob){msg.textContent='Long-press the picture to save it.';return}
const url=URL.createObjectURL(blob);dl.href=url;const file=new File([blob],'status.png',{type:'image/png'});
sh.addEventListener('click',async()=>{if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]})}catch(e){}}else{msg.textContent='Sharing is not supported here. Tap "Save picture", then post it from WhatsApp.'}});
})()</script></body></html>`;
}
