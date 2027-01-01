const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { assertClose } = require('./helpers.cjs');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const HTML = read('black-hole-simulator.html');
const SCRIPTS = ['black-hole-physics.js', 'black-hole-simulation.js', 'content.js', 'black-hole-simulator.js']
  .map((file) => read(`assets/js/${file}`));
const CIRCULAR = ['photonCircular', 'massiveCircular', 'massiveIscoPrograde', 'massiveIscoRetrograde',
  'photonSpherePrograde', 'photonSphereRetrograde'];

// Enough of an element for the page script: text and markup share one store,
// as in a browser, so writing one replaces the other.
function element(selector) {
  let markup = '';
  const attributes = {};
  const listeners = {};
  const node = {
    selector, value: '', hidden: false, open: false, className: '', dataset: {}, width: 1000, height: 640,
    classList: { toggle() {} },
    get innerHTML() { return markup; },
    set innerHTML(value) { markup = String(value); },
    get textContent() { return markup.replace(/<[^>]*>/g, ''); },
    set textContent(value) { markup = String(value); },
    replaceChildren(...children) { markup = children.map((child) => child.textContent ?? child).join(''); },
    append(child) { markup += child.textContent ?? child; },
    setAttribute(name, value) { attributes[name] = value; },
    getAttribute: (name) => attributes[name] ?? null,
    addEventListener(type, listener) { (listeners[type] ??= []).push(listener); },
    dispatch(type, event = {}) {
      (listeners[type] || []).forEach((listener) => listener({ target: node, preventDefault() {}, ...event }));
    },
    // Counts the segments drawn since the canvas was last cleared.
    segments: 0,
    getContext: () => new Proxy({
      clearRect() { node.segments = 0; }, lineTo() { node.segments += 1; }
    }, { get: (target, key) => target[key] ?? (() => {}), set: Reflect.set }),
    getBoundingClientRect: () => ({ width: 0 }),
    reportValidity: () => true, scrollIntoView() {}, focus() {}, closest: () => null
  };
  node.parentElement = node.selector === 'parent' ? null : element.parent;
  return node;
}

// The page script on its own document. Idle work (convergence, validation)
// is queued and run only on request (runIdle), so a page opens in
// milliseconds. `patch` edits the scripts' source before they load.
function openPage(language = 'it', session = null, patch = (source) => source) {
  const nodes = new Map();
  const $ = (selector) => {
    if (!nodes.has(selector)) nodes.set(selector, element(selector));
    return nodes.get(selector);
  };
  const units = ['physical', 'geometrized'].map((mode) => {
    const button = element(mode);
    button.dataset.unitMode = mode;
    return button;
  });
  $('#bh-inclination').value = '90';
  [, $('[data-validation-status]').innerHTML] = HTML.match(/data-validation-status[^>]*>([\s\S]*?)<\/div>/);
  const storage = new Map(session ? [['black-hole-last-2d-v1', JSON.stringify(session)]] : []);
  const typeset = { count: 0 };
  let ready;
  const idle = [];
  const window = {
    sessionStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    setTimeout(callback) { idle.push(callback); }, addEventListener() {}, devicePixelRatio: 1,
    matchMedia: () => ({ addEventListener() {} }),
    MathJax: { typesetClear() {}, typesetPromise() { typeset.count += 1; return Promise.resolve(); } }
  };
  const context = vm.createContext({
    window, console, performance,
    document: {
      documentElement: { lang: language },
      querySelector: $,
      querySelectorAll: (selector) => selector === '[data-unit-mode]' ? units : [],
      createElement: element,
      addEventListener(type, listener) { if (type === 'DOMContentLoaded') ready = listener; }
    },
    ResizeObserver: class { observe() {} },
    requestAnimationFrame() {}, cancelAnimationFrame() {}
  });
  SCRIPTS.forEach((script) => vm.runInContext(patch(script), context));
  ready();
  return {
    $, typeset, storage, P: window.KerrNewmanPhysics, S: window.BlackHoleSimulation,
    copy: (lang) => window.PORTFOLIO_CONTENT[lang].blackHoleSimulator,
    status: () => $('[data-simulation-status]').textContent,
    type(selector, value) { $(selector).value = value; $(selector).dispatch('input'); $(selector).dispatch('change'); },
    unit: (mode) => units.find((button) => button.dataset.unitMode === mode).dispatch('click'),
    run: () => $('[data-simulator-form]').dispatch('submit'),
    language(next) { window.updateBlackHoleSimulatorLanguage(next); },
    runIdle() { while (idle.length) idle.shift()(); }
  };
}
const plain = (value) => JSON.parse(JSON.stringify(value));
const ulps = (value, count) => value * (1 + count * Number.EPSILON);

