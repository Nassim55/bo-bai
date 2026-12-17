// Biochemistry (Dec 13 2026, Nassim): a section of 200 nouns of plant-active R&D — sourcing, extraction,
// phytochemistry, mechanisms, the antibacterial / anti-inflammatory / anti-ageing activities, skin science,
// formulation, and testing and regulation — in Words after Nouns. Noun cards checked as Nouns are: a, an or the may
// come first, but it must fit (never before an uncountable or a plural-only term). Abbreviations and -ize / American
// spellings count. Its own stores (biochem-*), backed up and synced like every section's; in the daily review; out
// of My English, which counts everyday English.
const { boot, ok, done } = require('./harness');
const CONTENT = require('../content/biochem.json');
const quiet = w => { w.confirm = () => true; w.alert = () => {}; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const P_ = k => `bo-bai:${k}`;

(async () => {
  const B = boot({ [P_('flipcards-subject')]: 'nouns' }, quiet);
  const { d, ev, w } = B;
  ok(B.errors.length === 0 && B.warns.length === 0, `loads with no errors or data warnings (${B.warns.slice(0, 2).join(' | ')})`);

  // ---- The words ----
  ok(ev('BIOCHEM_ITEMS.length') === 200 && ev('SUBJECTS.biochem.items.length') === 200, '200 terms');
  ok(ev('BIOCHEM_THEMES.length') === 8 && ev('BIOCHEM_THEMES.every(t => t.nouns.length === 25)'), 'eight topics of 25');
  ok(ev("JSON.stringify(BIOCHEM_THEMES.map(t => t.label))") === JSON.stringify(['Sourcing and plant science', 'Extraction and processing', 'Phytochemistry',
     'Biochemical mechanisms', 'Bioactivities', 'Skin science', 'Formulation and delivery', 'Analysis, testing and regulation']), 'the topics run from the plant to the product');
  ok(ev("BIOCHEM_ORDER.length === 200 && BIOCHEM_ORDER.every((k, i) => k === BIOCHEM_ITEMS[i].noun)"), 'the order is the content’s');
  ok(ev("new Set(BIOCHEM_ITEMS.map(n => n.en)).size") === 200 && ev("new Set(BIOCHEM_ITEMS.map(n => n.it.toLowerCase())).size") === 200, 'no prompt or answer twice');
  ok(ev("(() => { const nouns = new Set(NOUN_ITEMS.map(n => n.it.toLowerCase())); return BIOCHEM_ITEMS.every(n => !nouns.has(n.it.toLowerCase())); })()"), 'none is a Nouns card');
  ok(ev('NOUN_ITEMS.length') === 1545, 'Nouns keeps its 1,545 (1,460 until Dec 17’s everyday nouns)');
  ok(ev("BIOCHEM_ITEMS.every(n => ['c', 'u', 'both', 'pl'].includes(n.count))") && ev("BIOCHEM_ITEMS.filter(n => n.count === 'pl').map(n => n.it).sort().join()") === 'aerial parts,intercellular lipids',
     'every term says whether it can be counted; two are plural only');
  const plain = s => s.replace(/<[^>]+>/g, '');
  const loud = CONTENT.filter(c => !c.note || /[:"“”«»]/.test(plain(c.note)) || (c.note.match(/<br>/g) || []).length > 1).map(c => c.answer);
  ok(loud.length === 0, `every term has a plain note: no colons or quote marks, one line break at most (${loud.slice(0, 4).join(', ')})`);
  ok(ev("BIOCHEM_ITEMS.find(n => n.it === 'herbarium').note").includes('<b>herbaria</b>'), 'an irregular plural is in its note');

  // ---- Checking: as Nouns, a, an or the may come first, but it must fit ----
  const card = k => `(() => { const n = BIOCHEM_ITEMS.find(x => x.noun === ${JSON.stringify(k)}); return { italian: n.it, alts: n.alts || null, count: n.count }; })()`;
  const check = (guess, k) => ev(`checkAnswer(${JSON.stringify(guess)}, ${card(k)})`);
  ok(['emulsifier', 'an emulsifier', 'the emulsifier', 'Emulsifier'].every(g => check(g, 'emulsifier').correct), 'emulsifier, an emulsifier, the emulsifier');
  ok(check('a emulsifier', 'emulsifier').reason === 'wrong-article', 'a emulsifier: the wrong article');
  ok(check('a humectant', 'humectant').correct && check('a herbarium', 'herbarium').correct && check('a use level', 'use level').correct && check('a pH adjuster', 'pH adjuster').correct,
     'a humectant, a herbarium, a use level, a pH adjuster: by the sound');
  ok(check('a viscosity', 'viscosity').reason === 'wrong-article' && check('viscosity', 'viscosity').correct && check('the viscosity', 'viscosity').correct, 'no a or an before what can’t be counted');
  ok(check('an aerial parts', 'aerial parts').reason === 'wrong-article' && check('the aerial parts', 'aerial parts').correct, 'nor before a plural');
  ok(check('MIC', 'minimum inhibitory concentration').correct && check('an MIC', 'minimum inhibitory concentration').correct && check('a MIC', 'minimum inhibitory concentration').correct,
     'an abbreviation counts, with a or an as it’s said');
  ok(check('TEWL', 'transepidermal water loss').correct && check('GMP', 'good manufacturing practice').correct && check('ROS', 'reactive oxygen species').correct, 'TEWL, GMP, ROS');
  ok(check('lyophilization', 'lyophilisation').correct && check('freeze-drying', 'lyophilisation').correct && check('edema', 'oedema').correct && check('signaling pathway', 'signalling pathway').correct,
     'the -ize and American spellings, and the other names, count');
  ok(check('spray drying', 'spray-drying').correct && check('dose response curve', 'dose-response curve').correct && check('O/W emulsion', 'oil-in-water emulsion').correct, 'hyphens and slashes don’t matter');
  ok(!check('emulsion', 'emulsifier').correct && !check('cell', 'cell viability').correct, 'a near word is not the term');
  ok(ev("checkAnswer('a apple', { italian: 'apple', noun: 'apple', count: 'c' }).reason") === 'wrong-article' && ev("checkAnswer('an TV', { italian: 'television', alts: ['TV'], count: 'c' }).reason") === 'wrong-article',
     'Nouns as before: a apple, an TV are wrong');

  // ---- The menu, the address, the stores ----
  d.getElementById('section-pill').click();
  const item = d.querySelector('#family-list-parole [data-subject="biochem"]');
  ok(!!item && item.querySelector('.section-name').textContent === 'Biochemistry', 'Biochemistry is in Words');
  item.click();
  const C = d.getElementById('container');
  ok(ev('subject') === 'biochem' && C.dataset.view === 'setup' && w.location.hash === '#/biochemistry', 'it opens at #/biochemistry');
  ok(d.querySelectorAll('#noun-map .map-line, .map-line').length >= 8, 'its map shows the eight topics');
  ev("applyRoute(parseRoute('#/nouns')); syncRoute();");
  ok(ev('subject') === 'nouns', 'away to Nouns');
  ev("applyRoute(parseRoute('#/biochemistry/bio-chiet')); syncRoute();");
  ok(ev('subject') === 'biochem' && w.location.hash === '#/biochemistry/bio-chiet', 'and back by address, to a topic');
  const keys = ev('storageKeys()'), synced = ev('Object.fromEntries(syncedKeys())');
  ok(['biochem-stats-v1', 'biochem-stats-iten-v1', 'biochem-stats-listen-v1', 'biochem-stats-v1:srs', 'biochem-stats-v1:hist', 'biochem-assoc-v1'].every(k => keys.includes(k)), 'its stores are backed up');
  ok(synced['biochem-stats-v1'] === 'counters' && synced['biochem-stats-v1:srs'] === 'schedule' && synced['biochem-stats-v1:hist'] === 'history' && synced['biochem-assoc-v1'] === 'assoc',
     'and synced, each with its merge rule');
  ok(ev("RIPASSO_SECTIONS.includes('biochem') && REVIEW_LABEL.biochem === 'biochemistry term'"), 'its words come back in the daily review');
  ok(ev("!('biochem' in IT_WORD_SECTIONS)"), 'My English still counts everyday English only');

  // ---- A round: right, then a miss on the article ----
  ev('clearHand()');
  ev("selectedNouns = new Set(['emulsifier']); updateReadout();");
  d.getElementById('start-btn').click();
  ok(d.getElementById('prompt').textContent.includes('chất nhũ hóa'), 'a card shows the Vietnamese');
  d.getElementById('answer').value = 'an emulsifier'; d.getElementById('submit').click();
  const fb = d.getElementById('feedback');
  ok(fb.className.includes('correct') && !fb.className.includes('incorrect'), 'an emulsifier is right');
  ok(fb.querySelector('.feedback-note') && fb.querySelector('.feedback-note').innerHTML.includes('<b>emulsify</b>'), 'the back shows its note');
  ok(ev("readStats('biochem', 'en-it').emulsifier.seen") === 1 && w.localStorage.getItem(P_('biochem-stats-v1')).includes('emulsifier'), 'saved in its own store, under bo-bai:');
  ok(w.localStorage.getItem(P_('sostantivi-stats-v1')) === null || !w.localStorage.getItem(P_('sostantivi-stats-v1')).includes('emulsifier'), 'not in Nouns’');

  // A miss on the article, in a fresh start that opens on Biochemistry (the last section used)
  const M = boot({ [P_('flipcards-subject')]: 'biochem' }, quiet);
  ok(M.ev('subject') === 'biochem', 'the app reopens on Biochemistry');
  M.ev('clearHand()');
  M.ev("selectedNouns = new Set(['aerial parts']); updateReadout();");
  M.d.getElementById('start-btn').click();
  M.d.getElementById('answer').value = 'an aerial parts'; M.d.getElementById('submit').click();
  const mfb = M.d.getElementById('feedback');
  ok(mfb.className.includes('incorrect') && mfb.textContent.includes('is plural'), `an aerial parts: plural, no a or an (${mfb.textContent.slice(0, 80)})`);
  ok(M.errors.length === 0 && M.warns.length === 0, 'no errors there either');

  await wait(0);
  ok(B.errors.length === 0 && B.warns.length === 0, `no errors or warnings along the way (${[...B.errors, ...B.warns].slice(0, 2).join(' | ')})`);
  done();
})();
