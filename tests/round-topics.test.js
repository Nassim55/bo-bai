// The round's topics on its end card (as Il Mazzo, Dec 2026: Nassim chose A of the canvas "Il Mazzo — the end of a
// round, richer", then "A, cleaner" of "Il Mazzo — the end card, restructured"): the map's row for each topic the round's
// words come from — a square a word, the round's own outlined — with the topic's % on the right and +N / −N known under
// it; ⇄ when the round opened English → Vietnamese; "N this round" only when the round played part of the topic; a
// frequency band without its words (the numbers say it). Most played first, at most 6 rows; a round across sections
// names each one. No heading, no key, no message; nothing saved. (Il Mazzo's suite drills Possessivi's Mio; Bộ Bài's
// drills a noun topic.)
const { boot, ok, done } = require('./harness');
const P_ = k => `bo-bai:${k}`;   // Bộ Bài's keys carry its prefix
const J = JSON.stringify;
const { w, d, ev, errors, warns } = boot({ [P_('flipcards-subject')]: 'nouns' });
ok(warns.length === 0 && errors.length === 0, 'loads cleanly');

const seed = (k, h, seen, wrong) => ev(`(() => {
  const s = loadSrs(subject, 'en-it'); s[${J(k)}] = { b: 3, d: today() + 3, l: today() - 1, h: ${J(h)}, rd: 3 }; saveSrs(subject, 'en-it', s);
  const st = readStats(subject, 'en-it'); st[${J(k)}] = { seen: ${seen}, wrong: ${wrong} }; writeStats(subject, 'en-it', st); stats = loadStats(); })()`);
const answer = (key, right) => {
  ev(`index = deck.findIndex(c => c.noun === ${J(key)}); render();`);
  d.getElementById('answer').value = right ? ev('deck[index].italian') : 'wrong';
  d.getElementById('submit').click();
};
const finish = () => ev('index = deck.length; render();');
const rows = () => [...d.querySelectorAll('.round-topics .rt-row')];
const rowOf = key => d.querySelector(`.round-topics .rt-row[data-topic="${key}"]`);
const line = r => (r.querySelector('.rt-line') || {}).textContent || '';
const pctOf = r => r.querySelector('.rt-pct').textContent;
const change = r => [...r.querySelectorAll('.rt-score .rt-up, .rt-score .rt-down')].map(e => e.textContent).join(' ');

// ---- A round of three words of one topic: one becomes known, and the topic reaches 80% ----
const { key: T, nouns: all, solo } = ev(`(() => { const th = SUBJECTS.nouns.themes, leaves = th.filter(t => !th.some(o => o.sub === t.key));
  const only = t => t.nouns.filter(k => th.filter(o => o.nouns.includes(k)).length === 1);
  const t = leaves.filter(t => only(t).length >= 3 && t.nouns.length >= 10).sort((a, b) => a.nouns.length - b.nouns.length)[0];
  return { key: t.key, nouns: t.nouns.slice(), solo: only(t) }; })()`);
const N = all.length, played = solo.slice(0, 3), [one, two] = played, K = Math.ceil(0.8 * N) - 1;
ok(played.length === 3 && N >= 10, `a topic, ${T}: ${N} nouns, three in no other topic (${played.join(', ')})`);
all.filter(k => k !== one).slice(0, K).forEach(k => seed(k, '1111111111', 10, 0));   // K known: just under 80%
seed(one, '1111', 4, 0);   // one more right answer to count
ev(`clearHand(); selectedNouns = new Set(${J(played)}); capValue = ''; updateReadout();`);
d.getElementById('start-btn').click();
ok(ev('deck.length') === 3, 'a round of the three');
played.forEach(k => answer(k, true));
finish();
const box = d.querySelector('.complete .round-topics');
ok(!!box && box.previousElementSibling.classList.contains('complete-rule') && !d.querySelector('.complete .msg'), 'the end card: the topics under the score, after a rule (no message)');
ok(!box.querySelector('.rt-head, .rt-key') && !/topics/i.test(box.textContent), 'no heading and no key');
let row = rowOf(T);
ok(rows().length === 1 && !!row, 'one row: the round was all one topic');
ok(row.querySelectorAll('.rt-strip .map-cell').length === N && row.querySelector('.map-it').textContent === ev(`SUBJECTS.nouns.themes.find(t => t.key === ${J(T)}).label`), 'a square a word, as the map draws the row');
ok(row.querySelectorAll('.map-cell.in').length === 3 && !row.querySelector('.map-cell.up'), 'the 3 played outlined, none ringed');
ok(line(row) === '3 this round', `part of the topic played: "${line(row)}"`);
ok(pctOf(row) === `${Math.round((K + 1) / N * 100)}%` && change(row) === '+1 known' && !row.querySelector('.rt-was, .rt-arrow'), `the % now, and what the round changed: "${pctOf(row)}", "${change(row)}"`);
ok(row.querySelector('.rt-opens') && row.querySelector('.rt-opens').textContent === '⇄ EN → VI now open', 'reaching 80%: English → Vietnamese now open');
ok(!box.querySelector('.rt-sec') && !box.querySelector('.rt-more'), 'one section: no section names; few topics: nothing more to count');
ok(!Object.keys(w.localStorage).some(k => /giro|round-?topic|before/i.test(k)), 'nothing new saved: the before is held in memory');

