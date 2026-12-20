// The landing page at sites.<domain>/ — what every visitor sees first. The builder itself lives at /new.
import { esc } from './lib.js';
import { TYPES } from './shop.js';
import { PALETTES, heroArt } from './art.js';

const title = (s) => String(s || '').split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
// A Telugu line that English-only visitors don't see.
const t = (te) => `<span class="t">${te}</span>`;

const ICON = {
  wa: 'M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z',
  upi: 'M3 7h18v10H3zM3 11h18M7 15h3',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  lang: 'M4 5h9M8.5 3v2M6 5c0 4 3 7 6 8M11 5c0 4-3 8-7 10M13 21l4-10 4 10M14.5 17h5',
  status: 'M7 2h10v20H7zM10 18h4M9 7h6M9 10h6M9 13h4',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18h2v2M18 18h2v2',
  map: 'M9 4l-6 2v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  ear: 'M6 10a6 6 0 1 1 12 0c0 3-2 4-3 5s-1 4-4 4M9 10a3 3 0 1 1 6 0',
  lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',
  pen: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3',
  basket: 'M4 9h16l-2 11H6zM9 9l3-5 3 5',
};
const ic = (k, c = 'currentColor') => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

// Little phone showing a real-looking site for one trade. Three of these cross-fade in the hero.
function mock(type, name, alt, line, items, offer, i) {
  const p = PALETTES[type] || PALETTES.other;
  return `<div class="mock m${i}" style="--h:${p.hero};--a:${p.accent};--c:${p.cream}" aria-hidden="true">
<div class="mstrip"><span>WhatsApp order · ${esc(TYPES[type].en)} · Jagtial · WhatsApp order · ${esc(TYPES[type].en)} ·</span></div>
<div class="mhead"><b>${esc(name[0])}</b><div><strong>${esc(name)}</strong><small>${esc(TYPES[type].en)} · Jagtial</small></div></div>
${offer ? `<div class="moff">🏷 ${esc(offer)}</div>` : ''}
<div class="mhero"><small>${esc(TYPES[type].en.toUpperCase())}</small><h4>${esc(line[0])}<br><i>${esc(line[1])}</i></h4><div class="malt">${esc(alt)}</div><div class="mart">${heroArt(type, p)}</div></div>
<div class="mlist">${items.map(([n, pr]) => `<div><span>${esc(n)}</span><b>${esc(pr)}</b></div>`).join('')}</div>
<div class="mbar"><span>Your order</span><em>Send</em></div></div>`;
}

