// Four grammar sections (22 Dec 2026, Nassim, after Il Mazzo's four): A, the, my (Articles, Possessives), Pronouns,
// Prepositions, Expressions (Say it with be, Phrases). A joined section has no stores of its own: every card keeps the
// record it had, in the store it had it in; hands, rounds, addresses and associations from before come along.
const { boot, ok, done } = require('./harness');

const J = JSON.stringify, P = 'bo-bai:';
const seed = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [P + k, typeof v === 'string' ? v : J(v)]));
const read = (B, k) => JSON.parse(B.w.localStorage.getItem(P + k) || 'null');
const say = (B, t) => { B.d.getElementById('answer').value = t; B.d.getElementById('submit').click(); };
const round = (B, keys) => { B.ev(`clearHand(); ${J(keys)}.forEach(k => selectedNouns.add(k)); deckTopics = null; updateReadout();`); B.d.getElementById('start-btn').click(); };
const fanOf = B => [...B.d.querySelectorAll('#hand-fan .hand-card:not(.hand-slot)')].map(c => c.textContent.replace(/\s+/g, ' ').trim());

// ---- The four, and every card in them ----
let B = boot(seed({ 'flipcards-subject': 'nouns' }));
ok(B.ev("FAMILIES.find(f => f.key === 'grammatica').sections.map(navLabel).join('|')") === 'A, the, my|Pronouns|Prepositions|Expressions', 'Grammar: four sections');
ok(!/Possessives|Say it with be/.test(B.d.querySelector('.family-menu[data-family-menu="grammatica"]').textContent) && /A, the, my/.test(B.d.querySelector('.family-menu[data-family-menu="grammatica"]').textContent), 'and the menu shows those four');
const JOINED = { determiners: ['mipiace', 'possessives', 167, 12], expressions: ['sidice', 'phrases', 134, 12] };
for (const [s, [a, b, cards, topics]] of Object.entries(JOINED)) {
  ok(B.ev(`SUBJECTS.${s}.items.length`) === cards && B.ev(`SUBJECTS.${s}.themes.length`) === topics
     && B.ev(`['${a}', '${b}'].every(p => SUBJECTS[p].items.every(n => SUBJECTS.${s}.items.includes(n) && SUBJECTS.${s}.themes.some(t => t.group === p && t.nouns.includes(n.noun))))`),
     `${s}: ${cards} cards in ${topics} topics, every card of both under its old section's name`);
  ok(!B.ev(`SUBJECTS.${s}.statsKeys || SUBJECTS.${s}.assocKey`), `${s}: no stores of its own`);
}
const STORES = ['mipiace', 'possessivi', 'sidice', 'frasi'];
ok(STORES.every(k => B.ev(`['${k}-stats-v1', '${k}-stats-iten-v1'].every(x => storageKeys().includes(x) && storageKeys().includes(x + ':srs') && storageKeys().includes(x + ':hist') && syncedKeys().get(x + ':srs') === 'schedule' && syncedKeys().get(x + ':hist') === 'history') && storageKeys().includes('${k}-assoc-v1')`)),
   'the four old stores are all still backed up and synced, both directions, with a history each');
ok(B.warns.length === 0 && B.errors.length === 0, `the start-up check finds nothing lost or twice (${[...B.warns, ...B.errors].join(' ')})`);

