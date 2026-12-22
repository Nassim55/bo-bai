// Vietnamese hints (Dec 2026, from Il Mazzo's hints in the English): a bracket that says which sense is meant is drawn
// under its meaning in small plain type; a bracket that belongs to the phrase stays in the line. Checking ignores both.
const { boot, ok, done } = require('./harness');

// ---- Which brackets are hints, over every card ----
let B = boot({});
const all = B.ev(`(() => { const out = [];
  for (const [s, S] of Object.entries(SUBJECTS)) for (const it of S.items || []) for (const c of cardsForItem(it, s) || [])
    if (typeof c.english === 'string' && c.english.includes('(')) out.push([s, c.english, enCardHTML(c.english) !== null]);
  return out; })()`);
const drawn = s => all.filter(x => x[0] === s && x[2]).map(x => x[1]), kept = s => all.filter(x => x[0] === s && !x[2]).map(x => x[1]);
ok(drawn('nouns').length > 130 && kept('nouns').join() === 'anh (em) rể', `${drawn('nouns').length} nouns carry a hint; only anh (em) rể keeps its bracket in the line`);
ok(['không (phủ định)', 'không (khi trả lời)', 'cuối cùng (khi liệt kê)', 'giỏi, tốt (làm việc gì)', 'vì (đứng đầu câu), do'].every(x => drawn('avverbi').includes(x)), 'small words: không (phủ định), cuối cùng (khi liệt kê)… are hints');
ok(['ngay (bây giờ)', 'xuống (dưới)', 'đúng (là), chính (là)', '(không) … chút nào', 'cho đến (khi), đến tận', 'nặng nề, (mưa) to'].every(x => kept('avverbi').includes(x)), 'a word of the phrase stays in the line: ngay (bây giờ), đúng (là), (không) … chút nào');
ok(drawn('pronomi').length === 0 && drawn('mipiace').length === 0, 'Pronouns\' questions and Articles\' (nói chung) stay where they are');
ok(kept('biochem').includes('nồng độ ức chế tối thiểu (MIC)') && drawn('biochem').includes('sự làm giả (pha trộn)'), 'an abbreviation stays with its term; another name goes under it');

// ---- The markup: under its meaning, the Vietnamese's text unchanged ----
const parts = t => { const box = B.d.createElement('div'); box.innerHTML = B.ev(`enCardHTML(${JSON.stringify(t)})`); return box; };
const read = box => [...box.querySelectorAll('.en-m')].map(m => m.firstChild.textContent + '|' + (m.querySelector('.en-hint')?.textContent.trim() || '')).join(' + ');
ok(read(parts('không (phủ định)')) === 'không|(phủ định)' && parts('không (phủ định)').textContent === 'không (phủ định)', 'one meaning: the word, its hint beneath; the text as it was');
ok(read(parts('giỏi, tốt (làm việc gì)')) === 'giỏi, tốt|(làm việc gì)', 'after several meanings, the hint is for them all');
ok(read(parts('vì (đứng đầu câu), do')) === 'vì|(đứng đầu câu) + do|' && parts('vì (đứng đầu câu), do').textContent === 'vì (đứng đầu câu), do', 'on the first of two, it stays under that one');
ok(read(parts('Xin lỗi (khi gọi ai hoặc xin phép đi qua).')) === 'Xin lỗi.|(khi gọi ai hoặc xin phép đi qua)', 'a sentence keeps its full stop');
ok(['mẹ', 'nói chuyện', 'to, lớn', 'xuống (dưới)', '(Ai muốn đi?) Chúng tôi!'].every(t => B.ev(`enCardHTML(${JSON.stringify(t)})`) === null), 'nothing to draw, no change');
ok(B.ev("enCardHTML('<b>x</b> (<i>y</i>)')").includes('&lt;b&gt;x') && !/<[bi]>/.test(B.ev("enCardHTML('<b>x</b> (<i>y</i>)')")), 'your own Biochemistry terms are escaped');
ok(B.errors.length === 0 && B.warns.length === 0, 'no errors or warnings');

// ---- On the card: the prompt, and the answer after a miss ----
B = boot({ 'bo-bai:flipcards-subject': 'nouns' });
B.ev("selectedNouns = new Set(['ice cream', 'butter']); updateReadout();");
B.d.getElementById('start-btn').click();
const at = k => B.ev(`index = deck.findIndex(c => c.noun === ${JSON.stringify(k)}); render();`);
at('ice cream');
const prompt = B.d.getElementById('prompt');
ok(prompt.querySelector('.en-split .en-m .en-hint') && prompt.textContent === 'kem (để ăn)', 'Vietnamese → English: kem, with để ăn beneath it');
B.ev("setDirection('it-en')");
at('ice cream');
B.d.getElementById('answer').value = 'bơ'; B.d.getElementById('submit').click();
const ans = B.d.querySelector('#feedback .fb-answer');
ok(/incorrect/.test(B.d.getElementById('feedback').className) && ans && ans.querySelector('.en-hint') && ans.textContent === 'kem (để ăn)', 'English → Vietnamese, a miss: the answer is kem, the hint beneath');
const right = g => B.ev(`checkCard(${JSON.stringify(g)}, cardsForItem(NOUN_ITEMS.find(n => n.noun === 'ice cream'), 'nouns')[0], true).correct`);
ok(right('kem') && right('kem (để ăn)') && !right('để ăn'), 'kem is right, with its bracket or without: the hint need not be typed');
ok(B.errors.length === 0 && B.warns.length === 0, 'no errors or warnings');
done();
