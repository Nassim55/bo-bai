// Deck size in whole verbs (Dec 2026, as Il Mazzo): in a Present simple conjugation round the slider moves one
// verb's forms at a time — two with I and you, six with all six; the infinitive card doesn't count. Elsewhere, 1.
const { boot, ok, done } = require('./harness');

const verbRound = (persons, extra = '') => {
  const V = boot();   // the harness opens Present simple on Conjugations, the infinitive card off
  V.ev(`applySubject('presente'); saveVerbPersons('presente', ${JSON.stringify(persons)}); ${extra}
        selectedNouns = new Set(SUBJECTS.presente.items.slice(0, 4).map(n => n.noun)); updateReadout();`);
  V.d.getElementById('start-btn').click();
  return V;
};
const slider = V => V.d.getElementById('game-trim-input');   // redrawn after each change
const slide = (V, v) => { const s = slider(V); s.value = String(v); s.dispatchEvent(new V.w.Event('change')); };
const whole = V => V.ev("Object.values(deck.reduce((m, c) => (m[c.noun] = (m[c.noun] || 0) + 1, m), {}))");

let V = verbRound(['io', 'tu']);
ok(V.errors.length === 0 && V.warns.length === 0, 'loads cleanly');
ok(V.ev('subject') === 'presente' && V.ev('deck.length') === 8 && +slider(V).step === 2 && +slider(V).min === 2 && +slider(V).max === 8,
   'I and you: the deck size moves two forms at a time, one verb, from 2 to 8');
slide(V, 4);
ok(V.ev('deck.length') === 4 && whole(V).every(n => n === 2), 'down to 4: two whole verbs');
slide(V, 5);   // a browser snaps to the step itself; jsdom doesn't
ok(V.ev('deck.length') === 6 && whole(V).every(n => n === 2), 'a number between verbs (5) goes to whole verbs (6)');

V = verbRound(['io', 'tu', 'lui', 'noi', 'voi', 'loro'], 'saveInfinitiveFirst(true);');
ok(V.ev('deck.length') === 24 && +slider(V).step === 6 && +slider(V).min === 6 && +slider(V).max === 24, 'all six persons: six at a time; the infinitive card is not one of them');

V = verbRound(['io', 'tu'], "verbMode = 'infinitives';");
ok(+slider(V).step === 1 && +slider(V).min === 1, 'infinitives only: one at a time, as before');

const N = boot();
N.ev("selectedNouns = new Set(SUBJECTS.nouns.items.slice(0, 6).map(n => n.noun)); updateReadout();");
N.d.getElementById('start-btn').click();
ok(+slider(N).step === 1 && +slider(N).min === 1 && +slider(N).max === 6, 'nouns: one at a time, as before');
ok(V.errors.length === 0 && N.errors.length === 0 && N.warns.length === 0, 'no errors along the way');
done();
