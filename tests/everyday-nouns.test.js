// Everyday nouns and Materials (Dec 17 2026, as Il Mazzo's 8c03ab6: Nassim asked for them here too). Il Mazzo added 53
// everyday nouns the deck lacked and a topic of materials. Here they're English cards: 85 new (1,460 → 1,545), each with
// a Vietnamese note, an origin line, a place in the frequency order where Il Mazzo ranked its Italian (`after`), a topic and,
// as one word, a weight. Eight of Il Mazzo's have no card of their own, as their English is a card already (glass, cork,
// holiday, living room, TV, soup twice, cloth) or mostly an adjective (wrong). Materials, the 38th topic, has 45: 36 new
// (cotton among them, in Il Mazzo's lists but never a card here) and 9 older cards. The iron, skin, rubber, cork and glass
// cards stay out of it: here they're the iron for clothes, a person's skin, the eraser, the stopper and the drinking glass.
const { boot, ok, done } = require('./harness');
const NOUNS_B = require('../content/nouns-b.json');
const B = boot({ 'flipcards-subject': 'nouns' });
const { d, ev } = B;
ok(B.errors.length === 0 && B.warns.length === 0, `loads with no errors or data warnings ${B.warns.slice(0, 2).join(' ')}`);

const NEW = NOUNS_B.slice(NOUNS_B.findIndex(n => n.answer === 'January')).map(n => n.answer);
ok(ev('NOUN_ITEMS.length') === 1545 && NEW.length === 85 && ev('NOUN_THEMES.length') === 38, `1,545 nouns, 85 of them new, in 38 topics (${ev('NOUN_ITEMS.length')}, ${NEW.length})`);
const card = k => ev(`NOUN_ITEMS.find(n => n.noun === ${JSON.stringify(k)})`);
const lacks = NEW.filter(k => !ev(`(() => { const n = NOUN_ITEMS.find(x => x.noun === ${JSON.stringify(k)}); return !!(n && n.it === n.noun && n.note && ORIGINS.n.has(n.noun)
  && NOUN_FREQUENCY_ORDER.includes(n.noun) && NOUN_THEMES.some(t => t.nouns.includes(n.noun))); })()`));
ok(lacks.length === 0, `each with a note, an origin line, a place in the frequency order and a topic${lacks.length ? ` — not: ${lacks.join(', ')}` : ''}`);
const unweighed = NEW.filter(k => !k.includes(' ') && k !== 'May' && !(ev(`IT_WEIGHTS[${JSON.stringify(k)}]`) > 0));
ok(unweighed.length === 0 && ev('IT_WEIGHTS.May') === undefined && ev("IT_WEIGHTS['young lady']") === undefined,
   `each single word weighs in Everyday English; May doesn't (its spelling is the modal, which the measure leaves out), nor do phrases (${unweighed.join(', ')})`);
ok(ev('IT_WEIGHTS.drink') === 106.3 && ev('IT_WEIGHTS.cost') === 265.2 && ev('IT_WEIGHTS.relative') === 30.2, 'a noun with a verb or adjective of the same spelling is one word: drink, cost and relative weigh as before');
ok(ev("NOUN_ITEMS.filter(n => ['glass', 'cork', 'holiday', 'television', 'soup'].includes(n.noun)).length") === 5, 'no second glass, cork, holiday, TV or soup');

// ---- Materials ----
const t = ev("NOUN_THEMES.find(t => t.key === 'materiali')");
ok(t && t.label === 'Materials' && t.en === 'Vật liệu' && t.nouns.length === 45 && new Set(t.nouns).size === 45, `the topic: ${t && t.label} / ${t && t.en}, ${t && t.nouns.length} nouns`);
const fresh = t.nouns.filter(k => !ev(`NOUN_THEMES.some(o => o.key !== 'materiali' && o.nouns.includes(${JSON.stringify(k)}))`));
ok(fresh.length === 36 && fresh.includes('cotton'), `36 are new to the deck, cotton among them (${fresh.length})`);
const OLD = ['material', 'wood', 'paper', 'stone', 'brick', 'cement', 'wool', 'silk', 'plaster'];
ok(OLD.every(k => t.nouns.includes(k) && !fresh.includes(k)) && ['iron', 'skin', 'rubber', 'cork', 'glass'].every(k => !t.nouns.includes(k)),
   'the older ones tagged in, and stay in their topics; not the iron, the skin, the rubber (eraser), the cork (stopper) or the glass');
ok(card('gold').en === 'vàng (kim loại)' && card('copper').en === 'đồng (kim loại)' && card('polystyrene').en === 'xốp trắng' && card('foam rubber').en === 'mút xốp'
   && card('clay').en === 'đất sét' && card('modelling clay').en === 'đất nặn', 'prompts kept apart: gold the metal, copper, the two foams, the two clays');
const order = ev('NOUN_FREQUENCY_ORDER');
ok(order.indexOf('gold') < order.indexOf('steel') && order.indexOf('steel') < order.indexOf('wax')
   && order.indexOf('November') + 1 === order.indexOf('December'), 'ranked where Il Mazzo ranked its Italian: gold before steel before wax; December right after November');

// ---- Answers ----
const check = (k, q) => ev(`checkAnswer(${JSON.stringify(q)}, cardsForItem(NOUN_ITEMS.find(n => n.noun === ${JSON.stringify(k)}))[0])`);
ok(check('January', 'january').correct && check('God', 'god').correct && check('internet', 'the internet').correct && check('internet', 'an internet').reason === 'wrong-article',
   'capitals are lenient (january, god); the internet, never an internet');
ok(check('cockerel', 'a rooster').correct && check('aluminium', 'aluminum').correct && check('modelling clay', 'plasticine').correct && check('soft toy', 'a stuffed animal').correct,
   'the other right names: rooster, aluminum, Plasticine, stuffed animal');
ok(!check('mum', 'mother').correct && check('mother', 'mum').correct && !check('dad', 'father').correct, 'mum is its own card, and mother still takes mum');
ok(check('scissors', 'scissors').correct && check('heating', 'the heating').correct && check('heating', 'a heating').reason === 'wrong-article', 'scissors; the heating, never a heating');

// ---- On the map, and a round ----
const row = d.querySelector('.map-row[data-topic="materiali"]');
ok(row && row.querySelector('.map-it').textContent === 'Materials' && /Vật liệu/.test(row.querySelector('.map-en').textContent) && /45/.test(row.querySelector('.map-n').textContent),
   'its row on the map: Materials, Vật liệu · 45');
ev("selectedNouns = new Set(['steel']); updateReadout();");
d.getElementById('start-btn').click();
d.getElementById('answer').value = 'steel';
d.getElementById('submit').click();
ok(d.getElementById('feedback').className.includes('correct') && /stainless/.test(d.getElementById('feedback').textContent), 'a round: thép → steel, and the note after');
ok(B.errors.length === 0, 'no errors along the way');
done();
