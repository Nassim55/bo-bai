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
ok(ev("GLOSS['your hand'][0]") === 'bài trên tay', 'labels gloss into Vietnamese');
ok(d.querySelector('.mast-title').textContent === 'Bộ Bài' && !/Il Mazzo|italiano/.test(d.querySelector('.mast-sub').textContent), 'the masthead is Bộ Bài’s');
ok(!d.getElementById('mz-kb').textContent.match(/[àèìòù]/) && d.querySelector('.mz-space').textContent === 'space', 'the phone keyboard has no Italian accents');

// A round: Time, typed right
ev("clearHand && clearHand()");
ev("selectedNouns = new Set(['year']); updateReadout();");
d.getElementById('start-btn').click();
ok(d.getElementById('prompt').textContent.includes('năm'), 'a card shows the Vietnamese');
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
const loud = notes.filter(([, , n]) => n && (/[:"“”«»]/.test(plain(n)) || (n.match(/<br>/g) || []).length > 1)).map(([k, w]) => `${k}|${w}`);
ok(loud.length === 0, `notes are plain: no colons or quote marks, one line break at most (${loud.slice(0, 4).join(', ')})`);
const told = notes.filter(([, , n]) => n && /Latinh|Hy Lạp|Anh cổ|Bắc Âu|nguồn gốc|bắt nguồn/i.test(plain(n))).map(([k, w]) => `${k}|${w}`);
ok(told.length === 0, `no note repeats where the word comes from (${told.slice(0, 4).join(', ')})`);
ok(ev("NOUN_ITEMS.find(n => n.noun === 'child').note").includes('<b>children</b>'), 'an irregular plural is in its note');
// The route's word (Dec 2026, Nassim chose design 2; as Il Mazzo f44e6fb): two seals, each word under its own seal, the label under both
const routeOf = key => ev(`ORIGINS.n.get(${JSON.stringify(key)})?.routeWord`);
ok(routeOf('decade') === 'décade' && routeOf('chair') === 'chaiere', "the line's seventh field is the word the route's language had");
const routeLines = ev('Object.values(ORIGINS).flatMap(m => [...m.values()]).filter(o => o.routeWord).map(o => o.marks.length === 2 && !o.en.length)');
ok(routeLines.length >= 600 && routeLines.every(Boolean), `every route word sits on a line of two seals with no Vietnamese relatives (${routeLines.length})`);
const band = key => { const box = d.createElement('div'); box.innerHTML = ev(`originHTML({ subject: 'nouns', noun: ${JSON.stringify(key)} })`); return box.firstElementChild; };
const pair = band('decade'), pairWords = [...(pair?.querySelectorAll('.origin-pair > .origin-word') || [])];
ok(pair?.classList.contains('pair') && pair.querySelectorAll('.origin-pair > .origin-seal').length === 2 && pair.querySelector('.origin-pair > .origin-via')?.textContent === '→',
  'decade: both seals in a row, the arrow between');
ok(pairWords.map(w => w.textContent).join(' / ') === 'dekas / décade' && pairWords[1].classList.contains('is-route'), 'dekas under the Greek seal, décade under the French');
ok(pair?.lastElementChild?.classList.contains('origin-lbl') && pair.lastElementChild.textContent === 'Greek · via Latin and French', 'the label comes last, under both');
const onlyRoute = band('group');
ok(onlyRoute?.classList.contains('pair') && onlyRoute.querySelectorAll('.origin-pair > .origin-word').length === 1 && onlyRoute.querySelector('.origin-word.is-route')?.textContent === 'groupe',
  'group: no word for the Germanic, groupe under the French seal');
ev("ORIGINS.n.get('decade').routeWord = ''");
const plainBand = band('decade');
ok(plainBand?.classList.contains('compact') && !plainBand.classList.contains('pair') && plainBand.lastElementChild?.textContent === 'dekas', 'without a route word, the short band is as before');
ev("ORIGINS.n.get('decade').routeWord = 'décade'");
ok(errors.length === 0, 'no runtime errors');
done();
