const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { assertClose } = require('./helpers.cjs');

const context = vm.createContext({ window: {} });
for (const file of ['black-hole-physics.js', 'black-hole-simulation.js', 'content.js', 'black-hole-3d-core.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../assets/js', file), 'utf8'), context);
}
const P = context.window.KerrNewmanPhysics;
const S = context.window.BlackHoleSimulation;
const C = context.window.BlackHole3DCore;
const copyFor = (language) => context.window.PORTFOLIO_CONTENT[language].blackHoleSimulator;
const page = fs.readFileSync(path.join(__dirname, '../black-hole-simulator-3d.html'), 'utf8');
const source = fs.readFileSync(path.join(__dirname, '../assets/js/black-hole-3d.js'), 'utf8');

// The presets the 3D page offers, each run once as the page runs it.
const presetNames = [...page.match(/<select id="bh-preset"[\s\S]*?<\/select>/)[0].matchAll(/<option value="(\w+)"/g)]
  .map(([, name]) => name).filter((name) => name !== 'custom');
const runs = presetNames.map((name) => ({ name, run: S.run(S.presetConfiguration(name)) }));

const angleBetween = (u, v) => {
  const dot = u.reduce((sum, x, i) => sum + x * v[i], 0);
  return Math.acos(Math.min(1, Math.max(-1, dot / (Math.hypot(...u) * Math.hypot(...v))))) * 180 / Math.PI;
};

test('Scene axes: y is the spin axis, x-z the equatorial plane, r is kept', () => {
  const cases = [
    [[0, 5, 0, 1.3], [0, 5, 0]],
    [[0, 5, Math.PI, 0], [0, -5, 0]],
    [[0, 5, Math.PI / 2, 0], [5, 0, 0]],
    [[0, 5, Math.PI / 2, Math.PI / 2], [0, 0, 5]]
  ];
  for (const [state, expected] of cases) {
    const position = C.scenePosition(state);
    expected.forEach((value, i) => assertClose(position[i], value, 1e-12, `${state} component ${i}`));
  }
  assertClose(Math.hypot(...C.scenePosition([0, 7, 0.4, 2.1])), 7, 1e-12, 'radius');
});

test('Reset spends the momentum a drag left in the controls before it sets the pose', () => {
  const body = source.match(/function resetCamera\(\) \{[\s\S]*?\n  \}/);
  assert.ok(body, 'resetCamera found');
  // An update with damping off applies the momentum and then zeroes it, so
  // after the pose it would throw the camera off by all of it.
  const steps = ['const damping = controls.enableDamping;', 'controls.enableDamping = false;', 'controls.update();',
    'controls.enableDamping = damping;', 'camera.position.set(', 'controls.target.set('];
  const at = steps.map((step) => body[0].indexOf(step));
  steps.forEach((step, i) => assert.ok(at[i] >= 0, `${step} in resetCamera`));
  for (let i = 1; i < steps.length; i += 1) assert.ok(at[i - 1] < at[i], `${steps[i - 1]} before ${steps[i]}`);
});

test('Every preset trajectory is drawn from its first state to its last, in increasing lambda', () => {
  assert.ok(runs.length >= 14, `presets found in the page: ${presetNames}`);
  for (const { name, run: { result } } of runs) {
    const { states, lambdas } = C.trajectorySamples(result);
    assert.equal(states.length, lambdas.length, name);
    const appended = states.length - result.points.length;
    assert.ok(appended === 0 || appended === 1, `${name}: ${appended} extra states`);
    result.points.forEach((point, i) => assert.equal(states[i], point, `${name}: sample ${i}`));
    assert.equal(lambdas[0], 0, name);
    for (let i = 1; i < lambdas.length; i += 1) assert.ok(lambdas[i] > lambdas[i - 1], `${name}: lambda ${i}`);
    assert.deepEqual([...states[states.length - 1]], [...result.finalState], `${name}: last state`);
    assert.equal(lambdas[lambdas.length - 1], result.lambda, `${name}: last lambda`);
  }
});

test('The final state is appended once, and only when it is finite and outside minRadius', () => {
  const state = (r) => [0, r, 1, 0, 1, 0, 0, 0];
  const result = (radii, final, lambda, stopReason = 'outerHorizon') => ({
    points: radii.map(state), sampleLambdas: radii.map((_, i) => i), finalState: final, lambda, stopReason
  });
  const radii = (samples) => [...samples.states.map((s) => s[1])];
  const lambdas = (samples) => [...samples.lambdas];

  const ten = [10, 9, 8, 7, 6, 5, 4, 3, 2.5, 1.5];
  assert.deepEqual(lambdas(C.trajectorySamples(result(ten.slice(0, 4), state(7), 3, 'maximumInterval'))), [0, 1, 2, 3],
    'last sample already the final state');
  assert.deepEqual(lambdas(C.trajectorySamples(result(ten.slice(0, 4), state(6.9), 3 + 1e-10))), [0, 1, 2, 3],
    'final state within 1e-9 of the last sample');
  assert.deepEqual(lambdas(C.trajectorySamples(result(ten.slice(0, 4), state(6.5), 3.4, 'nonFinite'))), [0, 1, 2, 3],
    'nonFinite stop');
  assert.deepEqual(lambdas(C.trajectorySamples(result(ten.slice(0, 4), state(-0.34), 3.4, 'steppedPastCenter'))), [0, 1, 2, 3],
    'final state past the center');
  assert.deepEqual(lambdas(C.trajectorySamples(result(ten.slice(0, 4), [0, NaN, 1, 0, 1, 0, 0, 0], 3.4))), [0, 1, 2, 3],
    'NaN final state');
  assert.deepEqual(lambdas(C.trajectorySamples(result(ten.slice(0, 4), state(6.5), 3.4))), [0, 1, 2, 3, 3.4],
    'final state after the last sample');

  const strided = C.trajectorySamples(result(ten, state(2.2), 9.4), { stride: 3, minRadius: 2 });
  assert.deepEqual(radii(strided), [10, 7, 4, 2.2], 'every 3rd sample, r 1.5 skipped, final appended');
  assert.deepEqual(lambdas(strided), [0, 3, 6, 9.4]);
  assert.deepEqual(radii(C.trajectorySamples(result(ten, state(1.9), 9.4), { stride: 3, minRadius: 2 })), [10, 7, 4],
    'final state inside minRadius');
});

