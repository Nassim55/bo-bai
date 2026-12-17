// The card's back (as Il Mazzo, Dec 2026): the note's example runs on at the end of the note, one paragraph, no gap
// (Nassim: the gap wasted precious height); the foot fades while there's more below, and only then: 120px, 80px on a phone.
const { boot, ok, done } = require('./harness');
const P_ = k => `bo-bai:${k}`;   // Bộ Bài's keys carry its prefix

const B = boot({ [P_('flipcards-subject')]: 'avverbi' });
const { d, ev, errors } = B;
const q = s => d.querySelector(s);
ev("clearHand(); selectedNouns = new Set(['always']); updateReadout();");
d.getElementById('start-btn').click();
d.getElementById('skip-btn').click();

// ---- the example runs on ----
const ex = q('#feedback .feedback-example'), note = q('#feedback .feedback-note');
const line = note && note.closest('.fb-line');
ok(ex && note && note.lastElementChild === ex && /^always đứng trước/.test(note.textContent) && /drinks her coffee/.test(ex.textContent),
   'the example runs on at the end of the note');
ok(line && [...line.children].map(c => c.className.split(' ')[0]).join() === 'fb-lbl,feedback-note', 'one paragraph: no example block under the note');
const rules = [...d.styleSheets].flatMap(sh => [...sh.cssRules]);
const runOn = rules.find(r => r.selectorText && r.selectorText.split(',').map(x => x.trim()).includes('.card .feedback .fb-line .feedback-note > .feedback-example .ex-en'));
ok(runOn && runOn.style.getPropertyValue('display') === 'inline', 'the example and its two parts inline');
ok(ex.querySelector('.ex-en').previousSibling?.textContent === ' ', 'a space before its Vietnamese');

// ---- the foot fades while there's more below ----
const fb = d.getElementById('feedback');
const geo = (h, c, top) => { for (const [k, v] of [['scrollHeight', h], ['clientHeight', c], ['scrollTop', top]]) Object.defineProperty(fb, k, { value: v, configurable: true }); };
const scrolled = () => fb.dispatchEvent(new B.w.Event('scroll'));
geo(600, 300, 0); scrolled();
ok(!fb.classList.contains('hidden') && fb.classList.contains('scrolls'), 'more below: the foot fades');
geo(600, 300, 120); scrolled();
ok(fb.classList.contains('scrolls'), 'part way down: still');
geo(600, 300, 300); scrolled();
ok(!fb.classList.contains('scrolls'), 'at the end: no fade on the last lines');
geo(300, 300, 0); B.w.dispatchEvent(new B.w.Event('resize'));
ok(!fb.classList.contains('scrolls'), 'all of it in sight: no fade');
const rule = sel => rules.filter(r => r.selectorText === sel).pop();
ok(/var\(--fade-h\)/.test(rule('.card .feedback.scrolls').style.getPropertyValue('mask-image')) && rule('.card .feedback').style.getPropertyValue('--fade-h') === '120px'
   && rules.some(m => m.media && m.media.mediaText.includes('600px') && [...m.cssRules].some(r => r.selectorText === '.card .feedback' && r.style.getPropertyValue('--fade-h') === '80px')),
   'a fade that shows: 120px, 80px on a phone');

ok(errors.length === 0, `no errors${errors.map(e => `: ${e}`).join('')}`);
done();
