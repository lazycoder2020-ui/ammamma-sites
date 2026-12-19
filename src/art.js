// Original drawings and colours for each kind of business. Everything here is fixed
// artwork: no owner text ever goes into these strings.

export const INK = '#231A14';

// hero: main colour; accent: highlight; soft: card tint; cards: tints for item cards
export const PALETTES = {
  food: { hero: '#A3261A', accent: '#F2B33D', ink: '#231A14', cream: '#FBF3E4', soft: '#F4E6CC', cards: ['#FCE3C4', '#E2E9CF', '#FBEFC7', '#F3E2C6'] },
  kirana: { hero: '#1F5E3B', accent: '#F2B33D', ink: '#1B231D', cream: '#F7F4EA', soft: '#E6EEDC', cards: ['#E6EEDC', '#FBEFC7', '#F3E2C6', '#E2ECF4'] },
  mobile: { hero: '#2B2370', accent: '#7CF0C2', ink: '#151527', cream: '#F5F4FA', soft: '#E4E2F6', cards: ['#E4E2F6', '#DDF6EC', '#E2ECF8', '#F6E6F0'] },
  clothes: { hero: '#6B1F4A', accent: '#F4B6C2', ink: '#24141C', cream: '#FBF4F2', soft: '#F6E1E6', cards: ['#F6E1E6', '#F3E8D6', '#E6E3F3', '#E1EEE8'] },
  farmer: { hero: '#3E6B2A', accent: '#F2B33D', ink: '#1C2414', cream: '#F7F4E8', soft: '#E5EDD6', cards: ['#E5EDD6', '#FBEFC7', '#F3E2C6', '#E2ECF4'] },
  hotel: { hero: '#8C3B1A', accent: '#F7C948', ink: '#241812', cream: '#FBF4EA', soft: '#F5E3D2', cards: ['#F5E3D2', '#FBEFC7', '#E2E9CF', '#F6E1E6'] },
  milk: { hero: '#2F6EA8', accent: '#FFE08A', ink: '#14202E', cream: '#F6F8FB', soft: '#DFEAF6', cards: ['#DFEAF6', '#FFF4CC', '#E6F2E6', '#F6E6EE'] },
  driver: { hero: '#1F2937', accent: '#FACC15', ink: '#111827', cream: '#F7F6F2', soft: '#ECEAE3', cards: ['#FEF3C7', '#E5E7EB', '#DCFCE7', '#E0E7FF'] },
  rent: { hero: '#6B4E2E', accent: '#F2B33D', ink: '#21180F', cream: '#FAF6EF', soft: '#EFE4D3', cards: ['#EFE4D3', '#E2ECF4', '#E5EDD6', '#FBEFC7'] },
  other: { hero: '#155E63', accent: '#F2B33D', ink: '#142225', cream: '#F5F5EF', soft: '#DFEDEC', cards: ['#DFEDEC', '#FBEFC7', '#F3E2C6', '#E4E2F6'] },
  electrician: { hero: '#1F3A8A', accent: '#FFC93C', ink: '#141B2D', cream: '#F7F4EC', soft: '#DCE6FA', cards: ['#E3ECFF', '#E2F4EA', '#FFF1C7', '#FDE4DC'] },
  tailor: { hero: '#2B2F77', accent: '#F2B33D', ink: '#17182E', cream: '#F7F5EF', soft: '#E1E2F4', cards: ['#E1E2F4', '#FBEFC7', '#F6E1E6', '#E2EEE6'] },
  beauty: { hero: '#9E2B55', accent: '#F7C6D0', ink: '#2A1420', cream: '#FCF4F3', soft: '#F8E0E6', cards: ['#F8E0E6', '#F3E8D6', '#EDE3F5', '#FBEFC7'] },
  tutor: { hero: '#1E4D3A', accent: '#FFD166', ink: '#14231C', cream: '#F7F5EC', soft: '#E0ECE4', cards: ['#E0ECE4', '#FFF1C7', '#E3ECFF', '#F6E1E6'] },
  repair: { hero: '#2A2A2E', accent: '#FF8A3D', ink: '#18181B', cream: '#F6F4F0', soft: '#ECE7E1', cards: ['#FFE6D4', '#E8E8EC', '#FFF1C7', '#E3ECFF'] },
  service: { hero: '#155E63', accent: '#F2B33D', ink: '#142225', cream: '#F5F5EF', soft: '#DFEDEC', cards: ['#DFEDEC', '#FBEFC7', '#F3E2C6', '#E4E2F6'] },
};

export const DEFAULT_LINE = {
  food: ['Homemade taste.', 'In a jar.'],
  kirana: ['Everything for home.', 'Right here.'],
  mobile: ['Phones & accessories.', 'Sorted.'],
  clothes: ['Clothes you will love.', 'Come see.'],
  farmer: ['Fresh from my farm.', 'To your home.'],
  hotel: ['Hot and fresh.', 'Every day.'],
  milk: ['Fresh milk.', 'Every morning.'],
  driver: ['Need a ride?', 'Just call.'],
  rent: ['Looking for a place?', 'Come and see.'],
  other: ['Good things.', 'Fair prices.'],
  electrician: ['Power cut? Fan stopped?', "I'll fix it."],
  tailor: ['Stitched to fit.', 'Perfectly.'],
  beauty: ['Look your best.', 'Every occasion.'],
  tutor: ['Learn with care.', 'Every day.'],
  repair: ['Broken?', "We'll fix it."],
  service: ['Message me.', "I'll come."],
};

