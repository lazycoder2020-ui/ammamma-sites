// Shop data: the only shape we ever store. Everything is plain text; nothing the
// owner types is ever treated as HTML or code.

// kind: 'shop' sells things (basket + order), 'service' does work (book a visit).
export const TYPES = {
  kirana: { te: 'కిరాణా', en: 'Kirana store', kind: 'shop' },
  food: { te: 'పచ్చళ్ళు, food', en: 'Pickles & food', kind: 'shop' },
  mobile: { te: 'మొబైల్ shop', en: 'Mobile shop', kind: 'shop' },
  clothes: { te: 'బట్టల shop', en: 'Clothes shop', kind: 'shop' },
  farmer: { te: 'రైతు', en: 'Farmer', kind: 'shop' },
  hotel: { te: 'హోటల్, tiffin', en: 'Hotel & tiffin', kind: 'shop' },
  milk: { te: 'పాలు, dairy', en: 'Milk & dairy', kind: 'shop' },
  other: { te: 'ఇంకేదైనా shop', en: 'Shop', kind: 'shop' },
  electrician: { te: 'ఎలక్ట్రీషియన్', en: 'Electrician', kind: 'service' },
  tailor: { te: 'టైలర్', en: 'Tailor', kind: 'service' },
  beauty: { te: 'బ్యూటీ parlour', en: 'Beauty parlour', kind: 'service' },
  tutor: { te: 'ట్యూషన్', en: 'Tuition', kind: 'service' },
  repair: { te: 'రిపేర్', en: 'Repairs', kind: 'service' },
  driver: { te: 'డ్రైవర్, hire', en: 'Driver & hire', kind: 'service' },
  rent: { te: 'అద్దె, అమ్మకం', en: 'Rent & sale', kind: 'service' },
  service: { te: 'ఇంకేదైనా సేవ', en: 'Service', kind: 'service' },
};

export const UNITS = {
  kg: 'కిలో · kg', piece: 'ఒక్కటి · piece', packet: 'ప్యాకెట్ · packet', litre: 'లీటర్ · litre', dozen: 'డజన్ · dozen', quintal: 'క్వింటాల్ · quintal', plate: 'ప్లేట్ · plate', km: 'కి.మీ · per km', day: 'రోజుకు · per day', total: 'మొత్తం · total',
  from: 'నుంచి · from', visit: 'ఒక్కసారికి · per visit', hour: 'గంటకు · per hour', month: 'నెలకు · per month', none: '',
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
    best: it?.best === true,
    veg: ['veg', 'nonveg'].includes(it?.veg) ? it.veg : '',
  })).filter((it) => it.name.length > 0);
  const areas = (Array.isArray(d.areas) ? d.areas : []).map((a) => clean(a, 30)).filter(Boolean).slice(0, 12);
  const gallery = (Array.isArray(d.gallery) ? d.gallery : []).filter((k) => PHOTO_KEY.test(k || '')).slice(0, 8);
  const years = Math.max(0, Math.min(80, parseInt(d.years, 10) || 0));
  const out = {
    v: 2,
    type,
    kind: TYPES[type].kind,
    name,
    nameAlt: clean(d.nameAlt, 60),
    area: clean(d.area, 80),
    hours: clean(d.hours, 60),
    about: clean(d.about, 200),
    whatsapp,
    open: d.open !== false,
    cover: PHOTO_KEY.test(d.cover || '') ? d.cover : '',
    owner: PHOTO_KEY.test(d.owner || '') ? d.owner : '',
    lang: ['en', 'hi'].includes(d.lang) ? d.lang : 'te',
    listed: d.listed !== false,
    geo: (() => {
      const la = Number(d.geo?.lat), ln = Number(d.geo?.lng);
      return d.geo && Number.isFinite(la) && Number.isFinite(ln) && Math.abs(la) <= 90 && Math.abs(ln) <= 180 && (la || ln) ? { lat: Math.round(la * 1e5) / 1e5, lng: Math.round(ln * 1e5) / 1e5 } : null;
    })(),
    town: clean(String(d.area || '').split(',').pop(), 40).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30),
    upi: /^[A-Za-z0-9._-]{2,64}@[A-Za-z]{2,32}$/.test(String(d.upi || '').trim()) ? String(d.upi).trim() : '',
    delivery: {
      pickup: d.delivery?.pickup !== false,
      home: d.delivery?.home === true,
      charge: /^\d{1,4}$/.test(String(d.delivery?.charge ?? '')) ? String(d.delivery.charge) : '',
      min: /^\d{1,5}$/.test(String(d.delivery?.min ?? '')) ? String(d.delivery.min) : '',
    },
    offer: { text: clean(d.offer?.text, 60), until: /^\d{4}-\d{2}-\d{2}$/.test(d.offer?.until || '') ? d.offer.until : '' },
    times: {
      open: /^([01]\d|2[0-3]):[0-5]\d$/.test(d.times?.open || '') ? d.times.open : '',
      close: /^([01]\d|2[0-3]):[0-5]\d$/.test(d.times?.close || '') ? d.times.close : '',
      off: (Array.isArray(d.times?.off) ? d.times.off : []).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6).slice(0, 7),
    },
    tagline: clean(d.tagline, 70),
    story: clean(d.story, 400),
    years,
    areas,
    gallery,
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
