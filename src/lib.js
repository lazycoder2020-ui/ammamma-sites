// Small helpers shared by the Worker. No dependencies.

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const enc = new TextEncoder();

export const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export const randomToken = (bytes = 24) => b64url(crypto.getRandomValues(new Uint8Array(bytes)));

export const sha256 = async (text) => b64url(await crypto.subtle.digest('SHA-256', enc.encode(text)));

export async function hashPin(pin, saltB64) {
  const salt = saltB64 ? Uint8Array.from(atob(saltB64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256);
  return { hash: b64url(bits), salt: b64url(salt) };
}

// Constant-time string compare.
export function same(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export const nonce = () => randomToken(16);

export function securityHeaders(extra = {}) {
  return {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'SAMEORIGIN',
    'Permissions-Policy': 'camera=(), microphone=(self), geolocation=(self)',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    ...extra,
  };
}

export function html(body, { status = 200, csp, cache = 'no-store', headers = {} } = {}) {
  return new Response(body, {
    status,
    headers: securityHeaders({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': cache,
      ...(csp ? { 'Content-Security-Policy': csp } : {}),
      ...headers,
    }),
  });
}

export const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: securityHeaders({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }),
  });

export const err = (code, te, en, status = 400) => json({ ok: false, code, te, en }, status);

export const today = () => new Date().toISOString().slice(0, 10);

// Counts an action per key per day; returns false once the limit is passed.
export async function allow(env, key, limit) {
  const day = today();
  const row = await env.DB.prepare(
    'INSERT INTO hits (k, day, n) VALUES (?1, ?2, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1 RETURNING n'
  ).bind(key, day).first();
  return (row?.n ?? 1) <= limit;
}

export async function clientKey(request) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  return sha256('ip:' + ip);
}

export async function verifyTurnstile(env, token, request) {
  if (!env.TURNSTILE_SECRET) return true; // human check is off until a secret is set
  if (!token) return false;
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET);
  form.append('response', token);
  form.append('remoteip', request.headers.get('CF-Connecting-IP') || '');
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  const out = await r.json().catch(() => ({}));
  return out.success === true;
}
