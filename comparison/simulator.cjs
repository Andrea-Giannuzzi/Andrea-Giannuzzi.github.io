// The benchmark problems of results.json solved with the site's own integrator:
// rk4Step of assets/js/black-hole-physics.js, unmodified. Used by run.py, which
// writes the errors, and by the tests, which compute them again.
//   node comparison/simulator.cjs      prints { "<case id>": measured value }
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({ window: {} });
vm.runInContext(fs.readFileSync(path.join(__dirname, '../assets/js/black-hole-physics.js'), 'utf8'), context);
const P = context.window.KerrNewmanPhysics;
const [R, THETA, PHI, V_R, V_THETA] = [1, 2, 3, 5, 6];

// The case gives the covariant momentum; the site integrates dx/dlambda.
function initialState(params, { position, momentum }) {
  const inverse = P.inverseMetric(P.metric(params, position[R], position[THETA]));
  return [...position, ...inverse.map((row) => row.reduce((sum, g, nu) => sum + g * momentum[nu], 0))];
}

// The state where `component` reaches `target` within the next step, by
// bisection on the length of one last, shorter RK4 step.
function stateAt(params, state, step, component, target) {
  const side = Math.sign(state[component] - target);
  let [low, high] = [0, step];
  for (let i = 0; i < 60; i += 1) {
    const middle = (low + high) / 2;
    if (Math.sign(P.rk4Step(params, state, middle)[component] - target) === side) low = middle; else high = middle;
  }
  return P.rk4Step(params, state, low);
}

function solve(entry) {
  const params = { M: 1, a: entry.a, q: 0 };
  let state = initialState(params, entry);
  if (entry.measure === 'carterDrift') {
    const initial = P.conservedQuantities(params, state).carter;
    let drift = 0;
    for (let i = 0; i < Math.round(entry.lambda / entry.step); i += 1) {
      state = P.rk4Step(params, state, entry.step);
      drift = Math.max(drift, Math.abs(P.conservedQuantities(params, state).carter / initial - 1));
    }
    return drift;
  }
  // Azimuth after one full oscillation in latitude (back on the equator and
  // moving south again), or between two passages at the same large radius.
  const oscillation = entry.measure === 'azimuthPerOscillation';
  const [component, target] = oscillation ? [THETA, Math.PI / 2] : [R, entry.position[R]];
  const velocity = oscillation ? V_THETA : V_R;
  for (let i = 0; i < 1e6; i += 1) {
    const next = P.rk4Step(params, state, entry.step);
    if (i > 0 && state[component] < target && next[component] >= target && next[velocity] > 0) {
      return stateAt(params, state, entry.step, component, target)[PHI];
    }
    state = next;
  }
  throw new Error(`${entry.id}: the event was not reached`);
}

module.exports = { solve };
if (require.main === module) {
  const { cases } = JSON.parse(fs.readFileSync(path.join(__dirname, 'results.json'), 'utf8'));
  process.stdout.write(JSON.stringify(Object.fromEntries(cases.map((entry) => [entry.id, solve(entry)]))));
}
