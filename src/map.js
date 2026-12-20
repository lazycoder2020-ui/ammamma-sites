// Live map of every listed site, and the private admin dashboard.
import { esc } from './lib.js';
import { TYPES } from './shop.js';
import { PALETTES } from './art.js';
import { openState } from './page.js';

const FONT = '<link rel="stylesheet" href="/fonts/fonts.css">';
const TILE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const MAP_IMG = 'https://tile.openstreetmap.org';
const istDate = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
const titleCase = (t) => String(t || '').split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

// One dot. Services are shown only to ~1 km (2 decimals) so a home address is never exposed.
export function dot(slug, d, url, { exact = false } = {}) {
  const T = TYPES[d.type] || TYPES.other;
  const service = (d.kind || T.kind) === 'service';
  const r = (v) => (service && !exact ? Math.round(v * 100) / 100 : v);
  const os = openState(d);
  const offerOn = !!(d.offer && d.offer.text && (!d.offer.until || d.offer.until >= istDate()));
  return {
    u: url, n: d.name, a: d.lang === 'en' ? '' : d.nameAlt || '', t: d.type in TYPES ? d.type : 'other', k: service ? 's' : 'b',
    la: r(d.geo.lat), ln: r(d.geo.lng), tw: d.town || '', o: os.now ? (os.open ? 1 : 0) : (service ? -1 : (os.open ? 2 : 0)),
    st: os.now ? os.label : '', of: offerOn ? d.offer.text : '', ar: d.area || '',
  };
}

const typesJson = () => JSON.stringify(Object.fromEntries(Object.entries(TYPES).map(([k, v]) => [k, { en: v.en, c: (PALETTES[k] || PALETTES.other).hero, k: v.kind }])));

const BASE_CSS = `*{box-sizing:border-box}html,body{height:100%;margin:0}body{background:#F6F2EA;color:#18201A;font:16px/1.45 'Anek Telugu',system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
.f{font-family:'Fraunces',Georgia,serif}button{font:inherit;cursor:pointer}
.leaflet-container{font:inherit;background:#EDE6D8}.leaflet-control-attribution{font-size:10px;background:rgba(255,255,255,.75)!important}
.leaflet-control-zoom{display:none}`;

