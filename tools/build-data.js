#!/usr/bin/env node
// Builds data.js's English course from content/*.json (Dec 2026). The content files are the source: fix a
// translation there (the native speaker's corrections go there too), then run `node tools/build-data.js` and the
// tests. Each block this script writes replaces the block of the same name in data.js, with the comments that
// sat above it; blocks it doesn't write (the Italian sections bo-bai doesn't show yet) stay as they are. It then runs
// tools/scenes/build.js, which writes scenes.js, the Scenes' pictures, from the nouns just built.
//
// The content's keys for nouns, verbs, adjectives and small words are Il Mazzo's Italian ids: the order and the
// topics come from Il Mazzo's (content/italian-source.json), mapped through each word's English answer.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'data.js');
const read = f => { const p = path.join(ROOT, 'content', f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
const src = read('italian-source.json');
const uniq = a => [...new Set(a.filter(x => x != null))];
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const blocks = {};

// ---- Nouns ----
const NOUN_THEME_VI = read('noun-themes.json');
const nounsOut = [...(read('nouns-a.json') || []), ...(read('nouns-b.json') || [])];
if (nounsOut.length) {
  const core = gl => gl.replace(/^the /, '').replace(/\s*\([^)]*\)\s*/g, ' ').trim().split('/')[0].trim().toLowerCase();
  const items = new Map();   // the English answer → its item (two Italian nouns with one English word are one card)
  const keyOfCore = new Map();
  for (const n of nounsOut) {
    const key = n.answer.trim();
    keyOfCore.set(n.key, key);
    if (items.has(key)) continue;
    items.set(key, { en: n.vi, it: key, noun: key, g: 'n', count: n.count || 'c', alts: uniq(n.also || []).filter(a => a !== key),
                     note: n.note || null });   // an irregular plural is in the note itself (Dec 2026 review)
  }
  const keyOf = it => src.nounGloss[it] ? keyOfCore.get(core(src.nounGloss[it])) : null;
  blocks.NOUN_ITEMS = [...items.values()].map(({ note, ...n }) => (n.alts.length ? n : (({ alts, ...r }) => r)(n)));
  blocks.NOUN_NOTES = Object.fromEntries([...items.values()].filter(n => n.note).map(n => [n.noun, n.note]));
  // A noun Il Mazzo's frozen lists don't reach (Le scene's, Dec 2026) says where it goes itself: `topics`, Il Mazzo's
  // topic keys it joins, and `after`, the noun it ranks just after (one that's new too is placed first; nouns that name
  // the same one follow in file order)
  const order = uniq(src.nounOrder.map(keyOf)), behind = {};
  const known = new Set(src.nounThemes.map(t => t.key));
  nounsOut.forEach(n => (n.topics || []).forEach(t => { if (!known.has(t)) throw new Error(`${n.answer}: no topic ${t}`); }));
  let waiting = nounsOut.filter(n => n.after && !order.includes(n.answer.trim()));
  while (waiting.length) {
    const next = waiting.filter(n => !order.includes(behind[n.after] || n.after));
    if (next.length === waiting.length) throw new Error(`no place to rank ${waiting.map(n => `${n.answer} (after ${n.after})`).join(', ')}`);
    for (const n of waiting.filter(x => !next.includes(x))) {
      order.splice(order.indexOf(behind[n.after] || n.after) + 1, 0, n.answer.trim());
      behind[n.after] = n.answer.trim();
    }
    waiting = next;
  }
  blocks.NOUN_FREQUENCY_ORDER = [...order, ...[...items.keys()].filter(k => !order.includes(k))];
  blocks.NOUN_THEMES = src.nounThemes.filter(t => NOUN_THEME_VI[t.en])
    .map(t => ({ key: t.key, label: t.en, en: NOUN_THEME_VI[t.en],
                 nouns: uniq([...t.nouns.map(keyOf), ...nounsOut.filter(n => (n.topics || []).includes(t.key)).map(n => n.answer.trim())]) }));
}

// ---- Verbs: the present simple (Presente) and the past (the Participi slot) ----
const verbsOut = read('verbs.json');
if (verbsOut) {
  const MODALS = new Set(['can', 'must', 'may', 'might', 'should', 'will', 'would', 'could', 'shall']);
  const CORE = ['be', 'have', 'do', 'go'];
  const heRule = inf => { const [b, ...r] = inf.split(' '); return [/(s|sh|ch|x|z|o)$/.test(b) ? `${b}es` : /[^aeiou]y$/.test(b) ? `${b.slice(0, -1)}ies` : `${b}s`, ...r].join(' '); };
  const seen = new Map(), keyOf = {};
  for (const v of verbsOut) {
    const key = v.answer.trim().replace(/^to /, '');
    keyOf[v.key] = key;
    if (v.dup || seen.has(key)) continue;
    seen.set(key, v);
  }
  const irregular = k => CORE.includes(k) || MODALS.has(k) || seen.get(k).he !== heRule(k);
  const P = ['io', 'tu', 'lui', 'noi', 'voi', 'loro'];
  const make = (key, v) => {
    const be = key === 'be', he = MODALS.has(key) ? key : v.he;
    const conj = be ? { io: 'am', tu: 'are', lui: 'is', noi: 'are', voi: 'are', loro: 'are' }
                    : Object.fromEntries(P.map(p => [p, p === 'lui' ? he : key]));
    const vi = v.vi.trim();
    const prompts = { io: `tôi ${vi}`, tu: `bạn ${vi}`, lui: `anh ấy/cô ấy ${vi}`, noi: `chúng tôi ${vi}`, voi: `các bạn ${vi}`, loro: `họ ${vi}` };
    return { it: key, en: vi, conj, prompts, past: v.past, pp: v.pp, ...(v.also && v.also.length ? { alts: v.also } : {}) };
  };
  const all = [...seen.entries()];
  blocks.verbData = all.filter(([k]) => !irregular(k)).map(([k, v]) => make(k, v));
  blocks.irregularVerbData = all.filter(([k]) => irregular(k)).map(([k, v]) => make(k, v));
  const notes = (list) => Object.fromEntries(list.filter(([, v]) => v.note).map(([k, v]) => [k, v.note]));
  blocks.VERB_NOTES = notes(all.filter(([k]) => !irregular(k)));
  blocks.IRREG_NOTES = notes(all.filter(([k]) => irregular(k)));
  const order = uniq(src.verbOrder.map(it => keyOf[it]));
  const allOrder = [...order, ...[...seen.keys()].filter(k => !order.includes(k))];
  blocks.VERB_ALL_ORDER = allOrder;
  blocks.VERB_FREQUENCY_ORDER = allOrder.filter(k => !irregular(k));
  blocks.EN_IRREG_ORDER = allOrder.filter(k => irregular(k));
  const VERB_TOPIC_VI = { 'Communicating': 'Giao tiếp', 'Movement & travel': 'Di chuyển', 'Everyday life': 'Cuộc sống hằng ngày',
    'Mind & feelings': 'Suy nghĩ và cảm xúc', 'Starting, changing & ending': 'Bắt đầu và kết thúc', 'With other people': 'Với người khác' };
  const regular = blocks.verbData.map(v => v.it);
  blocks.EN_VERB_THEMES = [
    { key: 's', label: '+ s', en: 'thêm -s: speaks', nouns: regular.filter(k => !/(s|sh|ch|x|z|o)$/.test(k.split(' ')[0]) && !/[^aeiou]y$/.test(k.split(' ')[0])) },
    { key: 'es', label: '+ es', en: 'thêm -es: watches', nouns: regular.filter(k => /(s|sh|ch|x|z|o)$/.test(k.split(' ')[0])) },
    { key: 'ies', label: 'y → ies', en: 'studies, tries', nouns: regular.filter(k => /[^aeiou]y$/.test(k.split(' ')[0])) },
    ...src.verbTopics.map(t => ({ key: t.key, label: t.en, en: VERB_TOPIC_VI[t.en] || t.en, nouns: uniq(t.nouns.map(it => keyOf[it]).filter(k => regular.includes(k))) }))
  ].filter(t => t.nouns.length);
  const irr = blocks.irregularVerbData.map(v => v.it);
  blocks.EN_IRREG_THEMES = [
    { key: 'core', label: 'Be, have, do, go', en: 'bốn động từ cốt lõi', nouns: CORE.filter(k => irr.includes(k)) },
    { key: 'modals', label: 'Modal verbs', en: 'không thêm -s: he can', nouns: irr.filter(k => MODALS.has(k)) },
    { key: 'others', label: 'Others', en: 'các động từ khác', nouns: irr.filter(k => !CORE.includes(k) && !MODALS.has(k)) }
  ].filter(t => t.nouns.length);
}

// ---- Adjectives ----
const adjsOut = read('adjs.json');
if (adjsOut) {
  const seen = new Map(), keyOf = {};
  for (const a of adjsOut) {
    const key = a.answer.trim();
    keyOf[a.key] = key;
    if (a.dup || seen.has(key)) continue;
    seen.set(key, a);
  }
  blocks.adjData = [...seen.entries()].map(([key, a]) => {
    const forms = a.comparative && a.superlative ? `<b>${key}</b> → <b>${a.comparative}</b> → <b>${a.superlative}</b>` : '';
    return { en: a.vi, it: key, type: 'inv', ...(a.also && a.also.length ? { alts: uniq(a.also).filter(x => x !== key) } : {}),
             comparative: a.comparative || null, superlative: a.superlative || null, note: [a.note, forms].filter(Boolean).join('<br>') || null };
  });
  blocks.ADJ_FORMS = Object.fromEntries([...seen.keys()].map(k => [k, [k, k, k, k]]));
  blocks.ADJ_NEW_NOTES = {};
  const order = uniq(src.adjOrder.map(it => keyOf[it]));
  blocks.ADJ_FREQUENCY_ORDER = [...order, ...[...seen.keys()].filter(k => !order.includes(k))];
  const ADJ_TOPIC_VI = { 'Size & shape': 'Kích thước và hình dạng', 'Quality': 'Chất lượng', 'Order & age': 'Thứ tự và tuổi', 'Sensation': 'Cảm giác',
    'Ability': 'Khả năng', 'Emotions': 'Cảm xúc', 'Wealth': 'Giàu nghèo', 'Condition': 'Tình trạng', 'Colours': 'Màu sắc', 'Personality': 'Tính cách',
    'Nationality': 'Quốc tịch', 'Comparing': 'So sánh', 'Public life': 'Đời sống xã hội', 'Near & far': 'Gần và xa', 'How much': 'Bao nhiêu' };
  blocks.EN_ADJ_THEMES = src.adjTopics.map(t => ({ key: t.key, label: t.en, en: ADJ_TOPIC_VI[t.en] || t.en, nouns: uniq(t.nouns.map(it => keyOf[it])) })).filter(t => t.nouns.length);
}

// ---- Small words ----
const smallOut = read('small.json');
if (smallOut) {
  const seen = new Map(), keyOf = {};
  for (const p of smallOut) {
    const key = slug(p.answer);
    keyOf[p.key] = key;
    if (p.dup || seen.has(key)) continue;
    seen.set(key, p);
  }
  blocks.AVV_DATA = [...seen.entries()].map(([key, p]) => ({ key, it: p.answer, en: p.vi, enAlts: [], itAlts: uniq(p.also || []).filter(x => x !== p.answer),
                                                            reg: 'neutral', themes: String(p.theme).split(','), note: p.note || null }));
  blocks.AVV_EXAMPLES = Object.fromEntries([...seen.entries()].map(([key, p]) => [key, [p.example_en, p.example_vi]]));
  const order = uniq(src.smallOrder.map(it => keyOf[it]));
  blocks.AVV_ORDER = [...order, ...[...seen.keys()].filter(k => !order.includes(k))];
  blocks.AVV_TWINS = [];
}

// ---- Biochemistry (Dec 2026): 200 nouns of plant-active R&D, from sourcing to the finished product ----
// Checked as Nouns are (checkAnswer): a, an or the may come first, but it must fit. `count` is c, u, both or pl (a
// plural-only noun, never with a or an); `also` the other answers (abbreviations, -ize and American spellings)
const biochem = read('biochem.json'), biochemThemes = read('biochem-themes.json');
if (biochem && biochemThemes) {
  blocks.BIOCHEM_ITEMS = biochem.map(b => ({ en: b.vi, it: b.answer, noun: b.answer, g: 'n', count: b.count,
                                             ...(b.also && b.also.length ? { alts: uniq(b.also).filter(x => x !== b.answer) } : {}), note: b.note }));
  blocks.BIOCHEM_THEMES = biochemThemes.map(t => ({ key: `bio-${t.key}`, label: t.label, en: t.vi, nouns: biochem.filter(b => b.theme === t.key).map(b => b.answer) }));
  blocks.BIOCHEM_ORDER = biochem.map(b => b.answer);   // the content's own order: each topic as it runs, sourcing to the finished product
}

// ---- Phrases ----
const phrases = read('phrases.json'), phraseThemes = read('phrases-themes.json');
if (phrases && phraseThemes) {
  blocks.phraseData = phrases.map(p => ({ key: p.key, it: p.en, en: p.vi, enAlts: [], itAlts: uniq(p.also || []).filter(x => x !== p.en), reg: 'neutral', themes: [p.theme] }));
  blocks.PHRASE_NOTES = Object.fromEntries(phrases.filter(p => p.note).map(p => [p.key, p.note]));
  blocks.EN_PHRASE_THEMES = phraseThemes.map(t => ({ key: t.key, label: t.label, en: t.vi }));
  blocks.EN_PHRASE_ORDER = phrases.map(p => p.key);
}

// ---- Grammar: articles, possessives, pronouns, prepositions, "be" — phrase decks with a map ----
const grammar = {};
for (const name of ['articles', 'possessives', 'pronouns', 'prepositions', 'be']) {
  const items = read(`${name}.json`), themes = read(`${name}-themes.json`);
  if (!items || !themes) continue;
  grammar[name] = {
    themes: themes.map(t => ({ key: t.key, label: t.label, en: t.vi, rule: t.rule_vi || '' })),
    items: items.map(p => ({ key: p.key, it: p.en, en: p.vi, itAlts: uniq(p.also || []).filter(x => x !== p.en), theme: p.theme, note: p.note || null }))
  };
}
blocks.EN_GRAMMAR = grammar;

// Il Mazzo's origins and its word weights are Italian: none here yet
// Where each word comes from: content/origins-*.json, one line a word in Il Mazzo's format, kind|key|marks|label|vi|word
// (vi: the Vietnamese words from the same source, word:Route). Only lines for words still in the deck.
{
  const keys = { n: new Set(blocks.NOUN_ITEMS.map(n => n.noun)), v: new Set([...blocks.verbData, ...blocks.irregularVerbData].map(v => v.it)),
                 a: new Set(blocks.adjData.map(a => a.it)), d: new Set(blocks.AVV_DATA.map(p => p.key)) };
  const files = fs.readdirSync(path.join(ROOT, 'content')).filter(f => /^origins-.*\.json$/.test(f)).sort();
  const seen = new Set();
  blocks.ORIGINS_TEXT = files.flatMap(f => read(f)).filter(o => keys[o.kind] && keys[o.kind].has(o.key) && !seen.has(`${o.kind}|${o.key}`) && seen.add(`${o.kind}|${o.key}`))
    .map(o => [o.kind, o.key, o.marks.join(' '), o.label || '', (o.vi || []).map(([w, r]) => (r ? `${w}:${r}` : w)).join(','), o.word || '', o.route || '']
          .join('|').replace(/\|+$/, '')).join('\n');   // the 7th field: the route's word (Dec 2026), only on two marks and no relatives
}
blocks.NUMERI_NOTES = {};

// ---- Write: each block in place of its namesake (and the comments above it), new ones at the end ----
function ser(v, ind) {
  const pad = `${ind}  `;
  if (Array.isArray(v)) {
    if (!v.length) return '[]';
    if (v.every(x => x === null || typeof x !== 'object')) return JSON.stringify(v);
    return `[\n${v.map(x => pad + (Array.isArray(x) || (x && typeof x === 'object' && Object.values(x).some(y => Array.isArray(y) && y.some(z => z && typeof z === 'object'))) ? ser(x, pad) : JSON.stringify(x))).join(',\n')}\n${ind}]`;
  }
  if (v && typeof v === 'object') {
    const e = Object.entries(v);
    if (!e.length) return '{}';
    return `{\n${e.map(([k, x]) => `${pad}${JSON.stringify(k)}: ${x && typeof x === 'object' ? ser(x, pad) : JSON.stringify(x)}`).join(',\n')}\n${ind}}`;
  }
  return JSON.stringify(v);
}
const lines = fs.readFileSync(DATA, 'utf8').split('\n');
const STMT = /^ {2}const ([A-Za-z_]+) = /, EDGE = /^ {2}(const |\/\/)/;
for (const [name, value] of Object.entries(blocks)) {
  const text = `  // Built by tools/build-data.js from content/: edit the content, then run it\n  const ${name} = ${ser(value, '  ')};`;
  let at = lines.findIndex(l => (STMT.exec(l) || [])[1] === name);
  if (at < 0) { lines.push('', ...text.split('\n')); continue; }
  let end = at + 1;
  while (end < lines.length && !EDGE.test(lines[end])) end++;
  while (end > at + 1 && lines[end - 1].trim() === '') end--;   // keep the blank line before the next block
  let top = at;
  while (top > 0 && /^ {2}\/\//.test(lines[top - 1])) top--;
  lines.splice(top, end - top, ...text.split('\n'));
}
const out = lines.join('\n');
// It must still be plain data that runs on its own
const ctx = {};
vm.createContext(ctx);
vm.runInContext(out, ctx, { filename: 'data.js' });
fs.writeFileSync(DATA, out);
const count = v => (Array.isArray(v) ? v.length : Object.keys(v).length);
console.log(Object.entries(blocks).map(([k, v]) => `${k} ${typeof v === 'string' ? '' : count(v)}`).join(' · '));
// The Scenes' pictures carry their nouns' Vietnamese prompts, so scenes.js is built again from the new data.js (Dec 2026)
require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'scenes', 'build.js')], { stdio: 'inherit' });
