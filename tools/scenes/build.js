// Builds scenes.js, the Scenes' pictures, from the drawings in this folder: node tools/scenes/build.js (Dec 2026, as
// Il Mazzo's Le scene, its commit c1ebaad). Edit a drawing or names.js here and build again; never edit scenes.js by hand.
//
// A drawing (cucina.js) is Il Mazzo's own: SVG on a 1600 × 1000 grid, drawn back to front, each thing you can name its
// own group (so a click lands on the thing's own shape), `decor` scenery. It names its things by Il Mazzo's Italian
// nouns; names.js says which Bộ Bài noun each one is (and other English names, plurals, the Vietnamese shown). Each
// thing's pin is where its name tag's line ends; the tags are laid out here, so that with every thing named no two
// overlap (or hardly). The build fails on a thing names.js doesn't name, or names with a noun that isn't in data.js.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');

// id: the picture's address (#/scenes/kitchen) and its key in the saved progress; title: its English name; en: the Vietnamese
const SCENES = [
  { id: 'kitchen', title: 'The kitchen', en: 'Nhà bếp', src: './cucina', names: 'cucina' },
];
const NAMES = require('./names');

// The deck's nouns, read from data.js as the page reads it
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8') + ';this.NOUNS = NOUN_ITEMS;', ctx);
const NOUNS = new Map(ctx.NOUNS.map(n => [n.noun, n]));

// Name tags: each starts just above its pin and is pushed off the others (and kept in the picture), 900 rounds
function layTags(things) {
  const H = 20;
  const tags = things.map(t => {
    const w = Math.round(t.noun.length * 6.7 + 16);
    return { w, h: H, x: t.ax, y: t.ay - 20, x0: t.ax, y0: t.ay - 20 };
  });
  for (let iter = 0; iter < 900; iter++) {
    const step = iter < 600 ? 0.5 : 0.25;
    for (let i = 0; i < tags.length; i++) {
      const a = tags[i];
      for (let j = i + 1; j < tags.length; j++) {
        const b = tags[j];
        const ox = (a.w + b.w) / 2 + 4 - Math.abs(a.x - b.x);
        const oy = (a.h + b.h) / 2 + 3 - Math.abs(a.y - b.y);
        if (ox > 0 && oy > 0) {
          if (oy < ox * 1.6) { const s = (a.y < b.y ? -1 : 1) * oy * step; a.y += s; b.y -= s; }
          else { const s = (a.x < b.x ? -1 : 1) * ox * step; a.x += s; b.x -= s; }
        }
      }
      a.x += (a.x0 - a.x) * 0.02; a.y += (a.y0 - a.y) * 0.02;   // a gentle pull home
      a.x = Math.min(1600 - a.w / 2 - 4, Math.max(a.w / 2 + 4, a.x));
      a.y = Math.min(1000 - a.h / 2 - 4, Math.max(a.h / 2 + 4, a.y));
    }
  }
  let overlaps = 0;
  for (let i = 0; i < tags.length; i++) for (let j = i + 1; j < tags.length; j++) {
    const a = tags[i], b = tags[j];
    if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2) overlaps++;
  }
  return { tags: tags.map(t => [Math.round(t.x), Math.round(t.y), t.w]), overlaps };
}

// The page's ids are its own: every id in a drawing gets the scene's prefix (sc-), and every url(#…) follows
function prefixIds(s) { return s.replace(/\bid="([^"]+)"/g, 'id="sc-$1"').replace(/url\(#([^)]+)\)/g, 'url(#sc-$1)'); }
const quote = s => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '')}'`;
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const js = v => JSON.stringify(v);
const tidy = s => String(s).toLowerCase().trim();

