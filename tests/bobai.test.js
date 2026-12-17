// Bộ Bài (Dec 2026): the English course boots clean, keeps its keys apart from Il Mazzo's, and checks English answers
const { boot, ok, done } = require('./harness');
const { w, d, ev, warns, errors } = boot({ 'sostantivi-stats-v1': '{"pane":{"a":1}}' });

ok(warns.length === 0 && errors.length === 0, `boots with no data warnings or errors (${warns.slice(0, 2).join(' | ')})`);
ok(ev('NOUN_ITEMS.length') > 1400 && ev('verbData.length + irregularVerbData.length') > 230 && ev('adjData.length') > 290 && ev('AVV_ITEMS.length') > 280, 'the decks are full');
ok(['mipiace', 'possessives', 'pronomi', 'prepositions', 'sidice', 'participi'].every(s => ev(`SUBJECTS.${s}.items.length`) > 50), 'every grammar section and Past simple has its cards');
ok(ev("FAMILIES.flatMap(f => f.sections).every(s => SUBJECTS[s] && !/[àèìòù]/.test(SUBJECTS[s].title))"), 'every section in the menus exists, with an English title');
ok(!ev("FAMILIES.some(f => f.sections.includes('racconti'))"), 'the Italian stories stay out of the menus');

// The same site as Il Mazzo: its keys are left alone, Bộ Bài's go under bo-bai:
ev("mzStore.setItem('sostantivi-stats-v1', '{}')");
ok(w.localStorage.getItem('sostantivi-stats-v1') === '{"pane":{"a":1}}' && w.localStorage.getItem('bo-bai:sostantivi-stats-v1') === '{}', 'saves under bo-bai:, never over Il Mazzo’s keys');
ok(JSON.stringify(ev("syncWire.out({ a: 1 })")) === '{"bo-bai:a":1}' && JSON.stringify(ev("syncWire.in({ 'bo-bai:a': 1, 'sostantivi-stats-v1': 2 })")) === '{"a":1}', 'syncs only its own keys');

// Nouns: a, an or the may come first, but the right one
const apple = "{ italian: 'apple', noun: 'apple', count: 'c' }", info = "{ italian: 'information', noun: 'information', count: 'u' }";
ok(ev(`checkAnswer('apple', ${apple}).correct`) && ev(`checkAnswer('an apple', ${apple}).correct`) && ev(`checkAnswer('the apple', ${apple}).correct`), 'apple, an apple, the apple');
ok(ev(`checkAnswer('a apple', ${apple}).reason`) === 'wrong-article', 'a apple: the wrong article');
ok(ev(`checkAnswer('an information', ${info}).reason`) === 'wrong-article' && ev(`checkAnswer('information', ${info}).correct`), 'no a or an before an uncountable noun');
ok(ev("checkAnswer('an hour', { italian: 'hour', noun: 'hour' }).correct") && ev("checkAnswer('a university', { italian: 'university', noun: 'university' }).correct"), 'an hour, a university: by the sound');

// Verbs: he, she and it share a form; contractions are written out
ok(ev("checkVerbAnswer('she speaks', { italian: 'speaks', person: 'lui' }).correct") && ev("checkVerbAnswer('it speaks', { italian: 'speaks', person: 'lui' }).correct"), 'he, she or it with the -s form');
ok(ev("checkVerbAnswer('I speaks', { italian: 'speaks', person: 'lui' }).reason") === 'wrong-pronoun', 'the wrong pronoun is named');
ok(ev("checkVerbAnswer('to go', { italian: 'go' }).correct"), 'an infinitive with or without to');
ok(ev("normalizeVerb('I’m')") === ev("normalizeVerb('I am')") && ev("normalizeVerb(\"can't\")") === ev("normalizeVerb('cannot')"), 'short forms count as the long ones');

// Numbers, the British way
ok(ev('numeriWords(1987)') === 'one thousand nine hundred and eighty-seven' && ev('numeriWords(2026)') === 'two thousand and twenty-six' && ev('numeriWords(105)') === 'one hundred and five', 'British numbers, with and');
ok(ev('numeriAlts(105)').includes('one hundred five') || ev('numeriAlts(105)').includes('a hundred and five'), 'other ways of saying a number count');

// The past: tôi đã nói → I spoke, and the pronoun or have + participle count too
const speak = ev("SUBJECTS.participi.items.find(n => n.noun === 'speak-past')");
ok(speak && speak.it === 'I spoke' && speak.phrase.itAlts.includes('spoke') && speak.phrase.itAlts.includes('I have spoken'), 'speak → I spoke, spoke, I have spoken');
ok(ev("new Set(SUBJECTS.participi.items.map(n => n.en)).size === SUBJECTS.participi.items.length"), 'no Vietnamese prompt twice in the past');

// Labels: English, each with its Vietnamese meaning
ok(ev("GLOSS['my hand'][0]") === 'bài trên tay tôi', 'labels gloss into Vietnamese');
ok(d.querySelector('.mast-title').textContent === 'Bộ Bài' && !/Il Mazzo|italiano/.test(d.querySelector('.mast-sub').textContent), 'the masthead is Bộ Bài’s');
ok(!d.getElementById('mz-kb').textContent.match(/[àèìòù]/) && d.querySelector('.mz-space').textContent === 'space', 'the phone keyboard has no Italian accents');

