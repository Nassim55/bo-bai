// The round's header and menu, the heading's key and the map's second line (Dec 2026, all as Il Mazzo): the menu and Exit
// are two outlined circles side by side; the menu keeps the deck size and a list of actions, with no VI → EN switch; the
// map's key sits on a line of its own, with no "known" over the %; an open topic shows how far it is known English →
// Vietnamese; and only an English answer is typed again after a miss.
const { boot, ok, done } = require('./harness');

// ---- The heading, before a round ----
let B = boot({ 'bo-bai:flipcards-subject': 'nouns' });
let { d, ev } = B;
const $ = id => d.getElementById(id);
ok(!$('head-known') && !$('head-key').hidden, 'the key shows, and nothing says known over the %');
const cssRules = [...d.styleSheets].flatMap(sh => [...sh.cssRules]);
const desk = cssRules.filter(r => r.media && /min-width: 601px/.test(r.media.mediaText)).flatMap(r => [...r.cssRules]);
const keyRow = desk.find(r => /\.title-block:has\(\.head-key:not\(\[hidden\]\)\).*> \.head-key$/.test(r.selectorText || ''));
ok(keyRow && keyRow.style.getPropertyValue('grid-row') === '2', 'the key has a line of its own under the name');

// ---- The header in a round ----
ev("clearHand(); topicsIn(['tempo']); updateReadout();");
$('start-btn').click();
const menu = $('round-menu-btn'), exit = $('change-btn');
ok(menu.nextElementSibling === exit && exit.getAttribute('aria-label') === 'Exit' && exit.textContent.trim() === '' && exit.querySelector('svg'), 'the menu and Exit side by side, Exit a × that keeps its name');
ok($('app-title-short').textContent === 'Nouns' && $('app-title-short').getAttribute('aria-hidden') === 'true', 'a phone\'s round has the section\'s short name');
ev("setAppTitle(SUBJECTS.avverbi.title)");
ok($('app-title').textContent === ev('SUBJECTS.avverbi.title') && $('app-title-short').textContent === 'Small words', `${ev('SUBJECTS.avverbi.title')} → Small words`);
ev("setAppTitle('Daily review')");
ok($('app-title-short').textContent === 'Review', 'Daily review → Review');

// ---- The menu ----
menu.click();
const controls = $('controls'), rows = [...controls.querySelectorAll('.band-acts > .band-btn:not([hidden])')];
ok(menu.getAttribute('aria-expanded') === 'true' && !controls.querySelector('.direction-toggle, [data-dir]'), 'no VI → EN switch in a round: the way is chosen before it');
ok(rows.map(b => b.querySelector('.band-name').textContent).join('|') === 'Choose|Save' && rows.every(b => b.querySelector('.band-line').textContent.length > 10), 'its actions are a list, each with a line on what it does');
ok($('game-trim-input'), 'and the deck size is still there');
$('save-deck-btn').click();
ok(/✓ Saved/.test($('save-deck-btn').textContent) && /Kept for next time/.test($('save-deck-btn').textContent), 'Save says it was kept');
ok(B.errors.length === 0 && B.warns.length === 0, 'no errors or warnings');

// ---- After a miss: an English answer is typed again, a Vietnamese one isn't ----
const miss = dir => {
  const R = boot({ 'bo-bai:flipcards-subject': 'nouns' });
  R.ev(`direction = '${dir}'; selectedNouns = new Set(['ice cream', 'butter']); updateReadout();`);
  R.d.getElementById('start-btn').click();
  R.d.getElementById('answer').value = 'zzz'; R.d.getElementById('submit').click();
  return R;
};
let R = miss('en-it');
R.d.getElementById('submit').click();
ok(R.ev('mustRetype') && R.ev('index') === 0, 'Vietnamese → English, a miss: the English is typed before the next card');
R = miss('it-en');
ok(!R.ev('mustRetype') && /incorrect/.test(R.d.getElementById('feedback').className) && R.ev('roundMissed.size') === 1, 'English → Vietnamese, a miss: counted and shown, nothing to retype');
R.d.getElementById('submit').click();
ok(R.ev('index') === 1 && R.errors.length === 0, 'Next goes straight on');

// ---- The map: English → Vietnamese under the squares ----
const T = ev('today()'), tempo = ev("NOUN_THEMES.find(t => t.key === 'tempo').nouns");
const st = {}, srs = {}, backSt = {}, back = {};
tempo.forEach((k, i) => {
  st[k] = { seen: 10, wrong: 0 }; srs[k] = { b: 5, d: T + 9, l: T - 2, rl: T - 2, rd: 4, h: '1111111111' };
  if (i > 1) { backSt[k] = st[k]; back[k] = srs[k]; }
});
backSt[tempo[0]] = { seen: 2, wrong: 1 };
const M = boot({ 'bo-bai:flipcards-subject': 'nouns', 'bo-bai:sostantivi-stats-v1': JSON.stringify(st), 'bo-bai:sostantivi-stats-v1:srs': JSON.stringify(srs),
  'bo-bai:sostantivi-stats-iten-v1': JSON.stringify(backSt), 'bo-bai:sostantivi-stats-iten-v1:srs': JSON.stringify(back) }, w => { delete w.MAZZO_IT_EN_OPEN; });
const row = k => M.d.querySelector(`.map-row[data-topic="${k}"]`), line = row('tempo').querySelector('.map-strip .map-back-line'), n = tempo.length;
ok(line.classList.contains('open') && !line.textContent && line.title === `English → Vietnamese: ${n - 2} known · 1 to work on · 1 not tried`, `an open topic: a bare line, “${line.title}”`);
ok(parseFloat(line.style.getPropertyValue('--k')) < parseFloat(line.style.getPropertyValue('--w')) && parseFloat(line.style.getPropertyValue('--w')) < 100, 'drawn known, then to work on, then the rest');
ok(new RegExp(`English → Vietnamese open, ${n - 2} known that way`).test(row('tempo').querySelector('.map-head').getAttribute('aria-label')), 'its label says so for a screen reader');
const shut = [...M.d.querySelectorAll('.map-row:not(.map-parent) .map-back-line:not(.open)')];
ok(shut.length > 20 && shut.every(x => !x.title && !x.getAttribute('style')), 'a locked topic keeps the line\'s space, nothing drawn');
ok(/EN → VI opens at 80%/.test(M.d.querySelector('.map-key').textContent) && M.d.querySelector('.map-key .mk-ways .mk-line'), 'the key has a sample of the line');
row('persone').querySelector('.map-head').click();
ok(row('persone').classList.contains('open') && !/more known/.test(M.d.querySelector('.container').textContent), 'a locked topic\'s panel doesn\'t say how many more it needs');
ok(M.errors.length === 0 && M.warns.length === 0, 'no errors or warnings');
done();
