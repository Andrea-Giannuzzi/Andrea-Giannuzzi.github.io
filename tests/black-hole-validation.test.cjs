const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { assertClose } = require('./helpers.cjs');
const context = vm.createContext({ window: {} });
for (const file of ['black-hole-physics.js', 'content.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../assets/js', file), 'utf8'), context);
}
const P = context.window.KerrNewmanPhysics;
const schwarzschild = { M: 1, a: 0, q: 0 };
const GROUPS = ['analyticalCases', 'geodesicCases', 'shadowCases'];

// Composite 20-point Gauss-Legendre quadrature for the exact references below.
const gauss = (() => {
  const n = 20, nodes = [], weights = [];
  for (let i = 1; i <= n; i += 1) {
    let z = Math.cos(Math.PI * (i - 0.25) / (n + 0.5)), derivative;
    for (let iteration = 0; iteration < 100; iteration += 1) {
      let p1 = 1, p2 = 0;
      for (let j = 1; j <= n; j += 1) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
      derivative = n * (z * p1 - p2) / (z * z - 1);
      const previous = z; z = previous - p1 / derivative;
      if (Math.abs(z - previous) < 1e-16) break;
    }
    nodes.push(z); weights.push(2 / ((1 - z * z) * derivative * derivative));
  }
  return { nodes, weights };
})();
const integrate = (f, a, b, panels) => {
  const width = (b - a) / panels;
  let sum = 0;
  for (let k = 0; k < panels; k += 1) {
    const middle = a + (k + 0.5) * width;
    gauss.nodes.forEach((node, i) => { sum += gauss.weights[i] * f(middle + 0.5 * width * node) * 0.5 * width; });
  }
  return sum;
};
const observedOrders = (errors) => errors.slice(1).map((error, i) => Math.log2(errors[i] / error));

// Schwarzschild (M = 1) photon launched inward from cameraRadius and observed
// outgoing at finalRadius: with u = 1/r, dphi/du = 1/sqrt(F) where
// F(u) = 1/b^2 - u^2 + 2u^3 = 2(u - up)(u - u2)(u - u3) and up = 1/periapsis.
// Substituting u = up - s^2 removes the turning-point singularity.
function exactSchwarzschildDeflection(constants, cameraRadius, finalRadius, angle) {
  const { energy, angularMomentum } = constants;
  const b = Math.abs(angularMomentum / energy);
  let up = 1 / b;
  for (let i = 0; i < 200; i += 1) {
    const next = up - (2 * up ** 3 - up * up + 1 / (b * b)) / (6 * up * up - 2 * up);
    if (Math.abs(next - up) < 1e-17) { up = next; break; }
    up = next;
  }
  const beta = up - 0.5, discriminant = Math.sqrt(beta * beta - 4 * beta * up);
  const u2 = (-beta + discriminant) / 2, u3 = (-beta - discriminant) / 2;
  const toPeriapsis = (u) => integrate((s) => 2 / Math.sqrt(2 * (u2 - up + s * s) * (up - s * s - u3)), 0, Math.sqrt(up - u), 200);
  const phi = Math.sign(angularMomentum) * (toPeriapsis(1 / cameraRadius) + toPeriapsis(1 / finalRadius));
  const radialVelocity = Math.sqrt(energy * energy - (1 - 2 / finalRadius) * angularMomentum ** 2 / finalRadius ** 2);
  return P.escapeDeflection([0, finalRadius, Math.PI / 2, phi, 0, radialVelocity, 0, angularMomentum / finalRadius ** 2], angle);
}