// A round: Time, typed right
ev("clearHand && clearHand()");
ev("selectedNouns = new Set(['year']); updateReadout();");
d.getElementById('start-btn').click();
ok(d.getElementById('prompt').textContent.includes('năm'), 'a card shows the Vietnamese');
// The round's own working parts carry no gloss slip (Dec 11 2026, as Il Mazzo 540ca08): the pointer rests on them after a click
ok(['pronoun-hint', 'submit', 'skip-btn', 'skip-top'].every(id => !d.getElementById(id).hasAttribute('data-gloss')), 'the hint (+ a / an / the), Check and Skip (both) are not marked');
ok(d.getElementById('change-btn').dataset.gloss === 'exit' && d.getElementById('round-menu-btn').dataset.gloss === 'this round', 'Exit and This round still are');
ok(!ev("['skip', 'check', 'next', 'write it again', 'a an the'].some(k => k in GLOSS)"), 'and their entries are gone');
const marks = [...d.querySelectorAll('[data-gloss]')].map(el => el.dataset.gloss).filter(k => k !== 'auto' && !ev(`${JSON.stringify(k)} in GLOSS`));
ok(marks.length === 0, `every mark in a round has its entry (${marks.join(', ')})`);
d.getElementById('answer').value = 'a year'; d.getElementById('submit').click();
ok(d.getElementById('feedback').className.includes('correct') && !d.getElementById('feedback').className.includes('incorrect'), 'a year is right');
ok(!!d.querySelector('#feedback .origin'), 'the back shows where the word comes from');

// Where each word comes from: every noun, verb, adjective and small word has a line
const lacking = ev("Object.entries({ n: NOUN_ITEMS.map(n => n.noun), v: [...verbData, ...irregularVerbData].map(v => v.it), a: adjData.map(a => a.it), d: AVV_DATA.map(p => p.key) }).flatMap(([k, keys]) => keys.filter(x => !ORIGINS[k].has(String(x))).map(x => k + '|' + x))");
ok(lacking.length === 0, `every word has an origin (${lacking.length} without: ${lacking.slice(0, 4).join(', ')})`);
ok(ev("ORIGINS.n.get('house').marks[0]") === 'english' && ev("ORIGINS.n.get('house').word") === 'hūs', 'house: Old English hūs');
// Notes (Dec 2026 review): every word has one, in Il Mazzo's plain style, and none repeats the origin line
const notes = ev(`[...NOUN_ITEMS.map(n => ['n', n.noun, n.note]), ...[...verbData, ...irregularVerbData].map(v => ['v', v.it, VERB_NOTES[v.it] || IRREG_NOTES[v.it]]),
  ...adjData.map(a => ['a', a.it, (a.note || '').replace(/(<br>)?<b>[^<]*<\\/b> → <b>[^<]*<\\/b> → <b>[^<]*<\\/b>$/, '')]), ...AVV_DATA.map(p => ['d', p.key, p.note])]`);