test('A plunge thinned to ~600 samples follows its orbit and still reaches the horizon margin', () => {
  // The fall black-hole-3d.js buildPlungingRegion draws, for Schwarzschild,
  // Kerr a 0.9 and a 0.998, where it winds 56 times before it drops. Its parcels move in straight lines between samples, so
  // the chord between two samples must stay close to the orbit: at most
  // r (1 - cos(dphi / 2)) away from it.
  assert.match(source, /Math\.floor\(result\.points\.length \/ 600\)/, 'the stride the view uses');
  for (const params of [{ M: 1, a: 0, q: 0 }, { M: 1, a: 0.9, q: 0 }, { M: 1, a: 0.998, q: 0 }]) {
    const isco = P.iscoRadius(params);
    const horizon = P.horizonData(params).outer;
    const orbit = P.circularOrbitFourVelocity(params, isco, 'prograde');
    const seed = P.initialStateFromConstants(params, {
      radius: horizon + (isco - horizon) * 0.99, energy: orbit.energy, angularMomentum: orbit.angularMomentum,
      massive: true, radialDirection: 'ingoing'
    });
    const result = P.integrateGeodesic(params, seed, { guardCoordinates: true, maxLambda: 400, step: 0.03, maxSteps: 14000 });
    assert.equal(result.stopReason, 'outerHorizon');
    const sag = (count) => {
      const stride = Math.max(1, Math.floor(result.points.length / count));
      const { states } = C.trajectorySamples(result, { stride, minRadius: horizon });
      let worst = 0;
      for (let i = 1; i < states.length; i += 1) {
        const dphi = states[i][3] - states[i - 1][3];
        worst = Math.max(worst, Math.min(states[i][1], states[i - 1][1]) * (1 - Math.cos(dphi / 2)));
      }
      return { states, worst };
    };
    assert.ok(sag(40).worst > 1, `a ${params.a}: ~40 samples cut chords of ${sag(40).worst} M`);
    const { states, worst } = sag(600);
    assert.ok(worst < 0.09, `a ${params.a}: ~600 samples stay within ${worst} M of the orbit`);
    assertClose(states[states.length - 1][1], horizon + P.NUMERICS.horizonMargin, 0.05, `a ${params.a}: last drawn radius`);
    assert.ok(states.every((state) => state[1] > horizon));
  }
});

test('The plunging gas runs on the disk\'s clock, so it leaves the ISCO turning with the disk', () => {
  // Both move on Boyer-Lindquist time t at COORDINATE_TIME_SCALE M per
  // second: the disk at its Keplerian Omega = dphi/dt, the gas along its
  // samples' t. Just inside the ISCO the gas then turns at the disk's rate,
  // within the 1 % its slightly smaller radius adds; on its own proper time,
  // at 15 M per second, it turned at 36 to 56 % of it.
  assert.match(source, /uSpeedScale: \{ value: COORDINATE_TIME_SCALE \}/);
  assert.match(source, /diskClock \* COORDINATE_TIME_SCALE/);
  assert.match(source, /C\.sampleCursor\(times, localTime\)/);
  assert.match(source, /const times = states\.map\(\(state\) => state\[0\]\)/);
  for (const params of [{ M: 1, a: 0, q: 0 }, { M: 1, a: 0.7, q: 0 }, { M: 1, a: 0.6, q: 0.5 }, { M: 1, a: -0.8, q: 0.2 }]) {
    const isco = P.iscoRadius(params);
    const horizon = P.horizonData(params).outer;
    const orbit = P.circularOrbitFourVelocity(params, isco, 'prograde');
    const seed = P.initialStateFromConstants(params, {
      radius: horizon + (isco - horizon) * 0.99, energy: orbit.energy, angularMomentum: orbit.angularMomentum,
      massive: true, radialDirection: 'ingoing'
    });
    const omega = P.keplerianAngularVelocity(params, isco, 'prograde');
    assertClose(seed[7] / seed[4] / omega, 1, 0.015, `a ${params.a} q ${params.q}: gas dphi/dt over disk Omega`);
    assert.ok(seed[7] * 15 / (omega * 60) < 0.6, `a ${params.a} q ${params.q}: on proper time it lagged`);
  }
});

test('The playback cursor finds the interval and the fraction through it', () => {
  const lambdas = [0, 1, 3, 6];
  const cursor = (lambda, start) => ({ ...C.sampleCursor(lambdas, lambda, start) });
  assert.deepEqual(cursor(0), { index: 0, nextIndex: 1, fraction: 0 });
  assert.deepEqual(cursor(1), { index: 1, nextIndex: 2, fraction: 0 });
  assert.deepEqual(cursor(2), { index: 1, nextIndex: 2, fraction: 0.5 });
  assert.deepEqual(cursor(6), { index: 2, nextIndex: 3, fraction: 1 });
  assert.deepEqual(cursor(10), { index: 2, nextIndex: 3, fraction: 1 }, 'past the end');
  assert.deepEqual(cursor(-1), { index: 0, nextIndex: 1, fraction: 0 }, 'before the start');
  assert.deepEqual(cursor(4.5, 2), { index: 2, nextIndex: 3, fraction: 0.5 }, 'search from a kept cursor');
  assert.deepEqual(cursor(0.5, 2), { index: 2, nextIndex: 3, fraction: 0 }, 'the cursor never moves back');
  assert.deepEqual({ ...C.sampleCursor([5], 7) }, { index: 0, nextIndex: 0, fraction: 0 }, 'single sample');

  // Interpolating a linear function of lambda along a real trajectory gives it back.
  const { lambdas: times } = C.trajectorySamples(runs.find(({ name }) => name === 'photonCapture').run.result);
  const values = times.map((lambda) => 2 * lambda + 1);
  let index = 0;
  for (let lambda = 0; lambda <= times[times.length - 1]; lambda += 0.137) {
    const at = C.sampleCursor(times, lambda, index);
    index = at.index;
    assertClose(values[at.index] + (values[at.nextIndex] - values[at.index]) * at.fraction, 2 * lambda + 1, 1e-9, `lambda ${lambda}`);
  }
});

