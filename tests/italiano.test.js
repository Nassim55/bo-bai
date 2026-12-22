// My English (Il Mazzo's Il mio italiano), Dec 2026, from Il Mazzo: the two totals carry a line like This week's,
// and the panel's By kind bars are drawn to one scale, so a big kind's bar is the longer one.
const { boot, ok, done } = require('./harness');
const { d, ev, errors, warns } = boot();
ok(errors.length === 0 && warns.length === 0, 'loads cleanly');

// Stand-in figures, a learner some weeks in (the counts themselves are Il Mazzo's engine, tested there)
ev(`(() => {
  const s = italianoFigures(), u = [0, 40, 95, 150, 210, 280, 360, 430, 520, 600, 652, 756];
  const kinds = s.kinds.map((k, i) => ({ ...k, n: Math.round(k.total * [0.3, 0.6, 0.4, 0.2, 0][i]), say: Math.round(k.total * [0.25, 0.5, 0.3, 0.1, 0][i]), itEn: Math.round(k.total * [0.1, 0.2, 0.2, 0.05, 0][i]) }));
  window.__fig = { ...s, understood: 756, say: 640, itEn: 310, onlyEnIt: 390, onlyItEn: 60, week: 104, kinds, trend: s.trend.map((x, i) => ({ ...x, u: u[i], s: Math.round(u[i] * 0.85), ie: Math.round(u[i] * 0.4) })) };
  italianoKept = () => window.__fig;
  renderItalianoStrip();
})()`);
const s = ev('window.__fig');
const words = () => [...d.querySelectorAll('#italiano-strip .it-words')];
const points = el => (el.getAttribute('d').match(/[ML]/g) || []).length;
ok(words().length === 2 && words().every(t => { const p = t.querySelector('svg.it-spark[aria-hidden="true"] path'); return p && points(p) === 12 && p.getAttribute('stroke') === 'var(--olive)'; }),
   'the two directions: a line each over twelve weeks, olive like This week\'s');
ok(points(d.querySelector('#italiano-strip .it-week svg.it-spark path')) === 8, 'This week keeps its eight weeks');
ok(/^Vietnamese → English640 words$/.test(words()[0].textContent) && /^English → Vietnamese310 words$/.test(words()[1].textContent) && !d.querySelector('#italiano-strip .it-long'),
   'the two totals are the two directions, Vietnamese → English first (Dec 2026, as Il Mazzo)');
// On a phone, two rows (Dec 2026, from Il Mazzo; Nassim chose A of the canvas "the figures on a phone"): the totals
// side by side, then the other three under short captions; nothing to swipe, and the card keeps a foot under it.
// jsdom applies no media queries, so read the phone's rules
const phoneRules = [...d.styleSheets].flatMap(sh => [...sh.cssRules]).filter(r => r.media && /max-width: 600px/.test(r.media.mediaText)).flatMap(r => [...r.cssRules]);
const phoneProp = (sel, prop) => phoneRules.filter(r => (r.selectorText || '').replace(/\s+/g, ' ').split(', ').includes(sel)).map(r => r.style.getPropertyValue(prop)).filter(Boolean).pop() || '';
ok(phoneProp('#setup-top .it-strip', 'grid-template-columns') === 'repeat(6, minmax(0, 1fr))' && !phoneProp('#setup-top .it-strip', 'display') && !phoneProp('#setup-top .it-strip', 'overflow-x')
   && phoneProp('#setup-top .it-words', 'grid-column') === 'span 3' && ['it-cover', 'it-week', 'it-gram'].every(c => phoneProp(`#setup-top .${c}`, 'grid-column') === 'span 2')
   && phoneProp('#setup-top .it-strip > .it-empty', 'grid-column') === '1 / -1' && phoneProp('.container[data-view="setup"] .setup-top', 'padding-bottom') === '14px',
   'a phone: the strip is two rows — the totals over the other three — with no swipe, and 14px of card under it');