const svg = (w, h, vb, body, label = '', rot = 0) =>
  `<svg width="${w}" height="${h}" viewBox="${vb}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}${rot ? ` style="transform:rotate(${rot}deg)"` : ''}>${body}</svg>`;

// ---------- objects ----------
function seeded(n) { let x = n * 9301 + 49297; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); }

export function jar(fill, chunk, label = '', w = 150, rot = 0, lid = '#A3261A') {
  const r = seeded(label.length * 7 + fill.length);
  let bits = '';
  for (let i = 0; i < 16; i++) bits += `<circle cx="${30 + r() * 90 | 0}" cy="${95 + r() * 100 | 0}" r="${5 + r() * 6 | 0}" fill="${chunk}" opacity=".9"/>`;
  for (let i = 0; i < 12; i++) bits += `<circle cx="${30 + r() * 90 | 0}" cy="${95 + r() * 100 | 0}" r="1.8" fill="#FFF3D6" opacity=".8"/>`;
  return svg(w, Math.round(w * 230 / 150), '0 0 150 230', `
<ellipse cx="75" cy="222" rx="58" ry="7" fill="#000" opacity=".12"/>
<path d="M30 70Q24 74 24 90L24 196Q24 216 46 216L104 216Q126 216 126 196L126 90Q126 74 120 70Z" fill="#EAF2EE" opacity=".55" stroke="#C9D6CF" stroke-width="2"/>
<path d="M30 86L30 196Q30 210 48 210L102 210Q120 210 120 196L120 86Q100 80 75 84Q50 88 30 86Z" fill="${fill}"/>${bits}
<path d="M36 92L36 190" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>
<rect x="30" y="52" width="90" height="22" rx="6" fill="#3A2A1E"/>
<path d="M18 56Q75 20 132 56Q120 70 100 64Q75 74 50 64Q30 70 18 56Z" fill="${lid}"/>
<path d="M26 58Q75 66 124 58" stroke="#F6E7C8" stroke-width="3" fill="none"/>
<path d="M60 64Q52 80 46 86M90 64Q98 80 104 86" stroke="#F6E7C8" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<rect x="40" y="128" width="70" height="40" rx="6" fill="#FFF8EA" stroke="${INK}" stroke-width="1.5"/>
<path d="M52 142H98M58 152H92" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`, 'Pickle jar', rot);
}
const chilli = (w = 70, rot = 0, col = '#4E9A3A') => svg(w, Math.round(w * .45), '0 0 100 45', `<path d="M18 14Q50 2 88 20Q96 26 88 30Q52 42 20 26Q10 20 18 14Z" fill="${col}"/><path d="M26 16Q50 9 78 18" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/><path d="M18 14Q8 8 10 2M18 14Q6 16 4 10" stroke="#2F5A22" stroke-width="5" fill="none" stroke-linecap="round"/>`, '', rot);
const mango = (w = 86, rot = 0) => svg(w, Math.round(w * .86), '0 0 100 86', `<path d="M50 12Q90 10 92 46Q94 80 52 82Q14 84 10 52Q8 22 50 12Z" fill="#F2B33D"/><path d="M30 26Q22 40 26 56" stroke="#fff" stroke-width="5" opacity=".35" fill="none" stroke-linecap="round"/><path d="M52 12Q54 4 60 2" stroke="#5B3A1E" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M58 6Q78-6 90 8Q74 14 58 6Z" fill="#2F6B3A"/>`, '', rot);
const garlic = (w = 54) => svg(w, w, '0 0 60 60', `<path d="M30 8Q34 18 44 24Q56 32 50 46Q44 56 30 56Q16 56 10 46Q4 32 16 24Q26 18 30 8Z" fill="#FFF8EA" stroke="#D9C7A6" stroke-width="2"/><path d="M30 20Q26 38 30 56M30 20Q40 36 40 54M30 20Q20 36 20 54" stroke="#D9C7A6" stroke-width="1.6" fill="none"/>`);
const sack = (w = 130, rot = 0) => svg(w, Math.round(w * 1.2), '0 0 120 144', `<ellipse cx="60" cy="138" rx="46" ry="6" fill="#000" opacity=".12"/><path d="M26 30Q20 80 22 120Q24 136 60 136Q96 136 98 120Q100 80 94 30Z" fill="#E9D3A4" stroke="${INK}" stroke-width="3"/><path d="M26 30Q60 18 94 30Q86 40 60 38Q34 40 26 30Z" fill="#FFFDF6" stroke="${INK}" stroke-width="3"/><circle cx="48" cy="30" r="3" fill="#E9D3A4"/><circle cx="66" cy="28" r="3" fill="#E9D3A4"/><path d="M24 28Q60 4 96 28" stroke="#8A6A3A" stroke-width="4" fill="none"/><rect x="36" y="70" width="48" height="36" rx="5" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M44 82H76M48 92H72" stroke="#1F5E3B" stroke-width="3" stroke-linecap="round"/>`, 'Rice sack', rot);
const tin = (w = 90, rot = 0) => svg(w, Math.round(w * 1.4), '0 0 90 126', `<path d="M30 10Q45 0 60 10" stroke="${INK}" stroke-width="4" fill="none"/><rect x="10" y="14" width="70" height="104" rx="8" fill="#F2B33D" stroke="${INK}" stroke-width="3"/><rect x="22" y="2" width="16" height="14" rx="3" fill="#C9302C" stroke="${INK}" stroke-width="2.5"/><rect x="18" y="44" width="54" height="46" rx="6" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M45 52Q56 66 45 80Q34 66 45 52Z" fill="#F2B33D" stroke="${INK}" stroke-width="2"/><path d="M18 26H72" stroke="${INK}" stroke-width="2" opacity=".4"/>`, 'Oil tin', rot);
const bowl = (w = 96) => svg(w, Math.round(w * .62), '0 0 100 62', `<ellipse cx="50" cy="22" rx="46" ry="12" fill="#F2B33D"/><g fill="#E39A1C">${[[22, 20], [34, 16], [46, 22], [58, 15], [70, 21], [80, 18], [40, 26], [62, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g><path d="M4 22Q8 58 50 58Q92 58 96 22" fill="#B4532A" stroke="${INK}" stroke-width="3"/><path d="M4 22Q50 36 96 22" stroke="${INK}" stroke-width="3" fill="none"/>`);
const wheat = (w = 46, rot = 0) => svg(w, Math.round(w * 2.2), '0 0 46 100', `<path d="M23 100V20" stroke="#B88A2E" stroke-width="3"/>${[20, 34, 48, 62].map((y) => `<path d="M23 ${y}Q10 ${y - 6} 12 ${y - 16}Q22 ${y - 10} 23 ${y}Z" fill="#E7B84A"/><path d="M23 ${y}Q36 ${y - 6} 34 ${y - 16}Q24 ${y - 10} 23 ${y}Z" fill="#E7B84A"/>`).join('')}`, '', rot);
const phone = (w = 110, rot = 0, acc = '#7CF0C2') => svg(w, Math.round(w * 1.9), '0 0 100 190', `<rect x="6" y="4" width="88" height="182" rx="18" fill="#151527" /><rect x="12" y="16" width="76" height="152" rx="8" fill="#3B2F9E"/><circle cx="50" cy="60" r="22" fill="${acc}"/><rect x="22" y="100" width="56" height="10" rx="5" fill="#fff" opacity=".85"/><rect x="28" y="118" width="44" height="8" rx="4" fill="#fff" opacity=".5"/><rect x="38" y="174" width="24" height="5" rx="2.5" fill="#fff" opacity=".6"/><rect x="40" y="8" width="20" height="4" rx="2" fill="#2A2A40"/>`, 'Phone', rot);
const buds = (w = 80) => svg(w, Math.round(w * .8), '0 0 100 80', `<rect x="10" y="18" width="80" height="58" rx="26" fill="#fff" stroke="#151527" stroke-width="3"/><path d="M10 44H90" stroke="#151527" stroke-width="2"/><circle cx="50" cy="58" r="3" fill="#2BB673"/><path d="M34 18Q34 4 42 4Q48 4 48 14M66 18Q66 4 58 4Q52 4 52 14" stroke="#151527" stroke-width="3" fill="#fff"/>`);
const cable = (w = 120, col = '#7CF0C2') => svg(w, Math.round(w * .5), '0 0 120 60', `<path d="M4 50Q30 0 60 30T116 14" stroke="#151527" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="100" y="4" width="18" height="20" rx="4" fill="${col}" stroke="#151527" stroke-width="2.5"/>`);
const spark = (w = 36, col = '#7CF0C2') => svg(w, w, '0 0 40 40', `<path d="M20 2Q22 18 38 20Q22 22 20 38Q18 22 2 20Q18 18 20 2Z" fill="${col}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);
const hanger = (w = 140, col = '#C2456E') => svg(w, Math.round(w * 1.15), '0 0 140 160', `<path d="M70 6Q82 6 80 18Q78 26 70 28" stroke="${INK}" stroke-width="3" fill="none"/><path d="M70 28L14 56H126Z" stroke="${INK}" stroke-width="3" fill="none"/><path d="M30 52L52 48Q70 60 88 48L110 52L126 84L106 92L104 154H36L34 92L14 84Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M70 60V150" stroke="${INK}" stroke-width="2" opacity=".4"/><g fill="#F7D36B">${[70, 90, 110, 130].map((y) => `<circle cx="70" cy="${y}" r="3"/>`).join('')}</g><path d="M40 120Q70 132 100 120" stroke="#F7D36B" stroke-width="4" fill="none"/>`, 'Kurta');
const folds = (w = 110) => svg(w, Math.round(w * .7), '0 0 110 76', `<rect x="6" y="48" width="98" height="24" rx="5" fill="#2F6B8A" stroke="${INK}" stroke-width="2.5"/><rect x="12" y="26" width="86" height="24" rx="5" fill="#F2B33D" stroke="${INK}" stroke-width="2.5"/><rect x="18" y="4" width="74" height="24" rx="5" fill="#C2456E" stroke="${INK}" stroke-width="2.5"/><path d="M18 20H92M12 42H98M6 64H104" stroke="#fff" stroke-width="2" opacity=".5"/>`);
const tag = (w = 64, col = '#F4B6C2') => svg(w, Math.round(w * .7), '0 0 90 62', `<path d="M4 31L26 6H86V56H26Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="31" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M44 24H74M44 38H66" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`);
const bag = (w = 120, col = '#F2B33D') => svg(w, Math.round(w * 1.1), '0 0 120 132', `<path d="M40 40Q40 8 60 8Q80 8 80 40" stroke="${INK}" stroke-width="4" fill="none"/><path d="M14 36H106L98 124H22Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M40 36V50M80 36V50" stroke="${INK}" stroke-width="3"/>`, 'Shopping bag');
const gift = (w = 80, col = '#E85D75') => svg(w, w, '0 0 80 80', `<rect x="8" y="30" width="64" height="44" rx="4" fill="${col}" stroke="${INK}" stroke-width="3"/><rect x="4" y="20" width="72" height="14" rx="3" fill="${col}" stroke="${INK}" stroke-width="3"/><path d="M40 20V74" stroke="#FFD166" stroke-width="7"/><path d="M40 20Q24 2 22 14Q22 22 40 20Q56 2 58 14Q58 22 40 20Z" fill="#FFD166" stroke="${INK}" stroke-width="2.5"/>`);
const bulb = (w = 150, rot = 0, acc = '#FFC93C') => svg(w, Math.round(w * 1.35), '0 0 150 202', `<circle cx="75" cy="70" r="66" fill="${acc}" opacity=".25"/><path d="M75 16Q122 16 122 64Q122 92 98 112L98 132L52 132L52 112Q28 92 28 64Q28 16 75 16Z" fill="#FFF6D6" stroke="${INK}" stroke-width="3"/><path d="M62 132L62 98Q62 84 75 84Q88 84 88 98L88 132" fill="none" stroke="${acc}" stroke-width="4"/><path d="M44 50Q50 34 66 30" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="52" y="132" width="46" height="12" rx="3" fill="#9AA3B5" stroke="${INK}" stroke-width="3"/><rect x="54" y="144" width="42" height="12" rx="3" fill="#C4CAD6" stroke="${INK}" stroke-width="3"/><rect x="58" y="156" width="34" height="12" rx="3" fill="#9AA3B5" stroke="${INK}" stroke-width="3"/><path d="M68 168L82 168L75 180Z" fill="${INK}"/>`, 'Light bulb', rot);
const bolt = (w = 44, rot = 0, col = '#FFC93C') => svg(w, Math.round(w * 1.5), '0 0 40 60', `<path d="M24 2L4 34L18 34L14 58L36 22L22 22Z" fill="${col}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`, '', rot);
const fan = (w = 100) => svg(w, w, '0 0 100 100', `<circle cx="50" cy="50" r="46" fill="#fff" stroke="${INK}" stroke-width="3"/><g fill="#DCE6FA" stroke="${INK}" stroke-width="2.5"><path d="M50 50Q36 18 52 10Q66 16 50 50Z"/><path d="M50 50Q82 40 88 56Q80 70 50 50Z"/><path d="M50 50Q36 80 22 72Q18 56 50 50Z"/></g><circle cx="50" cy="50" r="7" fill="${INK}"/>`);
const ac = (w = 110) => svg(w, Math.round(w * .45), '0 0 120 54', `<rect x="3" y="3" width="114" height="40" rx="10" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M14 32H106" stroke="${INK}" stroke-width="2"/><circle cx="100" cy="14" r="3" fill="#3BB273"/><path d="M30 46Q34 52 30 54M60 46Q64 52 60 54M90 46Q94 52 90 54" stroke="#7FA7F0" stroke-width="2.5" fill="none" stroke-linecap="round"/>`);
const plug = (w = 60, rot = 0) => svg(w, Math.round(w * 1.2), '0 0 60 72', `<rect x="8" y="18" width="44" height="36" rx="10" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M20 18V4M40 18V4" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M30 54V70" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="36" r="5" fill="#FFC93C" stroke="${INK}" stroke-width="2"/>`, '', rot);
const scissors = (w = 120, rot = 0) => svg(w, Math.round(w * .8), '0 0 120 96', `<path d="M58 50L112 8M58 46L112 88" stroke="#9AA3B5" stroke-width="10" stroke-linecap="round"/><path d="M58 50L112 8M58 46L112 88" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".7"/><circle cx="30" cy="26" r="20" fill="#F2B33D" stroke="${INK}" stroke-width="3"/><circle cx="30" cy="26" r="9" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="30" cy="70" r="20" fill="#F2B33D" stroke="${INK}" stroke-width="3"/><circle cx="30" cy="70" r="9" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="58" cy="48" r="4" fill="${INK}"/>`, 'Scissors', rot);
const spool = (w = 70, col = '#E85D75') => svg(w, Math.round(w * 1.2), '0 0 70 84', `<rect x="6" y="4" width="58" height="12" rx="4" fill="#C08A3E" stroke="${INK}" stroke-width="2.5"/><rect x="6" y="68" width="58" height="12" rx="4" fill="#C08A3E" stroke="${INK}" stroke-width="2.5"/><rect x="14" y="16" width="42" height="52" fill="${col}" stroke="${INK}" stroke-width="2.5"/><path d="M14 26H56M14 36H56M14 46H56M14 56H56" stroke="#fff" stroke-width="2" opacity=".45"/><path d="M56 40Q76 50 66 70" stroke="${col}" stroke-width="2.5" fill="none"/>`);
const tape = (w = 130) => svg(w, Math.round(w * .45), '0 0 130 58', `<path d="M6 40Q40 6 70 30Q96 50 124 20" stroke="#F2B33D" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M6 40Q40 6 70 30Q96 50 124 20" stroke="${INK}" stroke-width="1.5" fill="none" stroke-dasharray="2 6" />`);
const shirt = (w = 110, col = '#FFFFFF') => svg(w, w, '0 0 110 110', `<path d="M36 8L18 18L4 40L22 48L24 104H86L88 48L106 40L92 18L74 8Q55 22 36 8Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M55 20V104" stroke="${INK}" stroke-width="2"/><g fill="${INK}"><circle cx="55" cy="40" r="2.5"/><circle cx="55" cy="58" r="2.5"/><circle cx="55" cy="76" r="2.5"/></g><path d="M36 8L55 30L74 8" stroke="${INK}" stroke-width="2.5" fill="none"/>`);
const lipstick = (w = 48, rot = 0) => svg(w, Math.round(w * 2.4), '0 0 50 120', `<rect x="8" y="62" width="34" height="54" rx="5" fill="#F7C6D0" stroke="${INK}" stroke-width="3"/><rect x="12" y="40" width="26" height="24" rx="3" fill="#E7B84A" stroke="${INK}" stroke-width="3"/><path d="M15 40V16Q15 6 35 2V40Z" fill="#C2185B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`, 'Lipstick', rot);
const mirror = (w = 110, col = '#F7C6D0') => svg(w, Math.round(w * 1.5), '0 0 110 165', `<ellipse cx="55" cy="60" rx="50" ry="56" fill="${col}" stroke="${INK}" stroke-width="3"/><ellipse cx="55" cy="60" rx="38" ry="44" fill="#EAF4F8" stroke="${INK}" stroke-width="2.5"/><path d="M36 44Q42 30 56 26" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="46" y="114" width="18" height="48" rx="8" fill="${col}" stroke="${INK}" stroke-width="3"/>`, 'Mirror');
const comb = (w = 100, rot = 0) => svg(w, Math.round(w * .4), '0 0 100 40', `<rect x="4" y="4" width="92" height="12" rx="5" fill="#F2B33D" stroke="${INK}" stroke-width="2.5"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${10 + i * 7} 16V36" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`).join('')}`, '', rot);
const flower = (w = 54, col = '#F7C6D0') => svg(w, w, '0 0 60 60', `${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="30" cy="14" rx="10" ry="14" fill="${col}" stroke="${INK}" stroke-width="2" transform="rotate(${a} 30 30)"/>`).join('')}<circle cx="30" cy="30" r="8" fill="#F2B33D" stroke="${INK}" stroke-width="2"/>`);
const books = (w = 140) => svg(w, Math.round(w * .78), '0 0 140 110', `<rect x="10" y="78" width="120" height="26" rx="4" fill="#2F6B8A" stroke="${INK}" stroke-width="3"/><rect x="18" y="52" width="108" height="26" rx="4" fill="#FFD166" stroke="${INK}" stroke-width="3"/><rect x="6" y="26" width="112" height="26" rx="4" fill="#E85D75" stroke="${INK}" stroke-width="3"/><path d="M22 91H120M30 65H118M18 39H108" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M70 4L100 18L70 32L40 18Z" fill="${INK}"/><path d="M100 18V30" stroke="${INK}" stroke-width="3"/>`, 'Books');
const pencil = (w = 140, rot = 0) => svg(w, Math.round(w * .2), '0 0 140 28', `<rect x="24" y="4" width="100" height="20" fill="#FFD166" stroke="${INK}" stroke-width="3"/><rect x="118" y="4" width="18" height="20" rx="3" fill="#E85D75" stroke="${INK}" stroke-width="3"/><path d="M24 4L4 14L24 24Z" fill="#F3E2C6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M4 14L11 10V18Z" fill="${INK}"/>`, '', rot);
const slate = (w = 100) => svg(w, Math.round(w * .8), '0 0 100 80', `<rect x="4" y="4" width="92" height="72" rx="6" fill="#C08A3E" stroke="${INK}" stroke-width="3"/><rect x="12" y="12" width="76" height="56" rx="3" fill="#1E4D3A"/><text x="50" y="50" text-anchor="middle" font-family="Tiro Telugu, serif" font-size="26" fill="#fff">అ ఆ</text>`);
const wrench = (w = 130, rot = 0, col = '#9AA3B5') => svg(w, Math.round(w * .4), '0 0 130 52', `<path d="M30 26H118" stroke="${col}" stroke-width="16" stroke-linecap="round"/><path d="M30 26H118" stroke="${INK}" stroke-width="2" stroke-linecap="round" opacity=".5"/><path d="M8 10Q2 26 8 42Q22 50 34 40L28 30L36 22L42 30Q50 18 40 8Q24 2 8 10Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`, 'Wrench', rot);
const gear = (w = 90, col = '#FF8A3D') => svg(w, w, '0 0 100 100', `<g fill="${col}" stroke="${INK}" stroke-width="3">${Array.from({ length: 8 }, (_, i) => `<rect x="42" y="2" width="16" height="22" rx="3" transform="rotate(${i * 45} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="32"/></g><circle cx="50" cy="50" r="12" fill="#fff" stroke="${INK}" stroke-width="3"/>`, 'Gear');
const driver = (w = 120, rot = 0) => svg(w, Math.round(w * .25), '0 0 120 30', `<rect x="4" y="4" width="46" height="22" rx="10" fill="#FF8A3D" stroke="${INK}" stroke-width="3"/><path d="M50 15H112" stroke="#9AA3B5" stroke-width="7" stroke-linecap="round"/><path d="M50 15H112" stroke="${INK}" stroke-width="1.5" opacity=".5"/>`, '', rot);
const cal = (w = 100, acc = '#F2B33D') => svg(w, w, '0 0 100 100', `<rect x="6" y="14" width="88" height="80" rx="10" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="6" y="14" width="88" height="22" rx="10" fill="${acc}" stroke="${INK}" stroke-width="3"/><path d="M28 6V22M72 6V22" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M34 64L46 76L68 52" stroke="#2E8B57" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 'Calendar');
const star = (w = 40, col = '#F2B33D') => svg(w, w, '0 0 40 40', `<path d="M20 3L25 15L38 16L28 25L31 38L20 31L9 38L12 25L2 16L15 15Z" fill="${col}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);

const turmeric = (w = 120, rot = 0) => svg(w, Math.round(w * .6), '0 0 120 72', `<g fill="#D98E1F" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M10 44Q14 26 36 30Q52 20 64 34Q84 24 98 38Q116 40 110 54Q100 66 80 58Q64 70 46 58Q24 66 12 56Z"/><path d="M36 30Q30 10 42 6Q52 12 46 30"/><path d="M84 32Q90 14 102 18Q104 30 94 38"/></g><path d="M30 46Q44 42 56 48M70 46Q82 42 94 48" stroke="${INK}" stroke-width="1.5" opacity=".4" fill="none"/>`, 'Turmeric', rot);
const basket = (w = 140) => svg(w, Math.round(w * .8), '0 0 140 112', `<circle cx="42" cy="40" r="20" fill="#C9302C" stroke="${INK}" stroke-width="2.5"/><path d="M42 20Q46 12 54 12" stroke="#2F6B3A" stroke-width="4" fill="none"/><ellipse cx="88" cy="38" rx="26" ry="16" fill="#7E3F8F" stroke="${INK}" stroke-width="2.5" transform="rotate(-20 88 38)"/><path d="M106 26Q116 18 122 22" stroke="#2F6B3A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M60 28Q66 8 76 4Q72 22 64 32" fill="#4E9A3A" stroke="${INK}" stroke-width="2"/><path d="M10 52H130L118 106H22Z" fill="#C08A3E" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M16 70H124M20 88H120M46 52L40 106M70 52V106M94 52L100 106" stroke="${INK}" stroke-width="2" opacity=".45"/>`, 'Vegetable basket');
const sprout = (w = 60) => svg(w, w, '0 0 60 60', `<path d="M30 56V26" stroke="#2F6B3A" stroke-width="4" stroke-linecap="round"/><path d="M30 30Q10 30 8 12Q28 10 30 30Z" fill="#4E9A3A" stroke="${INK}" stroke-width="2"/><path d="M30 26Q48 24 52 6Q32 6 30 26Z" fill="#6DBA4F" stroke="${INK}" stroke-width="2"/><path d="M14 56H46" stroke="#8A6A3A" stroke-width="5" stroke-linecap="round"/>`);
const sun = (w = 70, col = '#F2B33D') => svg(w, w, '0 0 70 70', `<circle cx="35" cy="35" r="14" fill="${col}" stroke="${INK}" stroke-width="2.5"/>${Array.from({ length: 8 }, (_, i) => `<path d="M35 6V14" stroke="${col}" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 45} 35 35)"/>`).join('')}`);
const tiffin = (w = 110) => svg(w, Math.round(w * 1.5), '0 0 110 165', `<path d="M30 30Q30 4 55 4Q80 4 80 30" stroke="${INK}" stroke-width="5" fill="none"/><path d="M22 30H88" stroke="${INK}" stroke-width="5"/>${[34, 74, 114].map((y) => `<rect x="14" y="${y}" width="82" height="38" rx="8" fill="#D7DEE6" stroke="${INK}" stroke-width="3"/><path d="M18 ${y + 12}H92" stroke="#fff" stroke-width="3" opacity=".7"/>`).join('')}<path d="M10 40V146M100 40V146" stroke="${INK}" stroke-width="4"/>`, 'Tiffin box');
const plate = (w = 140) => svg(w, Math.round(w * .55), '0 0 140 78', `<ellipse cx="70" cy="44" rx="66" ry="30" fill="#D7DEE6" stroke="${INK}" stroke-width="3"/><ellipse cx="70" cy="42" rx="52" ry="22" fill="#2F6B3A" opacity=".85"/><ellipse cx="48" cy="38" rx="16" ry="9" fill="#FFF8EA" stroke="${INK}" stroke-width="2"/><ellipse cx="72" cy="34" rx="16" ry="9" fill="#FFF8EA" stroke="${INK}" stroke-width="2"/><circle cx="96" cy="44" r="10" fill="#E39A1C" stroke="${INK}" stroke-width="2"/><circle cx="60" cy="52" r="8" fill="#C9302C" stroke="${INK}" stroke-width="2"/>`, 'Idli plate');
const chai = (w = 60) => svg(w, Math.round(w * 1.4), '0 0 60 84', `<path d="M20 14Q16 6 22 2M32 14Q28 6 34 2" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".6"/><path d="M8 20H52L46 80H14Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round" opacity=".9"/><path d="M11 34H49L45 78H15Z" fill="#B87333"/>`);
const can = (w = 100, col = '#C4CAD6') => svg(w, Math.round(w * 1.4), '0 0 100 140', `<rect x="30" y="4" width="40" height="14" rx="4" fill="${col}" stroke="${INK}" stroke-width="3"/><path d="M34 18H66L82 44V128Q82 136 74 136H26Q18 136 18 128V44Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M18 60H82M18 110H82" stroke="${INK}" stroke-width="2.5"/><path d="M28 70V100" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/><path d="M8 40Q-2 60 18 66M92 40Q102 60 82 66" stroke="${INK}" stroke-width="3" fill="none"/>`, 'Milk can');
const glass = (w = 56) => svg(w, Math.round(w * 1.5), '0 0 56 84', `<path d="M6 4H50L44 80H12Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M8 22Q28 28 48 22L44 78H12Z" fill="#FFFDF6"/><path d="M14 30V70" stroke="#DFEAF6" stroke-width="4" stroke-linecap="round"/>`);
const bottle = (w = 50, col = '#FFE08A') => svg(w, Math.round(w * 2.4), '0 0 50 120', `<rect x="16" y="2" width="18" height="12" rx="3" fill="#2F6EA8" stroke="${INK}" stroke-width="2.5"/><path d="M18 14V30Q4 40 4 56V110Q4 118 12 118H38Q46 118 46 110V56Q46 40 32 30V14Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="10" y="64" width="30" height="26" rx="4" fill="${col}" stroke="${INK}" stroke-width="2"/>`);
const auto = (w = 170, col = '#FACC15') => svg(w, Math.round(w * .75), '0 0 170 128', `<path d="M30 30Q34 10 60 10H120Q150 10 154 40L160 96H20L22 50Q24 38 30 30Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M30 30Q34 10 60 10H120Q150 10 154 40" fill="#1F2937" stroke="${INK}" stroke-width="3"/><path d="M60 40H120V78H60Z" fill="#DCE6FA" stroke="${INK}" stroke-width="2.5"/><path d="M26 54H52V90H26Z" fill="#DCE6FA" stroke="${INK}" stroke-width="2.5"/><path d="M20 96H160" stroke="${INK}" stroke-width="3"/><circle cx="40" cy="104" r="16" fill="#1F2937" stroke="${INK}" stroke-width="3"/><circle cx="40" cy="104" r="6" fill="#9AA3B5"/><circle cx="138" cy="104" r="16" fill="#1F2937" stroke="${INK}" stroke-width="3"/><circle cx="138" cy="104" r="6" fill="#9AA3B5"/><circle cx="156" cy="60" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/>`, 'Auto rickshaw');
const car = (w = 140, col = '#E85D4A') => svg(w, Math.round(w * .5), '0 0 140 70', `<path d="M10 44Q10 30 26 28L40 12Q46 6 56 6H88Q98 6 104 14L116 28Q132 30 132 44V52H10Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M46 14H66V28H36ZM74 14H94L104 28H74Z" fill="#DCE6FA" stroke="${INK}" stroke-width="2"/><circle cx="36" cy="54" r="12" fill="#1F2937" stroke="${INK}" stroke-width="3"/><circle cx="106" cy="54" r="12" fill="#1F2937" stroke="${INK}" stroke-width="3"/>`, 'Car');
const tractor = (w = 140, col = '#2E8B57') => svg(w, Math.round(w * .8), '0 0 140 112', `<path d="M20 60H90V30H118V76H20Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M94 34H114V56H94Z" fill="#DCE6FA" stroke="${INK}" stroke-width="2"/><path d="M40 60V40" stroke="${INK}" stroke-width="5"/><circle cx="104" cy="84" r="24" fill="#1F2937" stroke="${INK}" stroke-width="3"/><circle cx="104" cy="84" r="9" fill="#FACC15"/><circle cx="34" cy="92" r="16" fill="#1F2937" stroke="${INK}" stroke-width="3"/><circle cx="34" cy="92" r="6" fill="#FACC15"/>`, 'Tractor');
const house = (w = 150, col = '#F2B33D') => svg(w, Math.round(w * .9), '0 0 150 135', `<ellipse cx="75" cy="130" rx="64" ry="5" fill="#000" opacity=".12"/><path d="M14 64L75 12L136 64" fill="#B4532A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M26 58H124V128H26Z" fill="#FFF8EA" stroke="${INK}" stroke-width="3"/><path d="M62 88H88V128H62Z" fill="${col}" stroke="${INK}" stroke-width="3"/><path d="M36 74H56V94H36ZM94 74H114V94H94Z" fill="#DCE6FA" stroke="${INK}" stroke-width="2.5"/><path d="M104 22V44" stroke="${INK}" stroke-width="10"/>`, 'House');
const key = (w = 90, col = '#F2B33D') => svg(w, Math.round(w * .5), '0 0 90 45', `<circle cx="20" cy="22" r="16" fill="${col}" stroke="${INK}" stroke-width="3"/><circle cx="20" cy="22" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M36 22H84M70 22V34M80 22V30" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`, 'Key');
const board = (w = 100, col = '#fff') => svg(w, Math.round(w * .9), '0 0 100 90', `<path d="M24 50V88M76 50V88" stroke="#8A6A3A" stroke-width="5"/><rect x="6" y="6" width="88" height="48" rx="6" fill="${col}" stroke="${INK}" stroke-width="3"/><path d="M18 22H82M24 36H76" stroke="#C9302C" stroke-width="5" stroke-linecap="round"/>`, 'To-let board');

// ---------- hero scenes (each fits a 342 x 270 box) ----------
const at = (x, y, s) => `<div class="hx" style="left:${x}px;top:${y}px">${s}</div>`;
export function heroArt(type, p) {
  const a = p.accent;
  switch (type) {
    case 'food': return at(116, 24, jar('#D9781E', '#B5531A', 'a', 170, -4)) + at(-4, 104, jar('#4E5E22', '#2E3B12', 'gg', 120, 6, '#7A1A12')) + at(6, 34, mango(80, -18)) + at(252, 6, chilli(74, -30)) + at(272, 196, garlic(52)) + at(94, 244, chilli(64, 12));
    case 'kirana': return at(118, 30, sack(150, -3)) + at(10, 86, tin(92, -6)) + at(250, 150, bowl(96)) + at(266, 10, wheat(46, 14)) + at(14, 0, spark(34, a));
    case 'mobile': return at(126, 10, phone(112, -6, a)) + at(16, 120, buds(84)) + at(236, 182, cable(110, a)) + at(262, 40, spark(40, a)) + at(40, 40, spark(26, '#fff'));
    case 'clothes': return at(104, 12, hanger(150, '#C2456E')) + at(-2, 150, folds(118)) + at(258, 40, tag(70, a)) + at(250, 170, spark(38, a)) + at(30, 40, spark(26, '#fff'));
    case 'electrician': return at(110, 14, bulb(150, -6, a)) + at(0, 64, fan(96)) + at(268, 30, bolt(46, 14, a)) + at(16, 206, ac(104)) + at(266, 184, plug(58, 12));
    case 'tailor': return at(118, 30, shirt(140)) + at(0, 40, scissors(120, -24)) + at(258, 16, spool(66, '#E85D75')) + at(12, 186, tape(140)) + at(268, 170, spool(54, a));
    case 'beauty': return at(118, 8, mirror(120, a)) + at(30, 60, lipstick(52, -14)) + at(244, 140, comb(100, -20)) + at(262, 20, flower(56, a)) + at(-6, 200, flower(46, '#fff'));
    case 'tutor': return at(104, 60, books(160)) + at(10, 20, slate(104)) + at(190, 18, pencil(150, -24)) + at(262, 190, star(44, a)) + at(16, 200, star(30, '#fff'));
    case 'repair': return at(110, 40, gear(130, a)) + at(-4, 120, wrench(150, -20)) + at(230, 30, driver(120, 30)) + at(252, 190, gear(64, '#9AA3B5')) + at(30, 20, bolt(34, -10, a));
    case 'farmer': return at(110, 36, basket(160)) + at(0, 150, turmeric(124, -8)) + at(262, 14, sun(70, a)) + at(16, 30, sprout(62)) + at(262, 176, sprout(54));
    case 'hotel': return at(124, 10, tiffin(116)) + at(-2, 160, plate(150)) + at(20, 30, chai(58)) + at(262, 120, chai(54)) + at(270, 20, spark(40, a));
    case 'milk': return at(118, 18, can(120)) + at(16, 70, bottle(60, a)) + at(262, 150, glass(58)) + at(256, 24, spark(40, a)) + at(0, 210, spark(28, '#fff'));
    case 'driver': return at(70, 60, auto(190, a)) + at(-6, 214, car(120)) + at(236, 220, tractor(100)) + at(272, 10, star(40, a)) + at(20, 20, spark(30, '#fff'));
    case 'rent': return at(100, 40, house(170, a)) + at(-4, 150, board(104)) + at(258, 190, key(86, a)) + at(268, 20, star(40, a)) + at(20, 30, spark(28, '#fff'));
    case 'service': return at(120, 30, cal(140, a)) + at(10, 110, bag(100, '#fff')) + at(262, 40, star(48, a)) + at(254, 180, spark(44, '#fff')) + at(24, 20, star(30, a));
    default: return at(116, 24, bag(140, a)) + at(10, 120, gift(90)) + at(262, 30, star(48, a)) + at(256, 182, spark(44, '#fff')) + at(30, 24, star(30, a));
  }
}

// ---------- small picture for an item or service card ----------
const JARS = [['#D9781E', '#B5531A'], ['#4E5E22', '#2E3B12'], ['#E6B92E', '#C7901B'], ['#C08A3E', '#8E5E22'], ['#B23A2A', '#7E2316'], ['#7A5230', '#4F3218']];
export function itemArt(type, i, p) {
  const a = p.accent;
  const pick = (list) => list[i % list.length]();
  switch (type) {
    case 'food': { const [f, c] = JARS[i % JARS.length]; return jar(f, c, 'i' + i, 120, 0, i % 2 ? '#7A1A12' : '#A3261A'); }
    case 'kirana': return pick([() => sack(96), () => tin(70), () => bowl(110), () => wheat(44)]);
    case 'mobile': return pick([() => phone(64, 0, a), () => buds(96), () => cable(116, a), () => spark(60, a)]);
    case 'clothes': return pick([() => hanger(104, '#C2456E'), () => folds(116), () => shirt(100, '#F4B6C2'), () => tag(96, a)]);
    case 'electrician': return pick([() => fan(84), () => ac(116), () => plug(60), () => bolt(52, 0, a), () => bulb(70, 0, a)]);
    case 'tailor': return pick([() => shirt(96), () => scissors(104), () => spool(64, '#E85D75'), () => tape(118)]);
    case 'beauty': return pick([() => lipstick(44), () => mirror(66, a), () => comb(110), () => flower(72, a)]);
    case 'tutor': return pick([() => books(116), () => slate(100), () => pencil(130), () => star(64, a)]);
    case 'repair': return pick([() => gear(84, a), () => wrench(126), () => driver(126), () => gear(70, '#9AA3B5')]);
    case 'farmer': return pick([() => turmeric(130), () => basket(130), () => sprout(84), () => sun(84, a)]);
    case 'hotel': return pick([() => plate(140), () => tiffin(80), () => chai(64), () => plate(130)]);
    case 'milk': return pick([() => can(80), () => bottle(50, a), () => glass(56), () => can(76, '#E2E8F0')]);
    case 'driver': return pick([() => auto(140, a), () => car(130), () => tractor(116), () => auto(130, '#4ADE80')]);
    case 'rent': return pick([() => house(130, a), () => key(110, a), () => board(100), () => house(120, '#7FA7F0')]);
    default: return pick([() => bag(84, a), () => gift(84), () => star(64, a), () => cal(84, a)]);
  }
}

export const smallMark = (type, p) => (TYPEMARK[type] || TYPEMARK.other)(p);
const TYPEMARK = {
  electrician: (p) => bolt(18, 0, p.accent),
  repair: (p) => gear(26, p.accent),
  tutor: (p) => star(24, p.accent),
  beauty: (p) => flower(26, p.accent),
  tailor: (p) => spool(20, p.accent),
  other: (p) => star(24, p.accent),
};
