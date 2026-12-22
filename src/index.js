import { esc, html, json, err, randomToken, sha256, hashPin, same, nonce, allow, clientKey, verifyTurnstile, securityHeaders } from './lib.js';
import { validate, slugFrom, blockedWord } from './shop.js';
import { renderShop, renderPoster, simplePage, SHOP_CSP, shopCsp } from './render.js';
import { LISTS } from './lists.js';
import { renderTown, statusSvg, statusPage } from './extras.js';
import { renderMap, renderAdmin, dot, MAP_IMG } from './map.js';
import { renderHome } from './home.js';
import { transcribe, itemsFromText } from './voice.js';
import BUILDER from './builder.html';
import EDITOR from './edit.html';
import CSS from './app.css';
import TOOLS from './tools.client.js';

const LIMITS = { findsPerDay: 30, recoversPerDay: 30, adminFailsPerDay: 20, createsPerDay: 3, photosPerDay: 40, reportsPerDay: 10, unlocksPerDay: 200, voicePerDay: 80 };
const MAX_AUDIO = 2 * 1024 * 1024;
const MAX_PHOTO = 600 * 1024;

// Shop addresses: <slug>.<BASE_DOMAIN> once the domain is live, the builder at sites.<BASE_DOMAIN>.
const RESERVED = new Set(['www', 'sites', 'send', 'api', 'app', 'admin', 'mail', 'email', 'smtp', 'imap', 'pop', 'ftp', 'ns', 'ns1', 'ns2', 'dev', 'staging', 'test', 'blog', 'shop', 'shops', 'help', 'support', 'status', 'cdn', 'static', 'assets', 'docs', 'login', 'account', 'owely', 'akie', 'annambox', 'ammamma', 'resend', 'carpool', 'truckcrew', 'demo', 'links', 'map', 'town', 'dashboard', '_domainconnect']);
const domainLive = (env) => env.DOMAIN_LIVE === '1' && !!env.BASE_DOMAIN;
const appOrigin = (env, fallback) => (domainLive(env) ? `https://sites.${env.BASE_DOMAIN}` : fallback);
const shopUrl = (env, fallback, slug) => (domainLive(env) ? `https://${slug}.${env.BASE_DOMAIN}` : `${fallback}/s/${slug}`);
const redirect = (to, status = 301) => new Response(null, { status, headers: securityHeaders({ Location: to, 'Cache-Control': 'public, max-age=3600' }) });
const LOCK_MS = 15 * 60 * 1000;
const RECOVER_PER_DAY = 3, RECOVER_MAX = 9;
const waDigits = (v) => String(v ?? '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');

const appCsp = (n) =>
  `default-src 'none'; script-src 'nonce-${n}' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; frame-src 'self' https://challenges.cloudflare.com; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`;

const page = (tpl, env, extra = {}) => {
  const n = nonce();
  let out = tpl.replace('{{TOOLS}}', `<script nonce="${n}">${TOOLS}</script>`).replaceAll('{{NONCE}}', n).replaceAll('{{SITEKEY}}', esc(env.TURNSTILE_SITEKEY || '')).replaceAll('{{SUPPORT}}', String(env.SUPPORT_WHATSAPP || '').replace(/\D/g, '')).replaceAll('{{LISTS}}', JSON.stringify(LISTS).replace(/</g, '\\u003c'));
  for (const [k, v] of Object.entries(extra)) out = out.replaceAll(`{{${k}}}`, esc(v));
  return html(out, { csp: appCsp(n) });
};

const readJson = async (request, max = 160 * 1024) => {
  const len = Number(request.headers.get('content-length') || 0);
  if (len > max) return null;
  const text = await request.text();
  if (text.length > max) return null;
  try { return JSON.parse(text); } catch { return null; }
};

const goodPin = (pin) => /^\d{4}$/.test(pin) && !/^(\d)\1{3}$/.test(pin) && !['1234', '4321', '0123', '9876'].includes(pin);

