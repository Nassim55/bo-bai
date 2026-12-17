// Scenes (Dec 12 2026, as Il Mazzo's Le scene, its commit c1ebaad: Nassim chose A, Cartellini, of the canvas "Il Mazzo —
// Le scene, name everything in the picture"): a picture full of things — the kitchen has 133 — to click and name in
// English. Each thing is a noun of the deck, and naming it is a review of its card (Nouns, Vietnamese → English): right
// first time counts right; a miss or Skip counts wrong, and the word is typed before the card closes. A named thing keeps
// a tag: gold pin first time, terracotta after a miss. Checked as the deck checks a noun: a, an or the may come first or
// not, but a or an must fit, and never comes before what can't be counted or a plural. The picture's other names
// (swallow for the bird) and its plurals are right too. Saved in mazzo-scene-v1 under the bo-bai: prefix, backed up and
// synced. The 32 nouns the kitchen needed are new.
const { boot, ok, done } = require('./harness');
const NOUNS_B = require('../content/nouns-b.json');
const quiet = w => { w.confirm = () => true; w.alert = () => {}; };
const at = h => w => { quiet(w); w.history.replaceState(null, '', h); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const P_ = k => `bo-bai:${k}`;   // Bộ Bài's keys, as the device keeps them

(async () => {
  const B = boot({ [P_('flipcards-subject')]: 'nouns' }, quiet);
  const { d, ev, w } = B;
  ok(B.errors.length === 0 && B.warns.length === 0, 'loads with no errors or data warnings');

  // ---- The picture's data ----
  const sc = ev("SCENES.map(s => ({ id: s.id, title: s.title, en: s.en, n: s.things.length, w: s.w, h: s.h }))");
  ok(sc.length === 1 && sc[0].id === 'kitchen' && sc[0].title === 'The kitchen' && sc[0].en === 'Nhà bếp' && sc[0].n === 133 && sc[0].w === 1600 && sc[0].h === 1000,
     `one picture so far: the kitchen, ${sc[0].n} things to name`);
  const things = ev('SCENES[0].things');
  ok(new Set(things.map(t => t.noun)).size === things.length, 'each thing once');
  const missing = ev("SCENES[0].things.filter(t => !NOUN_ITEMS.some(n => n.noun === t.noun)).map(t => t.noun)");
  ok(missing.length === 0, `every thing is a noun of the deck${missing.length ? ` — not: ${missing.join(', ')}` : ''}`);
  const drawn = ev("(() => { const g = new Set(); SCENES[0].art.forEach(a => { const m = /^<g data-thing=\"([^\"]+)\">/.exec(a); if (m) g.add(m[1]); }); return SCENES[0].things.filter(t => !g.has(t.noun)).map(t => t.noun); })()");
  ok(drawn.length === 0, `every thing is drawn, as a group of its own${drawn.length ? ` — not: ${drawn.join(', ')}` : ''}`);
  ok(things.every(t => t.at[0] >= 0 && t.at[0] <= 1600 && t.at[1] >= 0 && t.at[1] <= 1000 && t.tag[0] - t.tag[2] / 2 >= 0 && t.tag[0] + t.tag[2] / 2 <= 1600 && t.tag[1] >= 8 && t.tag[1] <= 992),
     'every pin and every tag inside the picture');
  const bottle = ev("SCENES[0].art.find(a => a.startsWith('<g data-thing=\"bottle\">'))");
  ok(/url\(#sc-gGlass\)/.test(bottle) && !/gWine|#f2ead8|#7a1f1a/.test(bottle) && !ev("/sc-gWine/.test(SCENES[0].defs)"),
     'the bottle is a plain bottle, empty clear glass with no label (Dec 12, as Il Mazzo 7a9618b: dark green and labelled, it read as wine)');
  const ownVi = ev("SCENES[0].things.filter(t => t.en !== NOUN_ITEMS.find(n => n.noun === t.noun).en).map(t => t.noun + ': ' + t.en)");
  ok(things.every(t => t.en) && ownVi.join() === 'pepper: hạt tiêu', `each thing has its Vietnamese, its card's own prompt — but the pepper, shown as peppercorns: hạt tiêu (${ownVi.join(', ')})`);
  ok(ev("SCENES[0].art.every(a => !/<script|\\son\\w+=|javascript:/i.test(a)) && !/<script|\\son\\w+=/i.test(SCENES[0].defs)"), 'the drawing is pictures only: no script, no on… handler');
  ok(!ev("SCENES[0].art.some(a => /<text/.test(a))"), 'no lettering in the drawing (nothing in Italian to read)');

  // ---- The 32 nouns the kitchen needed ----
  const NEW = ['skirting board', 'vineyard', 'curtain', 'geranium', 'doormat', 'tile', 'cooker hood', 'chilli', 'pestle and mortar', 'ladle', 'whisk', 'grater', 'knob',
    'dish rack', 'chopping board', 'lid', 'steam', 'scales', 'rolling pin', 'drawing', 'magnet', 'jug', 'cork', 'fruit bowl', 'saucer', 'crate', 'clock', 'vase', 'basket',
    'cupboard', 'colander', 'coat rack'];
  // (the nouns after them, from January on, are Dec 17's everyday nouns: tests/everyday-nouns.test.js)
  const added = NOUNS_B.slice(0, NOUNS_B.findIndex(n => n.answer === 'January')).filter(n => n.after || ['colander', 'coat rack'].includes(n.answer)).map(n => n.answer);
  ok(NEW.length === 32 && added.length === 32 && added.every(k => NEW.includes(k)) && NEW.every(k => things.some(t => t.noun === k)),
     `32 new nouns, every one of them in the picture (${added.length})`);
  const lacks = NEW.filter(k => !ev(`(() => { const n = NOUN_ITEMS.find(x => x.noun === ${JSON.stringify(k)}); return !!(n && n.it === n.noun && n.note && ORIGINS.n.has(n.noun)
    && NOUN_FREQUENCY_ORDER.includes(n.noun) && NOUN_THEMES.some(t => t.nouns.includes(n.noun))); })()`));
  ok(lacks.length === 0, `each with a note, an origin line, a place in the frequency order and a topic${lacks.length ? ` — not: ${lacks.join(', ')}` : ''}`);
  const weighed = NEW.filter(k => !k.includes(' ')), unweighed = NEW.filter(k => k.includes(' '));
  ok(weighed.every(k => ev(`IT_WEIGHTS[${JSON.stringify(k)}]`) > 0) && unweighed.every(k => !ev(`IT_WEIGHTS[${JSON.stringify(k)}]`)),
     `the ${weighed.length} single words weighed, as wordfreq has them (clock ${ev("IT_WEIGHTS.clock")}, ladle ${ev("IT_WEIGHTS.ladle")}); the ${unweighed.length} phrases weigh nothing, as the deck's others`);
  ok(ev("Object.keys(IT_WEIGHTS).every((k, i, a) => !i || IT_WEIGHTS[a[i - 1]] > IT_WEIGHTS[k] || (IT_WEIGHTS[a[i - 1]] === IT_WEIGHTS[k] && a[i - 1] < k))"), 'IT_WEIGHTS still sorted, heaviest first');
  const prompts = ev("NOUN_ITEMS.map(n => n.en.toLowerCase())");
  ok(new Set(prompts).size === prompts.length, 'Vietnamese prompts still all different');
  const order = ev('NOUN_FREQUENCY_ORDER');
  const misplaced = NOUNS_B.filter(n => n.after && !(order.indexOf(n.answer) > order.indexOf(n.after) && order.indexOf(n.after) >= 0)).map(n => n.answer);
  ok(misplaced.length === 0 && order.length === 1545 && new Set(order).size === 1545, `each ranked just after the noun it was placed by${misplaced.length ? ` — not: ${misplaced.join(', ')}` : ''}`);
  const themed = NOUNS_B.filter(n => n.topics).flatMap(n => n.topics.map(t => [n.answer, t])).filter(([k, t]) => !ev(`NOUN_THEMES.find(x => x.key === ${JSON.stringify(t)}).nouns.includes(${JSON.stringify(k)})`));
  ok(themed.length === 0, `and in each of its topics${themed.length ? ` — not: ${themed.map(x => x.join(' in ')).join(', ')}` : ''}`);
  const count = k => ev(`NOUN_ITEMS.find(n => n.noun === ${JSON.stringify(k)}).count`);
  ok(count('steam') === 'u' && NEW.filter(k => k !== 'steam').every(k => count(k) === 'c'), 'steam can’t be counted; the others can');

  // ---- The menu: Scenes in Words, after Nouns (then Biochemistry, Dec 2026) ----
  const words = () => [...d.querySelectorAll('#family-list-parole > *')].map(e => e.classList.contains('family-fold') ? 'Verbs>' : e.classList.contains('fold-list') ? '[…]' : e.querySelector('.section-name').textContent);
  d.getElementById('section-pill').click();
  ok(words().join('|') === 'Nouns|Scenes|Biochemistry|Adjectives|Verbs>|[…]|Small words|Numbers' && !d.getElementById('scene-go').dataset.subject, `Words: Scenes after Nouns — a page, not a section (${words().join(' | ')})`);
  d.getElementById('scene-go').click();
  const C = d.getElementById('container');
  ok(C.dataset.view === 'setup' && C.dataset.page === 'scene' && ev('sceneOn') && ev('subject') === 'nouns' && w.location.hash === '#/scenes' && d.title === 'Bộ Bài · Scenes',
     'it opens Scenes in the section’s place, at #/scenes');
  ok(d.querySelector('.pill-name').textContent === 'Scenes' && d.getElementById('bell') && d.getElementById('italiano-strip'), 'the pill says Scenes; the bell and My English stay');
  d.getElementById('section-pill').click();
  ok(d.querySelector('#family-list-parole .scene-go.active[aria-current="true"]') && !d.querySelector('#family-list-parole .mode-option.active'), 'in the menu, Scenes is the one you’re on (not Nouns)');
  d.getElementById('section-bar-close').click();
  const pick = d.querySelector('[data-scene-open="kitchen"]');
  ok(pick && /The kitchen/.test(pick.textContent) && /Nhà bếp/.test(pick.textContent) && /0\s*\/ 133/.test(pick.querySelector('.sc-pick-count').textContent), 'a card for the kitchen: 0 / 133');
  const marks = () => [...d.querySelectorAll('[data-gloss]')].map(e => e.dataset.gloss).filter(k => k !== 'auto' && !ev(`!!GLOSS[${JSON.stringify(k)}]`));
  ok(marks().length === 0 && d.querySelector('.sc-home-title[data-gloss="scenes"]'), `every English label on the page has its Vietnamese gloss${marks().length ? ` — not: ${marks().join(', ')}` : ''}`);

  // ---- Playing the kitchen ----
  pick.click();
  ok(C.dataset.view === 'scena' && w.location.hash === '#/scenes/kitchen' && d.title === 'Bộ Bài · The kitchen' && d.querySelectorAll('#sc-svg [data-thing][tabindex="0"]').length === 133,
     'the picture, full page, at #/scenes/kitchen: each of the 133 things a button you can reach from the keyboard');
  ok(marks().length === 0 && ['names', 'start again', 'first time', 'to review', 'exit'].every(k => d.querySelector(`.sc-play [data-gloss="${k}"]`)), 'every English label on it has its gloss');
  ok(d.querySelector('#sc-svg [data-thing="clock"][tabindex]').getAttribute('aria-label') === 'đồng hồ (treo tường)' && d.querySelector('#sc-svg [data-thing="clock"][tabindex]').getAttribute('lang') === 'vi',
     'a thing is named for a screen reader by its card’s Vietnamese');
  const card = () => d.getElementById('sc-card'), input = () => d.getElementById('sc-answer');
  const tap = k => d.querySelector(`#sc-svg [data-thing="${k}"] path, #sc-svg [data-thing="${k}"] rect, #sc-svg [data-thing="${k}"] circle, #sc-svg [data-thing="${k}"] ellipse`).dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  const type = v => { input().value = v; input().dispatchEvent(new w.Event('input', { bubbles: true })); d.getElementById('sc-go').click(); };
  const stats = k => (JSON.parse(w.localStorage.getItem(P_('sostantivi-stats-v1')) || '{}')[k]) || null;
  const srs = k => (JSON.parse(w.localStorage.getItem(P_('sostantivi-stats-v1:srs')) || '{}')[k]) || null;
  const named = () => (JSON.parse(w.localStorage.getItem(P_('mazzo-scene-v1')) || '{}').kitchen || { n: {} }).n;
  const score = () => [d.getElementById('sc-done').textContent, d.getElementById('sc-ok').textContent, d.getElementById('sc-miss').textContent].join('/');
  const toast = () => d.getElementById('sc-toast').hidden ? '' : d.getElementById('sc-toast').textContent;

  tap('clock');
  ok(!card().hidden && d.getElementById('sc-card-label').textContent === 'What’s this?' && d.getElementById('sc-card-answer').hidden && !/clock|đồng hồ/.test(card().textContent)
     && d.querySelector('[data-thing="clock"]').classList.contains('is-sel'), 'click the clock: the card asks What’s this? — no word, the picture is the question — and the clock is marked');
  ok(input().placeholder === 'in English…' && input().getAttribute('lang') === 'en-GB' && !d.querySelector('.sc-card-keys'), 'typed in English; no accent keys');
  type('');
  ok(!card().classList.contains('is-retype') && !stats('clock'), 'an empty answer is never checked');
  type('an clock');
  ok(card().classList.contains('is-retype') && d.getElementById('sc-card-label').textContent === 'It’s…' && d.getElementById('sc-card-it').textContent === 'clock'
     && /đồng hồ \(treo tường\) · mind a and an/.test(d.getElementById('sc-card-en').textContent),
     'an before clock: a miss — the word and its Vietnamese shown, “mind a and an”');
  ok(stats('clock').seen === 1 && stats('clock').wrong === 1 && srs('clock').b === 1 && srs('clock').h === '0', "a wrong review of clock's card in Nouns: box 1, back tomorrow");
  type('a clok');
  ok(card().classList.contains('is-retype') && !named().clock && stats('clock').seen === 1 && /Type it as above: clock/.test(d.getElementById('sc-hint').textContent),
     'retyped wrong: still to type, and not counted again');
  type('a clock');
  ok(card().hidden && named().clock[0] === 2 && score() === '1/0/1' && /clock.*đồng hồ.*tomorrow’s daily review/.test(toast()) && stats('clock').seen === 1,
     'typed right: named, after a miss — the toast says back in tomorrow’s daily review; the retype is not scored');
  ok(d.querySelector('.sc-tag[data-tag="clock"].is-miss .sc-tag-text').textContent === 'clock', 'a terracotta tag: clock');
  ok(w.localStorage.getItem('mazzo-scene-v1') === null, 'saved under bo-bai: only — Il Mazzo’s own mazzo-scene-v1 is never touched');

  tap('radio');
  type('The Radio');
  ok(card().hidden && named().radio[0] === 1 && score() === '2/1/1' && stats('radio').seen === 1 && stats('radio').wrong === 0 && srs('radio').h === '1' && /review for its card/.test(toast()),
     'right first time (the and capitals forgiven): a right review of its card, a gold tag');
  ok(d.querySelector('.sc-tag[data-tag="radio"]:not(.is-miss)'), 'the gold one');
  const hist = ev("loadHist('nouns', 'en-it')[today()]");
  ok(hist && hist.n >= 2, "and today's history in Nouns counts them");

  tap('bird');
  type('a swallow');
  ok(named().bird[0] === 1 && /yes, and the card’s word is bird/.test(toast()), 'the picture’s other names are right too: a swallow for the bird — “yes, and the card’s word is bird”');
  tap('cloud');
  type('the clouds');
  ok(named().cloud[0] === 1, 'and a plural where it shows several: the clouds');
  tap('pot');
  type('a saucepan');
  ok(named().pot[0] === 1, "and the deck's own other names: a saucepan for the pot");
  tap('apple');
  type('an apples');
  ok(card().classList.contains('is-retype') && /mind a and an/.test(d.getElementById('sc-card-en').textContent), 'but never a or an before a plural: an apples is a miss');
  type('apples');
  ok(named().apple[0] === 2, 'typed again: named, after a miss');

  tap('bread');
  type('a bread');
  ok(card().classList.contains('is-retype') && /bánh mì · no a or an: it can’t be counted/.test(d.getElementById('sc-card-en').textContent) && stats('bread').wrong === 1,
     'a bread: a miss — “no a or an: it can’t be counted”');
  type('bread');
  ok(named().bread[0] === 2, 'bread, typed: named after a miss');

  tap('whisk');
  d.getElementById('sc-skip').click();
  ok(card().classList.contains('is-retype') && stats('whisk').wrong === 1 && d.getElementById('sc-card-it').textContent === 'whisk', 'Skip: the answer, to type — a wrong review');
  d.getElementById('sc-close').click();
  ok(card().hidden && !named().whisk && !d.querySelector('[data-thing="whisk"].is-sel'), '× closes the card; the whisk is still to name');
  tap('whisk');
  type('a whisk');
  ok(named().whisk[0] === 2 && stats('whisk').seen === 1, 'named on the next try: still after a miss (terracotta), and not scored twice');

  tap('radio');
  ok(card().hidden && /radio.*đài \(radio\).*named/.test(toast()), 'a thing already named: its name again, no card');
  ok(!d.querySelector('#sc-answer[disabled]'), 'the answer box is never disabled');

  // the checker, straight
  const chk = (raw, k) => ev(`sceneCheck(${JSON.stringify(raw)}, SCENES[0].things.find(t => t.noun === ${JSON.stringify(k)}))`);
  ok(chk('an apple', 'apple').ok && chk('apple', 'apple').ok && chk('the apple', 'apple').ok && chk('a apple', 'apple').reason === 'article' && chk('a pear', 'apple').reason === null,
     'an apple, apple, the apple: right; a apple: mind a and an; a pear: just wrong');
  ok(chk('some oil', 'oil').ok && chk('olive oil', 'oil').kind === 'alt' && chk('an olive oil', 'oil').reason === 'article' && chk('a bottle', 'oil').ok && chk('cooking oil', 'oil').kind === 'main',
     'oil: some oil, olive oil (never an olive oil), a bottle, and the deck’s cooking oil');
  ok(chk('a loaf', 'bread').kind === 'alt' && chk('a spaghetti', 'pasta').reason === 'article' && chk('spaghetti', 'pasta').ok && chk('steam', 'steam').ok && chk('a steam', 'steam').reason === 'article',
     'a loaf for the bread; spaghetti and steam take no a');
  ok(chk('a hob', 'hob').ok && chk('a gas ring', 'hob').kind === 'alt' && chk('the burners', 'hob').kind === 'pl' && chk('an hob', 'hob').reason === 'article',
     'the hob: a hob, a gas ring, the burners; not an hob');
  ok(chk('a pestle and mortar', 'pestle and mortar').ok && chk('a mortar', 'pestle and mortar').ok && chk('the chopping board', 'chopping board').ok && chk('a chopping-board', 'chopping board').ok,
     'the new nouns: a pestle and mortar (or a mortar), a chopping board, hyphen or not');

  // the keyboard: a thing reached with Tab, named with Enter
  const g = d.querySelector('#sc-svg [data-thing="chair"][tabindex="0"]');
  g.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  ok(!card().hidden && ev('scenePlay.sel') === 'chair', 'Enter on a thing opens its card');
  input().value = 'a chair';
  input().dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  ok(card().hidden && named().chair[0] === 1, 'Enter in the box checks it');
  g.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  ok(card().hidden, 'named already: no card');
  d.querySelector('#sc-svg [data-thing="table"][tabindex="0"]').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  input().dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  ok(card().hidden && !named().table, 'Escape closes the card');

  // Names: on / off
  d.getElementById('sc-tags').click();
  ok(d.getElementById('sc-svg').classList.contains('tags-off') && d.getElementById('sc-tags').getAttribute('aria-pressed') === 'false', 'Names: off hides the tags');
  d.getElementById('sc-tags').click();
  ok(!d.getElementById('sc-svg').classList.contains('tags-off'), 'Names: on shows them');

  // ---- Kept: back in another session ----
  const store = {};
  for (const k of ['mazzo-scene-v1', 'sostantivi-stats-v1', 'sostantivi-stats-v1:srs', 'flipcards-subject']) store[P_(k)] = w.localStorage.getItem(P_(k));
  ok(ev("storageKeys().includes('mazzo-scene-v1')") && ev("syncedKeys().get('mazzo-scene-v1')") === 'scene' && ev("buildBackup().data['mazzo-scene-v1']") === store[P_('mazzo-scene-v1')],
     'saved in mazzo-scene-v1 (Il Mazzo’s name, under bo-bai:): backed up, and synced');
  const R = boot(store, at('#/scenes/kitchen'));
  ok(R.errors.length === 0 && R.d.getElementById('container').dataset.view === 'scena' && R.w.location.hash === '#/scenes/kitchen' && R.d.querySelectorAll('.sc-tag').length === 9
     && R.d.getElementById('sc-done').textContent === '9', `a link to the picture opens it, with what you named: 9 tags (${R.d.querySelectorAll('.sc-tag').length})`);
  ok(R.ev('history.state && history.state.mazzoParent') === '#/scenes', 'the page of pictures is the step back');
  R.d.getElementById('sc-exit').click();
  ok(R.d.getElementById('container').dataset.view === 'setup' && R.d.getElementById('container').dataset.page === 'scene' && /9\s*\/ 133/.test(R.d.querySelector('.sc-pick-count').textContent)
     && /5 first time · 4 to review/.test(R.d.querySelector('.sc-pick-line').textContent.replace(/\s+/g, ' ')),
     'Exit: back to Scenes, 9 / 133 on its card — 5 first time, 4 to review');

  // ---- Start again: the tags go, the reviews stay ----
  R.d.querySelector('[data-scene-open="kitchen"]').click();
  R.d.getElementById('sc-restart').click();
  const after = JSON.parse(R.w.localStorage.getItem(P_('mazzo-scene-v1'))).kitchen;
  ok(R.d.querySelectorAll('.sc-tag').length === 0 && R.d.getElementById('sc-done').textContent === '0' && after.r > 0 && Object.keys(after.n).length === 0,
     'Start again: every tag off, the count back to 0');
  ok(JSON.parse(R.w.localStorage.getItem(P_('sostantivi-stats-v1'))).radio.seen === 1, 'and the cards keep their reviews');

  // ---- Leaving: the menu's sections and the Back button ----
  ev('sceneExit()');
  await wait(30);   // Exit steps back in the history: the step arrives a moment later
  ok(C.dataset.view === 'setup' && C.dataset.page === 'scene' && w.location.hash === '#/scenes', 'Exit: back to #/scenes');
  d.getElementById('section-pill').click();
  d.querySelector('#family-list-parole [data-subject="adjectives"]').click();
  ok(!ev('sceneOn') && !C.dataset.page && ev('subject') === 'adjectives' && w.location.hash === '#/adjectives', 'a section from the menu leaves Scenes');
  ev("applyRoute(parseRoute('#/scenes/kitchen')); syncRoute();");
  ok(C.dataset.view === 'scena' && ev('sceneOn') && w.location.hash === '#/scenes/kitchen', 'an address straight to a picture opens it');
  ev("applyRoute(parseRoute('#/nouns')); syncRoute();");
  ok(C.dataset.view === 'setup' && !ev('sceneOn') && !C.dataset.page && ev('subject') === 'nouns' && !ev('scenePlay'), 'and one to a section leaves it');
  ok(ev("JSON.stringify(parseRoute('#/scenes/nowhere'))") === JSON.stringify({ page: 'scene', view: null }) && ev("routeHash({ page: 'scene', view: 'kitchen' })") === '#/scenes/kitchen'
     && ev("routeHash({ page: 'scene', view: null })") === '#/scenes', 'a picture that isn’t there: the page of pictures');

  // ---- Two devices: the later fresh start stands; names since, on either, kept as first named ----
  const m = (b, l, r) => ev(`syncMergeScenes(${JSON.stringify(b)}, ${JSON.stringify(l)}, ${JSON.stringify(r)})`);
  const mg = m({}, { kitchen: { r: 100, n: { radio: [1, 150], chair: [2, 300], table: [1, 120] } } }, { kitchen: { r: 200, n: { radio: [2, 250], pot: [1, 260], chair: [1, 210] } } });
  ok(mg.kitchen.r === 200 && !mg.kitchen.n.table && mg.kitchen.n.radio[0] === 2 && mg.kitchen.n.pot[0] === 1 && mg.kitchen.n.chair[0] === 1 && mg.kitchen.n.chair[1] === 210,
     'the later Start again wins; what was named before it goes (here the table, and the first radio); a thing named on both since keeps its first naming');
  ok(JSON.stringify(m(undefined, null, { kitchen: { r: 0, n: { radio: [1, 5] } } })) === JSON.stringify({ kitchen: { r: 0, n: { radio: [1, 5] } } }), 'one side only: kept as it is');
  ok(ev("SYNC_MERGERS.scene === syncMergeScenes"), 'the sync merges it so');

  // ---- A phone: Bộ Bài's own keyboard ----
  const P = boot({ [P_('flipcards-subject')]: 'nouns' }, at('#/scenes/kitchen'));
  P.ev('setOwnKeyboard(true)');
  const PC = P.d.getElementById('container');
  ok(PC.classList.contains('own-kb') && P.d.getElementById('sc-answer').hasAttribute('readonly'), 'a phone: the answer box takes Bộ Bài’s keys, so the phone’s own never opens');
  P.d.querySelector('#sc-svg [data-thing="sun"] circle, #sc-svg [data-thing="sun"] path').dispatchEvent(new P.w.MouseEvent('click', { bubbles: true }));
  ok(PC.dataset.scCard === '1' && !P.d.getElementById('sc-card').hidden, 'a thing tapped: the card, as a sheet over the keyboard');
  for (const ch of ['t', 'h', 'e', 'space', 's', 'u', 'n', 'x', 'del']) P.d.querySelector(`#mz-kb [data-k="${ch}"]`).click();
  ok(P.d.getElementById('sc-answer').value === 'the sun', `typed on its keys: ${P.d.getElementById('sc-answer').value}`);
  P.d.querySelector('#mz-kb [data-k="go"]').click();
  ok(P.d.getElementById('sc-card').hidden && !PC.dataset.scCard && JSON.parse(P.w.localStorage.getItem(P_('mazzo-scene-v1'))).kitchen.n.sun[0] === 1, 'its → checks it: the sun, named');
  P.d.querySelector('#sc-svg [data-thing="egg"] ellipse, #sc-svg [data-thing="egg"] path').dispatchEvent(new P.w.MouseEvent('click', { bubbles: true }));
  for (const k of ['a', 'n', ' ', 'e', 'g', 'g']) P.d.dispatchEvent(new P.w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  P.d.dispatchEvent(new P.w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  ok(JSON.parse(P.w.localStorage.getItem(P_('mazzo-scene-v1'))).kitchen.n.egg[0] === 1, 'a hardware keyboard types into it too: an egg, Enter');
  ok(P.errors.length === 0, 'no errors');

  await wait(0);
  ok(B.errors.length === 0, 'no errors along the way');
  done();
})();