ok(phoneProp('#setup-top .it-cap-more', 'display') === 'none' && phoneProp('#setup-top .it-week .it-spark', 'display') === 'none' && phoneProp('#setup-top .it-dots', 'display') === 'none'
   && phoneProp('#setup-top .it-cover .it-bar', 'display') === 'none' && !phoneProp('#setup-top .it-words .it-spark', 'display')
   && [...d.querySelectorAll('#italiano-strip .it-cap-more')].map(x => x.textContent).join('|') === 'etnamese|glish|glish|etnamese| English| patterns',
   'a phone: the totals read VI → EN and EN → VI; Everyday, This week and Grammar show numbers only under short captions; the totals keep their lines');
ev("window.__fig.say = 1234; renderItalianoStrip();");
ok(d.querySelectorAll('#italiano-strip .it-words.it-long').length === 1, 'a four-figure total is marked long (its line gives way sooner)');

// By kind, to one scale
const view = () => d.getElementById('it-view');
const most = Math.max(...s.kinds.map(k => k.total)), pc = x => `${parseFloat((x * 100).toFixed(1))}%`;   // as the style reads it back
const bars = () => [...view().querySelectorAll('.it-row')].map(r => { const b = r.querySelector('.it-bar'); return { track: b.style.width, fill: b.firstElementChild.style.width }; });
for (const [tile, key] of [['en-it', 'say'], ['it-en', 'itEn']]) {
  d.querySelector(`#italiano-strip [data-it-tile="${tile}"]`).click();
  ok(bars().length === s.kinds.length && bars().every((b, i) => { const k = s.kinds[i]; return b.track === (k.total === most ? '' : pc(k.total / most)) && b.fill === pc(k[key] / k.total); }),
     `${tile === 'en-it' ? 'Vietnamese → English' : 'English → Vietnamese'} by kind: each bar as long as its kind is big (${bars().map(b => b.track || '100%').join(', ')}), filled by the words known`);
  ok(tile === 'en-it' ? /words you know Vietnamese → English, of/.test(view().textContent) && /60 more you know English → Vietnamese but not yet this way/.test(view().textContent)
      : /^\s*310\s*words you know English → Vietnamese, of/.test(view().textContent) && /390 more you know Vietnamese → English but not yet this way/.test(view().textContent),
     'and it says how many are known only the other way');
  d.getElementById('it-close').click();
}

// Everyday English (Dec 2026): English word counts, not Il Mazzo's Italian table (which only 78 of these words matched)
const en = ev(`(() => {
  const ids = new Set(italianoWords().map(w => w.id)), keys = Object.keys(IT_WEIGHTS), w = k => IT_WEIGHTS[k] || 0;
  return { stray: keys.filter(k => !ids.has(k)), n: keys.length, order: w('be') > w('have') && w('have') > w('time') && w('time') > w('year') && w('year') > 0 && w('uno') > 0,
    grammar: ['and', 'that', 'not', 'very', 'always', 'when'].filter(w), phrases: keys.filter(k => italianoWords().find(x => x.id === k && /\\s/.test(itWordFace(x).it))),
    ceiling: italianoFigures().ceiling };
})()`);
ok(en.stray.length === 0 && en.n > 1800 && en.order,
   `every weight is one of Bộ Bài's words, weighed in English (${en.n} words: be over have over time over year, the number words by their English)`);
ok(en.grammar.length === 0 && en.phrases.length === 0, 'little words (and, that, not, very, always, when) and phrases (look for) weigh nothing');
ok(en.ceiling > 0.4 && en.ceiling < 0.55, `every word in Bộ Bài would take you to ${Math.round(en.ceiling * 100)}% of everyday English (it was 2% on the Italian table)`);
d.querySelector('#italiano-strip [data-it-tile="cover"]').click();
ok(/^Everyday English/.test(d.querySelector('#italiano-strip .it-cover .it-cap').textContent) && /of everyday English/.test(view().textContent)
   && /English speakers/.test(view().textContent) && !/Italian/.test(view().textContent + d.querySelector('#italiano-strip').textContent),
   'the tile and its view say English, never Italian');
d.getElementById('it-close').click();
ok(errors.length === 0, 'no errors');
done();