async function uniqueSlug(env, name, area) {
  let base = slugFrom(name);
  if (RESERVED.has(base)) base = `${base}-shop`;
  const town = slugFrom(area || '').slice(0, 9).replace(/-+$/, '');
  const rand = () => randomToken(3).toLowerCase().replace(/[^a-z0-9]/g, 'x');
  // Same name twice: add the town first (lakshmi-pickles-jagtial), numbers only after that.
  const tries = base ? [base, town && `${base}-${town}`, `${base}-2`, town && `${base}-${town}-2`, `${base}-3`, `${base}-${rand()}`].filter(Boolean) : [];
  for (const s of tries) {
    const hit = await env.DB.prepare('SELECT 1 FROM shops WHERE slug = ?').bind(s).first();
    if (!hit) return s;
  }
  return `shop-${rand()}`;
}

async function loadShop(env, slug) {
  if (!/^[a-z0-9-]{3,40}$/.test(slug)) return null;
  return env.DB.prepare('SELECT * FROM shops WHERE slug = ?').bind(slug).first();
}

// Checks the secret edit link and the PIN together. Five wrong tries lock editing for 15 minutes.
async function authorise(env, body) {
  const row = await loadShop(env, String(body?.slug || ''));
  if (!row || row.status !== 'live') return { error: err('not_found', 'ఈ shop దొరకలే', 'Shop not found', 404) };
  const now = Date.now();
  if (row.locked_until > now) {
    const mins = Math.ceil((row.locked_until - now) / 60000);
    return { error: err('locked', `చాలా సార్లు తప్పు PIN. ${mins} నిమిషాలు ఆగి మళ్ళీ try చెయ్యి`, `Too many wrong tries. Try again in ${mins} min`, 429) };
  }
  const tokenOk = same(await sha256(String(body?.token || '')), row.edit_hash);
  const { hash } = await hashPin(String(body?.pin || ''), row.pin_salt);
  if (tokenOk && same(hash, row.pin_hash)) {
    if (row.fails) await env.DB.prepare('UPDATE shops SET fails = 0 WHERE slug = ?').bind(row.slug).run();
    return { row };
  }
  const fails = row.fails + 1;
  if (fails >= 5) await env.DB.prepare('UPDATE shops SET fails = 0, locked_until = ? WHERE slug = ?').bind(now + LOCK_MS, row.slug).run();
  else await env.DB.prepare('UPDATE shops SET fails = ? WHERE slug = ?').bind(fails, row.slug).run();
  return { error: err('bad_pin', 'PIN లేదా edit link తప్పు', 'Wrong PIN or edit link', 403) };
}