test('Every preset runs with its exact values, and the circular ones stay on their orbit', () => {
  const page = openPage();
  for (const unit of ['physical', 'geometrized']) {
    page.unit(unit);
    for (const name of Object.keys(page.S.PRESETS)) {
      page.type('#bh-preset', name);
      page.run();
      const { config } = page.S.load();
      assert.deepEqual(plain(config), plain(page.S.presetConfiguration(name, unit)), `${name}, ${unit}`);
      if (!CIRCULAR.includes(name)) continue;
      const { points, stopReason } = page.S.run(config).result;
      assert.equal(stopReason, 'maximumInterval', `${name}, ${unit}: completed`);
      const drift = Math.max(...points.map((state) => Math.abs(state[1] - config.initial.radius)));
      assertClose(drift, 0, 1e-6, `${name}, ${unit}: largest departure from the orbit`);
    }
  }
});

test('A computed preset opens the 3D view with the automatic run', () => {
  const page = openPage();
  page.unit('geometrized');
  page.type('#bh-preset', 'photonSpherePrograde');
  page.run();
  page.unit('physical');
  page.$('[data-open-3d]').dispatch('click');
  const transfer = page.S.load3DTransfer();
  assert.equal(transfer.autoRun, true);
  assert.equal(transfer.config.preset, 'photonSpherePrograde');
});

test('A restored preset still opens the 3D view with the automatic run', () => {
  const saved = plain(openPage().S.presetConfiguration('photonSpherePrograde', 'geometrized'));
  // As a session saved with the rounded values of the fields.
  saved.initial.radius = Number(saved.initial.radius.toPrecision(12));
  const page = openPage('it', saved);
  assert.deepEqual(plain(page.S.load().config), plain(page.S.presetConfiguration('photonSpherePrograde', 'geometrized')));
  page.$('[data-open-3d]').dispatch('click');
  assert.equal(page.S.load3DTransfer().autoRun, true);
});

// Rounding differs between engines: node starts photonSpherePrograde at rest,
// Chrome left v_r^2 = 7e-16 there, whose square root the orbit amplified.
test('Round-off in a circular launch leaves no radial velocity', () => {
  const { P, S } = openPage();
  for (const name of CIRCULAR) {
    const { physical, initial } = S.presetConfiguration(name);
    const params = P.dimensionlessParameters(physical);
    for (const spin of [-2, 0, 2]) for (const radius of [-1, 0, 1]) for (const momentum of [-1, 0, 1]) {
      const state = P.initialStateFromConstants({ ...params, a: ulps(params.a, spin) }, {
        ...initial, radius: ulps(initial.radius, radius), angularMomentum: ulps(initial.angularMomentum, momentum)
      });
      assert.equal(Math.abs(state[5]), 0, `${name}: spin ${spin}, radius ${radius}, momentum ${momentum} ulp`);
    }
  }
});