test('Every scientific-validation entry has Italian and English labels', () => {
  const report = P.runScientificValidation();
  const ids = GROUPS.flatMap((group) => report[group].map((entry) => entry.id));
  for (const language of ['it', 'en']) {
    const copy = context.window.PORTFOLIO_CONTENT[language].blackHoleSimulator.validation;
    for (const id of ids) assert.ok(copy.benchmarks[id], `${language}: benchmarks.${id}`);
    for (const benchmark of report.geodesicCases) {
      assert.ok(copy.geodesicNotes[benchmark.id], `${language}: geodesicNotes.${benchmark.id}`);
      for (const measurement of benchmark.measurements) {
        assert.ok(copy.measurements[measurement.id], `${language}: measurements.${measurement.id}`);
      }
    }
    assert.ok(copy.shadowTitle && copy.shadowNote, `${language}: shadow copy`);
    // Shown only when a benchmark throws, so the report above never lists it.
    assert.ok(copy.measurements.computationError, `${language}: measurements.computationError`);
  }
});

test('The page validation passes', () => {
  const report = P.runScientificValidation();
  assert.equal(report.passed, true, JSON.stringify(report, null, 2));
});

test('Every validation row has the same tolerance, except the order of convergence', () => {
  const report = P.runScientificValidation();
  const rows = [...report.analyticalCases, ...report.shadowCases, ...report.geodesicCases.flatMap((entry) => entry.measurements)];
  assert.equal(rows.length, 24);
  for (const { id, tolerance } of rows) assert.equal(tolerance, id === 'convergenceOrder' ? 0.5 : 1e-11, id);
});

test('Horizons are M ± sqrt(M^2 - a^2 - q^2) where the roots are exact', () => {
  for (const [params, outer, inner] of [
    [schwarzschild, 2, 0], [{ M: 1, a: 0, q: 0.6 }, 1.8, 0.2], [{ M: 1, a: 0.8, q: 0 }, 1.6, 0.4], [{ M: 1, a: 0.6, q: 0.48 }, 1.64, 0.36]
  ]) {
    const horizons = P.horizonData(params);
    assertClose(horizons.outer, outer, 1e-14, `r+ for a ${params.a} q ${params.q}`);
    assertClose(horizons.inner, inner, 1e-14, `r- for a ${params.a} q ${params.q}`);
  }
});

test('The spacetime family follows from the charge and the spin', () => {
  for (const [q, a, family] of [[0, 0, 'schwarzschild'], [0.2, 0, 'reissnerNordstrom'], [0, 0.7, 'kerr'], [0.2, 0.7, 'kerrNewman'], [-0.2, -0.7, 'kerrNewman']]) {
    assert.equal(P.detectSpacetime({ M: 1, a, q }), family, `a ${a} q ${q}`);
  }
});

test('Circular equatorial orbits have the closed-form angular velocity and redshift', () => {
  // Omega = ± sqrt(M) / (r^1.5 ± a sqrt(M)); in Schwarzschild 1/u^t = sqrt(1 - 3M/r).
  for (const r of [7, 10, 25]) {
    for (const a of [0, 0.7]) {
      assertClose(P.keplerianAngularVelocity({ M: 1, a, q: 0 }, r, 'prograde'), 1 / (r ** 1.5 + a), 1e-15, `prograde, a ${a} r ${r}`);
      assertClose(P.keplerianAngularVelocity({ M: 1, a, q: 0 }, r, 'retrograde'), -1 / (r ** 1.5 - a), 1e-15, `retrograde, a ${a} r ${r}`);
    }
    assertClose(P.diskRedshiftFactor(schwarzschild, r), Math.sqrt(1 - 3 / r), 1e-14, `redshift at r ${r}`);
  }
});

test('The Reissner-Nordstrom photon sphere holds a null circular orbit', () => {
  for (const q of [0.3, 0.6, 0.95]) {
    const params = { M: 1, a: 0, q };
    const r = P.photonSphereRadius(params);
    const g = P.metric(params, r, Math.PI / 2);
    assertClose(g[0][0] + P.keplerianAngularVelocity(params, r) ** 2 * g[3][3], 0, 1e-14, `q ${q}`);
  }
});