const out = [];
const problems = [];
for (const sc of SCENES) {
  const { items, defs } = require(sc.src);
  const names = NAMES[sc.names] || {};
  const things = [], seen = new Map(), used = new Map();
  const art = [];
  for (const it of items) {
    const svg = prefixIds(it.svg);
    if (it.decor) { art.push(`<g class="sc-decor">${svg}</g>`); continue; }
    const name = names[it.id];
    if (!name || !name.noun) { problems.push(`${sc.id}: names.js doesn't name ${it.id}`); continue; }
    art.push(`<g data-thing="${attr(name.noun)}">${svg}</g>`);
    if (it.same) { if (!seen.has(it.id)) problems.push(`${sc.id}: ${it.id} drawn again before it's added`); continue; }
    if (seen.has(it.id)) { problems.push(`${sc.id}: ${it.id} added twice`); continue; }
    const n = NOUNS.get(name.noun);
    if (!n) problems.push(`${sc.id}: ${it.id} is ${name.noun}, which isn't a noun in the deck`);
    else if (used.has(name.noun)) problems.push(`${sc.id}: ${it.id} and ${used.get(name.noun)} are both ${name.noun}`);
    const deckNames = n ? [n.it, ...(n.alts || [])].map(tidy) : [];
    for (const a of [...(name.alts || []), ...(name.pl || [])]) if (deckNames.includes(tidy(a))) problems.push(`${sc.id}: ${a}, for ${name.noun}, is the deck's own already`);
    for (const a of name.mass || []) if (!(name.alts || []).includes(a)) problems.push(`${sc.id}: ${a}, for ${name.noun}, is mass but not one of its other names`);
    seen.set(it.id, true);
    used.set(name.noun, it.id);
    things.push({ noun: name.noun, en: name.vi || (n ? n.en : ''), alts: name.alts, mass: name.mass, pl: name.pl, ax: it.ax, ay: it.ay });
  }
  for (const id of Object.keys(names)) if (!seen.has(id)) problems.push(`${sc.id}: names.js names ${id}, which the drawing hasn't`);
  const { tags, overlaps } = layTags(things);
  const cleanDefs = prefixIds(defs.replace(/<filter id="pencil(Glow|Sel)?"[\s\S]*?<\/filter>\n?/g, '')).replace(/\n/g, '');
  const lines = things.map((t, i) => `        { noun: ${js(t.noun)}, en: ${js(t.en)}, ${t.alts && t.alts.length ? `alts: ${js(t.alts)}, ` : ''}${t.mass && t.mass.length ? `mass: ${js(t.mass)}, ` : ''}${t.pl && t.pl.length ? `pl: ${js(t.pl)}, ` : ''}at: [${Math.round(t.ax)}, ${Math.round(t.ay)}], tag: ${js(tags[i])} }`);
  out.push(`    { id: ${js(sc.id)}, title: ${js(sc.title)}, en: ${js(sc.en)}, w: 1600, h: 1000,
      // what to name, in drawing order: the deck noun, the Vietnamese shown, other English names it may be given (those
      // in mass take no a or an), its plurals, where its pin sits, and its name tag (centre x, centre y, width)
      things: [
${lines.join(',\n')}
      ],
      defs: ${quote(cleanDefs)},
      // the drawing, back to front, a group a line: data-thing marks what can be named (some things in two places)
      art: [
${art.map(a => `        ${quote(a)}`).join(',\n')}
      ] }`);
  console.log(`${sc.id}: ${things.length} things, ${art.length} groups, ${overlaps} tags overlapping, ${Math.round(art.join('').length / 1024)} KB drawn`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

const file = `// The Scenes (Dec 2026, as Il Mazzo's Le scene: Nassim chose A of the canvas "Il Mazzo — Le scene, name everything in the
// picture", LLPeKLng2ui6qdRhnNd8pT): pictures full of things to name in English. Plain data, like data.js, and loaded
// after it: each scene's things and its drawing. Built by tools/scenes/build.js from the drawings there: edit those
// and build again, never this file.
  const SCENES = [
${out.join(',\n')}
  ];
`;
fs.writeFileSync(path.join(ROOT, 'scenes.js'), file);
console.log(`scenes.js: ${Math.round(file.length / 1024)} KB`);