// ---- Progress made before: shown, and added to in place ----
const [art, poss, be, phr] = ['mipiace', 'possessives', 'sidice', 'phrases'].map(s => B.ev(`SUBJECTS.${s}.items[0].noun`));
for (const [s, [old, oldKey, k1, other, k2]] of Object.entries({ determiners: ['possessives', 'mipiace', art, 'possessivi', poss], expressions: ['phrases', 'sidice', be, 'frasi', phr] })) {
  B = boot(seed({ 'flipcards-subject': old, [`${oldKey}-stats-v1`]: { [k1]: { seen: 5, wrong: 1 }, gone: { seen: 1, wrong: 0 } }, [`${other}-stats-v1`]: { [k2]: { seen: 2, wrong: 2 } },
    [`${other}-stats-v1:srs`]: { [k2]: { b: 4, d: 99999, l: 20000 } }, [`${other}-stats-iten-v1`]: { [k2]: { seen: 7, wrong: 3 } }, [`${other}-assoc-v1`]: { [k2]: 'a picture' } }));
  ok(B.ev('subject') === s, `last in ${old}: ${s} opens`);
  ok(B.ev(`stats[${J(k1)}].seen`) === 5 && B.ev(`stats[${J(k2)}].wrong`) === 2 && B.ev(`loadSrs('${s}', 'en-it')[${J(k2)}].b`) === 4 && B.ev(`readStats('${s}', 'it-en')[${J(k2)}].seen`) === 7
     && B.ev(`associations[${J(k2)}]`) === 'a picture', 'both old records read together: answers both ways, the schedule, an association');
  round(B, [k1, k2]);
  for (let i = 0; i < 2; i++) { say(B, B.ev('deck[index].italian')); B.d.getElementById('submit').click(); }
  const a = read(B, `${oldKey}-stats-v1`), b = read(B, `${other}-stats-v1`);
  ok(a[k1].seen === 6 && a.gone.seen === 1 && !a[k2] && b[k2].seen === 3 && !b[k1] && read(B, `${oldKey}-stats-v1:srs`)[k1] && read(B, `${other}-stats-v1:hist`),
     'a round adds to each in its own store, with its schedule and history; nothing else there changes');
  ok(!Object.keys(B.w.localStorage).some(k => /determiners|expressions/.test(k)), 'and writes no store of a new name');
  ok(B.w.localStorage.getItem(`${P}flipcards-subject`) === s, 'the section kept is the joined one');
  ok(B.errors.length === 0, 'no errors');
}

// ---- Resetting one direction clears both parts, that way only ----
B = boot(seed({ 'flipcards-subject': 'phrases', 'frasi-stats-v1': { [phr]: { seen: 8, wrong: 1 } }, 'sidice-stats-v1': { [be]: { seen: 3, wrong: 0 } }, 'frasi-stats-iten-v1': { [phr]: { seen: 4, wrong: 0 } }, 'possessivi-stats-v1': { [poss]: { seen: 2, wrong: 0 } } }));
B.w.confirm = () => true;
B.d.getElementById('reset-stats').click();
ok(!Object.keys(read(B, 'frasi-stats-v1') || {}).length && !Object.keys(read(B, 'sidice-stats-v1') || {}).length && read(B, 'frasi-stats-iten-v1')[phr].seen === 4 && read(B, 'possessivi-stats-v1')[poss].seen === 2,
   'resetting Expressions clears its two parts in that direction, and nothing else');

// ---- A hand, a round and an address kept before ----
const words = s => B.ev(`SUBJECTS.${s}.themes[0].nouns`), topic = s => B.ev(`SUBJECTS.${s}.themes[0].key`);
const hand = { sections: { nouns: { w: ['time'], t: [] }, possessives: { w: words('possessives'), t: [topic('possessives')] }, mipiace: { w: words('mipiace'), t: [topic('mipiace')] }, phrases: { w: words('phrases'), t: [topic('phrases')] }, pronomi: { w: words('pronomi'), t: [topic('pronomi')] } },
  seq: [`possessives:${topic('possessives')}`, `phrases:${topic('phrases')}`, `mipiace:${topic('mipiace')}`, `pronomi:${topic('pronomi')}`], mp: {} };
