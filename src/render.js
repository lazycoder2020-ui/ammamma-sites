import { esc } from './lib.js';
import qrcode from 'qrcode-generator';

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

export { renderShop } from './page.js';

export function renderPoster(slug, d, site) {
  const url = site;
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
