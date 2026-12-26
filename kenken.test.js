// Çalıştır: node kenken.test.js
const assert = require('assert');
const html = require('fs').readFileSync(__dirname + '/kenken.html', 'utf8');
const src = html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const { generate, countSolutions, findErrors } = new Function(src + '; return { generate, countSolutions, findErrors };')();

// 2×2 tahtada tüm satırlar 3+ ise iki çözüm vardır; bir hücre verilince teke iner.
assert.equal(countSolutions([{ cells: [0, 1], op: '+', target: 3 }, { cells: [2, 3], op: '+', target: 3 }], 2), 2);
assert.equal(countSolutions([{ cells: [0], op: '', target: 1 }, { cells: [1, 2, 3], op: '+', target: 5 }], 2), 1);

for (const n of [4, 5, 6]) {
  let worst = 0;
  for (let t = 0; t < 100; t++) {
    const t0 = performance.now(), { cages, sol } = generate(n);
    worst = Math.max(worst, performance.now() - t0);
    assert.deepEqual(cages.flatMap(g => g.cells).sort((a, b) => a - b), [...Array(n * n).keys()]);
    assert.equal(countSolutions(cages, n), 1);
    const ok = findErrors(cages, sol, n);
    assert(!ok.cells.size && !ok.badCages.size);
    const broken = [...sol]; broken[0] = broken[1];
    assert(findErrors(cages, broken, n).cells.has(0));
  }
  console.log(`${n}×${n}: 100 bulmaca tamam, en yavaş ${worst.toFixed(0)} ms`);
}