const bare = notes.filter(([, , n]) => !n || !n.trim()).map(([k, w]) => `${k}|${w}`);
ok(bare.length === 0, `every word has a note (${bare.length} without: ${bare.slice(0, 4).join(', ')})`);
const plain = n => n.replace(/<br>/g, ' ').replace(/<\/?(b|em)>/g, '');
const loud = notes.filter(([, , n]) => n && (/[:"“”«»]/.test(plain(n)) || /<br>/.test(n))).map(([k, w]) => `${k}|${w}`);
ok(loud.length === 0, `notes are plain: no colons or quote marks, no line break: the sentences run on, the tip too, as Il Mazzo (${loud.slice(0, 4).join(', ')})`);
const bioBr = ev("BIOCHEM_ITEMS.filter(n => /<br>/.test(n.note || '')).map(n => n.noun)");
ok(bioBr.length === 0, `Biochemistry's notes run on too (${bioBr.slice(0, 4).join(', ')})`);
const told = notes.filter(([, , n]) => n && /Latinh|Hy Lạp|Anh cổ|Bắc Âu|nguồn gốc|bắt nguồn/i.test(plain(n))).map(([k, w]) => `${k}|${w}`);
ok(told.length === 0, `no note repeats where the word comes from (${told.slice(0, 4).join(', ')})`);
ok(ev("NOUN_ITEMS.find(n => n.noun === 'child').note").includes('<b>children</b>'), 'an irregular plural is in its note');
// The route's word (Dec 2026, Nassim chose design 2; as Il Mazzo f44e6fb): two seals, each word under its own seal, the label under both
const routeOf = key => ev(`ORIGINS.n.get(${JSON.stringify(key)})?.routeWord`);
ok(routeOf('decade') === 'décade' && routeOf('chair') === 'chaiere', "the line's seventh field is the word the route's language had");
const routeLines = ev('Object.values(ORIGINS).flatMap(m => [...m.values()]).filter(o => o.routeWord).map(o => o.marks.length === 2)');
ok(routeLines.length >= 600 && routeLines.every(Boolean), `every route word sits on a line of two seals (${routeLines.length})`);
// Every source its word and every route its word (Dec 11 2026, as Il Mazzo: "we should be consistent and have it")
const lines = ev('Object.values(ORIGINS).flatMap(m => [...m.entries()].map(([k, o]) => ({ k, marks: o.marks, word: o.word, routeWord: o.routeWord })))');
const noWord = lines.filter(o => !o.word && !['unknown', 'sound'].includes(o.marks[0])).map(o => o.k);
ok(noWord.length === 0, `every line names the word it began as, unless nobody knows or it's a sound (${noWord.slice(0, 6).join(', ')})`);
const noRoute = lines.filter(o => o.marks.length === 2 && !o.routeWord).map(o => o.k);
ok(noRoute.length === 0 && lines.filter(o => o.routeWord).length > 900, `every line of two seals has its route word (${noRoute.slice(0, 6).join(', ')})`);
ok(lines.every(o => !/(^|\s|\+)\*/.test(o.word || '') && !/^\*/.test(o.routeWord || '')), 'reconstructed words carry no asterisk');
ok(lines.filter(o => o.marks.includes('dutch')).length >= 8, 'Dutch words wear the windmill');
// One road (Dec 11 2026, as Il Mazzo's G1): source → route → ENGLISH, every seal the same size; the Vietnamese relatives under a rule
const band = (key, subject = 'nouns') => { const box = d.createElement('div'); box.innerHTML = ev(`originHTML({ subject: '${subject}', noun: ${JSON.stringify(key)} })`); return box.firstElementChild; };
const stops = el => [...(el?.querySelectorAll('.origin-road > .origin-stop') || [])];
const road = band('decade');
ok(stops(road).length === 2 && road.querySelectorAll('.origin-road > .origin-arrow').length === 2 && !road.querySelector('.origin-en'),
  'decade: two stops and two arrows, and no Vietnamese line without relatives');
ok(stops(road).map(st => st.querySelector('.origin-lbl').textContent + ' ' + st.querySelector('.origin-word')?.textContent).join(' / ') === 'Greek dekas / Latin and French décade'
  && stops(road)[1].classList.contains('is-route'), 'dekas under the Greek seal, décade under the French, each stop named');
ok(road.querySelector('.origin-road > .origin-it .origin-lbl')?.textContent === 'English' && road.querySelector('.origin-it i')?.textContent === 'decade', 'the road ends at ENGLISH over the word');
ok(stops(band('tea'))[1]?.querySelector('.origin-seal')?.getAttribute('title') === 'Dutch', 'tea came through Dutch: the windmill');
ok(ev("ORIGIN_ICONS.dutch && ORIGIN_ICONS.italian && !/id=/.test(ORIGIN_ICONS.italian)"), 'the windmill and the tricolour, as Il Mazzo');
const kin = band('marathon');
ok(kin?.querySelector('.origin-en .origin-en-lbl')?.textContent === 'Vietnamese' && kin.querySelector('.origin-chip[lang="vi"] .origin-chip-seal'), 'marathon: the Vietnamese relatives, each with its way in');
ok(stops(kin)[0]?.querySelector('.origin-lbl')?.textContent === 'Named after' && stops(kin)[0].querySelector('.origin-word')?.textContent === 'Marathon', 'named after: the name under the seal');
// Dec 11 2026 (as Il Mazzo's B3): beside each seal, a small VIA over the language's name, in English — "via" on every chip
const wayOf = chip => chip && [chip.querySelector('.origin-way-via')?.textContent.trim(), chip.querySelector('.origin-way-lang')?.textContent].join(' ');
const chipIn = (el, w) => [...(el?.querySelectorAll('.origin-en .origin-chip') || [])].find(c => c.querySelector('em')?.textContent === w);
ok(wayOf(chipIn(kin, 'ma-ra-tông')) === 'via French' && chipIn(kin, 'ma-ra-tông').querySelector('.origin-way')?.getAttribute('lang') === 'en-GB'
  && chipIn(kin, 'ma-ra-tông').textContent === 'ma-ra-tông via French', 'ma-ra-tông via French: in sight, in English, read as one phrase');
const teaBand = band('tea');
ok(wayOf(chipIn(teaBand, 'trà')) === 'via Chinese' && chipIn(teaBand, 'trà').querySelector('.origin-chip-seal svg')?.innerHTML === ev('ORIGIN_ICONS.chinese'), 'trà via Chinese, under the Chinese seal');
ok([...teaBand.querySelectorAll('.origin-chip')].every(c => /^via \S/.test(wayOf(c))) && !teaBand.querySelector('.origin-en [title], .origin-en .vh, .origin-route-txt'),
  'every chip says via and its language: no tooltip, nothing hidden');
ev("ORIGINS.n.get('decade').routeWord = ''");
ok(stops(band('decade'))[1] && !stops(band('decade'))[1].querySelector('.origin-word'), 'without a route word, its stop shows the seal and the name');
ev("ORIGINS.n.get('decade').routeWord = 'décade'");
ok(errors.length === 0, 'no runtime errors');
done();