test('The lensing map inverts the table: viewing angle linear in the true angle, brightness from the magnification there', () => {
  // psi = angle + deflection: -190, -100, -40, 0, 36.
  const table = { samples: [{ angle: 5, deflection: null }, { angle: 10, deflection: -200 }, { angle: 12, deflection: -112 },
    { angle: 16, deflection: -56 }, { angle: 20, deflection: -20 }, { angle: 40, deflection: -4 }] };
  const map = C.lensingImageMap(table);
  assert.deepEqual([...map.alphas], [10, 12, 16, 20, 40]);
  assert.deepEqual([...map.psis], [-190, -100, -40, 0, 36]);
  const image = (psi) => C.lensedImage(map, psi);
  assert.equal(image(0).angle, 20, 'Einstein ring');
  assertClose(image(18).angle, 30, 1e-12, 'primary, mid interval');
  assertClose(image(-70).angle, 14, 1e-12, 'secondary, mid interval');
  assert.equal(image(-190).angle, 10, 'first sample');
  assert.equal(image(-191), null, 'closer to the shadow edge than the first sample');
  assert.equal(image(50).angle, 54, 'beyond the last sample the last deflection holds');
  // Secondary images (psi < 0): (sin alpha / |sin psi|) dalpha/dpsi at the
  // image's own psi and alpha, dalpha/dpsi the slope of its interval, at
  // most 1; primary images: 1.
  const sine = (degrees) => Math.sin(degrees * Math.PI / 180);
  assertClose(image(-70).brightness, sine(14) / sine(70) * 4 / 60, 1e-12, 'secondary, mid interval');
  assertClose(image(-190).brightness, sine(10) / sine(10) * 2 / 90, 1e-12, 'secondary, first sample');
  assert.equal(image(-1).brightness, 1, 'secondary next to the Einstein ring, capped');
  for (const psi of [0, 18, 50]) assert.equal(image(psi).brightness, 1, `primary at psi ${psi}`);
  assert.equal(C.lensingImageMap(null), null, 'no table');
  assert.equal(C.lensingImageMap({ samples: table.samples.slice(0, 2) }), null, 'one escaped sample');
  // psi must grow with alpha for the inversion: a table whose escape
  // directions fold back, or stall, gives no map.
  const folded = table.samples.map((sample, i) => (i === 1 ? { angle: 10, deflection: 400 } : sample));
  assert.equal(C.lensingImageMap({ samples: folded }), null, 'psi folds back');
  const stalled = table.samples.map((sample, i) => (i === 2 ? { angle: 12, deflection: -202 } : sample));
  assert.equal(C.lensingImageMap({ samples: stalled }), null, 'psi stalls');
});

test('Without a horizon the escape directions fold, and the stars keep their true positions instead of one ring', () => {
  // Over-extremal tables the 3D view accepts (it warns that there is no
  // horizon). Inverted, the first one put all stars at 0.17 degrees from the
  // hole. In the last one psi grows, but every inward ray ends at the
  // singularity and the first escaped one has psi 44: stars nearer the hole
  // than that have no image in the table, and piled up at 106.9 degrees.
  for (const [params, cameraRadius] of [[{ M: 1, a: 0.8, q: 0.7 }, 120], [{ M: 1, a: 0.8, q: 0.7 }, 10],
    [{ M: 1, a: 0, q: 1.05 }, 38], [{ M: 1, a: 1.1, q: 0 }, 4]]) {
    const label = `a ${params.a}, q ${params.q}, camera ${cameraRadius}`;
    assert.equal(P.geometryProperties(params).hasHorizon, false, `${label}: no horizon`);
    assert.equal(C.lensingImageMap(P.computeLensingTable(params, { cameraRadius })), null, label);
  }
});

test('A secondary image is as bright as the magnification at its own angle, with a sample next to psi = -180', () => {
  // Schwarzschild, camera 6: a sample lands at psi -181.2, where 1/|sin psi|
  // is large. Interpolated from the samples, the image at psi -170 got 0.24.
  const params = { M: 1, a: 0, q: 0 };
  const cameraRadius = 6;
  const map = C.lensingImageMap(P.computeLensingTable(params, { cameraRadius }));
  assert.ok(map.psis.some((psi) => psi > -182 && psi < -180), `a sample next to -180: ${map.psis.map((psi) => psi.toFixed(1))}`);
  const psi = -170;
  const { angle, brightness } = C.lensedImage(map, psi);
  // Reference: rays traced 0.05 degrees either side of the drawn image.
  const traced = (alpha) => alpha + P.computeLensingTable(params, { cameraRadius, samples: 2, maxAngle: alpha }).samples[1].deflection;
  const slope = 0.1 / (traced(angle + 0.05) - traced(angle - 0.05));
  const reference = Math.sin(angle * Math.PI / 180) / Math.abs(Math.sin(psi * Math.PI / 180)) * slope;
  assert.ok(Math.abs(brightness - reference) < 0.3 * reference, `brightness ${brightness}, traced ${reference}`);
});