// ---------- public map ----------
export function renderMap(dots, { nonce, home, total }) {
  const data = JSON.stringify(dots).replace(/</g, '\\u003c');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Live map · Ammamma Sites</title><meta name="description" content="Every shop and service made with Ammamma Sites, live on one map. Find who is open near you.">
${FONT}<link rel="stylesheet" href="/leaflet/leaflet.css"><meta name="theme-color" content="#18201A">
<style>${BASE_CSS}
#map{position:fixed;inset:0}
.top{position:fixed;left:0;right:0;top:0;z-index:500;padding:calc(10px + env(safe-area-inset-top)) 12px 0;pointer-events:none}
.top>*{pointer-events:auto}
.brand{display:flex;align-items:center;gap:10px;background:#18201A;color:#F6F2EA;border-radius:22px;padding:10px 12px 10px 14px;box-shadow:0 10px 30px rgba(24,32,26,.25)}
.brand h1{margin:0;font-size:19px;line-height:1.1;font-weight:600;letter-spacing:-.01em}.brand h1 i{color:#F2B33D}
.brand small{display:block;font-size:12px;opacity:.7;letter-spacing:.02em}
.live{margin-left:auto;display:flex;align-items:center;gap:6px;background:rgba(246,242,234,.12);border-radius:999px;padding:6px 11px;font-size:13px;font-weight:700;white-space:nowrap}
.live:before{content:"";width:8px;height:8px;border-radius:50%;background:#5BD08A;box-shadow:0 0 0 0 rgba(91,208,138,.6);animation:pl 1.8s infinite}
@keyframes pl{70%{box-shadow:0 0 0 9px rgba(91,208,138,0)}100%{box-shadow:0 0 0 0 rgba(91,208,138,0)}}
.srch{margin-top:8px;display:flex;align-items:center;gap:8px;background:#fff;border-radius:18px;padding:0 14px;height:48px;box-shadow:0 6px 20px rgba(24,32,26,.14)}
.srch input{flex:1;border:0;outline:0;font:inherit;font-size:16px;background:none;min-width:0}
.chips{display:flex;gap:7px;overflow-x:auto;padding:8px 0 4px;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}
.chip{flex:none;border:0;background:#fff;color:#18201A;border-radius:999px;padding:8px 13px;font-size:14px;font-weight:600;box-shadow:0 3px 10px rgba(24,32,26,.12);display:flex;align-items:center;gap:6px}
.chip i{width:9px;height:9px;border-radius:50%;display:inline-block}.chip span{opacity:.5;font-weight:700}
.chip.on{background:#18201A;color:#F6F2EA}.chip.on span{opacity:.7}
.near{position:fixed;right:12px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:500;display:flex;flex-direction:column;gap:8px}
.fab{width:52px;height:52px;border-radius:50%;border:0;background:#fff;box-shadow:0 6px 20px rgba(24,32,26,.2);display:grid;place-items:center;font-size:22px;color:#18201A}
.fab.pri{background:#F2B33D}
.card{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:600;background:#fff;border-radius:28px;padding:18px;box-shadow:0 18px 50px rgba(24,32,26,.3);transform:translateY(130%);transition:transform .28s cubic-bezier(.2,.8,.2,1);max-width:520px;margin:0 auto}
.card.up{transform:none}
.card .row{display:flex;gap:14px;align-items:flex-start}
.mk{flex:none;width:54px;height:54px;border-radius:18px;display:grid;place-items:center;color:#fff;font:600 24px 'Fraunces',serif}
.card h2{margin:0;font:600 22px/1.15 'Fraunces',serif;letter-spacing:-.01em}.card .sub{font-size:14px;color:#6b6358}
.card .alt{font-size:15px;color:#3b3a33}
.state{display:inline-flex;align-items:center;gap:6px;margin-top:8px;font-size:14px;font-weight:700}.state:before{content:"";width:8px;height:8px;border-radius:50%;background:currentColor}
.state.on{color:#2f8a4f}.state.off{color:#a3261a}
.of{margin-top:10px;background:#FFF4D6;color:#6b4a00;border-radius:12px;padding:8px 12px;font-size:14px;font-weight:600}
.go{margin-top:14px;display:flex;gap:8px}.go a{flex:1;display:flex;align-items:center;justify-content:center;height:52px;border-radius:999px;background:#18201A;color:#F6F2EA;text-decoration:none;font-weight:700}
.go a.sec{flex:none;width:52px;background:#F1ECE2;color:#18201A}
.x{position:absolute;right:12px;top:12px;width:34px;height:34px;border-radius:50%;border:0;background:#F1ECE2;font-size:18px;line-height:1}
.empty{position:fixed;left:16px;right:16px;bottom:96px;z-index:500;background:#18201A;color:#F6F2EA;border-radius:20px;padding:14px 16px;font-size:15px;max-width:520px;margin:0 auto;display:none}
.empty a{color:#F2B33D;font-weight:700}
.mkr{border-radius:50%;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)}
.you{width:16px;height:16px;border-radius:50%;background:#2B7BEA;border:3px solid #fff;box-shadow:0 0 0 6px rgba(43,123,234,.25)}
</style></head><body>
<div id="map" role="application" aria-label="Map of shops and services"></div>
<div class="top">
  <div class="brand"><div><h1 class="f">Ammamma <i>Sites</i></h1><small>Shops &amp; services, live</small></div><span class="live" id="cnt">${total} live</span></div>
  <label class="srch"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b6358" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="q" type="search" placeholder="Search a shop, service or town" aria-label="Search" autocomplete="off"></label>
  <div class="chips" id="chips"></div>
</div>
<div class="near"><button class="fab" id="all" aria-label="Show all">⤢</button><button class="fab pri" id="me" aria-label="Near me">📍</button></div>
<div class="empty" id="empty">Nothing here yet. <a href="${esc(home)}">Make the first website, free →</a></div>
<div class="card" id="card" role="dialog" aria-label="Details"><button class="x" id="cx" aria-label="Close">×</button><div id="cb"></div></div>
<script type="application/json" id="dots">${data}</script>
<script type="application/json" id="types">${typesJson()}</script>
<script src="/leaflet/leaflet.js" nonce="${nonce}"></script>
<script nonce="${nonce}">
(() => {
  const D = JSON.parse(document.getElementById('dots').textContent);
  const T = JSON.parse(document.getElementById('types').textContent);
  const $ = (id) => document.getElementById(id);
  const map = L.map('map', { zoomControl: false, preferCanvas: false, worldCopyJump: true }).setView([20.6, 78.9], 5);
  L.tileLayer('${TILE}', { maxZoom: 19, referrerPolicy: 'strict-origin-when-cross-origin', attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
  const layer = L.layerGroup().addTo(map);
  let filt = 'all', q = '';
  const col = (d) => (T[d.t] || T.other).c;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const title = (s) => s.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  const match = (d) => {
    if (filt === 'open' && !(d.o === 1 || d.o === 2)) return false;
    if (filt === 'shops' && d.k !== 'b') return false;
    if (filt === 'services' && d.k !== 's') return false;
    if (!['all', 'open', 'shops', 'services'].includes(filt) && d.t !== filt) return false;
    if (q) { const hay = (d.n + ' ' + d.a + ' ' + (T[d.t] || T.other).en + ' ' + d.tw + ' ' + d.ar).toLowerCase(); if (!hay.includes(q)) return false; }
    return true;
  };
  const icon = (d) => { const s = d.k === 's' ? 18 : 16; return L.divIcon({ className: '', iconSize: [s, s], html: '<div class="mkr" style="width:' + s + 'px;height:' + s + 'px;background:' + col(d) + (d.k === 's' ? ';border-radius:6px' : '') + '"></div>' }); };
  function draw(fit) {
    layer.clearLayers();
    const shown = D.filter(match);
    shown.forEach((d) => L.marker([d.la, d.ln], { icon: icon(d), title: d.n, keyboard: true }).on('click', () => open(d)).addTo(layer));
    $('cnt').textContent = shown.length + (filt === 'open' ? ' open' : ' live');
    $('empty').style.display = D.length ? 'none' : 'block';
    if (fit && shown.length) map.fitBounds(L.latLngBounds(shown.map((d) => [d.la, d.ln])).pad(0.25), { maxZoom: 14 });
  }
  function chips() {
    const n = (f) => D.filter(f).length;
    const used = [...new Set(D.map((d) => d.t))];
    const list = [['all', 'All', D.length], ['open', 'Open now', n((d) => d.o === 1 || d.o === 2)], ['shops', 'Shops', n((d) => d.k === 'b')], ['services', 'Services', n((d) => d.k === 's')]]
      .concat(used.map((t) => [t, (T[t] || T.other).en, n((d) => d.t === t)]));
    $('chips').innerHTML = list.filter((c, i) => i === 0 || c[2]).map(([k, l, c]) => '<button class="chip' + (filt === k ? ' on' : '') + '" data-f="' + esc(k) + '">' + (T[k] ? '<i style="background:' + T[k].c + '"></i>' : '') + esc(l) + ' <span>' + c + '</span></button>').join('');
  }
  $('chips').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (!b) return; filt = b.dataset.f; chips(); draw(true); });
  $('q').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); draw(q.length > 1); });
  function open(d) {
    const ty = T[d.t] || T.other;
    const state = d.o === 1 || d.o === 2 ? '<span class="state on">' + esc(d.st || 'Open today') + '</span>' : d.o === 0 ? '<span class="state off">' + esc(d.st || 'Closed today') + '</span>' : '';
    $('cb').innerHTML = '<div class="row"><span class="mk" style="background:' + col(d) + '">' + esc((d.n.trim()[0] || '·').toUpperCase()) + '</span><div><h2>' + esc(d.n) + '</h2>' + (d.a ? '<div class="alt">' + esc(d.a) + '</div>' : '') + '<div class="sub">' + esc(ty.en) + (d.tw ? ' · ' + esc(title(d.tw)) : '') + '</div>' + state + '</div></div>'
      + (d.of ? '<div class="of">🎉 ' + esc(d.of) + '</div>' : '')
      + '<div class="go"><a href="' + esc(d.u) + '">' + (d.k === 's' ? 'See services & book' : 'See prices & order') + ' →</a>' + (d.k === 'b' ? '<a class="sec" aria-label="Directions" href="https://www.google.com/maps/dir/?api=1&destination=' + d.la + ',' + d.ln + '">↗</a>' : '') + '</div>';
    $('card').classList.add('up');
    map.panTo([d.la, d.ln], { animate: true });
  }
  const close = () => $('card').classList.remove('up');
  $('cx').addEventListener('click', close); map.on('click', close);
  $('all').addEventListener('click', () => { filt = 'all'; q = ''; $('q').value = ''; chips(); draw(true); });
  let you;
  $('me').addEventListener('click', () => {
    if (!navigator.geolocation) return;
    $('me').textContent = '…';
    navigator.geolocation.getCurrentPosition((p) => {
      $('me').textContent = '📍';
      const ll = [p.coords.latitude, p.coords.longitude];
      if (you) you.remove();
      you = L.marker(ll, { icon: L.divIcon({ className: '', iconSize: [16, 16], html: '<div class="you"></div>' }), interactive: false }).addTo(map);
      map.setView(ll, 14);
    }, () => { $('me').textContent = '📍'; }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 120000 });
  });
  const t0 = new URLSearchParams(location.search).get('t'); if (t0 && T[t0]) filt = t0;
  chips(); draw(true);
})();
</script></body></html>`;
}

// ---------- admin dashboard (data is fetched only after the admin key is entered) ----------
export function renderAdmin({ nonce }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Dashboard · Ammamma Sites</title>
${FONT}<link rel="stylesheet" href="/leaflet/leaflet.css">
<style>${BASE_CSS}
body{min-height:100%}main{max-width:1100px;margin:0 auto;padding:16px 14px 60px}
.hd{display:flex;align-items:center;gap:12px;background:#18201A;color:#F6F2EA;border-radius:26px;padding:18px 20px}
.hd h1{margin:0;font:600 24px/1.1 'Fraunces',serif}.hd h1 i{color:#F2B33D}.hd small{opacity:.65;font-size:13px}
.hd>div{flex:1;min-width:0}.hd button{white-space:nowrap;border:0;background:rgba(246,242,234,.12);color:#F6F2EA;border-radius:999px;padding:9px 14px;font-size:14px;font-weight:600}
.login{max-width:420px;margin:12vh auto 0;background:#fff;border-radius:28px;padding:26px;box-shadow:0 14px 40px rgba(24,32,26,.12)}
.login h1{margin:0 0 6px;font:600 26px 'Fraunces',serif}.login p{margin:0 0 16px;color:#6b6358;font-size:15px}
input{width:100%;height:52px;border:1px solid #D9D2C3;border-radius:16px;padding:0 14px;font:inherit;font-size:16px;background:#FCFAF6}
.btn{width:100%;height:52px;margin-top:10px;border:0;border-radius:999px;background:#18201A;color:#F6F2EA;font-weight:700;font-size:16px}
.err{color:#a3261a;font-size:14px;margin-top:8px;min-height:20px}
.kpis{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:12px 0}
@media(min-width:760px){.kpis{grid-template-columns:repeat(6,1fr)}.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}}
.k{background:#fff;border-radius:22px;padding:14px 16px}.k b{display:block;font:600 30px/1.1 'Fraunces',serif}.k span{font-size:13px;color:#6b6358;font-weight:600}
.k.hl{background:#F2B33D}.k.hl span{color:#3b2a00}
.box{background:#fff;border-radius:24px;padding:16px 18px;margin-bottom:12px}
.box h2{margin:0 0 10px;font:600 19px 'Fraunces',serif;display:flex;align-items:center;gap:8px}.box h2 small{font:600 13px 'Anek Telugu',sans-serif;color:#6b6358;margin-left:auto}
#map{height:420px;border-radius:18px;overflow:hidden}
.bar{display:grid;grid-template-columns:130px 1fr 40px;align-items:center;gap:10px;font-size:14px;margin:7px 0}
.bar .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}.bar .tr,.bar .fl{display:block}.bar .tr{height:12px;border-radius:6px;background:#F1ECE2;overflow:hidden}.bar .fl{height:100%;border-radius:6px}.bar .n{text-align:right;font-weight:700}
.legend{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12px;color:#6b6358;margin-top:8px}.legend i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}
table{width:100%;border-collapse:collapse;font-size:14px}th{text-align:left;font-size:12px;color:#6b6358;font-weight:700;padding:6px 8px;border-bottom:1px solid #EEE7DA}
td{padding:9px 8px;border-bottom:1px solid #F3EEE5;vertical-align:middle}td a{color:#18201A;font-weight:700;text-decoration:none}td small{color:#6b6358}
.tw{overflow-x:auto}.pill{display:inline-block;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700}.pill.live{background:#E3F3E8;color:#2f8a4f}.pill.down{background:#FBE3DF;color:#a3261a}
.sm{border:1px solid #D9D2C3;background:#fff;border-radius:999px;padding:5px 11px;font-size:13px;font-weight:600}
.sm.red{border-color:#e7b4ab;color:#a3261a}
.fl2{display:flex;gap:8px;margin-bottom:8px}.fl2 input{height:44px}
.mkr{border-radius:50%;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)}
.muted{color:#6b6358;font-size:14px}
@media(max-width:700px){.hd{flex-wrap:wrap}.hd>div{flex-basis:100%}#site thead{display:none}#site tr{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:12px 0;border-bottom:1px solid #F3EEE5}#site td{border:0;padding:0}#site td:nth-child(1){grid-column:1/-1}#site td:nth-child(2),#site td:nth-child(3),#site td:nth-child(4){display:inline;font-size:13px;color:#6b6358}#site td:nth-child(5){grid-row:1;grid-column:2}#site td:nth-child(6){grid-column:1/-1;margin-top:6px}}
</style></head><body><main id="app">
<form class="login" id="login"><h1>Dashboard</h1><p>Enter your admin key. It stays only in this browser tab.</p>
<input id="key" type="password" autocomplete="current-password" placeholder="Admin key" aria-label="Admin key"><button class="btn">Open dashboard</button><div class="err" id="err"></div></form>
</main>
<script type="application/json" id="types">${typesJson()}</script>
<script src="/leaflet/leaflet.js" nonce="${nonce}"></script>
<script nonce="${nonce}">
(() => {
  const T = JSON.parse(document.getElementById('types').textContent);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const title = (s) => String(s || '').split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  let KEY = ''; try { KEY = sessionStorage.getItem('as-admin') || ''; } catch (e) {}
  const api = (path, body) => fetch(path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + KEY, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  async function load() {
    const r = await api('/admin/stats');
    if (r.status === 429) { $('err').textContent = 'Too many wrong tries. Try again tomorrow.'; return; }
    if (!r.ok) { try { sessionStorage.removeItem('as-admin'); } catch (e) {} if ($('err')) $('err').textContent = KEY ? 'Wrong key.' : ''; return; }
    try { sessionStorage.setItem('as-admin', KEY); } catch (e) {}
    render(await r.json());
  }
  $('login').addEventListener('submit', (e) => { e.preventDefault(); KEY = $('key').value.trim(); if (KEY) load(); });
  if (KEY) load();
  function bars(obj, colorOf, label) {
    const rows = Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, 12); const max = Math.max(1, ...rows.map((r) => r[1]));
    return rows.length ? rows.map(([k, n]) => '<div class="bar"><span class="t">' + esc(label(k)) + '</span><span class="tr"><span class="fl" style="width:' + (n / max * 100) + '%;background:' + colorOf(k) + '"></span></span><span class="n">' + n + '</span></div>').join('') : '<p class="muted">No sites yet.</p>';
  }
  function render(S) {
    const sites = S.sites;
    const live = sites.filter((s) => s.status === 'live');
    const now = Date.now(), day = 864e5;
    const byType = {}, byTown = {};
    live.forEach((s) => { byType[s.t] = (byType[s.t] || 0) + 1; if (s.tw) byTown[s.tw] = (byTown[s.tw] || 0) + 1; });
    const k = (n, l, hl) => '<div class="k' + (hl ? ' hl' : '') + '"><b>' + n + '</b><span>' + l + '</span></div>';
    $('app').innerHTML = '<div class="hd"><div><h1>Ammamma <i>Sites</i></h1><small>Live dashboard · updated ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '</small></div><button id="rf">↻ Refresh</button><button id="lo">Log out</button></div>'
      + '<div class="kpis">' + k(live.length, 'Live websites', 1) + k(live.filter((s) => now - s.c < day).length, 'New today') + k(live.filter((s) => now - s.c < 7 * day).length, 'New this week')
      + k(live.filter((s) => s.o === 1 || s.o === 2).length, 'Open right now') + k(live.filter((s) => s.la != null).length + ' / ' + live.length, 'On the map') + k(S.reports.length, 'Reports') + '</div>'
      + '<div class="box"><h2>Every live site <small>exact pins · grey = taken down</small></h2><div id="map"></div><div class="legend">' + Object.keys(byType).map((t) => '<span><i style="background:' + (T[t] || T.other).c + '"></i>' + esc((T[t] || T.other).en) + '</span>').join('') + '</div></div>'
      + '<div class="two"><div class="box"><h2>By trade</h2>' + bars(byType, (t) => (T[t] || T.other).c, (t) => (T[t] || T.other).en) + '</div><div class="box"><h2>By town</h2>' + bars(byTown, () => '#18201A', title) + '</div></div>'
      + '<div class="box"><h2>All websites <small>' + sites.length + ' total</small></h2><div class="fl2"><input id="fq" type="search" placeholder="Search name, town, number…"></div><div class="tw"><table id="site"><thead><tr><th>Site</th><th>Trade</th><th>Town</th><th>Made</th><th>Status</th><th></th></tr></thead><tbody id="rows"></tbody></table></div></div>'
      + '<div class="box"><h2>Reports</h2>' + (S.reports.length ? '<table><tbody>' + S.reports.map((r) => '<tr><td><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.slug) + '</a></td><td><small>' + esc(r.reason || '') + '</small></td><td><small>' + new Date(r.at).toLocaleString() + '</small></td></tr>').join('') + '</tbody></table>' : '<p class="muted">No reports. 🎉</p>') + '</div>';
    const rows = (q) => {
      $('rows').innerHTML = sites.filter((s) => !q || (s.n + ' ' + s.slug + ' ' + s.tw + ' ' + s.w + ' ' + (T[s.t] || T.other).en).toLowerCase().includes(q)).slice(0, 400).map((s) =>
        '<tr><td><a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.n) + '</a><br><small>' + esc(s.slug) + ' · +91 ' + esc(s.w) + (s.listed ? '' : ' · hidden from directory') + '</small></td><td>' + esc((T[s.t] || T.other).en) + '</td><td>' + esc(title(s.tw)) + '</td><td><small>' + new Date(s.c).toLocaleDateString() + '</small></td><td><span class="pill ' + (s.status === 'live' ? 'live">Live' : 'down">Down') + '</span></td><td style="white-space:nowrap"><button class="sm" data-reset="' + esc(s.slug) + '">🔑 New link</button> <button class="sm' + (s.status === 'live' ? ' red' : '') + '" data-slug="' + esc(s.slug) + '" data-restore="' + (s.status === 'live' ? '' : '1') + '">' + (s.status === 'live' ? 'Take down' : 'Restore') + '</button></td></tr>').join('');
    };
    rows('');
    $('fq').addEventListener('input', (e) => rows(e.target.value.trim().toLowerCase()));
    $('rows').addEventListener('click', async (e) => {
      const rb = e.target.closest('[data-reset]');
      if (rb) {
        if (!confirm('Make a new edit link and temporary PIN for ' + rb.dataset.reset + '? The old link and PIN stop working. It goes only to the WhatsApp number of this shop.')) return;
        const w = window.open('', '_blank');
        const r = await api('/admin/reset', { slug: rb.dataset.reset }); const o = await r.json().catch(() => ({}));
        if (!o.ok) { if (w) w.close(); alert('Could not reset. Try again.'); return; }
        const text = ['నమస్తే 🙏 Ammamma Sites నుంచి.', o.name + ' website కి కొత్త edit link:', o.editUrl, '', 'Temporary PIN: ' + o.pin, 'Open చేసి "PIN మార్చు" లో నీ సొంత PIN పెట్టు. ఈ link, PIN ఎవ్వరికీ పంపకు.', '', 'New edit link for your website above. Open it, then set your own PIN under "Change my PIN". Never share it.'].join(String.fromCharCode(10));
        const url = 'https://wa.me/91' + o.whatsapp + '?text=' + encodeURIComponent(text);
        if (w) w.location = url; else location.href = url;
        return;
      }
      const b = e.target.closest('[data-slug]'); if (!b) return;
      const restore = !!b.dataset.restore;
      if (!confirm((restore ? 'Restore ' : 'Take down ') + b.dataset.slug + '?')) return;
      const r = await api('/admin/takedown', { slug: b.dataset.slug, restore }); if (r.ok) load();
    });
    $('rf').addEventListener('click', load);
    $('lo').addEventListener('click', () => { try { sessionStorage.removeItem('as-admin'); } catch (e) {} location.reload(); });
    const map = L.map('map', { zoomControl: true }).setView([20.6, 78.9], 5);
    L.tileLayer('${TILE}', { maxZoom: 19, referrerPolicy: 'strict-origin-when-cross-origin', attribution: '© OpenStreetMap contributors' }).addTo(map);
    const pts = sites.filter((s) => s.la != null);
    pts.forEach((s) => {
      const c = s.status === 'live' ? (T[s.t] || T.other).c : '#9a948a';
      L.marker([s.la, s.ln], { icon: L.divIcon({ className: '', iconSize: [14, 14], html: '<div class="mkr" style="width:14px;height:14px;background:' + c + '"></div>' }), title: s.n })
        .bindPopup('<b>' + esc(s.n) + '</b><br>' + esc((T[s.t] || T.other).en) + ' · ' + esc(title(s.tw)) + '<br><a href="' + esc(s.u) + '" target="_blank" rel="noopener">Open site →</a>').addTo(map);
    });
    if (pts.length) map.fitBounds(L.latLngBounds(pts.map((s) => [s.la, s.ln])).pad(0.2), { maxZoom: 13 });
  }
})();
</script></body></html>`;
}

export { titleCase };
