const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { solve } = require('../comparison/simulator.cjs');

const { cases } = JSON.parse(fs.readFileSync(path.join(__dirname, '../comparison/results.json'), 'utf8'));
const context = vm.createContext({ window: {}, document: { addEventListener() {} }, console });
for (const file of ['black-hole-physics.js', 'black-hole-simulation.js', 'content.js', 'black-hole-simulator.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../assets/js', file), 'utf8'), context);
}

test('The exact values of the spherical photon orbits are the published ones', () => {
  // Chan et al. 2018, Table 1: [Phi, Q, max|cos theta|, Delta phi], with the digits printed there.
  const published = {
    A: ['1.36', '12.8304', '0.9387', '12.0334'], B: ['1', '16', '0.9717', '10.8428'], D: ['-1', '25.8564', '0.9819', '-3.7138'],
    E: ['-2', '27', '0.9352', '-4.0728'], F: ['-6', '9.6274', '0.4634', '-4.7450']
  };
  for (const [label, printed] of Object.entries(published)) {
    const { momentum, maxCosTheta, exact } = cases.find(({ id }) => id === `sphericalPhoton${label}`);
    [momentum[3], momentum[2] ** 2, maxCosTheta, exact].forEach((value, i) => {
      assert.equal(value.toFixed((printed[i].split('.')[1] ?? '').length), printed[i], `orbit ${label}, column ${i + 1}`);
    });
  }
});

test("The errors stored for this simulator are those of the page's own solver", () => {
  assert.equal(cases.length, 11);
  for (const entry of cases) {
    const error = Math.abs(solve(entry) - entry.exact);
    // Below 1e-12 the error is rounding, which may differ between machines.
    assert.ok(Math.abs(error - entry.simulatorError) <= Math.max(0.01 * entry.simulatorError, 1e-12), `${entry.id}: ${error} now, ${entry.simulatorError} stored`);
  }
});

test('The table of the page shows the stored results, in both languages', () => {
  const shown = context.window.BlackHoleBenchmarks;
  assert.equal(shown.length, 3);
  for (const row of shown) {
    const entry = cases.find(({ id }) => id === row.id);
    const exact = entry.deflection ?? entry.carter ?? entry.exact;
    assert.equal(Number(row.exact.replace('−', '-')), Number(exact.toFixed(row.exact.split('.')[1].length)), `${row.id}: exact value`);
    assert.equal(row.simulator, Number(entry.simulatorError.toExponential(1)), `${row.id}: this simulator`);
    const best = Math.min(...Object.values(entry.einsteinpyErrors).filter((error) => error !== null));
    assert.equal(row.einsteinpy, Number(best.toExponential(1)), `${row.id}: EinsteinPy`);
    assert.ok(row.source.label && /^https:\/\//.test(row.source.url), `${row.id}: source`);
  }
  for (const language of ['it', 'en']) {
    const { benchmarks } = context.window.PORTFOLIO_CONTENT[language].blackHoleSimulator.codeComparison;
    for (const key of ['problem', 'exact', 'simulator', 'einsteinpy', 'source']) assert.ok(benchmarks.columns[key], `${language}: ${key}`);
    assert.deepEqual(Object.keys(benchmarks.rows), Array.from(shown, ({ id }) => id), language);
    for (const { problem, quantity } of Object.values(benchmarks.rows)) assert.ok(problem && quantity, language);
    assert.ok(benchmarks.title && benchmarks.note && benchmarks.allCases.includes(String(cases.length)), language);
  }
});