test('The inverse metric inverts the metric and the Christoffel symbols are symmetric', () => {
  // An antisymmetric part would leave every geodesic unchanged, so no
  // trajectory test can see it.
  const params = { M: 1, a: 0.7, q: 0.2 };
  for (const [r, theta] of [[3, 0.4], [10, Math.PI / 3], [10, Math.PI / 2]]) {
    const g = P.metric(params, r, theta);
    const inverse = P.inverseMetric(g);
    const gamma = P.christoffelSymbols(params, r, theta);
    for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) {
      const product = g[i].reduce((sum, value, k) => sum + value * inverse[k][j], 0);
      assertClose(product, i === j ? 1 : 0, 1e-12, `g g^-1 [${i}][${j}] at r ${r}`);
      for (let mu = 0; mu < 4; mu += 1) assertClose(gamma[mu][i][j], gamma[mu][j][i], 1e-14, `Gamma^${mu}_${i}${j} at r ${r}`);
    }
  }
});

test('An equatorial orbit stays exactly on the equator', () => {
  for (const params of [schwarzschild, { M: 1, a: 0.7, q: 0.2 }]) {
    const state = P.initialStateFromConstants(params, { radius: 10, energy: 0.98, angularMomentum: 3.8, massive: true, radialDirection: 'ingoing' });
    const { checks } = P.integrateGeodesic(params, state, { step: 0.01, maxLambda: 20, maxSteps: 2000, sampleEvery: 2000 });
    assertClose(checks.thetaDrift, 0, 1e-10, `a ${params.a}`);
  }
});

test('Weak-field lensing bends the ray toward the hole by 4M/b', () => {
  // Camera at 2000 M: b/r is small and 4M/b, itself only the leading order in
  // M/b, is within 2 % (0.6 % measured). Toward the hole is negative here.
  const [, sample] = P.computeLensingTable(schwarzschild, {
    cameraRadius: 2000, samples: 2, maxAngle: 8, escapeRadius: 40000, maxLambda: 80000, step: 8, maxSteps: 40000
  }).samples;
  const reference = -4 / Math.abs(sample.impactParameter) * 180 / Math.PI;
  assertClose(sample.deflection / reference, 1, 0.02, `deflection ${sample.deflection} over ${reference}`);
});

test('A check that throws fails on its own instead of aborting the validation run', () => {
  // Make the local-frame launch throw: only the check that uses it may fail.
  const source = fs.readFileSync(path.join(__dirname, '../assets/js/black-hole-physics.js'), 'utf8');
  const signature = 'function initialStateFromLocal(params, options) {';
  assert.ok(source.includes(signature), 'initialStateFromLocal signature changed; update this test');
  const broken = vm.createContext({ window: {} });
  vm.runInContext(source.replace(
    signature, `${signature} throw Object.assign(new Error('forced'), { code: 'invalidLocalFrame' });`
  ), broken);
  const report = broken.window.KerrNewmanPhysics.runScientificValidation();
  assert.equal(report.passed, false);
  const failed = GROUPS.flatMap((group) => report[group].filter((entry) => !entry.passed).map((entry) => entry.id));
  // Arrays built inside the vm context have another realm's prototype, so compare copies.
  assert.deepEqual(Array.from(failed), ['kerrNewmanInclined']);
  const inclined = report.geodesicCases.find((entry) => entry.id === 'kerrNewmanInclined');
  assert.equal(inclined.stopReason, 'invalidLocalFrame');
  assert.deepEqual(Array.from(inclined.measurements, (measurement) => measurement.id), ['computationError']);
});