test('Inverting a real table puts each image within 0.2 degrees of the traced one, with no fold', () => {
  const params = { M: 1, a: 0, q: 0 };
  const cameraRadius = 30;
  const map = C.lensingImageMap(P.computeLensingTable(params, { cameraRadius }));
  // The true direction psi of the star seen at viewing angle alpha (< 90), traced
  // by computeLensingTable itself with two samples, 0 and alpha.
  const traced = (alpha) => {
    const sample = P.computeLensingTable(params, { cameraRadius, samples: 2, maxAngle: alpha }).samples[1];
    return alpha + sample.deflection;
  };
  for (const psi of [-120, -40, -5, 2, 15, 45, 80]) {
    const { angle } = C.lensedImage(map, psi);
    // The traced rays 0.2 degrees either side of the drawn image bracket the star.
    assert.ok(traced(angle - 0.2) < psi && psi < traced(angle + 0.2), `psi ${psi}: drawn at ${angle}°`);
  }
  map.alphas.forEach((alpha, i) => assert.equal(C.lensedImage(map, map.psis[i]).angle, alpha, `sample ${i}`));
  const edge = P.computeLensingTable(params, { cameraRadius }).samples[0].angle;
  const ring = C.lensedImage(map, 0).angle;
  let previous = { primary: ring, secondary: ring };
  for (let psi = 0.25; psi <= 180; psi += 0.25) {
    const primary = C.lensedImage(map, psi).angle;
    const secondary = C.lensedImage(map, -psi)?.angle;
    assert.ok(primary > previous.primary, `primary images move out as psi grows: ${primary}° at psi ${psi}`);
    if (secondary === undefined) continue;
    assert.ok(secondary < previous.secondary && secondary > edge, `secondary images close in on the shadow edge: ${secondary}° at psi ${psi}`);
    previous = { primary, secondary };
  }
  assert.ok(ring > edge + 5, `Einstein ring ${ring}° beyond the shadow edge ${edge}°`);
  // Magnified next to the Einstein ring, the secondary images are capped at
  // full brightness there and fade toward the shadow edge, below 0.01 for
  // stars at 120-150 degrees; they brighten again only for stars almost
  // straight behind the camera (psi near -180).
  const brightness = (psi) => C.lensedImage(map, -psi).brightness;
  assert.equal(brightness(0.25), 1, 'capped next to the ring');
  // Checked at spaced points: dalpha/dpsi is constant within an interval, so
  // where the brightness is nearly flat (about 0.0032 at 90-105) it wavers
  // by 1-2 % from one degree to the next.
  const fade = [1, 10, 30, 60, 90, 120, 150].map(brightness);
  assert.ok(fade.every((value, i) => value > 0 && (i === 0 || value < fade[i - 1])), `secondary brightness ${fade}`);
  assert.ok(brightness(120) < 0.01 && brightness(150) < 0.01, `secondary brightness ${brightness(120)}, ${brightness(150)}`);
  assert.ok(brightness(179.5) > brightness(170), 'brighter again straight behind the camera');
});

test('Stars move to their images, at the same distance: the primary on their side, the secondary across the hole', () => {
  const camera = { x: 0, y: 0, z: 30 };
  const hole = { x: 0, y: 0, z: 0 };
  const toHole = [0, 0, -1];
  // psi = -90 at 10 degrees and 90 at 100: alpha = 55 + psi / 2 between them.
  const table = { samples: [{ angle: 10, deflection: -100 }, { angle: 100, deflection: -10 }] };
  const map = C.lensingImageMap(table);
  const star = (angle, azimuth, distance) => {
    const a = angle * Math.PI / 180, b = azimuth * Math.PI / 180;
    return [Math.sin(a) * Math.cos(b) * distance, Math.sin(a) * Math.sin(b) * distance, camera.z - Math.cos(a) * distance];
  };
  const stars = [[0, 0, -10], star(30, 90, 20), star(30, 45, 12), star(70, 10, 25), star(120, 200, 20)];
  const original = Float64Array.from(stars.flat());
  const baseColors = Float64Array.from(stars.flatMap((_, i) => [0.2 * i, 0.5, 1]));
  const out = new Float64Array(original.length);
  const secondary = { positions: new Float64Array(original.length), colors: new Float64Array(original.length), baseColors };
  C.lensStarField(original, out, camera, hole, table, secondary);
  const relative = (array, i) => [array[3 * i] - camera.x, array[3 * i + 1] - camera.y, array[3 * i + 2] - camera.z];
  const azimuth = (vector) => Math.atan2(vector[1], vector[0]);

  // A star behind the hole goes to its Einstein ring, at psi = 0.
  assertClose(angleBetween(relative(out, 0), toHole), 55, 1e-9, 'star 0: Einstein ring');
  for (const [i, primary, secondaryAngle] of [[0, 55, 55], [1, 70, 40], [2, 70, 40], [3, 90, 20], [4, 130, null]]) {
    const distance = Math.hypot(...relative(original, i));
    assertClose(angleBetween(relative(out, i), toHole), primary, 1e-9, `star ${i}: primary angle`);
    assertClose(Math.hypot(...relative(out, i)), distance, 1e-9, `star ${i}: primary distance`);
    const colors = [...secondary.colors.slice(3 * i, 3 * i + 3)];
    if (secondaryAngle === null) {
      assert.deepEqual(colors, [0, 0, 0], `star ${i}: no secondary image in the table, black`);
      assert.deepEqual([...secondary.positions.slice(3 * i, 3 * i + 3)], [...out.slice(3 * i, 3 * i + 3)], `star ${i}: parked on its primary`);
      continue;
    }
    assertClose(angleBetween(relative(secondary.positions, i), toHole), secondaryAngle, 1e-9, `star ${i}: secondary angle`);
    assertClose(Math.hypot(...relative(secondary.positions, i)), distance, 1e-9, `star ${i}: secondary distance`);
    const { brightness } = C.lensedImage(map, -angleBetween(relative(original, i), toHole));
    colors.forEach((value, c) => assertClose(value, baseColors[3 * i + c] * brightness, 1e-12, `star ${i}: secondary color ${c}`));
    if (i === 0) continue;
    // Same plane through the camera axis: the primary keeps the azimuth around
    // it, the secondary lies opposite.
    assertClose(azimuth(relative(out, i)), azimuth(relative(original, i)), 1e-12, `star ${i}: primary azimuth`);
    assertClose(Math.cos(azimuth(relative(secondary.positions, i)) - azimuth(relative(original, i))), -1, 1e-12, `star ${i}: secondary azimuth`);
  }

  // The lensing is centered on the hole it is given, wherever the camera looks.
  const shifted = { x: 4, y: -2, z: 1 };
  const moved = Float64Array.from(stars.flat().map((value, i) => value + [4, -2, 1][i % 3]));
  const movedOut = new Float64Array(original.length);
  C.lensStarField(moved, movedOut, { x: 4, y: -2, z: 31 }, shifted, table);
  movedOut.forEach((value, i) => assertClose(value - [4, -2, 1][i % 3], out[i], 1e-9, `translated scene, component ${i}`));
  assert.match(source, /C\.lensStarField\([^;]*camera\.position, blackHole\.position, lensingTable/, 'the scene lenses around the hole, not controls.target');

  const copy = new Float64Array(original.length);
  const dark = { positions: new Float64Array(original.length), colors: Float64Array.from(baseColors), baseColors };
  C.lensStarField(original, copy, camera, hole, null, dark);
  assert.deepEqual([...copy], [...original], 'no table: true positions');
  assert.deepEqual([...dark.positions], [...original], 'no table: secondary images at the true positions');
  assert.ok(dark.colors.every((value) => value === 0), 'no table: secondary images black');
});

test('Stars at infinity: each sits at the sky radius from the camera along its own direction, and the sky moves with the camera', () => {
  const directions = Float64Array.from([1, 0, 0, 0, 1, 0, 0.6, 0, -0.8]);
  const at = (camera) => C.skyPositions(directions, camera, 900, new Float64Array(directions.length));
  const here = at({ x: 1, y: 2, z: 3 });
  for (let i = 0; i < directions.length; i += 3) {
    const offset = [here[i] - 1, here[i + 1] - 2, here[i + 2] - 3];
    assertClose(Math.hypot(...offset), 900, 1e-9, `star ${i / 3}: distance from the camera`);
    offset.forEach((value, k) => assertClose(value / 900, directions[i + k], 1e-12, `star ${i / 3}: direction`));
  }
  // No parallax: a camera move shifts every star by the same vector, so the
  // directions in which they are seen do not change.
  const there = at({ x: 41, y: -18, z: 3 });
  there.forEach((value, i) => assertClose(value - here[i], [40, -20, 0][i % 3], 1e-9, `component ${i}`));
  assert.match(source, /const radius = 0\.9 \* camera\.far;/);
  assert.match(source, /C\.skyPositions\(starDirections, camera\.position, radius, starSky\);\s*C\.lensStarField\(starSky,/);
  assert.match(source, /lensedFor\.radius === radius/, 'relensed when the sky radius changes with camera.far');
  assert.match(source, /stars\.frustumCulled = false;/);
  assert.match(source, /secondaryStars\.frustumCulled = false;/);
  // A background, whatever the sky radius: drawn first, writing no depth.
  assert.match(source, /stars = new THREE\.Points\(starGeometry, new THREE\.PointsMaterial\(\{[^}]*depthWrite: false \}\)\);\s*stars\.renderOrder = -1;/);
  assert.match(source, /secondaryStars\.renderOrder = -1;/);
  const secondaryMaterial = source.match(/secondaryStars = new THREE\.Points\(secondaryGeometry, new THREE\.PointsMaterial\(\{([^}]*)\}\)\)/)[1];
  assert.doesNotMatch(secondaryMaterial, /opacity/, 'the 0.8 is in the colors, not applied twice');
  assert.match(source, /controls\.update\(\);\s*\/\/[^\n]*\n[^\n]*\n\s*applyLensing\(\);\s*renderer\.render\(scene, camera\);\s*\}/, 'relensed before the frame painted after a resize');
  assert.match(source, /const z = 2 \* Math\.random\(\) - 1, azimuth = 2 \* Math\.PI \* Math\.random\(\)/, 'uniform on the sphere');
});