export function renderHome({ nonce, count, towns, recent, support, email = 'support@annamboxtechnologies.com', mapUrl }) {
  const shopsT = Object.entries(TYPES).filter(([k, v]) => v.kind === 'shop' && k !== 'other');
  const svcT = Object.entries(TYPES).filter(([k, v]) => v.kind === 'service' && k !== 'service');
  const tile = ([k, v]) => { const p = PALETTES[k] || PALETTES.other; return `<a class="trade" href="/new?t=${k}" style="--h:${p.hero};--a:${p.accent}"><span class="dot"></span><b>${esc(v.en)}</b>${t(esc(v.te))}</a>`; };
  const feat = [
    ['wa', 'Orders on WhatsApp', 'ఆర్డర్ నేరుగా నీ WhatsApp కి', 'Customers tap items, the full order with total lands in your chat.'],
    ['upi', 'UPI pay, straight to you', 'పైసలు నేరుగా నీకే', 'GPay, PhonePe, Paytm. We never touch the money.'],
    ['mic', 'Just speak your prices', 'మాట్లాడితే చాలు', '“Avakaya kilo 180” — and it’s on your list.'],
    ['lang', 'Telugu, Hindi, English', 'నీ భాషలో', 'Your website in the language your customers read.'],
    ['clock', 'Open or closed, by itself', 'Open / Closed తానే చెప్తది', 'Set your hours once. The site always tells the truth.'],
    ['status', 'WhatsApp status picture', 'Status photo రెడీ', 'Prices, offer and link in one picture. Updates when prices do.'],
    ['map', 'On the town map', 'ఊరి map లో నువ్వు', 'People nearby find you, and see who’s open right now.'],
    ['qr', 'QR poster for your counter', 'Counter కి QR poster', 'Print it. Customers scan and order next time from home.'],
    ['ear', 'Reads itself aloud', 'గట్టిగా చదివి వినిపిస్తది', 'For customers who can’t read, one tap and it speaks.'],
    ['lock', 'Safe by design', 'Hack చేయలేరు', 'No passwords to steal. Your edit link and PIN are yours alone.'],
  ];
  const faq = [
    ['Is it really free?', 'నిజంగా free నా?', 'Yes. No fee, no trial, no “premium”. Ammamma Sites is made by Annambox Technologies so every small business can be online.'],
    ['Do I need a login or an app?', 'Login, app కావాలా?', 'No. Just your phone’s browser. You get a private edit link and a 4-digit PIN instead of a password.'],
    ['How do I change prices later?', 'Prices ఎలా మార్చాలి?', 'Open your edit link, or tap “My website” at the top of this page, type your WhatsApp number and PIN. Change anything, it’s live instantly.'],
    ['I forgot my website link. Where is it?', 'నా website link మర్చిపోయా', 'Tap “My website” at the top of this page and type your WhatsApp number. Your website shows up.'],
    ['Who gets the money?', 'డబ్బు ఎవరికి?', 'You do. Customers pay your UPI ID directly, or cash when they collect. We never handle payments.'],
    ['I do a service, not a shop. Can I use it?', 'Shop లేదు, service చేస్తా', 'Yes — electricians, tailors, tutors, drivers, beauty parlours, repairs, rentals. Customers book you on WhatsApp.'],
    ['What if I get stuck?', 'అర్థం కాకపోతే?', `WhatsApp us or email ${email} and a real person helps you finish.`],
  ];
  const recentHtml = recent.length
    ? `<div class="recent">${recent.map((r) => { const p = PALETTES[r.t] || PALETTES.other; return `<a class="rc" href="${esc(r.u)}"><span class="rm" style="background:${p.hero}">${esc((r.n.trim()[0] || '·').toUpperCase())}</span><span><b>${esc(r.n)}</b><small>${esc((TYPES[r.t] || TYPES.other).en)}${r.tw ? ' · ' + esc(title(r.tw)) : ''}</small></span><i>→</i></a>`; }).join('')}</div>`
    : `<p class="first">${t('నీ ఊర్లో మొదటి website నీదే అవ్వొచ్చు. · ')}Be the first website in your town.</p>`;
  const wa = support ? `https://wa.me/${support}?text=${encodeURIComponent('Hi, I need help with Ammamma Sites')}` : '';

  return `<!doctype html><html lang="te"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Ammamma Sites · Free website for your shop in 2 minutes</title>
<meta name="description" content="Make a free website for your shop or service in 2 minutes from your phone. WhatsApp orders, UPI pay, Telugu, Hindi and English. No login.">
<meta property="og:title" content="Ammamma Sites · Your shop website in 2 minutes, free"><meta property="og:description" content="WhatsApp orders, UPI pay, Telugu · Hindi · English. No login. Just your phone.">
<meta name="theme-color" content="#18201A"><link rel="stylesheet" href="/fonts/fonts.css">
<style>
:root{--ink:#18201A;--cream:#F6F2EA;--paper:#FFFDF8;--gold:#F2B33D;--muted:#5F6A5A;--line:#E4DDCF}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--cream);color:var(--ink);font:17px/1.5 'Anek Telugu',system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit}.f{font-family:'Fraunces',Georgia,serif}.t{display:inline}html.en .t{display:none}
.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
.strip{background:var(--ink);color:var(--cream);height:34px;overflow:hidden;display:flex;align-items:center;font-size:13px;font-weight:600;letter-spacing:.03em}
.strip span{white-space:nowrap;animation:mq 38s linear infinite;padding-left:20px}.strip i{color:var(--gold);font-style:normal;margin:0 12px}
@keyframes mq{to{transform:translateX(-50%)}}
header{display:flex;align-items:center;gap:10px;padding:14px 0}
.logo{display:flex;align-items:center;gap:10px;text-decoration:none;font:600 21px 'Fraunces',serif;letter-spacing:-.01em}.logo i{color:#B5791A}
.logo span{width:38px;height:38px;border-radius:12px;background:var(--ink);display:grid;place-items:center}
.mine{margin-left:auto;font-weight:700;font-size:14px;text-decoration:none;padding:8px 4px}.lang{border:1px solid var(--line);background:var(--paper);border-radius:999px;padding:8px 14px;font:600 14px inherit;font-family:inherit;cursor:pointer;color:var(--ink)}
.hero{display:grid;gap:28px;padding:18px 0 40px;align-items:center}
@media(min-width:900px){.hero{grid-template-columns:1.1fr .9fr;padding:40px 0 70px}}
.live{display:inline-flex;align-items:center;gap:8px;background:var(--paper);border:1px solid var(--line);border-radius:999px;padding:7px 14px 7px 12px;font-size:14px;font-weight:700}
.live:before{content:"";width:9px;height:9px;border-radius:50%;background:#2F9E5B;box-shadow:0 0 0 0 rgba(47,158,91,.5);animation:pl 1.8s infinite}
@keyframes pl{70%{box-shadow:0 0 0 9px rgba(47,158,91,0)}100%{box-shadow:0 0 0 0 rgba(47,158,91,0)}}
h1{font:600 clamp(44px,11vw,78px)/.98 'Fraunces',serif;letter-spacing:-.035em;margin:18px 0 0}
h1 em{color:#B5791A;font-style:italic;font-weight:500}
.h1t{display:block;font:600 clamp(26px,6.5vw,38px)/1.25 'Anek Telugu',sans-serif;letter-spacing:0;margin-bottom:6px;color:#3a3f36}
.lead{font-size:19px;color:var(--muted);max-width:520px;margin:16px 0 0}
.ctas{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;text-align:center;line-height:1.2;height:60px;padding:0 26px;border-radius:999px;font-weight:700;font-size:18px;text-decoration:none;transition:transform .15s}
.btn:active{transform:scale(.98)}.btn.pri{background:var(--ink);color:var(--cream);box-shadow:0 14px 30px rgba(24,32,26,.25)}
.btn.pri .ar{width:30px;height:30px;border-radius:50%;background:var(--gold);color:var(--ink);display:grid;place-items:center;font-size:18px}
.btn.sec{background:var(--paper);border:1px solid var(--line)}
@media(max-width:520px){.btn{width:100%}}
.trust{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:16px;font-size:14px;color:var(--muted);font-weight:600}.trust b{color:#2F9E5B}
.cont{display:none;margin-top:14px;background:#FFF1CF;border:1px solid #F0D58E;border-radius:16px;padding:12px 16px;font-weight:600;text-decoration:none}.cont.on{display:flex;gap:8px;align-items:center}
/* phone */
.stage{position:relative;display:flex;justify-content:center;padding:10px 0 20px}
.stage:before{content:"";position:absolute;width:340px;height:340px;border-radius:50%;background:radial-gradient(circle,#F2B33D55,transparent 70%);top:40px}
.phone{position:relative;width:290px;height:590px;border-radius:44px;background:#0F1410;padding:10px;box-shadow:0 40px 80px rgba(24,32,26,.35),inset 0 0 0 2px #2b332d;transform:rotate(-3deg)}
.screen{position:relative;width:100%;height:100%;border-radius:35px;overflow:hidden;background:#fff}
.mock{position:absolute;inset:0;background:var(--c);opacity:0;animation:fade 12s infinite;font-family:'Anek Telugu',sans-serif}
.m0{animation-delay:0s}.m1{animation-delay:4s}.m2{animation-delay:8s}
@keyframes fade{0%{opacity:0}4%{opacity:1}31%{opacity:1}36%{opacity:0}100%{opacity:0}}
.mstrip{background:#18201A;color:#F6F2EA;font-size:8px;height:18px;display:flex;align-items:center;overflow:hidden;white-space:nowrap;padding:0 8px}
.mhead{display:flex;gap:7px;align-items:center;padding:8px 10px}.mhead b{width:24px;height:24px;border-radius:50%;background:var(--h);color:#fff;display:grid;place-items:center;font:600 12px Fraunces,serif}
.mhead strong{display:block;font:600 12px/1.1 Fraunces,serif}.mhead small{font-size:8px;color:#6b6358}
.moff{margin:0 10px 6px;background:var(--a);border-radius:9px;font-size:9px;font-weight:700;padding:5px 8px}
.mhero{margin:0 8px;background:var(--h);border-radius:16px;color:#fff;padding:12px 12px 0;height:262px;overflow:hidden;position:relative}
.mhero small{font-size:7px;letter-spacing:.14em;color:var(--a);font-weight:700}.mhero h4{margin:4px 0 0;font:600 22px/1.02 Fraunces,serif;letter-spacing:-.02em}.mhero h4 i{color:var(--a);font-weight:500}
.malt{font-size:11px;opacity:.9;margin-top:4px}
.mart{position:absolute;left:4px;top:118px;width:366px;height:290px;transform:scale(.68);transform-origin:0 0}.mart .hx{position:absolute}
.mlist{margin:8px 10px;background:#fff;border-radius:12px;padding:4px 10px}.mlist div{display:flex;justify-content:space-between;font-size:10px;padding:5px 0;border-bottom:1px dashed #e8e0d0}.mlist div:last-child{border:0}
.mbar{position:absolute;left:8px;right:8px;bottom:8px;background:#18201A;color:#fff;border-radius:999px;display:flex;align-items:center;justify-content:space-between;padding:6px 6px 6px 12px;font-size:10px}.mbar em{font-style:normal;background:#25A55F;border-radius:999px;padding:5px 12px;font-weight:700}
.toast{position:absolute;background:var(--paper);border-radius:18px;padding:10px 14px;box-shadow:0 16px 36px rgba(24,32,26,.2);font-size:13px;font-weight:700;display:flex;gap:10px;align-items:center;white-space:nowrap}
.toast small{display:block;font-weight:500;color:var(--muted);font-size:11px}
.toast .i{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;color:#fff}
.t1{left:calc(50% - 205px);top:120px;animation:bob 5s ease-in-out infinite}.t2{right:calc(50% - 200px);bottom:90px;animation:bob 5s ease-in-out 1.6s infinite}
@media(max-width:480px){.t1{left:2px}.t2{right:2px}}
@keyframes bob{50%{transform:translateY(-10px)}}
/* sections */
section{padding:56px 0}section.wrap{padding:44px 20px}
.eyebrow{font-size:13px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#B5791A}
h2{font:600 clamp(34px,8vw,54px)/1.02 'Fraunces',serif;letter-spacing:-.03em;margin:8px 0 0}h2 em{font-style:italic;font-weight:500;color:#B5791A}
.h2t{display:block;font:600 22px/1.3 'Anek Telugu',sans-serif;color:#3a3f36;letter-spacing:0;margin-top:8px}
.price{background:var(--ink);color:var(--cream);border-radius:36px;padding:34px 26px;display:grid;gap:18px;position:relative;overflow:hidden}
@media(min-width:800px){.price{grid-template-columns:1fr 1fr;align-items:center;padding:50px}}
.price h2 em{color:var(--gold)}
.vs{display:grid;grid-template-columns:1fr 1fr;gap:10px}.vs div{border-radius:22px;padding:18px}.vs .them{background:rgba(246,242,234,.08)}.vs .us{background:var(--gold);color:var(--ink)}
.vs small{font-size:13px;font-weight:700;opacity:.75}.vs b{display:block;font:600 clamp(28px,8vw,40px)/1.05 Fraunces,serif;margin:6px 0}.vs .them b{text-decoration:line-through;text-decoration-color:#E0523E;text-decoration-thickness:3px}.vs span{font-size:13px;opacity:.8}
.grid{display:grid;gap:10px;margin-top:22px;grid-template-columns:repeat(2,1fr)}
@media(min-width:800px){.grid{grid-template-columns:repeat(4,1fr)}}
.trade{position:relative;display:flex;flex-direction:column;gap:2px;padding:16px 16px 16px 16px;border-radius:22px;background:var(--paper);border:1px solid var(--line);text-decoration:none;overflow:hidden;transition:transform .15s}
.trade:active{transform:scale(.98)}.trade .dot{width:30px;height:30px;border-radius:10px;background:var(--h);margin-bottom:8px;box-shadow:inset 0 0 0 7px var(--h),inset 0 0 0 30px var(--a)}
.trade b{font-size:17px;line-height:1.15}.trade .t{font-size:14px;color:var(--muted)}
.grp{margin-top:26px;font-weight:700;font-size:15px;color:var(--muted)}
.steps{display:grid;gap:12px;margin-top:24px}@media(min-width:800px){.steps{grid-template-columns:repeat(3,1fr)}}
.step{background:var(--paper);border:1px solid var(--line);border-radius:28px;padding:24px}
.step .n{font:500 italic 56px/1 Fraunces,serif;color:#B5791A}.step h3{font:600 24px/1.15 Fraunces,serif;margin:10px 0 4px;letter-spacing:-.01em}.step p{margin:0;color:var(--muted)}
.feats{display:grid;gap:10px;margin-top:24px}@media(min-width:700px){.feats{grid-template-columns:1fr 1fr}}@media(min-width:1000px){.feats{grid-template-columns:repeat(3,1fr)}}
.feat{display:flex;gap:14px;background:var(--paper);border:1px solid var(--line);border-radius:24px;padding:18px}
.feat .ib{flex:none;width:46px;height:46px;border-radius:15px;background:var(--ink);color:var(--gold);display:grid;place-items:center}
.feat h3{margin:0;font-size:18px;line-height:1.2}.feat .t{display:block;font-size:14px;color:#B5791A;font-weight:600}html.en .feat .t{display:none}.feat p{margin:3px 0 0;color:var(--muted);font-size:15px;line-height:1.4}
.livebox{background:var(--paper);border:1px solid var(--line);border-radius:36px;padding:26px;display:grid;gap:20px}
@media(min-width:900px){.livebox{grid-template-columns:.9fr 1.1fr;padding:40px}}
.big{font:600 74px/1 Fraunces,serif;letter-spacing:-.04em}.big small{font:600 16px 'Anek Telugu',sans-serif;color:var(--muted);letter-spacing:0;display:block;margin-top:6px}
.towns{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0}.towns a{background:var(--cream);border-radius:999px;padding:7px 13px;font-size:14px;font-weight:600;text-decoration:none}
.recent{display:grid;gap:8px}.rc{display:flex;align-items:center;gap:12px;background:var(--cream);border-radius:18px;padding:10px 14px;text-decoration:none}
.rm{flex:none;width:40px;height:40px;border-radius:13px;color:#fff;display:grid;place-items:center;font:600 18px Fraunces,serif}.rc b{display:block;line-height:1.15}.rc small{color:var(--muted);font-size:13px}.rc i{margin-left:auto;font-style:normal;color:var(--muted)}
.first{font-size:18px;font-weight:600;margin:0}
.faq details{background:var(--paper);border:1px solid var(--line);border-radius:22px;padding:4px 20px;margin-top:10px}
.faq summary{list-style:none;cursor:pointer;padding:16px 0;font-weight:700;font-size:18px;display:flex;justify-content:space-between;gap:12px}.faq summary::-webkit-details-marker{display:none}
.faq summary:after{content:"+";font:400 28px/1 Fraunces,serif;color:#B5791A;transition:transform .2s}.faq details[open] summary:after{transform:rotate(45deg)}
.faq summary .t{display:block;font-size:14px;color:var(--muted);font-weight:600}html.en .faq summary .t{display:none}.faq p{margin:0 0 18px;color:var(--muted)}
.end{background:var(--ink);color:var(--cream);border-radius:36px;padding:40px 26px;text-align:center}
.end h2 em{color:var(--gold)}.end .btn.pri{background:var(--gold);color:var(--ink)}.end .btn.pri .ar{background:var(--ink);color:var(--gold)}
.end .ctas{justify-content:center}.end p{color:rgba(246,242,234,.75)}
.edit{display:flex;flex-wrap:wrap;gap:6px 16px;justify-content:center;margin-top:18px;font-size:15px}.edit a{color:var(--gold);font-weight:700}
footer{padding:36px 0 120px;color:var(--muted);font-size:14px;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center}footer a{text-decoration:none;font-weight:600}footer .logo{font-size:17px;margin-right:auto}
.sticky{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:50;transform:translateY(160%);transition:transform .3s cubic-bezier(.2,.8,.2,1);max-width:520px;margin:0 auto}
.sticky.on{transform:none}.sticky .btn{width:100%;height:58px}
.rv{opacity:0;transform:translateY(18px);transition:opacity .6s,transform .6s}.rv.in{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.mock.m0{opacity:1}.rv{opacity:1;transform:none}}
</style></head><body>
<div class="strip" aria-hidden="true"><span>${Array(2).fill('Free forever<i>✦</i>WhatsApp orders<i>✦</i>UPI pay<i>✦</i>తెలుగు · हिंदी · English<i>✦</i>Live town map<i>✦</i>No login<i>✦</i>Shops &amp; services<i>✦</i>').join('')}</span></div>
<div class="wrap">
<header><a class="logo" href="/"><span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F2B33D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-7 9 7M5 9v11h14V9M10 20v-6h4v6"/></svg></span>Ammamma <i>Sites</i></a>
<a class="mine" href="/edit">${t('నా website · ')}My website</a><button class="lang" id="lang" type="button">English</button></header>

<div class="hero">
  <div>
    <span class="live">${count > 0 ? `${count} website${count === 1 ? '' : 's'} live` : 'Live now'}</span>
    <h1>${t('<span class="h1t">నీ shop కి website.</span>')}Your shop, online. <em>In 2 minutes.</em></h1>
    <p class="lead">${t('నీ ధరలు చూసి, WhatsApp లో order చేసి, UPI లో pay చేస్తరు. ')}Customers see your prices, order on WhatsApp and pay you by UPI.</p>
    <div class="ctas"><a class="btn pri" href="/new"><span>${t('Website చెయ్యి · ')}Make my website</span> <span class="ar">→</span></a><a class="btn sec" href="${esc(mapUrl)}"><span>🗺 ${t('ఊరి map · ')}See the live map</span></a></div>
    <a class="cont" id="cont" href="/new">✏️ <span id="contt">Continue your website</span> →</a>
    <div class="trust"><span><b>✓</b> Free forever</span><span><b>✓</b> No app, no login</span><span><b>✓</b> Shops &amp; services</span></div>
  </div>
  <div class="stage">
    <div class="phone"><div class="screen">
      ${mock('food', 'Lakshmi Pickles', 'లక్ష్మి పచ్చళ్ళు', ['Homemade taste.', 'In a jar.'], [['Mango avakaya', '₹180/kg'], ['Gongura', '₹160/kg'], ['Karam podi', '₹220/kg']], 'Sankranti offer: 10% off', 0)}
      ${mock('electrician', 'Ravi Electricals', 'రవి ఎలక్ట్రికల్స్', ['Power cut? Fan stopped?', "I'll fix it."], [['Fan fitting', 'from ₹150'], ['Wiring check', 'from ₹300'], ['Inverter repair', 'from ₹400']], '', 1)}
      ${mock('kirana', 'Raju Kirana', 'రాజు కిరాణా', ['Everything for home.', 'Right here.'], [['Sona masoori rice', '₹62/kg'], ['Toor dal', '₹150/kg'], ['Sunflower oil', '₹145/L']], 'Free home delivery above ₹500', 2)}
    </div></div>
    <div class="toast t1"><span class="i" style="background:#25A55F">${ic('wa', '#fff')}</span><span>New order<small>3 items · ₹520</small></span></div>
    <div class="toast t2"><span class="i" style="background:#2B2370">${ic('upi', '#fff')}</span><span>₹520 paid by UPI<small>straight to you</small></span></div>
  </div>
</div>
</div>

<section class="wrap rv"><div class="price">
  <div><div class="eyebrow" style="color:var(--gold)">The honest price</div><h2>Website people ask ₹20,000. <em>Ammamma asks nothing.</em></h2>${t('<span class="h2t" style="color:rgba(246,242,234,.8)">ఇరవై వేలు ఎందుకు? నువ్వే చేసుకో, free గా.</span>')}</div>
  <div class="vs"><div class="them"><small>Website makers</small><b>₹20,000</b><span>+ yearly renewal, + every change costs</span></div><div class="us"><small>Ammamma Sites</small><b>₹0</b><span>Forever. Change prices any time yourself.</span></div></div>
</div></section>

<section class="wrap rv">
  <div class="eyebrow">Who it's for</div><h2>Every shop. <em>Every service.</em></h2>${t('<span class="h2t">అమ్మే వాళ్ళకి, సేవ చేసే వాళ్ళకి, అందరికీ.</span>')}
  <div class="grp">${t('అమ్ముతా · ')}I sell things</div><div class="grid">${shopsT.map(tile).join('')}</div>
  <div class="grp">${t('సేవ చేస్తా · ')}I do a service</div><div class="grid">${svcT.map(tile).join('')}</div>
</section>

<section class="wrap rv">
  <div class="eyebrow">How it works</div><h2>Three steps. <em>That's it.</em></h2>
  <div class="steps">
    <div class="step"><div class="n">1</div><h3>Pick your work</h3><p>${t('నీ పని ఎంచుకో, పేరు రాయి. ')}Shop or service, then your name.</p></div>
    <div class="step"><div class="n">2</div><h3>Speak your prices</h3><p>${t('Mic నొక్కి చెప్పు, మేమే రాసుకుంటాం. ')}Tap the mic and say them. We write the list.</p></div>
    <div class="step"><div class="n">3</div><h3>Share on WhatsApp</h3><p>${t('Status లో పెట్టు, orders వస్తయ్. ')}Put it on your status. Orders come to your chat.</p></div>
  </div>
</section>

<section class="wrap rv">
  <div class="eyebrow">What you get</div><h2>Everything a real website has. <em>Made for your phone.</em></h2>
  <div class="feats">${feat.map(([k, en, te, p]) => `<div class="feat"><span class="ib">${ic(k)}</span><div><h3>${esc(en)}</h3><span class="t">${esc(te)}</span><p>${esc(p)}</p></div></div>`).join('')}</div>
</section>

<section class="wrap rv"><div class="livebox">
  <div><div class="eyebrow">Live right now</div><div class="big">${count}<small>${t('ఇప్పుడు online · ')}websites live${towns.length ? ` in ${towns.length} town${towns.length === 1 ? '' : 's'}` : ''}</small></div>
    ${towns.length ? `<div class="towns">${towns.slice(0, 12).map((x) => `<a href="/town/${esc(x)}">${esc(title(x))}</a>`).join('')}</div>` : ''}
    <a class="btn pri" href="${esc(mapUrl)}">🗺 Open the live map <span class="ar">→</span></a></div>
  <div>${recentHtml}</div>
</div></section>

<section class="wrap faq rv">
  <div class="eyebrow">Questions</div><h2>Ask <em>Ammamma.</em></h2>
  ${faq.map(([q, qt, a]) => `<details><summary><span>${esc(q)}<span class="t">${esc(qt)}</span></span></summary><p>${esc(a)}</p></details>`).join('')}
</section>

<section class="wrap rv"><div class="end">
  <div class="eyebrow" style="color:var(--gold)">Free · 2 minutes</div><h2>Your son is busy. <em>You're not.</em></h2>${t('<span class="h2t" style="color:rgba(246,242,234,.8)">నీ కొడుకు help అక్కర్లే. నువ్వే చేసుకో.</span>')}
  <div class="ctas" style="margin-top:22px"><a class="btn pri" href="/new">Make my website <span class="ar">→</span></a></div>
  <div class="edit"><span>Already have one?</span><a href="/edit">Find &amp; edit my website →</a><a href="mailto:${esc(email)}">${esc(email)}</a></div>
</div></section>

<footer class="wrap"><a class="logo" href="/"><span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F2B33D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10l9-7 9 7M5 9v11h14V9M10 20v-6h4v6"/></svg></span>Ammamma <i>Sites</i></a>
<a href="${esc(mapUrl)}">Live map</a><a href="https://www.youtube.com/@annambox">YouTube</a>${wa ? `<a href="${esc(wa)}">Help on WhatsApp</a>` : ''}<a href="mailto:${esc(email)}">✉ ${esc(email)}</a><span>© Annambox Technologies Ltd</span></footer>

<div class="sticky" id="sticky"><a class="btn pri" href="/new"><span>${t('Website చెయ్యి · ')}Make my website, free</span> <span class="ar">→</span></a></div>

<script nonce="${nonce}">
(() => {
  const root = document.documentElement, btn = document.getElementById('lang');
  let en = false; try { en = localStorage.getItem('as-lang') === 'en'; } catch (e) {}
  const apply = () => { root.classList.toggle('en', en); root.lang = en ? 'en' : 'te'; btn.textContent = en ? 'తెలుగు' : 'English'; };
  btn.addEventListener('click', () => { en = !en; try { localStorage.setItem('as-lang', en ? 'en' : 'te'); } catch (e) {} apply(); });
  apply();
  try { const d = JSON.parse(localStorage.getItem('as-draft') || 'null'); if (d && d.d && d.d.name && d.step > 1) { document.getElementById('contt').textContent = 'Continue ' + d.d.name; document.getElementById('cont').classList.add('on'); } } catch (e) {}
  const st = document.getElementById('sticky'), hero = document.querySelector('.hero .ctas'), end = document.querySelector('.end');
  if ('IntersectionObserver' in window) {
    let heroVis = true, endVis = false; const upd = () => st.classList.toggle('on', !heroVis && !endVis);
    new IntersectionObserver((e) => { heroVis = e[0].isIntersecting; upd(); }).observe(hero);
    new IntersectionObserver((e) => { endVis = e[0].isIntersecting; upd(); }).observe(end);
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.rv').forEach((el) => io.observe(el));
  } else document.querySelectorAll('.rv').forEach((el) => el.classList.add('in'));
})();
</script></body></html>`;
}
