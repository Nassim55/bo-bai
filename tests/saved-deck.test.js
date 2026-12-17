// The saved deck, picked up again (as Il Mazzo, Dec 2026): each card comes back as the deck has it now, so a word
// reworded since the deck was saved shows its new wording; the deck, its order and your place are unchanged.
const { boot, ok, done } = require('./harness');
const P_ = k => `bo-bai:${k}`;   // Bộ Bài's keys carry its prefix

const KEY = P_('mazzo-saved-deck-v1');
let B = boot({ [P_('flipcards-subject')]: 'nouns' });
const play = () => { B.d.getElementById('answer').value = B.ev('deck[index].italian'); B.d.getElementById('submit').click(); B.d.getElementById('submit').click(); };
B.ev("selectedNouns = new Set(['year', 'day', 'house', 'time', 'world', 'water']); updateReadout();");
ok(B.ev('selectedNouns.size') === 6 && B.ev("['year', 'day', 'house', 'time', 'world', 'water'].every(k => SUBJECTS.nouns.items.some(n => n.noun === k))"), 'six nouns chosen');
B.d.getElementById('start-btn').click();
play(); play();
const order = B.ev('deck.map(c => c.key)');
B.d.getElementById('save-deck-btn').click();
const saved = B.w.localStorage.getItem(KEY);
ok(saved && JSON.parse(saved).deck.index === 2, 'saved at card 3');

const stale = JSON.parse(saved);
stale.deck.cards.forEach(c => { if (c.noun === 'day') c.english = 'ngày (old wording)'; });
B = boot({ [P_('flipcards-subject')]: 'adjectives', [KEY]: JSON.stringify(stale) });
B.d.getElementById('saved-resume').click();
ok(B.ev("deck.find(c => c.noun === 'day').english") === B.ev("SUBJECTS.nouns.items.find(n => n.noun === 'day').en")
   && JSON.stringify(B.ev('deck.map(c => c.key)')) === JSON.stringify(order) && B.ev('index') === 2,
   'a word reworded since it was saved comes back with its words as they are now, the deck and place unchanged');
ok(B.errors.length === 0, `no errors${B.errors.map(e => `: ${e}`).join('')}`);
done();
