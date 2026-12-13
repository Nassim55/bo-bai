// Biochemistry, your own terms and topics (Dec 13 2026, Nassim: "the user can add new cards and new topics", in
// Biochemistry only). ＋ New topic at the foot of the map; ＋ New card in every topic's panel, built-in or yours; your
// cards listed there to edit or delete; a topic of yours renamed or deleted with its cards. One store,
// biochem-own-v1, backed up and synced entry by entry (the newer edit wins); a card's records are kept under its id,
// so editing its words keeps them, and deleting it deletes them.
const { boot, ok, done } = require('./harness');
const quiet = w => { w.confirm = () => true; w.alert = () => {}; };
const P_ = k => `bo-bai:${k}`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 3000) => { const t0 = Date.now(); while (!f() && Date.now() - t0 < ms) await wait(10); return f(); };

(async () => {
  const B = boot({ [P_('flipcards-subject')]: 'biochem' }, quiet);
  const { d, ev, w } = B;
  ok(B.errors.length === 0 && B.warns.length === 0, `loads with no errors or warnings (${[...B.errors, ...B.warns].slice(0, 2).join(' | ')})`);
  ok(ev('subject') === 'biochem' && ev('SUBJECTS.biochem.items.length') === 200, 'Biochemistry, with its 200 terms');
  ok(ev('SUBJECTS.biochem.items !== BIOCHEM_ITEMS && SUBJECTS.biochem.themes !== BIOCHEM_THEMES'), 'the section keeps its own lists: the data stays as built');
  ev('clearHand()');
  const map = () => d.getElementById('noun-map');
  const open = key => { ev(`mapOpen = null; drawNounMap();`); map().querySelector(`.map-row[data-topic="${key}"] .map-head`).click(); };
  const form = kind => map().querySelector(`[data-bio-form="${kind}"]`);
  const fill = (f, values) => { for (const [k, v] of Object.entries(values)) { const el = f.querySelector(`[data-bio-field="${k}"]`); el.value = v; el.dispatchEvent(new w.Event('input', { bubbles: true })); } };
  const send = f => f.querySelector('button[type="submit"]').click();
  const msg = () => { const m = map().querySelector('.bio-msg'); return m ? m.textContent : ''; };
  const own = () => JSON.parse(w.localStorage.getItem(P_('biochem-own-v1')) || '{}');
  const item = term => ev(`(SUBJECTS.biochem.items.find(n => n.it === ${JSON.stringify(term)}) || null)`);

  // ---- The buttons ----
  ok(!!map().querySelector('.bio-new [data-bio-act="new-topic"]'), '＋ New topic at the foot of the map');
  ok(!map().querySelector('[data-bio-act="new-card"]'), 'no card form till a topic is open');
  open('bio-chiet');
  ok(!!map().querySelector('[data-bio-act="new-card"][data-bio-id="bio-chiet"]'), '＋ New card in a built-in topic’s panel');

  // ---- A card in a built-in topic ----
  map().querySelector('[data-bio-act="new-card"]').click();
  let f = form('card');
  ok(!!f && f.querySelector('.bio-form-head').textContent.includes('Extraction and processing'), 'its form says where the card goes');
  ok(d.activeElement && d.activeElement.dataset.bioField === 'vi', 'the Vietnamese box has the focus');
  send(f);
  ok(msg().includes('Write the Vietnamese') && !Object.keys(own()).length, 'nothing saved with the Vietnamese empty');
  fill(form('card'), { vi: 'chiết xuất bằng nước cận tới hạn', term: '' });
  send(form('card'));
  ok(msg().includes('Write the English term'), 'nor with no English');
  ok(form('card').querySelector('[data-bio-field="vi"]').value === 'chiết xuất bằng nước cận tới hạn', 'what was typed stays after a refusal');
  fill(form('card'), { term: 'an emulsifier' });
  send(form('card'));
  ok(msg().includes('emulsifier is a card already, in Formulation and delivery'), `a term already in the deck: where it is (${msg()})`);
  fill(form('card'), { term: 'subcritical water extraction', vi: 'chất nhũ hóa' });
  send(form('card'));
  ok(msg().includes('has that Vietnamese already') && msg().includes('brackets'), 'a Vietnamese prompt twice: tell them apart');
  fill(form('card'), { vi: 'chiết xuất bằng nước cận tới hạn', term: 'the  subcritical water   extraction', alts: 'SWE, subcritical water extraction; pressurised hot water extraction', note: 'Nước nóng dưới áp suất <b>thay</b> dung môi & cồn.\nViết tắt SWE.' });
  send(form('card'));
  const swe = item('subcritical water extraction');
  ok(!!swe && swe.own && /^my-c/.test(swe.noun) && swe.en === 'chiết xuất bằng nước cận tới hạn', 'saved: the term without its article, under an id of its own');
  ok(JSON.stringify(swe.alts) === JSON.stringify(['SWE', 'pressurised hot water extraction']), 'other right answers, the term itself left out');
  ok(swe.note === 'Nước nóng dưới áp suất &lt;b&gt;thay&lt;/b&gt; dung môi &amp; cồn.<br>Viết tắt SWE.', 'the note is text: escaped, a line break kept');
  ok(ev(`THEMES.find(t => t.key === 'bio-chiet').nouns.includes(${JSON.stringify(swe.noun)})`) && ev('SUBJECTS.biochem.items.length') === 201 && ev('nounData.length') === 201,
     'in its topic, and in the section');
  ok(ev(`frequencyRank[${JSON.stringify(swe.noun)}]`) === 201 && d.getElementById('total').textContent === '201', 'after the built-in terms, and counted');
  const rec = own()[swe.noun];
  ok(rec && rec.type === 'card' && rec.topic === 'bio-chiet' && rec.count === 'c' && rec.made > 0 && rec.at === rec.made, 'kept in bo-bai:biochem-own-v1');
  ok(msg().includes('✓ subcritical water extraction added') && form('card') && form('card').querySelector('[data-bio-field="vi"]').value === '', 'the form stays open, empty, for the next one');
  ok(map().querySelectorAll('.bio-rows .bio-row').length >= 1 && map().querySelector('.bio-rows .bio-term').textContent === 'subcritical water extraction', 'listed under Your cards here');

  // An uncountable one, and closing the form
  fill(form('card'), { vi: 'hậu sinh học', term: 'postbiotic', count: 'u' });
  send(form('card'));
  ok(item('postbiotic') && item('postbiotic').count === 'u', 'a or an: never');
  map().querySelector('[data-bio-act="cancel"]').click();
  ok(!form('card') && d.activeElement && d.activeElement.dataset.bioAct === 'new-card', 'Close: the form goes, the focus back on ＋ New card');

  // ---- It plays ----
  const card = term => `(() => { const n = SUBJECTS.biochem.items.find(x => x.it === ${JSON.stringify(term)}); return { italian: n.it, alts: n.alts || null, count: n.count }; })()`;
  const check = (g, term) => ev(`checkAnswer(${JSON.stringify(g)}, ${card(term)})`);
  ok(check('subcritical water extraction', 'subcritical water extraction').correct && check('SWE', 'subcritical water extraction').correct && check('a subcritical water extraction', 'subcritical water extraction').correct
     && check('an subcritical water extraction', 'subcritical water extraction').reason === 'wrong-article', 'checked as the others: SWE counts, a by the sound, never an');
  ok(check('a postbiotic', 'postbiotic').reason === 'wrong-article' && check('postbiotic', 'postbiotic').correct, 'never a or an, as asked');
  ev(`clearHand(); selectedNouns = new Set([${JSON.stringify(swe.noun)}]); updateReadout();`);
  d.getElementById('start-btn').click();
  ok(d.getElementById('prompt').textContent.includes('chiết xuất bằng nước cận tới hạn'), 'a round shows its Vietnamese');
  d.getElementById('answer').value = 'SWE'; d.getElementById('submit').click();
  const fb = d.getElementById('feedback');
  ok(fb.className.includes('correct') && !fb.className.includes('incorrect'), 'SWE is right');
  ok(fb.querySelector('.feedback-note') && fb.querySelector('.feedback-note').innerHTML.includes('&lt;b&gt;thay&lt;/b&gt;'), 'its note on the back, as typed');
  ok(ev(`readStats('biochem', 'en-it')[${JSON.stringify(swe.noun)}].seen`) === 1 && ev(`!!loadSrs('biochem', 'en-it')[${JSON.stringify(swe.noun)}]`), 'its answer and schedule kept under its id');
  ev("document.getElementById('change-btn').click()");
  ok(d.getElementById('container').dataset.view === 'setup', 'back to the map');
  ok(await until(() => ev('routeBack') === null) && w.location.hash === '#/biochemistry/bio-chiet', 'and back at the topic it left, once the step back lands');

  // ---- Edit: the words change, the record stays ----
  open('bio-chiet');
  map().querySelector(`[data-bio-act="edit-card"][data-bio-id="${swe.noun}"]`).click();
  f = form('card');
  ok(f && f.querySelector('.bio-form-head').textContent === 'Edit your card' && f.querySelector('[data-bio-field="term"]').value === 'subcritical water extraction'
     && f.querySelector('[data-bio-field="alts"]').value === 'SWE, pressurised hot water extraction', 'Edit fills the form with the card');
  fill(f, { vi: 'chiết xuất bằng nước dưới tới hạn', term: 'subcritical water extraction' });
  send(f);
  ok(item('subcritical water extraction').en === 'chiết xuất bằng nước dưới tới hạn' && item('subcritical water extraction').noun === swe.noun && !form('card'), 'saved; the form closes');
  ok(ev(`readStats('biochem', 'en-it')[${JSON.stringify(swe.noun)}].seen`) === 1 && own()[swe.noun].at >= own()[swe.noun].made, 'its answers stay; the edit is dated');

  // ---- A topic of your own ----
  map().querySelector('[data-bio-act="new-topic"]').click();
  f = form('topic');
  ok(f && f.closest('.bio-new') && d.activeElement && d.activeElement.dataset.bioField === 'label', 'its form at the foot of the map');
  fill(f, { label: 'phytochemistry', en: 'Hóa học thực vật' });
  send(f);
  ok(msg().includes('There’s a topic called Phytochemistry already'), 'a name taken is refused');
  fill(form('topic'), { label: 'Fermentation', en: '' });
  send(form('topic'));
  ok(msg().includes('Vietnamese name'), 'and one with no Vietnamese');
  fill(form('topic'), { en: 'Lên men' });
  send(form('topic'));
  const tk = ev("THEMES.find(t => t.label === 'Fermentation').key");
  ok(/^my-t/.test(tk) && ev(`THEMES.find(t => t.key === ${JSON.stringify(tk)}).own`) && ev('THEMES.length') === 9, 'on the map, after the eight');
  ok(ev('mapOpen') === tk && w.location.hash === `#/biochemistry/${tk}`, 'its panel opens, with its address');
  ok(form('card') && form('card').querySelector('.bio-form-head').textContent.includes('Fermentation') && d.activeElement.dataset.bioField === 'vi', 'ready for its first card');
  const row = () => map().querySelector(`.map-row[data-topic="${tk}"]`);
  ok(row().textContent.includes('no cards yet') && row().querySelector('.map-add').disabled, 'empty: no cards yet, nothing to add to your hand');
  ok(!map().querySelector('#map-panel .map-actions'), 'nor buttons to practise');
  fill(form('card'), { vi: 'trà nấm kombucha', term: 'kombucha' });
  send(form('card'));
  fill(form('card'), { vi: 'chủng khởi động', term: 'starter culture' });
  send(form('card'));
  ok(ev(`THEMES.find(t => t.key === ${JSON.stringify(tk)}).nouns.length`) === 2 && !row().querySelector('.map-add').disabled && row().querySelectorAll('.map-cell').length === 2, 'two cards: two squares');
  ok(row().querySelector('.map-n').textContent.includes('2'), 'counted on its row');
  // in your hand, a new card joins it
  ev(`topicsIn([${JSON.stringify(tk)}]); updateReadout();`);
  fill(form('card'), { vi: 'quá trình lên men lactic', term: 'lactic fermentation' });
  send(form('card'));
  ok(ev(`selectedNouns.has(${JSON.stringify(item('lactic fermentation').noun)})`), 'a topic in your hand: its new card is too');

  // A redraw keeps what's typed
  fill(form('card'), { vi: 'men bia' });
  ev(`selectedNouns.delete(${JSON.stringify(item('kombucha').noun)}); drawNounMap();`);
  ok(form('card').querySelector('[data-bio-field="vi"]').value === 'men bia', 'a redraw keeps the half-typed card');
  form('card').querySelector('[data-bio-field="vi"]').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  ok(!form('card'), 'Escape closes the form');

  // Rename it
  map().querySelector(`[data-bio-act="rename-topic"][data-bio-id="${tk}"]`).click();
  fill(form('topic'), { label: 'Fermentation and biotransformation', en: 'Lên men và chuyển hóa sinh học' });
  send(form('topic'));
  ok(ev(`THEMES.find(t => t.key === ${JSON.stringify(tk)}).label`) === 'Fermentation and biotransformation' && row().textContent.includes('Lên men và chuyển hóa sinh học'), 'renamed, on the map too');

  // ---- Delete a card: asked first; its records go ----
  const kom = item('kombucha').noun;
  map().querySelector(`[data-bio-act="ask-delete"][data-bio-id="${kom}"]`).click();
  ok(map().querySelector('.bio-ask').textContent.includes('kombucha') && d.activeElement.dataset.bioAct === 'keep', 'Delete asks first');
  map().querySelector('[data-bio-act="keep"]').click();
  ok(!!item('kombucha') && !map().querySelector('.bio-ask'), 'Keep it: nothing goes');
  ev(`(() => { const s = readStats('biochem', 'en-it'); s[${JSON.stringify(kom)}] = { seen: 2, wrong: 1 }; mzStore.setItem('biochem-stats-v1', JSON.stringify(s)); })()`);
  map().querySelector(`[data-bio-act="ask-delete"][data-bio-id="${kom}"]`).click();
  map().querySelector(`[data-bio-act="delete-card"][data-bio-id="${kom}"]`).click();
  ok(!item('kombucha') && !own()[kom] && !(kom in JSON.parse(w.localStorage.getItem(P_('biochem-stats-v1')))), 'deleted, with its answers');
  ok(ev(`THEMES.find(t => t.key === ${JSON.stringify(tk)}).nouns.length`) === 2 && !ev(`selectedNouns.has(${JSON.stringify(kom)})`), 'gone from its topic and your hand');

  // ---- Delete the topic, and its cards ----
  map().querySelector(`[data-bio-act="ask-delete"][data-bio-id="${tk}"]`).click();
  ok(map().querySelector('.bio-ask').textContent.includes('Fermentation and biotransformation and its 2 cards'), 'Delete topic says what goes with it');
  map().querySelector(`[data-bio-act="delete-topic"][data-bio-id="${tk}"]`).click();
  ok(ev('THEMES.length') === 8 && !item('starter culture') && !item('lactic fermentation') && ev('mapOpen') === null && w.location.hash === '#/biochemistry', 'the topic and its cards go; the panel closes');
  ok(Object.values(own()).every(r => r.topic !== tk && r.type !== 'topic'), 'from the store too');
  ok(!!item('subcritical water extraction') && !!item('postbiotic'), 'your cards in other topics stay');
  ok(!map().querySelector('[data-bio-act="rename-topic"]'), 'a built-in topic has no Rename or Delete');

  // ---- Kept, backed up, synced ----
  ok(ev('storageKeys()').includes('biochem-own-v1') && ev("syncedKeys().get('biochem-own-v1')") === 'latest', 'backed up, and synced entry by entry');
  ok(ev("buildBackup().data['biochem-own-v1']").includes('postbiotic'), 'in a backup');
  const merged = ev(`(() => {
    const base = { a: { type: 'card', topic: 'bio-da', vi: 'một', term: 'one thing', at: 1, made: 1 }, gone: { type: 'card', topic: 'bio-da', vi: 'hai', term: 'two things', at: 1, made: 1 } };
    const local = { a: { ...base.a, vi: 'một (đây)', at: 5 }, mine: { type: 'card', topic: 'bio-da', vi: 'ba', term: 'three things', at: 3, made: 3 } };
    const remote = { a: { ...base.a, vi: 'một (kia)', at: 9 }, gone: base.gone, theirs: { type: 'topic', label: 'Theirs', en: 'Của họ', at: 4, made: 4 } };
    return syncMergeAll({ 'biochem-own-v1': { v: base, e: 0 } }, { 'biochem-own-v1': { v: local, e: 0 } }, { 'biochem-own-v1': { v: remote, e: 0 } })['biochem-own-v1'].v;
  })()`);
  ok(merged.a.vi === 'một (kia)' && merged.mine && merged.theirs && !merged.gone, 'merging: both sides’ new ones kept, the newer edit wins, one deleted here goes');
  // a card from another device arrives
  const other = { ...own(), 'my-cother1': { type: 'card', topic: 'bio-da', vi: 'madecassoside từ rau má', term: 'madecassoside', count: 'u', alts: [], note: '', made: Date.now(), at: Date.now() } };
  ev(`syncApply({ 'biochem-own-v1': { v: ${JSON.stringify(other)}, e: 0 } })`);
  ok(!!item('madecassoside') && ev("THEMES.find(t => t.key === 'bio-da').nouns.includes('my-cother1')"), 'one synced from another device is in place at once');

  // ---- The daily review ----
  ev(`(() => { const s = loadSrs('biochem', 'en-it'); s['my-cother1'] = { b: 1, d: today() - 1, l: today() - 2 }; saveSrs('biochem', 'en-it', s); })()`);
  ok(ev("dueList('en-it').some(x => x.n.noun === 'my-cother1')"), 'your card comes back in the daily review');
  open('bio-da');
  map().querySelector('[data-bio-act="ask-delete"][data-bio-id="my-cother1"]').click();
  map().querySelector('[data-bio-act="delete-card"][data-bio-id="my-cother1"]').click();
  ok(!ev("dueList('en-it').some(x => x.n.noun === 'my-cother1')") && !('my-cother1' in ev("loadSrs('biochem', 'en-it')")), 'deleted: off the schedule');

  // ---- A fresh start finds them; Nouns and the other sections have no such buttons ----
  const saved = w.localStorage.getItem(P_('biochem-own-v1'));
  const R = boot({ [P_('flipcards-subject')]: 'biochem', [P_('biochem-own-v1')]: saved }, quiet);
  ok(R.ev('SUBJECTS.biochem.items.length') === 202 && R.ev("SUBJECTS.biochem.items.some(n => n.it === 'postbiotic')"), 'a fresh start has your cards');
  ok(R.errors.length === 0 && R.warns.length === 0, 'and no data warnings for them');
  R.ev("applyRoute(parseRoute('#/nouns')); syncRoute();");
  ok(!R.d.querySelector('[data-bio-act]'), 'Nouns has no ＋ New topic or ＋ New card');
  const mine = JSON.stringify({ 'my-tfresh': { type: 'topic', label: 'Fermentation', en: 'Lên men', made: 1, at: 1 }, 'my-cfresh': { type: 'card', topic: 'my-tfresh', vi: 'chủng khởi động', term: 'starter culture', count: 'c', alts: [], note: '', made: 2, at: 2 } });
  const H = boot({ [P_('flipcards-subject')]: 'nouns', [P_('biochem-own-v1')]: mine }, w => { quiet(w); w.history.replaceState(null, '', '#/biochemistry/my-tfresh'); });
  ok(H.ev('subject') === 'biochem' && H.ev('mapOpen') === 'my-tfresh' && H.w.location.hash === '#/biochemistry/my-tfresh', 'a link to a topic of yours opens it');
  const J = boot({ [P_('flipcards-subject')]: 'biochem', [P_('biochem-own-v1')]: JSON.stringify({ x: 5, y: { type: 'card', topic: 'nowhere', vi: 'a', term: 'b' }, z: { type: 'topic' } }) }, quiet);
  ok(J.errors.length === 0 && J.ev('SUBJECTS.biochem.items.length') === 200 && J.ev('THEMES.length') === 8, 'a broken store is passed over');

  ok(B.errors.length === 0 && B.warns.length === 0, `no errors or warnings along the way (${[...B.errors, ...B.warns].slice(0, 2).join(' | ')})`);
  done();
})();
