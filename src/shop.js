// Shop data: the only shape we ever store. Everything is plain text; nothing the
// owner types is ever treated as HTML or code.

export const TYPES = {
  kirana: { te: 'కిరాణా', en: 'Kirana', theme: 'green' },
  food: { te: 'పచ్చళ్ళు, food', en: 'Pickles & food', theme: 'turmeric' },
  tailor: { te: 'టైలర్', en: 'Tailor', theme: 'indigo' },
  mobile: { te: 'మొబైల్ shop', en: 'Mobile shop', theme: 'blue' },
  beauty: { te: 'బ్యూటీ parlour', en: 'Beauty parlour', theme: 'rose' },
  other: { te: 'ఇంకేదైనా', en: 'Other', theme: 'green' },
};

export const UNITS = {
  kg: 'కిలో · kg', piece: 'ఒక్కటి · piece', packet: 'ప్యాకెట్ · packet', litre: 'లీటర్ · litre', none: '',
};

// Scam and spam words. A shop site never needs these; we refuse them.
const BLOCKED = [
  'loan', 'lottery', 'investment', 'invest now', 'crypto', 'bitcoin', 'betting', 'casino', 'jackpot',
  'double your money', 'double money', 'otp', 'kyc', 'aadhaar update', 'pan update', 'customer care',
  'work from home', 'earn daily', 'whatsapp me for job', 'xxx', 'escort',
];

const clean = (v, max) =>
  String(v ?? '')
    .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

const PHOTO_KEY = /^p\/[A-Za-z0-9_-]{16,40}\.(jpg|webp)$/;

export function blockedWord(data) {
  const text = JSON.stringify(data).toLowerCase();
  return BLOCKED.find((w) => text.includes(w)) || null;
}

// Returns { ok, data } or { ok:false, field }.
export function validate(input) {
  const d = input && typeof input === 'object' ? input : {};
  const type = TYPES[d.type] ? d.type : 'other';
  const name = clean(d.name, 60);
  if (name.length < 2) return { ok: false, field: 'name' };
  const whatsapp = String(d.whatsapp ?? '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(whatsapp)) return { ok: false, field: 'whatsapp' };
  const items = (Array.isArray(d.items) ? d.items : []).slice(0, 300).map((it) => ({
    name: clean(it?.name, 50),
    price: /^\d{1,6}$/.test(String(it?.price ?? '').trim()) ? String(it.price).trim() : '',
    unit: UNITS[it?.unit] !== undefined ? it.unit : 'none',
    inStock: it?.inStock !== false,
    photo: PHOTO_KEY.test(it?.photo || '') ? it.photo : '',
    cat: clean(it?.cat, 30),
  })).filter((it) => it.name.length > 0);
  const out = {
    v: 1,
    type,
    name,
    nameAlt: clean(d.nameAlt, 60),
    area: clean(d.area, 80),
    hours: clean(d.hours, 60),
    about: clean(d.about, 200),
    whatsapp,
    open: d.open !== false,
    cover: PHOTO_KEY.test(d.cover || '') ? d.cover : '',
    items,
  };
  return { ok: true, data: out };
}

export function slugFrom(name) {
  const base = String(name)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30);
  return base.length >= 3 ? base : '';
}