// All terms scale with the energy squared, so a tolerance that ignored them
// would stop slow photons and accept launches with no real radial velocity.
test('A low-energy photon keeps its radial velocity, and a forbidden one is still refused', () => {
  const { P } = openPage();
  const params = { M: 1, a: 0, q: 0 };
  const launch = (energy, impact) => P.initialStateFromConstants(params, {
    radius: 12, energy, angularMomentum: impact * energy, massive: false, radialDirection: 'ingoing'
  });
  for (const impact of [0, 13.1]) {
    assertClose(launch(1e-6, impact)[5] / 1e-6, launch(1, impact)[5], 1e-12, `b = ${impact}`);
    assert.ok(launch(1e-6, impact)[5] < 0, `b = ${impact}`);
  }
  // 6e-15 off the critical L_z of r = 3 is not round-off: it leaves outward.
  const outgoing = P.initialStateFromConstants(params, {
    radius: 3, energy: 1, angularMomentum: 5.1961524227066, massive: false, radialDirection: 'outgoing'
  });
  assert.ok(outgoing[5] > 1e-8, `v^r = ${outgoing[5]}`);
  // At r = 12 the turning point is b = 12 / sqrt(1 - 2 / 12) = 13.145.
  for (const energy of [1, 1e-6]) {
    assert.throws(() => launch(energy, 13.2), { code: 'nonRealRadialVelocity' }, `E = ${energy}`);
  }
});

test('Gas seeded just inside the ISCO still falls, up to near-extremal spin', () => {
  const { P } = openPage();
  for (const a of [0, 0.9, 0.998, 0.9999]) {
    const params = { M: 1, a, q: 0 };
    const isco = P.iscoRadius(params);
    const { outer } = P.horizonData(params);
    const orbit = P.circularOrbitFourVelocity(params, isco, 'prograde');
    const seed = P.initialStateFromConstants(params, { radius: outer + 0.99 * (isco - outer),
      energy: orbit.energy, angularMomentum: orbit.angularMomentum, massive: true, radialDirection: 'ingoing' });
    assert.ok(seed[5] < -1e-6, `a ${a}: v^r = ${seed[5]}`);
  }
});

const AXES = 2;
const PANELS = ['[data-properties]', '[data-initial-metric]', '[data-initial-vector]', '[data-christoffel]'];

for (const [field, name] of [['#bh-mass', 'mass'], ['#bh-charge', 'charge'], ['#bh-angular-momentum', 'angular momentum']]) {
  test(`A blank ${name} is reported and leaves no earlier result on the page`, () => {
    const page = openPage();
    page.run();
    const before = PANELS.map((panel) => page.$(panel).textContent);
    assert.ok(page.$('[data-geodesic-canvas]').segments > AXES, 'trajectory drawn');
    page.type(field, '');
    const { errors, initialConditionError } = page.copy('it');
    const expected = field === '#bh-mass' ? errors.invalidMass : errors.invalidConfiguration;
    assert.equal(page.status(), `${initialConditionError}: ${expected}`);
    PANELS.forEach((panel, index) => assert.notEqual(page.$(panel).textContent, before[index], panel));
    assert.equal(page.$('[data-geodesic-canvas]').segments, AXES, 'only the axes are left');
    assert.equal(page.$('[data-metric-latex]').textContent, '—');
    assert.equal(page.$('[data-mass-kg]').textContent, '—');
    const checks = [...page.$('[data-numerical-checks]').innerHTML.matchAll(/<dd>([^<]*)/g)].map(([, value]) => value);
    assert.ok(checks.length > 0 && checks.every((value) => value === '—'), `checks: ${checks}`);
    assert.equal(page.$('[data-shadow-readout]').textContent, '');
  });

  test(`Switching units with a blank ${name} keeps it blank`, () => {
    const page = openPage();
    page.type(field, '');
    const values = () => ['#bh-mass', '#bh-charge', '#bh-angular-momentum'].map((id) => page.$(id).value);
    const before = values();
    page.unit('geometrized');
    assert.deepEqual(values(), before);
    assert.match(page.status(), new RegExp(page.copy('it').initialConditionError));
  });
}

test('Changing a parameter or an initial condition clears the calculation details', () => {
  for (const [field, value] of [['#bh-mass', '12'], ['#bh-energy', '1.3']]) {
    const page = openPage();
    page.run();
    assert.match(page.$('[data-initial-vector]').textContent, /E = 1/);
    page.type(field, value);
    for (const panel of PANELS.slice(1)) assert.equal(page.$(panel).textContent, '—', `${field}: ${panel}`);
  }
});