// ---- Play again: a fresh before; three mistakes in a row lose a word ----
seed(two, '1111111100', 10, 2);   // known, its last two answers wrong
const known = ev(`(() => { const s = loadSrs('nouns', 'en-it'), st = readStats('nouns', 'en-it'); return ${J(all)}.filter(k => knowState(s[k], st[k]).known).length; })()`);
d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
ok(ev('container.dataset.view') === 'game' && ev('deck.length') === 3, 'Enter plays them all again');
answer(two, false);
played.filter(k => k !== two).forEach(k => answer(k, true));
finish();
row = rowOf(T);
ok(change(row) === '−1 known' && row.querySelector('.rt-down'), `a new round, a new before: "${change(row)}"`);
ok(pctOf(row) === `${Math.round((known - 1) / N * 100)}%` && !row.querySelector('.rt-opens'), `the % falls: "${pctOf(row)}"`);

// ---- A quick round of the missed keeps the round's before ----
d.getElementById('missed-quick').click();
ok(ev('container.dataset.view') === 'game' && ev('deck.length') === 1, 'a quick round of the one missed');
answer(two, true);
finish();
row = rowOf(T);
ok(ev('deck.length') === 3 && change(row) === '−1 known' && pctOf(row) === `${Math.round((known - 1) / N * 100)}%`,
   `back on the round's summary, measured from the round's start: "${change(row)}", "${pctOf(row)}"`);
ok(d.getElementById('back-to-setup').classList.contains('complete-close') && d.getElementById('back-to-setup').getAttribute('aria-label') === 'Change nouns',
   `the way out is the × in the corner (${d.getElementById('back-to-setup').getAttribute('aria-label')})`);
d.getElementById('back-to-setup').click();

// ---- A round over many topics: the 6 most played, the rest counted, equal ones in the map's order ----
ev("clearHand(); applySubject('nouns'); showSetup();");
const picks = ev(`(() => { const th = SUBJECTS.nouns.themes, leaves = th.filter(t => !th.some(o => o.sub === t.key)), count = k => leaves.filter(t => t.nouns.includes(k)).length;
  return leaves.map(t => [t.key, t.nouns.find(k => count(k) === 1)]).filter(([, k]) => k).slice(0, 9); })()`);
ok(picks.length === 9, `a noun from each of 9 topics (${picks.map(p => p[1]).join(', ')})`);
ev(`selectedNouns = new Set(${J(picks.map(p => p[1]))}); capValue = ''; updateReadout();`);
d.getElementById('start-btn').click();
finish();
ok(rows().length === 6 && d.querySelector('.rt-more') && d.querySelector('.rt-more').textContent === '+ 3 more topics' && rows().every(r => line(r) === '1 this round'),
   `six rows and "${d.querySelector('.rt-more') && d.querySelector('.rt-more').textContent}"`);
ok(J(rows().map(r => r.dataset.topic)) === J(picks.slice(0, 6).map(p => p[0])), "equal counts keep the map's own order");
ok(d.querySelectorAll('.rt-strip .map-cell.in').length === 6 && !d.querySelector('.map-cell.up'), 'nothing answered: the words outlined, none ringed');
d.getElementById('back-to-setup').click();

// ---- A round across sections names each ----
ev(`startMixedSession([{ subj: 'nouns', n: SUBJECTS.nouns.items.find(i => i.noun === 'bread') }, { subj: 'avverbi', n: AVV_ITEMS[0] }],
  { title: 'Daily review', subtitle: 'Bộ Bài', doc: 'Review' })`);
ok(ev('reviewMode') || ev('deck.length') === 2, 'a mixed round of a noun and a small word');
finish();
const secs = [...d.querySelectorAll('.round-topics .rt-sec')].map(e => e.textContent);
ok(secs.length === 2 && secs.includes(ev("navLabel('nouns')")) && secs.includes(ev("navLabel('avverbi')")), `each section named over its rows (${secs.join(', ')})`);
ok(d.querySelectorAll('.round-topics .rt-rows').length === 2 && rows().length >= 2, 'its own rows under each');
const avvRow = ev("AVV_BANDS.find(b => b.nouns.includes(AVV_ITEMS[0].noun)).key"), nounRow = rows().find(r => r.dataset.topic !== avvRow);
ok(!rowOf(avvRow).querySelector('.map-en') && !!nounRow.querySelector('.map-en').textContent, "a frequency band shows no words (the numbers say it); a topic keeps its Vietnamese");
ok(errors.length === 0 && warns.length === 0, `no errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);

// ---- Conjugations: a square a form, each verb's forms side by side ----
const P = boot({ [P_('flipcards-subject')]: 'presente' });
P.ev("selectedNouns = new Set(['speak']); saveVerbPersons('presente', ['io', 'tu']); capValue = ''; updateReadout();");
P.d.getElementById('start-btn').click();
ok(P.ev('deck.length') === 2 && P.ev('deck.every(c => c.person)'), 'a round of two forms of speak');
P.ev('index = deck.length; render();');
const prow = P.d.querySelector('.round-topics .rt-row');
ok(!!prow && prow.querySelector('.rt-strip').classList.contains('map-forms') && prow.querySelectorAll('.map-verb').length > 0
   && prow.querySelectorAll('.map-cell.in').length === 2 && prow.querySelector('.map-en').textContent === 'có quy tắc' && line(prow) === '2 forms this round',
   `its band's squares are forms, speak's two outlined; which list, and how many forms played (${prow && prow.querySelector('.map-en').textContent}, ${prow && line(prow)})`);
ok(P.errors.length === 0 && P.warns.length === 0, 'no errors');

done();
