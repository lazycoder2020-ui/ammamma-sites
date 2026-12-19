// Voice and pasted lists → clean items. Speech-to-text runs on the phone when it can
// (free); otherwise Whisper on Workers AI. The text is then structured by a Workers AI model.

const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const WHISPER = '@cf/openai/whisper-large-v3-turbo';
const UNITS = ['kg', 'piece', 'packet', 'litre', 'none'];

const SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          price: { type: 'string' },
          unit: { type: 'string', enum: UNITS },
          cat: { type: 'string' },
        },
        required: ['name', 'price', 'unit', 'cat'],
      },
    },
  },
  required: ['items'],
};

const SYSTEM = `You turn a shop owner's spoken or typed product list into clean items.
The owner is in Telangana or Andhra Pradesh and may speak Telugu, English, or a mix (Tenglish), often transcribed imperfectly.
Rules:
- One entry per product mentioned. Never invent products or prices that were not said.
- name: the product as the owner said it. If they said it in Telugu, write it in Telugu script and add " · " plus the common English name when you are sure of it (for example "ఆవకాయ · Mango pickle"). If they said it in English, keep English. Keep brand names. Max 50 characters.
- price: whole rupees as digits only, for example "180". Convert Telugu or English number words: నూట ఎనభై = 180, రెండు వందలు = 200, యాభై = 50, వెయ్యి = 1000, పదిహేను వందలు = 1500. If no price was said, use "".
- unit: "kg" for kilo/kg/కిలో, "litre" for litre/లీటర్/liter, "packet" for packet/ప్యాకెట్/pack, "piece" for piece/ఒక్కటి/each/dozen counted items, otherwise "none". Half kilo prices stay as said, unit "none", and add "(½ kg)" to the name.
- cat: a short English section name grouping similar products, for example "Rice & grains", "Dals", "Oils", "Spices", "Pickles", "Snacks", "Soaps & care", "Phones", "Accessories", "Services". Use the same section name for similar items.
Return only JSON matching the schema.`;

export async function transcribe(env, audioBytes) {
  let bin = '';
  for (let i = 0; i < audioBytes.length; i += 0x8000) bin += String.fromCharCode(...audioBytes.subarray(i, i + 0x8000));
  const out = await env.AI.run(WHISPER, { audio: btoa(bin), language: 'te', vad_filter: true, initial_prompt: 'ఆవకాయ కిలో నూట ఎనభై, Toor dal 140 kg, Sunflower oil litre 165.' });
  return String(out?.text || '').trim();
}

// Workers AI returns the JSON in a few shapes (object, string, fenced string, OpenAI-style choices).
function findItems(out, depth = 0) {
  if (out == null || depth > 4) return [];
  if (typeof out === 'string') {
    const t = out.replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
    const start = t.search(/[[{]/);
    if (start < 0) return [];
    try { return findItems(JSON.parse(t.slice(start)), depth + 1); } catch { return []; }
  }
  if (Array.isArray(out)) return out.length && typeof out[0] === 'object' && 'name' in out[0] ? out : [];
  if (typeof out === 'object') {
    if (Array.isArray(out.items)) return out.items;
    for (const k of ['response', 'result', 'output', 'content', 'message', 'text']) {
      const got = findItems(out[k], depth + 1);
      if (got.length) return got;
    }
    if (Array.isArray(out.choices)) return findItems(out.choices[0]?.message?.content, depth + 1);
  }
  return [];
}

export async function itemsFromText(env, text, known = []) {
  const user = (known.length ? `Items already in the shop (if the owner talks about one of these, for example to change its price, return it with exactly this name):\n${known.join('\n')}\n\n` : '') + `Owner said:\n${text.slice(0, 3000)}`;
  const messages = [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }];
  let out = null;
  try {
    out = await env.AI.run(MODEL, { messages, response_format: { type: 'json_schema', json_schema: SCHEMA }, max_tokens: 4000, temperature: 0.1 });
  } catch (e) { out = null; }
  if (!findItems(out).length) {
    // Strict JSON mode sometimes returns an empty list; ask again in plain text and read the JSON out of it.
    out = await env.AI.run(MODEL, {
      messages: [{ role: 'system', content: SYSTEM + '\nReply with only a JSON object like {"items":[{"name":"...","price":"180","unit":"kg","cat":"Pickles"}]} and nothing else.' }, { role: 'user', content: user }],
      max_tokens: 4000, temperature: 0.1,
    });
  }
  const items = findItems(out);
  if (!items.length) itemsFromText.lastShape = [typeof out, out && typeof out === 'object' ? Object.keys(out).join(',') : '', typeof out?.response, Array.isArray(out?.response?.items) ? 'items:' + out.response.items.length : ''].join('|');
  if (!items.length) console.log('voice: no items, shape', typeof out, out && Object.keys(out), typeof out?.response, String(JSON.stringify(out)).slice(0, 300));
  return items.slice(0, 300).map((it) => ({
    name: String(it.name || '').slice(0, 50),
    price: /^\d{1,6}$/.test(String(it.price || '')) ? String(it.price) : '',
    unit: UNITS.includes(it.unit) ? it.unit : 'none',
    cat: String(it.cat || '').slice(0, 30),
    inStock: true,
    photo: '',
  })).filter((it) => it.name.trim());
}
