// Pointing at a map row's ↻ Review rings the squares it would practise (Dec 2026, as Il Mazzo: Nassim chose A of its
// canvas "Il Mazzo — Ripassa lights its fading words"): each fading square of that row takes the card's gold, its fade
// left as it is; keyboard focus does the same, and hover counts only where there is a pointer. jsdom has no pointer, so
// each rule's selector is tried with a class on the card standing in for it.
const { boot, ok, done } = require('./harness');
const probe = boot();
const T = probe.ev('today()'), topic = probe.ev('NOUN_THEMES[0].key'), nouns = probe.ev('NOUN_THEMES[0].nouns');
const st = {}, srs = {}, half = Math.ceil(nouns.length / 2);
nouns.forEach((k, i) => { const age = i < half ? 30 : 2; st[k] = { seen: 10, wrong: 0 }; srs[k] = { b: 5, d: T + 9, l: T - age, rl: T - age, rd: 4, h: '1111111111' }; });
const { d, errors, warns } = boot({ 'bo-bai:flipcards-subject': 'nouns', 'bo-bai:sostantivi-stats-v1': JSON.stringify(st), 'bo-bai:sostantivi-stats-v1:srs': JSON.stringify(srs) });
ok(errors.length === 0 && warns.length === 0, 'loads cleanly');

const row = d.querySelector(`.map-row[data-topic="${topic}"]`), rip = row && row.querySelector('[data-map-ripassa]');
const fading = row ? row.querySelectorAll('.map-cell.fading').length : 0;
ok(rip && fading === half && /Review · /.test(rip.textContent), `the first topic: ${fading} of ${nouns.length} fading, so its row offers ↻ Review`);

const css = require('fs').readFileSync(require('path').join(__dirname, '..', 'app.css'), 'utf8'), ring = /^\{ outline: 1\.5px solid var\(--gold\); outline-offset: 1px; \}$/;
const hov = css.match(/@media \(hover: hover\) \{ (\.map-line:has\(\.map-ripassa:hover\) \.map-cell\.fading) (\{[^}]*\}) \}/);
const foc = css.match(/^\s*(\.map-line:has\(\.map-ripassa:focus-visible\) \.map-cell\.fading) (\{[^}]*\})/m);
ok(hov && foc && ring.test(hov[2]) && ring.test(foc[2]),
   'pointing at ↻ (only where there is a pointer) or tabbing onto it rings the fading squares in the card\'s gold, their fade left as it is');
for (const [m, state] of [[hov, ':hover'], [foc, ':focus-visible']]) {
  if (!m || !rip) continue;
  rip.classList.add('pointed');
  const got = [...d.querySelectorAll(m[1].replace(state, '.pointed'))];
  rip.classList.remove('pointed');
  ok(got.length === half && got.every(c => row.contains(c) && c.classList.contains('fading')),
     `${state}: exactly that row's ${half} fading squares light up — not its fresh ones, not another row's (${got.length})`);
}
done();