test('The message under the form follows the language, whatever it says', () => {
  const cases = {
    'invalid mass': [(page) => page.type('#bh-mass', ''), (copy) => `${copy.initialConditionError}: ${copy.errors.invalidMass}`],
    'changed conditions': [(page) => page.type('#bh-energy', '1.3'), (copy) => copy.initialConditionsChanged],
    'new geometry': [(page) => page.type('#bh-mass', '12'), (copy) => copy.geometryLive],
    'launch inside the horizon': [(page) => { page.type('#bh-radius', '1'); page.run(); },
      (copy) => `${copy.initialConditionError}: ${copy.errors.insideOuterHorizon}`],
    'completed run': [(page) => page.run(), (copy) => `${copy.simulationReady} ${copy.stopReasons.outerHorizon}`]
  };
  for (const [name, [act, message]] of Object.entries(cases)) {
    const page = openPage();
    act(page);
    assert.equal(page.status(), message(page.copy('it')), name);
    page.language('en');
    assert.equal(page.status(), message(page.copy('en')), `${name}, English`);
    page.language('it');
    assert.equal(page.status(), message(page.copy('it')), `${name}, back to Italian`);
  }
});

test('An invalid mass stays reported while other fields change', () => {
  const page = openPage();
  page.type('#bh-mass', '');
  const message = page.status();
  page.type('#bh-energy', '1.3');
  assert.equal(page.status(), message);
});

test('The metric is typeset again only when the spacetime family changes', () => {
  const page = openPage();
  const initial = page.typeset.count;
  for (const mass of ['1', '12', '123']) page.type('#bh-mass', mass);
  assert.equal(page.typeset.count, initial, 'same family');
  page.type('#bh-angular-momentum', '0');
  assert.equal(page.typeset.count, initial + 1, 'Kerr to Schwarzschild');
});

test('The legend lists the trajectory only when one is drawn', () => {
  const page = openPage();
  const { trajectory, initialPoint, outerEventHorizon } = page.copy('it');
  const legend = () => page.$('[data-plot-legend]').textContent;
  assert.ok(!legend().includes(trajectory) && !legend().includes(initialPoint) && legend().includes(outerEventHorizon));
  page.run();
  assert.ok(legend().includes(trajectory) && legend().includes(initialPoint));
});

test('The validation spinner stays while the validation runs, in either language', () => {
  const page = openPage();
  for (const language of ['it', 'en']) {
    page.language(language);
    const status = page.$('[data-validation-status]');
    assert.match(status.innerHTML, /class="validation-spinner"/, language);
    assert.equal(status.textContent, page.copy(language).validationRunning);
  }
});

test('The validation states its outcome once and marks only the rows that fail', () => {
  const failures = (page) => page.$('[data-validation-results]').innerHTML.split('<div class="validation-row" role="row">').slice(1)
    .filter((row) => row.includes('validation-badge')).map((row) => row.match(/<strong>(.*?)<\/strong>/)[1]);
  for (const language of ['it', 'en']) {
    const healthy = openPage(language);
    healthy.runIdle();
    const { validation: copy } = healthy.copy(language);
    assert.equal(healthy.$('[data-validation-status]').textContent, `${copy.pass}24/24 ${copy.overall}`);
    assert.deepEqual(failures(healthy), []);

    const isco = '- r * r - 9 * q * q + 3 * spin * spin)';
    const broken = openPage(language, null, (source) => source.replace(isco, isco.replace('9', '8')));
    broken.runIdle();
    assert.equal(broken.$('[data-validation-status]').textContent, `${copy.fail}22/24 ${copy.overall}`);
    assert.deepEqual(failures(broken), [copy.benchmarks.kerrNewmanIscoPrograde, copy.benchmarks.kerrNewmanIscoRetrograde]);
  }
});