test('A lensing table is retraced once the camera is more than 5 % from its distance, in a worker that runs the real table', () => {
  assert.equal(C.lensingTraceRadius(38), 38, 'first table: the camera distance');
  assert.equal(C.lensingTraceRadius(2.5), 4, 'never below 4 M');
  assert.equal(C.lensingTraceRadius(39.5, 38), null, '3.9 % off: kept');
  assert.equal(C.lensingTraceRadius(36.2, 38), null, '4.7 % closer: kept');
  assert.equal(C.lensingTraceRadius(40, 38), 40, '5.3 % off: retraced');
  assert.equal(C.lensingTraceRadius(20, 38), 20, 'zoomed in: retraced');
  assert.equal(C.lensingTraceRadius(1, 4), null, 'inside 4 M the 4 M table stays');

  // The worker script, run with a stand-in for its global scope.
  const replies = [];
  const scope = vm.createContext({ postMessage: (message) => replies.push(message) });
  scope.self = scope;
  scope.importScripts = (file) => vm.runInContext(fs.readFileSync(path.join(__dirname, '../assets/js', file), 'utf8'), scope);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../assets/js/black-hole-lensing-worker.js'), 'utf8'), scope);
  const params = { M: 1, a: 0.7, q: 0.2 };
  scope.onmessage({ data: { params, cameraRadius: 30 } });
  scope.onmessage({ data: { params, cameraRadius: -1 } });
  assert.equal(JSON.stringify(replies[0].table), JSON.stringify(P.computeLensingTable(params, { cameraRadius: 30 })), 'the table the page would build');
  assert.deepEqual({ ...replies[1] }, { table: null }, 'a table that cannot be built comes back as null');
  assert.match(source, /lensing\.cameraMoved\(cameraDistance\(\)\);\s*applyLensing\(\);/, 'checked every frame, before the stars are lensed');
  assert.match(source, /resetCamera\(\);\s*lensing\.run\(params, cameraDistance\(\)\);/, 'at each run, after the camera reset');
});

// A stand-in for the lensing worker: it keeps what it is sent, as structured
// cloning delivers it, and the test answers for it.
class FakeWorker {
  constructor(workers) { this.posts = []; this.listeners = {}; this.terminated = false; workers.push(this); }
  addEventListener(type, listener) { this.listeners[type] = listener; }
  postMessage(message) { this.posts.push(structuredClone(message)); }
  terminate() { this.terminated = true; }
  reply(table) { this.listeners.message({ data: { table } }); }
}
const tracer = (startWorker) => {
  const traced = [];
  const shown = [];
  const lensing = C.lensingTables({
    trace: (params, cameraRadius) => { traced.push(JSON.stringify({ ...params, cameraRadius })); return { cameraRadius }; },
    startWorker,
    onTable: (table) => shown.push(table)
  });
  return { lensing, traced, shown, last: () => JSON.stringify(shown.at(-1)) };
};
const schwarzschild = { M: 1, a: 0, q: 0 };