const want = [words('possessives').length + words('mipiace').length, words('phrases').length, words('pronomi').length];
B = boot(seed({ 'flipcards-subject': 'nouns', 'mazzo-hand-v1': hand }));
const fan = fanOf(B);
ok(fan.length === 5 && /My, your/.test(fan[0]) && /Greetings/.test(fan[1]) && /A or an/.test(fan[2]) && /Subject/.test(fan[3])
   && J(['determiners', 'expressions', 'pronomi'].map(s => B.ev(`subjectState.${s}.selected.size`))) === J(want), `a hand from before: nothing dropped, in the same order (${fan.join(' / ')})`);
ok(B.ev("['possessives', 'mipiace', 'phrases', 'sidice'].every(s => !subjectState[s].selected.size)"), 'and nothing left behind in the old sections');
const C = boot(seed({ 'flipcards-subject': 'phrases' }));
const two = C.ev('SUBJECTS.phrases.items.slice(0, 2).map(n => n.noun)');
C.ev(`clearHand(); selectedNouns = new Set(${J(two)}); startGame();`);
const snap = C.ev('JSON.stringify({ deck: deckSnapshot() })').replace(/"subject":"expressions"/, '"subject":"phrases"');
ok(/"subject":"phrases"/.test(snap), 'a round as Phrases kept it');
B = boot(seed({ 'flipcards-subject': 'nouns', 'mazzo-last-deck-v1': snap }));
B.ev('resumeLastDeck(true)');
ok(B.ev('subject') === 'expressions' && B.ev('deck.map(c => c.noun).sort().join()') === [...two].sort().join() && B.d.querySelector('.container').dataset.view === 'game', 'goes on, in Expressions');
say(B, B.ev('deck[index].italian'));
ok(Object.keys(read(B, 'frasi-stats-v1')).length === 1, 'its answers in the phrases\' own store');
const at = h => B.ev(`(r => r && [r.s, r.item].filter(Boolean).join('/'))(parseRoute(${J(h)}))`);
ok(at('#/articles/a-an') === 'determiners/a-an' && at('#/possessives/whose') === 'determiners/whose' && at('#/be') === 'expressions' && at('#/phrases/greetings') === 'expressions/greetings' && at('#/pronouns/object') === 'pronomi/object'
   && at('#/a-the-my/a-an') === 'determiners/a-an' && at('#/expressions/age') === 'expressions/age', 'old addresses open the joined sections, at the same topic; the new ones work');

// ---- On the map: a group for each old section ----
B = boot(seed({ 'flipcards-subject': 'expressions' }));
const map = B.d.getElementById('noun-map').textContent;
ok(B.d.querySelectorAll('#noun-map .map-row').length === 12 && map.indexOf('Say it with be') >= 0 && map.indexOf('Say it with be') < map.indexOf('Phrases') && /Greetings/.test(map), 'the map: twelve topics under Say it with be and Phrases');
ok(B.d.getElementById('app-title').textContent === 'Expressions' && !/undefined|null/.test(B.d.querySelector('.container').textContent), 'the heading says Expressions');
// ---- My English: the patterns under the sections' names ----
const pats = B.ev('JSON.stringify(italianoStats().patterns.map(p => [p.group, p.label, p.total]))'), groups = JSON.parse(pats).reduce((o, [g]) => ({ ...o, [g]: (o[g] || 0) + 1 }), {});
ok(J(groups) === J({ Verbs: 2, 'A, the, my': 12, Pronouns: 6, Prepositions: 6, Expressions: 7, Numbers: 3 }), `Grammar patterns: by section, in English (${J(groups)})`);
ok(!/-are|-ire|Al contrario|Invariabili|Possessivi/.test(pats) && B.ev("italianoWords().every(w => w.id && w.id !== 'undefined')"), 'with nothing left of the Italian ones, and Articles counted as no word');
ok(/A, the, my/.test(B.ev('landingHTML()')) && /Eleven sections in two families/.test(B.ev('landingHTML()')), 'the landing page counts eleven sections');
ok(B.errors.length === 0 && C.errors.length === 0, 'no errors along the way');
done();