const api = {
  async photo(request, env) {
    const ip = await clientKey(request);
    if (!(await allow(env, 'photo:' + ip, LIMITS.photosPerDay))) return err('limit', 'ఇవాళ్టికి photos limit అయిపోయింది', 'Photo limit reached for today', 429);
    const buf = new Uint8Array(await request.arrayBuffer());
    if (buf.length < 100 || buf.length > MAX_PHOTO) return err('size', 'Photo చాలా పెద్దది', 'Photo too large');
    const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isWebp = buf[0] === 0x52 && buf[1] === 0x49 && buf[8] === 0x57 && buf[9] === 0x45;
    if (!isJpg && !isWebp) return err('type', 'Photo మాత్రమే పంపు', 'Only photos are allowed');
    const key = `p/${randomToken(18)}.${isJpg ? 'jpg' : 'webp'}`;
    await env.PHOTOS.put(key, buf, { httpMetadata: { contentType: isJpg ? 'image/jpeg' : 'image/webp', cacheControl: 'public, max-age=31536000, immutable' } });
    return json({ ok: true, key });
  },

  async voice(request, env) {
    const ip = await clientKey(request);
    if (!(await allow(env, 'voice:' + ip, LIMITS.voicePerDay))) return err('limit', 'ఇవాళ్టికి voice limit అయిపోయింది, type చెయ్యి', 'Voice limit reached for today, please type', 429);
    const type = request.headers.get('Content-Type') || '';
    let text = '';
    let known = [];
    if (type.startsWith('audio/')) {
      const buf = new Uint8Array(await request.arrayBuffer());
      if (buf.length < 500 || buf.length > MAX_AUDIO) return err('size', 'Voice చాలా పొడవు, చిన్నగా చెప్పు', 'Recording too long, keep it under a minute');
      try { text = await transcribe(env, buf); } catch (e) { return err('ai', 'Voice అర్థం కాలే, మళ్ళీ చెప్పు', "Couldn't hear that, please try again", 503); }
    } else {
      const body = await readJson(request, 16 * 1024);
      text = String(body?.text || '').trim();
      if (Array.isArray(body?.known)) known = body.known.slice(0, 300).map((x) => String(x).slice(0, 50));
    }
    if (text.length < 2) return err('empty', 'ఏమీ వినిపించలే, మళ్ళీ చెప్పు', "Didn't catch that, please try again");
    let items;
    try { items = await itemsFromText(env, text, known); } catch (e) { return err('ai', 'ఇప్పుడు అర్థం కాలే, మళ్ళీ try చెయ్యి', "Couldn't read that right now, please try again", 503); }
    if (!items.length) return err('none', 'Items అర్థం కాలే, మళ్ళీ చెప్పు', "Couldn't find items, please try again");
    return json({ ok: true, text, items });
  },

  async preview(request, env) {
    const body = await readJson(request);
    const v = validate(body?.data);
    if (!v.ok) return err('field', 'వివరాలు సరిగ్గా లేవు', 'Some details are missing', 400);
    return json({ ok: true, html: renderShop('preview', v.data, { origin: new URL(request.url).origin, preview: true }) });
  },

  async create(request, env) {
    const body = await readJson(request);
    if (!body) return err('bad', 'మళ్ళీ try చెయ్యి', 'Please try again');
    if (!(await verifyTurnstile(env, body.turnstile, request))) return err('human', 'మనిషివేనా? Box tick చెయ్యి', 'Please complete the human check', 403);
    const v = validate(body.data);
    if (!v.ok) return err('field_' + v.field, 'వివరాలు సరిగ్గా లేవు', `Please check: ${v.field}`);
    const bad = blockedWord(v.data);
    if (bad) return err('blocked', 'ఈ పదాలు shop website లో వాడలేం', 'That kind of content is not allowed on shop websites');
    const pin = String(body.pin || '');
    if (!goodPin(pin)) return err('pin', 'PIN 4 అంకెలు, 1111 / 1234 లాంటివి వద్దు', 'PIN must be 4 digits, not too simple');
    const ip = await clientKey(request);
    // The same owner making the same shop again gets their existing link, not a copy.
    const mine = await env.DB.prepare("SELECT slug FROM shops WHERE status = 'live' AND json_extract(data, '$.whatsapp') = ? AND lower(json_extract(data, '$.name')) = lower(?) LIMIT 1")
      .bind(v.data.whatsapp, v.data.name).first();
    if (mine) {
      const link = shopUrl(env, new URL(request.url).origin, mine.slug).replace(/^https:\/\//, '');
      return err('exists', `ఈ shop కి ఇప్పటికే website ఉంది: ${link}`, `You already have this website: ${link}. To change it, use your edit link.`, 409);
    }
    if (!(await allow(env, 'create:' + ip, LIMITS.createsPerDay))) return err('limit', 'ఇవాళ్టికి ఇంకా websites చేయలేవు, రేపు try చెయ్యి', 'Daily limit reached, try tomorrow', 429);
    const slug = await uniqueSlug(env, v.data.name, v.data.area);
    const token = randomToken(24);
    const { hash, salt } = await hashPin(pin);
    const now = Date.now();
    await env.DB.prepare('INSERT INTO shops (slug, data, pin_hash, pin_salt, edit_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(slug, JSON.stringify(v.data), hash, salt, await sha256(token), now, now).run();
    const origin = new URL(request.url).origin;
    const site = shopUrl(env, origin, slug);
    return json({ ok: true, slug, url: site, poster: `${site}/poster`, editUrl: `${appOrigin(env, origin)}/edit/${slug}#k=${token}` });
  },

  async unlock(request, env) {
    const ip = await clientKey(request);
    if (!(await allow(env, 'unlock:' + ip, LIMITS.unlocksPerDay))) return err('limit', 'కొంచెం ఆగి try చెయ్యి', 'Please wait and try again', 429);
    const body = await readJson(request);
    const a = await authorise(env, body);
    if (a.error) return a.error;
    return json({ ok: true, data: JSON.parse(a.row.data) });
  },

  // "I lost my edit link": find my websites by my WhatsApp number (it is shown on the site anyway).
  async find(request, env, origin) {
    const ip = await clientKey(request);
    if (!(await allow(env, 'find:' + ip, LIMITS.findsPerDay))) return err('limit', 'కొంచెం ఆగి try చెయ్యి', 'Please wait and try again', 429);
    const wa = waDigits((await readJson(request))?.whatsapp);
    if (!/^[6-9]\d{9}$/.test(wa)) return err('whatsapp', 'WhatsApp number 10 అంకెలు', 'Enter your 10-digit WhatsApp number');
    const { results } = await env.DB.prepare("SELECT slug, data FROM shops WHERE status = 'live' AND json_extract(data, '$.whatsapp') = ? ORDER BY created_at DESC LIMIT 10").bind(wa).all();
    return json({ ok: true, sites: (results || []).map((r) => { const d = JSON.parse(r.data); return { slug: r.slug, name: d.name, type: d.type, url: shopUrl(env, origin, r.slug) }; }) });
  },

  // Get back in with WhatsApp number + PIN, without the old link. Gives a fresh edit link.
  // The WhatsApp number is public (it's on the order button), so the PIN is the real lock here:
  //  - at most 3 wrong tries a day per site, and 9 wrong tries ever. After that this way in is
  //    switched off for that site; only the owner's edit link (or our support) can open it.
  //    So a stranger guessing has at most a 9-in-10,000 chance, ever.
  //  - these tries are counted apart from the edit-link lock, so a stranger can't lock the
  //    real owner out of editing.
  async recover(request, env, origin) {
    const ip = await clientKey(request);
    if (!(await allow(env, 'recover:' + ip, LIMITS.recoversPerDay))) return err('limit', 'ఇవాళ్టికి చాలు, రేపు try చెయ్యి', 'Too many tries today. Try tomorrow', 429);
    const body = await readJson(request);
    const row = await loadShop(env, String(body?.slug || ''));
    if (!row || row.status !== 'live') return err('not_found', 'ఈ shop దొరకలే', 'Shop not found', 404);
    const kAll = 'recfail:' + row.slug, kDay = 'recday:' + row.slug, day = new Date().toISOString().slice(0, 10);
    const count = async (k, d) => ((await env.DB.prepare('SELECT n FROM hits WHERE k = ? AND day = ?').bind(k, d).first())?.n || 0);
    if ((await count(kAll, 'all')) >= RECOVER_MAX) return err('recovery_off', 'చాలా సార్లు తప్పు PIN వచ్చింది, ఈ దారి మూసేశాం. నీ edit link వాడు, లేదా మాకు WhatsApp చెయ్యి', 'Too many wrong PINs, so this way in is closed for safety. Use your edit link, or WhatsApp us', 423);
    if ((await count(kDay, day)) >= RECOVER_PER_DAY) return err('locked', 'ఇవాళ్టికి చాలు. రేపు try చెయ్యి, లేదా మాకు WhatsApp చెయ్యి', 'Too many wrong tries today. Try tomorrow, or WhatsApp us', 429);
    const d = JSON.parse(row.data);
    const { hash } = await hashPin(String(body?.pin || ''), row.pin_salt);
    if (waDigits(body?.whatsapp) === d.whatsapp && same(hash, row.pin_hash)) {
      const token = randomToken();
      await env.DB.batch([
        env.DB.prepare('UPDATE shops SET edit_hash = ? WHERE slug = ?').bind(await sha256(token), row.slug),
        env.DB.prepare('DELETE FROM hits WHERE k IN (?, ?)').bind(kAll, kDay),
      ]);
      return json({ ok: true, token, data: d, editUrl: `${appOrigin(env, origin)}/edit/${row.slug}#k=${token}` });
    }
    const bump = (k, d2) => env.DB.prepare('INSERT INTO hits (k, day, n) VALUES (?1, ?2, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1').bind(k, d2);
    await env.DB.batch([bump(kAll, 'all'), bump(kDay, day)]);
    return err('bad_pin', 'WhatsApp number లేదా PIN తప్పు', 'Wrong WhatsApp number or PIN', 403);
  },

  // Owner changes their PIN (needs the edit link and the current PIN).
  async pin(request, env) {
    const ip = await clientKey(request);
    if (!(await allow(env, 'unlock:' + ip, LIMITS.unlocksPerDay))) return err('limit', 'కొంచెం ఆగి try చెయ్యి', 'Please wait and try again', 429);
    const body = await readJson(request);
    const newPin = String(body?.newPin || '');
    if (!goodPin(newPin)) return err('pin', 'PIN 4 అంకెలు, 1111 / 1234 లాంటివి వద్దు', 'PIN must be 4 digits, not too simple');
    const a = await authorise(env, body);
    if (a.error) return a.error;
    const { hash, salt } = await hashPin(newPin);
    await env.DB.prepare('UPDATE shops SET pin_hash = ?, pin_salt = ? WHERE slug = ?').bind(hash, salt, a.row.slug).run();
    return json({ ok: true });
  },

  async update(request, env) {
    const ip = await clientKey(request);
    if (!(await allow(env, 'unlock:' + ip, LIMITS.unlocksPerDay))) return err('limit', 'కొంచెం ఆగి try చెయ్యి', 'Please wait and try again', 429);
    const body = await readJson(request);
    const a = await authorise(env, body);
    if (a.error) return a.error;
    const v = validate(body.data);
    if (!v.ok) return err('field_' + v.field, 'వివరాలు సరిగ్గా లేవు', `Please check: ${v.field}`);
    if (blockedWord(v.data)) return err('blocked', 'ఈ పదాలు shop website లో వాడలేం', 'That kind of content is not allowed on shop websites');
    await env.DB.prepare('UPDATE shops SET data = ?, updated_at = ? WHERE slug = ?').bind(JSON.stringify(v.data), Date.now(), a.row.slug).run();
    return json({ ok: true });
  },
};

const mapCsp = (n) => `default-src 'none'; script-src 'nonce-${n}'; img-src 'self' data: ${MAP_IMG}; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`;

async function admin(request, env, path, origin) {
  const auth = request.headers.get('Authorization') || '';
  const ip = await clientKey(request);
  const tok = String(env.ADMIN_TOKEN || '').trim();
  if (!tok || !same(auth.trim(), `Bearer ${tok}`)) {
    // Wrong keys are counted per visitor so the key can't be guessed.
    if (!(await allow(env, 'adminfail:' + ip, LIMITS.adminFailsPerDay))) return json({ ok: false, error: 'limit' }, 429);
    return new Response('Not found', { status: 404 });
  }
  if (path === '/admin/stats' && request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT slug, data, status, created_at FROM shops ORDER BY created_at DESC LIMIT 5000').all();
    const sites = (results || []).map((r) => {
      const d = JSON.parse(r.data);
      const u = shopUrl(env, origin, r.slug);
      const g = d.geo ? dot(r.slug, d, u, { exact: true }) : null;
      return { slug: r.slug, u, n: d.name, t: d.type, tw: d.town || '', w: d.whatsapp, listed: d.listed !== false, status: r.status, c: r.created_at, la: g ? g.la : null, ln: g ? g.ln : null, o: d.geo ? g.o : null };
    });
    const { results: rep } = await env.DB.prepare('SELECT slug, reason, at FROM reports ORDER BY at DESC LIMIT 100').all();
    return json({ ok: true, sites, reports: (rep || []).map((r) => ({ ...r, url: shopUrl(env, origin, r.slug) })) });
  }
  if (path === '/admin/reports' && request.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT slug, reason, at FROM reports ORDER BY at DESC LIMIT 200').all();
    return json({ ok: true, reports: results });
  }
  if (path === '/admin/takedown' && request.method === 'POST') {
    const body = await readJson(request);
    const status = body?.restore ? 'live' : 'down';
    await env.DB.prepare('UPDATE shops SET status = ? WHERE slug = ?').bind(status, String(body?.slug || '')).run();
    return json({ ok: true, status });
  }
  // Owner is stuck (lost link and PIN): make a fresh edit link and a temporary PIN.
  // The dashboard sends them only to the shop's own registered WhatsApp number.
  if (path === '/admin/reset' && request.method === 'POST') {
    const row = await loadShop(env, String((await readJson(request))?.slug || ''));
    if (!row) return json({ ok: false }, 404);
    let pin; do { pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, '0'); } while (!goodPin(pin));
    const token = randomToken();
    const { hash, salt } = await hashPin(pin);
    await env.DB.batch([
      env.DB.prepare('UPDATE shops SET edit_hash = ?, pin_hash = ?, pin_salt = ?, fails = 0, locked_until = 0 WHERE slug = ?').bind(await sha256(token), hash, salt, row.slug),
      env.DB.prepare('DELETE FROM hits WHERE k IN (?, ?)').bind('recfail:' + row.slug, 'recday:' + row.slug),
    ]);
    const d = JSON.parse(row.data);
    return json({ ok: true, whatsapp: d.whatsapp, name: d.name, pin, editUrl: `${appOrigin(env, origin)}/edit/${row.slug}#k=${token}` });
  }
  return new Response('Not found', { status: 404 });
}

async function shopPage(env, slug, poster, site, extra = '') {
  const row = await loadShop(env, slug);
  if (!row) return html(simplePage('Not found', 'ఈ shop దొరకలే', 'This shop does not exist.'), { status: 404, csp: SHOP_CSP });
  if (row.status !== 'live') return html(simplePage('Unavailable', 'ఈ page ఇప్పుడు అందుబాటులో లేదు', 'This page is not available.', 410), { status: 410, csp: SHOP_CSP });
  const data = JSON.parse(row.data);
  if (poster) return html(renderPoster(row.slug, data, site), { csp: SHOP_CSP });
  if (extra === 'status.svg') {
    const ist = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
    const offerOn = !!(data.offer && data.offer.text && (!data.offer.until || data.offer.until >= ist));
    return new Response(statusSvg({ areas: [], items: [], ...data }, new URL(site).host + new URL(site).pathname.replace(/\/$/, ''), offerOn), { headers: securityHeaders({ 'Content-Type': 'image/svg+xml; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'", 'Cache-Control': 'no-cache' }) });
  }
  if (extra === 'status') {
    const n = nonce();
    return html(statusPage(data, `${site.replace(/\/$/, '')}/status.svg`.replace(/^https?:\/\/[^/]+/, ''), n), { csp: `default-src 'none'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'nonce-${n}'; base-uri 'none'; frame-ancestors 'none'`, cache: 'no-cache' });
  }
  const n = nonce();
  const home = env.BASE_DOMAIN && env.DOMAIN_LIVE === '1' ? `https://sites.${env.BASE_DOMAIN}/` : '/';
  return html(renderShop(row.slug, data, { origin: new URL(site).origin, nonce: n, home }), { csp: shopCsp(n), cache: 'no-cache' });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method === 'HEAD' ? 'GET' : request.method;
    let m0;
    try {
      // Links on an older domain move to the same address on the current one.
      for (const old of String(env.OLD_DOMAINS || '').split(',').map((x) => x.trim()).filter(Boolean)) {
        if (env.BASE_DOMAIN && url.hostname.endsWith('.' + old)) {
          return redirect(`https://${url.hostname.slice(0, -old.length - 1)}.${env.BASE_DOMAIN}${path}${url.search}`, method === 'GET' ? 301 : 308);
        }
      }
      // A shop on its own subdomain, e.g. lakshmi-pickles.annamboxtechnologies.com
      const base = env.BASE_DOMAIN || '';
      const sub = base && url.hostname.endsWith('.' + base) ? url.hostname.slice(0, -base.length - 1) : '';
      if (sub && sub !== 'sites') {
        if (RESERVED.has(sub) || !/^[a-z0-9-]{3,40}$/.test(sub)) return html(simplePage('Not found', 'ఈ page లేదు', 'Page not found.'), { status: 404, csp: SHOP_CSP });
        if (method === 'GET' && (path === '/' || path === '/poster' || path === '/status' || path === '/status.svg')) return shopPage(env, sub, path === '/poster', `https://${sub}.${base}`, path.slice(1));
        if (method === 'GET' && path.startsWith('/s/')) return redirect(`https://${sub}.${base}/`);
        if (method === 'GET' && (path === '/edit' || path === '/edit/')) return redirect(`https://sites.${base}/edit/${sub}`);
        const ok = path.startsWith('/fonts/') || path.startsWith('/p/') || path.startsWith('/r/') || path === '/favicon.ico';
        if (!ok) return redirect(`https://sites.${base}${path}`);
      }
      // Once the domain is live, old links move to the new addresses.
      if (domainLive(env) && method === 'GET' && !sub && url.hostname !== base) {
        let r;
        if ((r = path.match(/^\/s\/([a-z0-9-]{3,40})(\/poster)?\/?$/))) return redirect(`https://${r[1]}.${base}/${r[2] ? 'poster' : ''}`);
        if (path === '/' || path === '/new' || path === '/edit' || path.startsWith('/edit/')) return redirect(`https://sites.${base}${path}`);
      }
      if (sub === 'sites' && method === 'GET' && (m0 = path.match(/^\/s\/([a-z0-9-]{3,40})(\/poster)?\/?$/))) return redirect(`https://${m0[1]}.${base}/${m0[2] ? 'poster' : ''}`);
      if (method === 'GET' && path === '/new') return page(BUILDER, env);
      if (method === 'GET' && path === '/') {
        const [{ results: rec }, { results: tw }, cnt] = await Promise.all([
          env.DB.prepare("SELECT slug, data FROM shops WHERE status = 'live' AND json_extract(data, '$.listed') = 1 ORDER BY created_at DESC LIMIT 6").all(),
          env.DB.prepare("SELECT json_extract(data, '$.town') AS tw, COUNT(*) AS n FROM shops WHERE status = 'live' AND json_extract(data, '$.listed') = 1 AND json_extract(data, '$.town') != '' GROUP BY tw ORDER BY n DESC LIMIT 20").all(),
          env.DB.prepare("SELECT COUNT(*) AS n FROM shops WHERE status = 'live'").first(),
        ]);
        const recent = (rec || []).map((r) => { const d = JSON.parse(r.data); return { u: shopUrl(env, url.origin, r.slug), n: d.name, t: d.type, tw: d.town || '' }; });
        const n = nonce();
        return html(renderHome({ nonce: n, count: (cnt && cnt.n) || 0, towns: (tw || []).map((r) => r.tw).filter(Boolean), recent, support: String(env.SUPPORT_WHATSAPP || '').replace(/\D/g, ''), email: env.SUPPORT_EMAIL || 'support@annamboxtechnologies.com', mapUrl: '/map' }), { csp: mapCsp(n), cache: 'public, max-age=60' });
      }
      if (method === 'GET' && path === '/app.css') return new Response(CSS, { headers: securityHeaders({ 'Content-Type': 'text/css; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }) });
      if (method === 'GET' && path === '/health') return json({ ok: true });
      if (method === 'GET' && path.startsWith('/fonts/')) { const r = await env.ASSETS.fetch(request); const out = new Response(r.body, r); out.headers.set('Cache-Control', 'public, max-age=31536000, immutable'); out.headers.set('Access-Control-Allow-Origin', '*'); return out; }
      if (method === 'GET' && path === '/favicon.ico') return new Response(null, { status: 204 });

      let m;
      if (method === 'GET' && (m = path.match(/^\/s\/([a-z0-9-]{3,40})(\/poster|\/status|\/status\.svg)?\/?$/))) return shopPage(env, m[1], m[2] === '/poster', `${url.origin}/s/${m[1]}`, (m[2] || '').slice(1));
      if (method === 'GET' && (path === '/map' || path === '/map/')) {
        const { results } = await env.DB.prepare("SELECT slug, data FROM shops WHERE status = 'live' AND json_extract(data, '$.listed') = 1 AND json_extract(data, '$.geo.lat') IS NOT NULL ORDER BY updated_at DESC LIMIT 5000").all();
        const dots = (results || []).map((r) => { const d = JSON.parse(r.data); return dot(r.slug, d, shopUrl(env, url.origin, r.slug)); });
        const n = nonce();
        return html(renderMap(dots, { nonce: n, home: appOrigin(env, url.origin) + '/', total: dots.length }), { csp: mapCsp(n), cache: 'public, max-age=120' });
      }
      if (method === 'GET' && (path === '/admin' || path === '/dashboard')) { const n = nonce(); return html(renderAdmin({ nonce: n }), { csp: mapCsp(n), headers: { 'X-Robots-Tag': 'noindex' } }); }
      if (method === 'GET' && path === '/media/launch.mp4') { const r = await env.ASSETS.fetch(request); const out = new Response(r.body, r); out.headers.set('Cache-Control', 'public, max-age=86400'); return out; }
      if (method === 'GET' && path.startsWith('/leaflet/')) { const r = await env.ASSETS.fetch(request); const out = new Response(r.body, r); out.headers.set('Cache-Control', 'public, max-age=604800'); return out; }
      if (method === 'GET' && (m = path.match(/^\/town\/([a-z0-9-]{2,30})\/?$/))) {
        const { results } = await env.DB.prepare("SELECT slug, data FROM shops WHERE status = 'live' AND json_extract(data, '$.town') = ? AND json_extract(data, '$.listed') = 1 ORDER BY updated_at DESC LIMIT 500").bind(m[1]).all();
        const shops = (results || []).map((r) => ({ slug: r.slug, d: JSON.parse(r.data) }));
        const t = (url.searchParams.get('t') || '').replace(/[^a-z]/g, '').slice(0, 20);
        const siteUrl = (slug) => (slug ? shopUrl(env, url.origin, slug) : appOrigin(env, url.origin) + '/');
        const n = nonce();
        return html(renderTown(m[1], shops, { siteUrl, filter: t, nonce: n }), { csp: shopCsp(n), cache: 'public, max-age=300' });
      }
      if (method === 'GET' && (m = path.match(/^\/edit\/([a-z0-9-]{3,40})$/))) return page(EDITOR, env, { SLUG: m[1] });
      if (method === 'GET' && (path === '/edit' || path === '/edit/' || path === '/find')) return page(EDITOR, env, { SLUG: '' });
      if (method === 'GET' && (m = path.match(/^\/(p\/[A-Za-z0-9_-]{16,40}\.(jpg|webp))$/))) {
        const obj = await env.PHOTOS.get(m[1]);
        if (!obj) return new Response('Not found', { status: 404 });
        return new Response(obj.body, { headers: securityHeaders({ 'Content-Type': obj.httpMetadata?.contentType || 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' }) });
      }
      if (method === 'POST' && (m = path.match(/^\/r\/([a-z0-9-]{3,40})$/))) {
        const ip = await clientKey(request);
        if (await allow(env, 'report:' + ip, LIMITS.reportsPerDay)) {
          await env.DB.prepare('INSERT INTO reports (slug, reason, at) VALUES (?, ?, ?)').bind(m[1], 'page report', Date.now()).run();
        }
        return html(simplePage('Thanks', 'Thanks! మేము చూస్తాం', 'Thank you, we will check this page.', 200), { csp: SHOP_CSP });
      }
      if (path.startsWith('/admin/')) return admin(request, env, path, url.origin);
      if (method === 'POST' && path.startsWith('/api/')) {
        if (request.headers.get('Origin') && request.headers.get('Origin') !== url.origin) return err('origin', 'అనుమతి లేదు', 'Not allowed', 403);
        const fn = { '/api/voice': api.voice, '/api/photo': api.photo, '/api/preview': api.preview, '/api/sites': api.create, '/api/unlock': api.unlock, '/api/update': api.update, '/api/find': api.find, '/api/recover': api.recover, '/api/pin': api.pin }[path];
        if (fn) return fn(request, env, url.origin);
      }
      return html(simplePage('Not found', 'ఈ page లేదు', 'Page not found.'), { status: 404, csp: SHOP_CSP });
    } catch (e) {
      console.error(e);
      return err('server', 'ఏదో తప్పు జరిగింది, మళ్ళీ try చెయ్యి', 'Something went wrong, please try again', 500);
    }
  },
};