test('Lensing tables: a new hole goes to the worker, the same hole keeps its table, one request at a time, a run for another table cancels the one in flight', () => {
  const workers = [];
  const { lensing, traced, shown, last } = tracer(() => new FakeWorker(workers));
  const kerr = { M: 1, a: 0.7, q: 0 };

  // P.dimensionlessParameters also carries the geometry the parameters came from.
  lensing.run({ ...schwarzschild, geometry: { aStar: 0, qStar: 0 } }, 38);
  assert.equal(traced.length, 0, 'a new hole: not on the main thread');
  assert.equal(JSON.stringify(workers[0].posts[0]), JSON.stringify({ params: schwarzschild, cameraRadius: 38 }),
    'but in the worker, as plain numbers');
  assert.equal(shown.at(-1), null, 'meanwhile the stars keep their true positions');
  lensing.run({ ...schwarzschild }, 39.5);
  assert.equal(workers[0].posts.length, 1, 'the same hole again waits for the table in flight');
  workers[0].reply({ cameraRadius: 38 });
  lensing.run(schwarzschild, 39.5);
  assert.equal(workers[0].posts.length, 1, 'same hole within 5 %: the table stays');

  lensing.run(schwarzschild, 60);
  assert.equal(workers[0].posts[1].cameraRadius, 60, 'same hole, another distance: retraced, as for a zoom');
  assert.equal(last(), '{"cameraRadius":38}', 'with the old table on screen meanwhile');
  lensing.cameraMoved(100);
  lensing.run(schwarzschild, 61);
  assert.equal(workers[0].posts.length, 2, 'one request at a time, and a run needing the table in flight waits for it');
  workers[0].reply({ cameraRadius: 60 });
  assert.equal(last(), '{"cameraRadius":60}');
  lensing.cameraMoved(62);
  assert.equal(workers[0].posts.length, 2, 'within 5 % of the table: no request');
  lensing.cameraMoved(100);
  assert.equal(workers[0].posts[2].cameraRadius, 100, 'past 5 %: retraced');

  // A run for a new hole while that request is in flight.
  lensing.run(kerr, 38);
  assert.ok(workers[0].terminated && workers.length === 2, 'the worker is replaced, not queued behind');
  assert.equal(JSON.stringify(workers[1].posts[0].params), JSON.stringify(kerr), 'the fresh worker traces the new hole');
  assert.equal(shown.at(-1), null, 'unlensed until its table arrives');
  workers[0].reply({ stale: true });
  assert.equal(shown.at(-1), null, 'a reply from the replaced worker is dropped');
  workers[1].reply({ cameraRadius: 38 });
  lensing.cameraMoved(80);
  assert.equal(workers[1].posts[1].cameraRadius, 80);

  // Zoom, then run the same hole again: the camera reset brings back the
  // distance of the table on screen, and the trace in flight is dropped.
  const count = shown.length;
  lensing.run(kerr, 38);
  assert.ok(workers[1].terminated && workers.length === 3 && shown.length === count, 'no new table');
  lensing.cameraMoved(39);
  assert.equal(workers[2].posts.length, 0, 'later moves compare with the table on screen');
  workers[1].reply({ stale: true });
  assert.equal(shown.length, count);
  assert.equal(traced.length, 0, 'nothing traced on the main thread');
});

test('Lensing tables without a worker, or with a worker that fails, are traced on the main thread', () => {
  const none = tracer(() => { throw new Error('file://'); });
  none.lensing.run(schwarzschild, 38);
  assert.deepEqual(none.traced, ['{"M":1,"a":0,"q":0,"cameraRadius":38}'], 'a new hole: traced during the run');
  assert.ok(none.shown.every((table) => table !== null), 'never unlensed in between');
  none.lensing.cameraMoved(100);
  assert.equal(none.traced.length, 1, 'camera moves keep the table');
  none.lensing.run(schwarzschild, 100);
  assert.equal(none.traced.at(-1), '{"M":1,"a":0,"q":0,"cameraRadius":100}', 'a run at another distance traces it');

  const workers = [];
  const failing = tracer(() => new FakeWorker(workers));
  failing.lensing.run(schwarzschild, 38);
  workers[0].listeners.error({});
  assert.equal(failing.last(), '{"cameraRadius":38}', 'the first table, in flight, is traced here');
  failing.lensing.cameraMoved(200);
  assert.equal(failing.traced.length, 1, 'and later camera moves keep the table');
  const zooming = tracer(() => new FakeWorker(workers));
  zooming.lensing.run(schwarzschild, 38);
  workers[1].reply({ cameraRadius: 38 });
  zooming.lensing.cameraMoved(100);
  workers[1].listeners.error({});
  assert.equal(zooming.last(), '{"cameraRadius":100}', 'as is a zoom in flight');

  // A worker that cannot be restarted after a run terminates it.
  const once = [];
  const restart = tracer(() => { if (once.length) throw new Error('no worker'); return new FakeWorker(once); });
  restart.lensing.run(schwarzschild, 38);
  restart.lensing.cameraMoved(100);
  restart.lensing.run({ M: 1, a: 0.5, q: 0.2 }, 38);
  assert.deepEqual(restart.traced, ['{"M":1,"a":0.5,"q":0.2,"cameraRadius":38}']);
  restart.lensing.cameraMoved(100);
  assert.equal(once[0].posts.length, 1, 'nothing more goes to the terminated worker');
  assert.equal(restart.traced.length, 1, 'no worker left: camera moves keep the table');
});