test('Lensing table deflection matches the exact Schwarzschild value at RK4 order', () => {
  // Sample 10 of the default 28-sample table, angle 60 (10/27)^2: at camera
  // radius 38 it is the escaped ray closest to the shadow, the hardest one.
  const cameraRadius = 38;
  const angle = 60 * (10 / 27) ** 2;
  const table = P.computeLensingTable(schwarzschild, { cameraRadius, samples: 2, maxAngle: angle });
  const sample = table.samples[1];
  assert.equal(sample.angle, angle);
  assert.equal(sample.stopReason, 'escapedToLarge');
  const initial = P.initialStateFromLocal(schwarzschild, {
    radius: cameraRadius, latitude: 0, azimuth: angle - 180, elevation: 0, speed: 1, massive: false, photonEnergy: 1
  });
  const constants = P.conservedQuantities(schwarzschild, initial);
  const rerun = P.integrateGeodesic(schwarzschild, initial, table.settings);
  assert.equal(P.escapeDeflection(rerun.finalState, angle), sample.deflection);
  const exact = exactSchwarzschildDeflection(constants, cameraRadius, rerun.finalState[1], angle);
  const relativeError = Math.abs(sample.deflection - exact) / Math.abs(exact);
  assert.ok(relativeError < 1e-5, `production-step relative error ${relativeError}`);

  const errors = [0.6, 0.3, 0.15].map((step) => {
    const result = P.integrateGeodesic(schwarzschild, initial, {
      ...table.settings, step, maxSteps: Math.ceil(table.settings.maxLambda / step)
    });
    assert.equal(result.stopReason, 'escapedToLarge');
    const reference = exactSchwarzschildDeflection(constants, cameraRadius, result.finalState[1], angle);
    return Math.abs(P.escapeDeflection(result.finalState, angle) - reference);
  });
  for (const order of observedOrders(errors)) assert.ok(order > 3.5 && order < 4.5, `orders ${observedOrders(errors)}`);
});

test('Kerr-Newman equatorial infall matches the quadrature reference at RK4 order', () => {
  // E = 1, L_z = 0 on the equator: (dr/dlambda)^2 = (r^2 + a^2)(2Mr - q^2)/r^4,
  // so lambda(r) = integral from r to r0 of s^2 / sqrt((s^2 + a^2)(2s - q^2)).
  const params = { M: 1, a: 0.7, q: 0.3 };
  const startRadius = 20;
  const affineParameterAt = (radius) => integrate(
    (s) => s * s / Math.sqrt((s * s + params.a ** 2) * (2 * s - params.q ** 2)), radius, startRadius, 400
  );
  const maxLambda = Math.round(affineParameterAt(2.2) * 100) / 100; // ends near r = 2.2, outside r+ = 1.648
  const state = P.initialStateFromConstants(params, {
    radius: startRadius, energy: 1, angularMomentum: 0, massive: true, radialDirection: 'ingoing'
  });
  const errors = [0.04, 0.02, 0.01].map((step) => {
    const steps = Math.ceil(maxLambda / step);
    const result = P.integrateGeodesic(params, state, { step, maxLambda, maxSteps: steps, sampleEvery: steps });
    assert.equal(result.stopReason, 'maximumInterval');
    return Math.abs(affineParameterAt(result.finalState[1]) - steps * step);
  });
  assert.ok(errors[2] < 1e-8, `error at the production step ${errors[2]}`);
  for (const order of observedOrders(errors)) assert.ok(order > 3.5 && order < 4.5, `orders ${observedOrders(errors)}`);
});

test('The affine parameter is exactly n * step and a step budget that runs out is not a completed interval', () => {
  const state = P.initialStateFromConstants(schwarzschild, {
    radius: 20, energy: 1, angularMomentum: 0, massive: true, radialDirection: 'ingoing'
  });
  const settings = { step: 0.01, maxLambda: 12, maxSteps: 4000, sampleEvery: 4000 };
  const full = P.integrateGeodesic(schwarzschild, state, settings);
  assert.equal(full.stopReason, 'maximumInterval');
  assert.equal(full.lambda, 1200 * 0.01);
  const truncated = P.integrateGeodesic(schwarzschild, state, { ...settings, maxSteps: 500 });
  assert.equal(truncated.stopReason, 'maximumSteps');
  assert.equal(truncated.lambda, 500 * 0.01);
  for (const language of ['it', 'en']) {
    assert.ok(context.window.PORTFOLIO_CONTENT[language].blackHoleSimulator.stopReasons.maximumSteps, language);
  }
});