test('An error at round-off level reads "< 1e-15", never 0, in the validation and in the numerical checks', () => {
  const page = openPage();
  page.runIdle();
  const errors = [...page.$('[data-validation-results]').innerHTML.split('<div class="validation-row" role="row">').slice(1)]
    .map((row) => row.match(/<span>(.*?)<\/span>/)[1]);
  assert.equal(errors.length, 24);
  assert.ok(errors.includes('&lt; 1e-15'));
  for (const error of errors) assert.ok(error === '&lt; 1e-15' || parseFloat(error) >= 1e-15, error);

  const checks = () => page.$('[data-numerical-checks]').innerHTML;
  const copy = page.copy('it');
  const value = (label) => checks().split(`<dt>${label}</dt><dd>`)[1].split('</dd>')[0];
  page.type('#bh-preset', 'photonCircular');
  page.run();
  for (const label of [copy.normalizationError, copy.energyChange, copy.momentumChange]) {
    assert.equal(value(label), '&lt; 1e-15', label);
  }
  page.type('#bh-preset', 'massiveChargedInfall');
  page.run();
  assert.equal(value(copy.momentumChange), 'N/A (|ΔL_z| &lt; 1e-15)');
  assert.ok(parseFloat(value(copy.energyChange)) > 1e-15);
});

test('A validation run that stops early fails all its rows', () => {
  // Too few steps for the inclined orbit (2000) but enough for the fall (1200).
  const page = openPage('it', null, (source) => source.replace('maxSteps: 4000\n', 'maxSteps: 1500\n'));
  page.runIdle();
  const { validation: copy } = page.copy('it');
  assert.equal(page.$('[data-validation-status]').textContent, `${copy.fail}20/24 ${copy.overall}`);
  assert.match(page.$('[data-validation-results]').innerHTML, new RegExp(copy.incompleteInterval));
});

test('Without spin or charge there is no inner horizon, and the shadow is 6√3 M tall', () => {
  const page = openPage();
  page.type('#bh-preset', 'photonCircular');
  const row = (panel, label) => page.$(panel).innerHTML.match(new RegExp(`<dt>${label}</dt><dd>([^<]*)`))[1];
  const copy = page.copy('it');
  assert.equal(row('[data-properties]', copy.innerHorizon), copy.horizonAbsent);
  assert.equal(row('[data-shadow-readout]', copy.shadowPanel.height), `${(6 * Math.sqrt(3)).toFixed(4)} M`);
});

test('A step past r = 0 is reported as too long, not as a capture or as non-finite values', () => {
  const { P, copy } = openPage();
  const launches = {
    'falling on a naked singularity': [2.27, { radius: 12, energy: 1, radialDirection: 'ingoing' }],
    'leaving a horizon at high energy': [0, { radius: 2.25, energy: 82, radialDirection: 'outgoing' }]
  };
  for (const [name, [a, options]] of Object.entries(launches)) {
    const params = { M: 1, a, q: 0 };
    const state = P.initialStateFromConstants(params, { ...options, angularMomentum: 0, massive: false });
    const result = P.integrateGeodesic(params, state, { maxLambda: 55 });
    assert.ok(result.finalState.every(Number.isFinite), name);
    assert.equal(result.stopReason, 'steppedPastCenter', name);
    assert.ok(result.points.every((point) => point[1] > 0), `${name}: nothing drawn past the center`);
  }
  for (const language of ['it', 'en']) assert.match(copy(language).stopReasons.steppedPastCenter, /r = 0/);
});

test('The geodesic plot has a name for screen readers and the convergence plot has visible axes', () => {
  const canvas = HTML.match(/<canvas data-geodesic-canvas[^>]*>/)[0];
  assert.match(canvas, /role="img"/);
  assert.match(canvas, /data-i18n-aria-label="blackHoleSimulator\.canvasFallback"/);
  const rules = [...read('assets/css/styles.css').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) => selectors.split(',').some((selector) => selector.trim() === '.cp-axis-text'));
  assert.ok(rules.some(([, , body]) => /fill:\s*var\(--muted\)/.test(body)), 'axis text colour');
});