test('The ISCO ring sits at the prograde ISCO the disk starts from, with its own toggle, and only with a horizon', () => {
  assert.match(source, /function buildIscoRing\(params\) \{[\s\S]*?const radius = P\.iscoRadius\(params\);\s*if \(radius === null \|\| radius <= P\.horizonData\(params\)\.outer\) return;/);
  assert.match(source, /iscoRing\.renderOrder = 1;/);
  assert.match(source, /plungingRegion\.renderOrder = 2;/, 'the gas is drawn over the ring');
  assert.match(source, /let iscoVisible = \$\("#isco-toggle"\)\.checked;/);
  assert.equal(P.iscoRadius({ M: 1, a: 1, q: 0 }), P.horizonData({ M: 1, a: 1, q: 0 }).outer, 'extremal: on the horizon, no ring');
  assert.match(source, /buildIscoRing\(params\);/, 'rebuilt with the geometry of each run');
  assert.match(page, /<input id="isco-toggle" type="checkbox" checked> <span data-i18n="threeD\.iscoToggle">ISCO<\/span>/);
  assert.match(source, /\$\("#isco-toggle"\)\.addEventListener\("change"/);
  assert.equal(P.iscoRadius({ M: 1, a: 1.1, q: 0 }), null, 'no horizon, no ring');
  for (const language of ['it', 'en']) assert.equal(copyFor(language).threeD.iscoToggle, 'ISCO');
});

test('The far plane is twice the zoom-out limit, after a Reset as after a layout change', () => {
  assert.match(source, /const farPlane = \(\) => Math\.max\(1000, 2 \* controls\.maxDistance\);/);
  const farSettings = [...source.matchAll(/camera\.far = ([^;]+);/g)].map(([, value]) => value);
  assert.deepEqual(farSettings, ['farPlane()', 'farPlane()'], 'set only by resetCamera and layoutScene');
  const limit = 'controls.maxDistance = Math.max(100, viewRadius * 5) * layoutScale;';
  assert.equal(source.split(limit).length - 1, 2, 'the zoom limit modelled below, set in both');
  for (const name of ['resetCamera', 'layoutScene']) {
    const match = source.match(new RegExp(`function ${name}\\(\\) \\{[\\s\\S]*?\\n  \\}`));
    assert.ok(match, `${name} found`);
    const limitAt = match[0].indexOf(limit), farAt = match[0].indexOf('camera.far = farPlane();');
    assert.ok(limitAt >= 0 && farAt > limitAt, `${name}: the zoom limit first, then the far plane from it`);
  }
  // The far plane each function used to set, and the new one. Reset with the
  // panel open in an 820 px window (layoutScale 2.4) after a launch from
  // 100 M (viewRadius 150) put the far plane, 1500 M, closer than the zoom
  // limit, 1800 M. The new one is never closer than either old value.
  const zoomLimit = (viewRadius, layoutScale) => Math.max(100, viewRadius * 5) * layoutScale;
  const oldReset = (viewRadius) => Math.max(1000, viewRadius * 10);
  const oldLayout = (viewRadius, layoutScale) => Math.max(1000, viewRadius * 10 * layoutScale);
  const far = (viewRadius, layoutScale) => Math.max(1000, 2 * zoomLimit(viewRadius, layoutScale));
  assert.ok(oldReset(150) < zoomLimit(150, 2.4), '1500 < 1800');
  for (const viewRadius of [9.9, 12, 19, 20, 48, 150, 450]) {
    for (const layoutScale of [1, 1.15, 2.4, 10]) {
      const label = `viewRadius ${viewRadius}, layoutScale ${layoutScale}`;
      assert.ok(far(viewRadius, layoutScale) >= Math.max(oldReset(viewRadius), oldLayout(viewRadius, layoutScale)), label);
      assert.ok(far(viewRadius, layoutScale) >= 2 * zoomLimit(viewRadius, layoutScale), label);
    }
  }
});

test('The status line adds the translated stop reason and the over-extremal warning where they belong', () => {
  // Every stop reason integrateGeodesic can return, read from its source: the
  // string literals there are exactly those (a thrown code is kept only when
  // listed, otherwise it becomes invalidMetric), so a new reason without IT/EN
  // copy fails here. escapedToLarge needs an escapeRadius, which only the
  // lensing table sets, but its copy must still exist.
  const reasons = [...new Set([...P.integrateGeodesic.toString().matchAll(/"(\w+)"/g)].map(([, reason]) => reason))];
  assert.ok(reasons.length >= 8 && reasons.includes('escapedToLarge'), `stop reasons found: ${reasons}`);
  for (const language of ['it', 'en']) {
    const copy = copyFor(language);
    for (const stopReason of reasons) {
      const reasonText = copy.stopReasons[stopReason];
      assert.ok(typeof reasonText === 'string' && reasonText.length > 0, `${language}: stopReasons.${stopReason}`);
      const withHorizon = { result: { stopReason }, properties: { hasHorizon: true } };
      const overExtremal = { result: { stopReason }, properties: { hasHorizon: false } };
      for (const key of ['running', 'imported', 'end', 'motionReduced']) {
        assert.equal(C.statusMessage(copy, key, withHorizon), `${copy.threeD[key]} ${reasonText}`, `${language} ${key}`);
        assert.equal(C.statusMessage(copy, key, overExtremal), `${copy.threeD[key]} ${reasonText} ${copy.overExtremalWarning}`);
        assert.equal(C.statusMessage(copy, key, null), copy.threeD[key], `${language} ${key} before any run`);
      }
      for (const key of ['ready', 'computing', 'pause', 'webglError']) {
        assert.equal(C.statusMessage(copy, key, withHorizon), copy.threeD[key], `${language} ${key}`);
      }
      assert.equal(C.statusMessage(copy, 'pause', overExtremal), `${copy.threeD.pause} ${copy.overExtremalWarning}`);
      assert.equal(C.statusMessage(copy, 'webglError', overExtremal), copy.threeD.webglError, 'no scene, no warning');
    }
    for (const { name, run } of runs) {
      const message = C.statusMessage(copy, 'end', run);
      assert.ok(message.includes(copy.stopReasons[run.result.stopReason]) && !message.includes('undefined'), `${language} ${name}`);
    }
  }
});

test('The 3D panel gives the disk ISCO and the radiative efficiency 1 - E_ISCO, N/A without a horizon', () => {
  assert.match(source, /const isco = P\.iscoRadius\(simulation\.params\);/);
  assert.match(source, /\[text\("iscoRadius"\), isco === null \? format\(null\) : `\$\{format\(isco\)\} M`\]/);
  assert.match(source, /\[text\("radiativeEfficiency"\), Number\.isFinite\(iscoEnergy\) \? `\$\{\(100 \* \(1 - iscoEnergy\)\)\.toPrecision\(3\)\} %` : format\(null\),\s*Number\.isFinite\(iscoEnergy\) && text\("radiativeEfficiencyHelp"\)\]/);
  const efficiency = (params) => {
    const isco = P.iscoRadius(params);
    return isco === null ? null : `${(100 * (1 - P.circularOrbitFourVelocity(params, isco, 'prograde').energy)).toPrecision(3)} %`;
  };
  assert.equal(efficiency({ M: 1, a: 0, q: 0 }), `${(100 * (1 - Math.sqrt(8 / 9))).toPrecision(3)} %`, 'Schwarzschild, E = sqrt(8/9)');
  assert.equal(efficiency({ M: 1, a: 0.998, q: 0 }), '32.1 %');
  assert.equal(efficiency({ M: 1, a: 1.1, q: 0 }), null);
  for (const language of ['it', 'en']) {
    const { iscoRadius, radiativeEfficiency, radiativeEfficiencyHelp } = copyFor(language).threeD;
    assert.ok(iscoRadius && radiativeEfficiency, language);
    assert.match(radiativeEfficiencyHelp, /mc².*1 − E_ISCO/, language);
  }
});

test('The 3D panel keeps the black hole apart from the numerical checks, and gives no Carter change on the equator', () => {
  const lists = [...page.matchAll(/<summary data-i18n="threeD\.(\w+)">[^<]*<\/summary><dl id="([\w-]+)">/g)].map(([, key, id]) => [key, id]);
  assert.deepEqual(lists, [['blackHole', 'black-hole-properties'], ['diagnostics', 'diagnostics']]);
  assert.match(source, /const blackHole = \[\s*\[c\.outerHorizon,[\s\S]*?radiativeEfficiencyHelp"\)\]\s*\];\s*const numerical = \[\s*\[c\.normalizationError,/);
  assert.match(source, /C\.isEquatorial\(simulation\.initialState\) \? text\("carterEquatorial"\) : format\(checks\.scaledCarterChange\)/);
  assert.match(source, /values\.carter = C\.isEquatorial\(prepared\.initialState\) \? "0" : format\(constants\.carter\);/);
  for (const { name, run } of runs) {
    const inclined = name.includes('Inclined');
    assert.equal(C.isEquatorial(run.initialState), !inclined, name);
    // Off the equator the check is real: a nonzero constant, kept by the solver.
    // On it both are rounding alone.
    if (inclined) assert.ok(run.result.initialConstants.carter > 1 && run.result.checks.scaledCarterChange > 1e-16, name);
    else assert.ok(run.result.checks.scaledCarterChange < 1e-20 && run.result.checks.thetaDrift === 0, name);
  }
  const { config } = runs.find(({ name }) => name === 'massiveInclined').run;
  const launch = (latitude, elevation) => C.isEquatorial(S.prepare({ ...config, preset: null, initial: { ...config.initial, latitude, elevation } }).initialState);
  assert.equal(launch(0, 0), true);
  assert.equal(launch(0, 5), false, 'from the equator but not along it');
  assert.equal(launch(5, 0), false, 'along the parallel but off the equator');
  for (const language of ['it', 'en']) {
    const { blackHole, carterEquatorial, derivedHelp, diagnostics } = copyFor(language).threeD;
    assert.ok(carterEquatorial, language);
    assert.ok(derivedHelp.includes(blackHole) && derivedHelp.includes(diagnostics), `${language}: the note names both headings`);
  }
});

test('The focus button takes its place in the top bar and is what focus mode leaves visible', () => {
  const nav = page.match(/<nav [\s\S]*?<\/nav>/)[0];
  assert.ok(nav.includes('id="focus-toggle"') && nav.includes('data-i18n="threeD.back"'), 'same bar as the link it once covered on phones');
  const css = fs.readFileSync(path.join(__dirname, '../assets/css/black-hole-3d.css'), 'utf8');
  assert.match(css, /#ui-layer\.focus-mode \{ visibility: hidden; \}\s*#ui-layer\.focus-mode #focus-toggle \{ visibility: visible; \}/);
  assert.doesNotMatch(css, /#focus-toggle \{[^}]*position:/);
  assert.match(source, /\$\("#ui-layer"\)\.classList\.toggle\("focus-mode", focusMode\);/);
});

test('Each scene toggle starts from its checkbox, which a browser may restore unticked on reload', () => {
  for (const [flag, id] of [['diskVisible', 'disk-toggle'], ['ergosphereVisible', 'ergosphere-toggle'],
    ['photonSphereVisible', 'photon-sphere-toggle'], ['iscoVisible', 'isco-toggle']]) {
    assert.match(source, new RegExp(`let ${flag} = \\$\\("#${id}"\\)\\.checked;`), flag);
    assert.match(page, new RegExp(`<input id="${id}" type="checkbox" checked>`), `${id} on the page`);
  }
  assert.match(source, /function buildDecorativeDisk\(\) \{[\s\S]*?disk\.visible = diskVisible;\s*scene\.add\(disk\);/, 'the intro disk too');
});

test('Every message key and preset of the 3D page has Italian and English copy', () => {
  const keys = new Set();
  for (const [, args] of source.matchAll(/\b(?:text|setMessage)\(([^()]*)\)/g)) {
    for (const [, key] of args.matchAll(/"(\w+)"/g)) keys.add(key);
  }
  for (const [, value] of source.matchAll(/formMessageKey = ([^;]+);/g)) {
    for (const [, key] of value.matchAll(/"(\w+)"/g)) keys.add(key);
  }
  assert.ok(keys.size >= 15, `keys found in black-hole-3d.js: ${[...keys]}`);
  for (const language of ['it', 'en']) {
    const copy = copyFor(language);
    for (const key of keys) assert.ok(typeof copy.threeD[key] === 'string' && copy.threeD[key], `${language}: threeD.${key}`);
    for (const name of presetNames) assert.ok(copy.presets[name], `${language}: presets.${name}`);
  }
});
