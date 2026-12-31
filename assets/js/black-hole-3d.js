/* Three.js r128 scene of the 3D Kerr-Newman simulator.
 * The disk and stars are illustrations; geodesics come from the shared solver.
 */
(function () {
  "use strict";
  const P = window.KerrNewmanPhysics;
  const S = window.BlackHoleSimulation;
  const C = window.BlackHole3DCore;
  const $ = (selector) => document.querySelector(selector);
  const form = $("[data-3d-form]");
  const field = (name) => form.elements.namedItem(name);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let language = "en";
  try { language = localStorage.getItem("portfolio-language") === "it" ? "it" : "en"; } catch (_) { /* Language still works without storage. */ }
  let unitMode = "physical";
  let preset = "photonCapture";
  let simulation = null;
  let originalConfiguration = null;
  let photonEnergy = 1;
  let previousMassiveSpeed = 0.5;
  let paused = true;
  let affineTime = 0;
  let endTime = 0;
  let points = [];
  let times = [];
  let positions = [];
  // Parallel to points/times/positions (same length, same indices): the
  // local redshift g = 1/u^t (state[4]) and the Boyer-Lindquist coordinate
  // time t (state[0]) at each sample, used to fade the trajectory/particle
  // and to show t next to lambda as a trajectory nears a horizon-margin
  // stop -- see updatePlayback().
  let redshifts = [];
  let tValues = [];
  // The brightest (least-redshifted) point reached along the current
  // trajectory -- see showSimulation()'s comment on why raw g=1/u^t is
  // rescaled against this before being used for color/opacity.
  let redshiftReference = 1;
  let sampleIndex = 0;
  let frame = null;
  let previousTime = null;
  let computing = false;
  let scene, camera, renderer, controls, blackHole, disk, stars, secondaryStars, particle, particleHalo, trajectory, ergosphere, ergosphereWire, plungingRegion;
  // Photon-sphere visual: a sphere pair (fill+wireframe) for a=0, or a ring
  // pair (prograde/retrograde) for Kerr -- see buildPhotonSphere(). Only
  // one representation exists at a time; the unused ones stay null.
  let photonSphere, photonSphereWire, photonSphereRingPrograde, photonSphereRingRetrograde;
  // Per-stream (t, position, color) sample tables for the plunging
  // region, kept so updatePlungingRegion() can animate them -- see
  // buildPlungingRegion().
  let plungingStreams = [];
  let viewRadius = 24;
  let layoutScale = 1;
  let diskClock = 0;
  // Each from its checkbox, which a browser may restore unticked on reload:
  // starting from true, the box stayed unticked and the object was drawn.
  let diskVisible = $("#disk-toggle").checked;
  let ergosphereVisible = $("#ergosphere-toggle").checked;
  let photonSphereVisible = $("#photon-sphere-toggle").checked;
  let iscoRing = null;
  let iscoVisible = $("#isco-toggle").checked;
  let focusMode = false;
  // Unit directions of the stars on the sky, and their positions at the sky
  // radius around the camera before lensing (see C.skyPositions).
  let starDirections = null;
  let starSky = null;
  let lensingTable = null;
  // Traces and retraces lensingTable (see C.lensingTables); built once the
  // scene exists.
  let lensing = null;
  let messageKey = "ready";
  let formMessageKey = "";
  let lastError = null;
  const copy = () => window.PORTFOLIO_CONTENT[language].blackHoleSimulator;
  const text = (key) => copy().threeD[key];
  const format = (value) => Number.isFinite(value) ? Number(value.toPrecision(6)).toString() : "N/A";
  const localError = (error) => copy().errors?.[error.code] || text("invalidConfiguration");

  function setMessage(key) {
    messageKey = key;
    $("#scene-status").textContent = C.statusMessage(copy(), key, simulation);
  }
  function updateLabels() {
    const c = copy();
    $("[data-mass-label]").textContent = unitMode === "physical" ? c.massLabelPhysical : c.massLabelGeometrized;
    $("[data-charge-label]").textContent = unitMode === "physical" ? c.chargeLabelPhysical : c.chargeLabelGeometrized;
    $("[data-angular-momentum-label]").textContent = unitMode === "physical" ? c.angularMomentumLabelPhysical : c.angularMomentumLabelGeometrized;
    document.querySelectorAll("[data-unit-mode]").forEach((button) => {
      const active = button.dataset.unitMode === unitMode;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    $("[data-preset-state]").textContent = preset ? `${c.activePreset}: ${c.presets[preset]}` : c.customConfiguration;
    $("#pause").textContent = text(paused ? "resume" : "pause");
    $("#focus-toggle").textContent = text(focusMode ? "exitFocusMode" : "focusMode");
    positionFocusToggle();
  }
  // Keeps #focus-toggle visually beside the "Torna al 2D"/"Back to 2D" link
  // even though it must stay a DOM sibling of #ui-layer, not a child of the
  // header nav (see the HTML/CSS: #ui-layer's [hidden] rule erases its whole
  // subtree, so a button nested inside it would vanish along with the rest
  // of the interface, leaving no way back out of focus mode). Positioned
  // from the link's live rect rather than a fixed CSS offset because its
  // text -- and therefore its width -- changes between IT/EN, and the nav
  // wraps to a second row under 700px; called from updateLabels() (covers
  // language switches and exiting focus mode, which already calls it) and
  // from layoutScene()'s own !focusMode branch (covers resize/init/panel
  // toggle), the same two places already trusted for this kind of
  // measurement.
  //
  // Always to the link's left -- never to its right, where the IT/EN
  // language buttons sit immediately after it in the same nav row, so
  // placing the button there overlaps them (found from user feedback: an
  // earlier version of this function preferred that side when there was
  // room toward the viewport edge, without accounting for those buttons in
  // the way). A minimum on-screen margin still applies on very narrow
  // viewports, where the button may end up close to the link -- acceptable,
  // unlike overlapping IT/EN.
  function positionFocusToggle() {
    if (focusMode) return; // #ui-layer is hidden; the link's rect would read as all-zero.
    const button = $("#focus-toggle");
    const link = $('.scene-header nav a[data-i18n="threeD.back"]');
    if (!button || !link) return;
    const linkRect = link.getBoundingClientRect();
    if (!linkRect.width && !linkRect.height) return; // not laid out yet
    const buttonRect = button.getBoundingClientRect();
    const gap = 8;
    const margin = 8;
    const top = Math.max(margin, linkRect.top + (linkRect.height - buttonRect.height) / 2);
    const left = Math.max(margin, linkRect.left - gap - buttonRect.width);
    button.style.top = `${top}px`;
    button.style.left = `${left}px`;
  }
  // Complementary safety net for when the viewport changes size *while*
  // focus mode is active: positionFocusToggle() can't recompute a position
  // from the "Torna al 2D" link then (it's inside the hidden #ui-layer, so
  // its rect reads as all-zero -- see above), so the button would otherwise
  // keep whatever pixel position it had before the resize, which can now
  // sit outside the new viewport, off-screen and unreachable -- the only
  // way back out of focus mode (found in CAO review). This only clamps the
  // existing position back on-screen; it never tries to read the hidden
  // link's layout.
  function clampFocusToggleToViewport() {
    const button = $("#focus-toggle");
    if (!button) return;
    const rect = button.getBoundingClientRect();
    if (!rect.width && !rect.height) return;
    const margin = 8;
    const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
    const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
    const left = Math.min(Math.max(rect.left, margin), maxLeft);
    const top = Math.min(Math.max(rect.top, margin), maxTop);
    if (left !== rect.left) button.style.left = `${left}px`;
    if (top !== rect.top) button.style.top = `${top}px`;
  }
  function localize() {
    document.documentElement.lang = language;
    document.querySelectorAll("[data-i18n], [data-i18n-aria-label]").forEach((element) => {
      const key = element.dataset.i18n || element.dataset.i18nAriaLabel;
      const value = key.split(".").reduce((o, k) => o?.[k], copy());
      if (typeof value !== "string") return;
      if (element.dataset.i18n) element.textContent = value;
      else element.setAttribute("aria-label", value);
    });
    document.querySelectorAll("[data-lang]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.lang === language)));
    renderer?.domElement.setAttribute("aria-label", text("scene"));
    updateLabels();
    setMessage(messageKey);
    $("[data-simulation-status]").textContent = lastError ? localError(lastError) : formMessageKey ? text(formMessageKey) : "";
    updateEquivalents();
    renderDiagnostics();
  }
  function physicalInputs() {
    const mass = Number.parseFloat(field("mass").value);
    const charge = Number.parseFloat(field("charge").value);
    const angularMomentum = Number.parseFloat(field("angularMomentum").value);
    return unitMode === "physical" ? { massSolar: mass, chargeC: charge, angularMomentum }
      : P.geometrizedToPhysical({ massKm: mass, chargeKm: charge, angularMomentumKm2: angularMomentum });
  }
  function writePhysical(physical) {
    const geometry = P.physicalToGeometrized(physical);
    const values = unitMode === "physical"
      ? [physical.massSolar, physical.chargeC, physical.angularMomentum]
      : [geometry.massMeters / 1000, geometry.chargeMeters / 1000, geometry.angularMomentumMeters2 / 1e6];
    ["mass", "charge", "angularMomentum"].forEach((name, i) => { field(name).value = String(values[i]); });
  }
  function fillConfiguration(input) {
    const config = S.toLocalConfiguration(input);
    originalConfiguration = input.version === 1 ? S.validate(input) : null;
    unitMode = config.unitMode;
    preset = config.preset;
    photonEnergy = config.initial.photonEnergy;
    writePhysical(config.physical);
    field("object").value = config.initial.massive ? "massive" : "photon";
    for (const name of ["radius", "latitude", "azimuth", "elevation", "speed"]) {
      field(name).value = String(config.initial[name]);
    }
    if (config.initial.massive) previousMassiveSpeed = config.initial.speed;
    field("speed").disabled = !config.initial.massive;
    field("preset").value = preset || "custom";
    updateLabels();
    updateEquivalents();
  }
  function readConfiguration() {
    // Preserve the original state and affine normalization, not rounded UI values.
    if (originalConfiguration) return S.validate({ ...originalConfiguration, unitMode });
    return S.validate({ version: 2, unitMode, preset, physical: physicalInputs(),
      initial: { radius: Number.parseFloat(field("radius").value), latitude: Number.parseFloat(field("latitude").value),
        azimuth: Number.parseFloat(field("azimuth").value), elevation: Number.parseFloat(field("elevation").value),
        speed: field("object").value === "photon" ? 1 : Number.parseFloat(field("speed").value),
        massive: field("object").value === "massive", photonEnergy },
      maxLambda: preset ? S.presetConfiguration(preset, unitMode).maxLambda : P.NUMERICS.maxLambda });
  }
  function updateEquivalents() {
    $("[data-mass-kg]").textContent = format(physicalInputs().massSolar * P.SI.solarMass);
    const values = { energy: "—", momentum: "—", carter: "—" };
    try {
      const prepared = S.prepare(readConfiguration());
      const constants = P.conservedQuantities(prepared.params, prepared.initialState);
      values.energy = format(constants.energy); values.momentum = format(constants.angularMomentum);
      values.carter = format(constants.carter);
    } catch (_) { /* Incomplete or invalid fields must not show stale derived values. */ }
    $("[data-derived-energy]").textContent = values.energy;
    $("[data-derived-momentum]").textContent = values.momentum;
    $("[data-derived-carter]").textContent = values.carter;
  }
  function renderDiagnostics() {
    const target = $("#diagnostics");
    target.replaceChildren();
    if (!simulation) { target.textContent = text("noRun"); return; }
    const c = copy();
    const { result, properties } = simulation;
    const checks = result.checks;
    // The disk's ISCO, prograde, and the share of rest energy the gas
    // radiates before it plunges from there, 1 - E_ISCO: 5.7 % for
    // Schwarzschild, 32 % at a 0.998. N/A without a horizon, as in 2D. At
    // exact extremality the ISCO is given at r = M, where the circular orbit
    // has no four-velocity, so the efficiency reads N/A there; its limit for
    // Kerr is 1 - 1/sqrt(3), 42.3 %.
    const isco = P.iscoRadius(simulation.params);
    const iscoEnergy = isco === null ? null : P.circularOrbitFourVelocity(simulation.params, isco, "prograde")?.energy;
    const rows = [
      [c.outerHorizon, properties.hasHorizon ? `${format(properties.outer)} M` : c.overExtremalWarning],
      [text("iscoRadius"), isco === null ? format(null) : `${format(isco)} M`],
      [text("radiativeEfficiency"), Number.isFinite(iscoEnergy) ? `${(100 * (1 - iscoEnergy)).toPrecision(3)} %` : format(null),
        Number.isFinite(iscoEnergy) && text("radiativeEfficiencyHelp")],
      [c.normalizationError, format(checks.normalizationError)],
      [c.energyChange, format(checks.relativeEnergyChange)],
      [c.momentumChange, checks.angularMomentumIsZero ? `|ΔL_z| = ${format(checks.absoluteAngularMomentumChange)}` : format(checks.relativeAngularMomentumChange)],
      [text("carterChange"), format(checks.scaledCarterChange)],
      [c.stopReason, c.stopReasons[result.stopReason]]
    ];
    rows.forEach(([label, value, help]) => {
      const dt = document.createElement("dt"); const dd = document.createElement("dd");
      dt.textContent = label; dd.textContent = value; target.append(dt, dd);
      if (help) {
        const small = document.createElement("small");
        small.className = "field-help"; small.textContent = help; dd.append(small);
      }
    });
  }
  // The far plane at twice the zoom-out limit, 2 maxDistance = max(200, 10
  // viewRadius) layoutScale: with the camera that far from the hole the scene
  // around it still lies inside. resetCamera used max(1000, 10 viewRadius),
  // without layoutScale, so after a Reset or a run in a small view (panel
  // open, layoutScale above 2) the far plane could lie closer than the zoom
  // limit and zooming out clipped everything but the sky; layoutScene's
  // 10 viewRadius layoutScale was about the zoom limit itself for viewRadius
  // under 20 (high spin, launch close in).
  const farPlane = () => Math.max(1000, 2 * controls.maxDistance);
  function resetCamera() {
    if (!controls) return;
    // A quick drag leaves the controls turning for about a second on their
    // damping (sphericalDelta, panOffset), which neither this pose nor
    // OrbitControls' own reset() clears: a Reset 0.3 s after the drag ended
    // 30 degrees off the pose. An update with damping off spends what is
    // left and zeroes it, so we do it before setting the pose.
    const damping = controls.enableDamping;
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = damping;
    const factor = viewRadius / 24 * layoutScale;
    camera.position.set(0, 15 * factor, 35 * factor);
    controls.target.set(0, 0, 0);
    controls.minDistance = Math.max(0.1, viewRadius / 30);
    controls.maxDistance = Math.max(100, viewRadius * 5) * layoutScale;
    camera.far = farPlane();
    camera.updateProjectionMatrix();
    controls.update();
  }
  function layoutScene() {
    if (!renderer || !controls) return;
    const container = $("#canvas-container");
    const width = container.clientWidth, height = container.clientHeight;
    if (!width || !height) return;
    const bounds = container.getBoundingClientRect();
    // In focus mode #ui-layer (header/parameter panel/footer) is [hidden],
    // which makes getBoundingClientRect() return an all-zero rect for each
    // of them -- reading that as if it were real layout data would collapse
    // availableHeight to its 80px floor and force a drastic, wrong camera
    // zoom. The canvas genuinely owns the whole viewport in this mode, so
    // skip reading those rects entirely and use it directly.
    let left = 0, top = 0, bottom = height;
    if (!focusMode) {
      const panel = $("#parameter-panel").getBoundingClientRect();
      const header = $(".scene-header").getBoundingClientRect();
      const footer = $("footer").getBoundingClientRect();
      top = Math.max(0, header.bottom - bounds.top);
      bottom = Math.min(height, footer.top - bounds.top);
      if (width > 700 && $("#parameter-panel").open) left = panel.right - bounds.left + 16;
      if (width <= 700) top = Math.max(top, panel.bottom - bounds.top + 12);
      positionFocusToggle();
    }
    const availableWidth = Math.max(80, width - left);
    const availableHeight = Math.max(80, bottom - top);
    const nextScale = Math.max(1, height / availableHeight, 1.15 * height / availableWidth);
    camera.position.sub(controls.target).multiplyScalar(nextScale / layoutScale).add(controls.target);
    layoutScale = nextScale;
    controls.maxDistance = Math.max(100, viewRadius * 5) * layoutScale;
    camera.far = farPlane();
    camera.aspect = width / height;
    // Keep the scene's target in the visible area, away from the controls.
    camera.setViewOffset(width, height, width / 2 - (left + width) / 2,
      height / 2 - (top + bottom) / 2, width, height);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    controls.update();
    // The sky is centred on the camera and sized by camera.far, both just
    // changed: this frame is the one painted after a resize.
    applyLensing();
    renderer.render(scene, camera);
  }
  function failRenderer() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    setMessage("webglError");
    form.querySelector('[type="submit"]').disabled = true;
    $("#pause").disabled = true;
    $("#restart").disabled = true;
    $("#reset-camera").disabled = true;
  }
  const DISK_PARTICLE_COUNT = 25000;
  // M of Boyer-Lindquist time t per second of animation: the disk turns at
  // its Keplerian Omega = dphi/dt on this clock, the time of a distant
  // observer.
  const COORDINATE_TIME_SCALE = 60;
  // Position, differential (Keplerian) rotation and a relativistic Doppler
  // beaming factor are computed live in the vertex shader from per-particle
  // attributes baked once (radius, initial angle, angular velocity, camera-
  // independent color); only the beaming factor depends on the live camera
  // position (the built-in `cameraPosition` uniform), so it reacts every
  // frame without re-baking anything on the CPU.
  const DISK_VERTEX_SHADER = `
    attribute float aRadius;
    attribute float aAngle0;
    attribute float aOmega;
    attribute float aHeight;
    attribute float aBeta;
    attribute vec3 aColor;
    uniform float uTime;
    uniform float uSpeedScale;
    uniform float uSize;
    varying vec3 vColor;
    varying float vDoppler;
    void main() {
      float angle = aAngle0 + aOmega * uTime * uSpeedScale;
      vec3 pos = vec3(aRadius * cos(angle), aHeight, aRadius * sin(angle));
      vec3 tangent = normalize(vec3(-sin(angle), 0.0, cos(angle)));
      vec3 toCamera = normalize(cameraPosition - pos);
      // Signed along the +phi tangent: negative for a disk co-rotating with
      // J < 0, so the approaching side stays the one moving toward the camera.
      float beta = clamp(aBeta, -0.999, 0.999);
      float gamma = 1.0 / sqrt(1.0 - beta * beta);
      float cosAngle = dot(tangent, toCamera);
      vDoppler = 1.0 / (gamma * (1.0 - beta * cosAngle));
      vColor = aColor;
      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_PointSize = uSize * (300.0 / max(0.001, -mvPosition.z));
      gl_Position = projectionMatrix * mvPosition;
    }
  `;
  const DISK_FRAGMENT_SHADER = `
    precision mediump float;
    varying vec3 vColor;
    varying float vDoppler;
    void main() {
      vec2 uv = gl_PointCoord - vec2(0.5);
      float dist = length(uv);
      if (dist > 0.5) discard;
      // Approximate relativistic beaming (specific-intensity ~ D^3) plus a
      // mild hue skew toward blue when approaching, red when receding --
      // not a full spectral redshift, which would need a real spectrum.
      float intensity = pow(clamp(vDoppler, 0.2, 3.0), 3.0);
      vec3 shifted = vColor * intensity;
      float shift = clamp(vDoppler - 1.0, 0.0, 1.0);
      shifted.b *= mix(1.0, 1.3, shift);
      shifted.r *= mix(1.3, 1.0, shift);
      float alpha = (1.0 - smoothstep(0.05, 0.5, dist)) * 0.9;
      gl_FragColor = vec4(clamp(shifted, 0.0, 1.0), alpha);
    }
  `;

  function buildDisk(params) {
    // ISCO anchors the inner edge physically. Without a horizon there is no
    // ISCO in this project (see P.iscoRadius); a documented fallback then
    // uses the spin-only Kerr value (charge dropped) when that hole has a
    // horizon, |a| <= M, or else 6 M, for placement (a 1.1: 6 M, with q 0 and
    // q 1e-6 alike), while rotation/redshift/temperature still use the real
    // charged params, since keplerianAngularVelocity and diskRedshiftFactor
    // are derived directly from the metric and stay valid for any (M, a, q).
    const fallbackParams = { M: params.M, a: params.a, q: 0 };
    const isco = P.iscoRadius(params) ?? P.iscoRadius(fallbackParams) ?? 6;
    const outer = isco * 4;
    const radii = new Float32Array(DISK_PARTICLE_COUNT);
    const angles = new Float32Array(DISK_PARTICLE_COUNT);
    const omegas = new Float32Array(DISK_PARTICLE_COUNT);
    const heights = new Float32Array(DISK_PARTICLE_COUNT);
    const betas = new Float32Array(DISK_PARTICLE_COUNT);
    const colors = new Float32Array(DISK_PARTICLE_COUNT * 3);
    // The shader computes the real (orbiting) position from aRadius/aAngle0/
    // aOmega, but THREE.BufferGeometry still needs a standard "position"
    // attribute to know the vertex count and a bounding sphere for draw
    // calls and frustum culling -- without one, WebGLRenderer silently
    // renders nothing. It is seeded here with the t=0 layout (a fixed,
    // roughly correct bounding volume) and never read by the shader.
    const seedPositions = new Float32Array(DISK_PARTICLE_COUNT * 3);
    for (let i = 0; i < DISK_PARTICLE_COUNT; i += 1) {
      const r = isco + Math.random() * (outer - isco);
      const angle0 = Math.random() * 2 * Math.PI;
      const omega = P.keplerianAngularVelocity(params, r, "prograde") ?? 0;
      const redshift = P.diskRedshiftFactor(params, r, "prograde");
      const temperature = P.diskTemperature(params, r, "prograde", 6500, isco) ?? 0;
      const frame = P.zamoFrame(params, r, Math.PI / 2);
      const beta = Math.max(-0.999, Math.min(0.999, (omega - frame.omega) * frame.azimuthalScale / frame.lapse));
      const color = P.blackbodyColor(temperature * (redshift ?? 1));
      const height = (Math.random() - 0.5) * (outer - r) * 0.12;
      radii[i] = r;
      angles[i] = angle0;
      omegas[i] = omega;
      heights[i] = height;
      betas[i] = beta;
      colors.set([color.r, color.g, color.b], i * 3);
      seedPositions.set([r * Math.cos(angle0), height, r * Math.sin(angle0)], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(seedPositions, 3));
    geometry.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
    geometry.setAttribute("aAngle0", new THREE.BufferAttribute(angles, 1));
    geometry.setAttribute("aOmega", new THREE.BufferAttribute(omegas, 1));
    geometry.setAttribute("aHeight", new THREE.BufferAttribute(heights, 1));
    geometry.setAttribute("aBeta", new THREE.BufferAttribute(betas, 1));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    const material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: diskClock }, uSpeedScale: { value: COORDINATE_TIME_SCALE }, uSize: { value: 1 } },
      vertexShader: DISK_VERTEX_SHADER,
      fragmentShader: DISK_FRAGMENT_SHADER,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    if (disk) { scene.remove(disk); disk.geometry.dispose(); disk.material.dispose(); }
    disk = new THREE.Points(geometry, material);
    scene.add(disk);
    return { isco, outer };
  }

  // Purely illustrative disk shown only before the first successful run (see
  // createScene()): fixed [6,24] radial range, a static white-to-rust-orange
  // gradient, a tilted plane, and rigid rotation -- matching the original
  // design of the scene.
  // Not anchored to any physical quantity. The moment a simulation runs,
  // setGeometry() calls buildDisk(params) instead, which permanently
  // replaces this object with the ISCO-anchored, shader-driven one.
  function buildDecorativeDisk() {
    const positions = new Float32Array(DISK_PARTICLE_COUNT * 3);
    const colors = new Float32Array(DISK_PARTICLE_COUNT * 3);
    const inside = new THREE.Color(0xffffff);
    const outside = new THREE.Color(0xaa2200);
    for (let i = 0; i < DISK_PARTICLE_COUNT; i += 1) {
      const r = 6 + Math.random() * 18;
      const theta = Math.random() * 2 * Math.PI;
      const height = (Math.random() - 0.5) * (24 - r) * 0.12;
      const color = inside.clone().lerp(outside, (r - 6) / 18);
      positions.set([r * Math.cos(theta), height, r * Math.sin(theta)], i * 3);
      colors.set([color.r, color.g, color.b], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({
      size: 0.08, vertexColors: true, blending: THREE.AdditiveBlending,
      transparent: true, opacity: 0.9, depthWrite: false
    });
    if (disk) { scene.remove(disk); disk.geometry.dispose(); disk.material.dispose(); }
    disk = new THREE.Points(geometry, material);
    disk.rotation.x = Math.PI / 7;
    disk.rotation.z = Math.PI / 10;
    disk.visible = diskVisible;
    scene.add(disk);
  }

  // Physical ergosphere surface: the theta-dependent outer static limit
  // (P.outerStaticLimitAtTheta, g_tt = 0), revolved around the spin axis.
  // Unlike a sphere, this is genuinely oblate -- it bulges out at the
  // equator and is exactly tangent to the horizon at the poles. Only exists
  // for spinning/charged holes where the ergoregion is nonempty (matching
  // the 2D simulator's own visibility condition); for Schwarzschild (a=0,
  // q=0) outerStaticLimitAtTheta equals the horizon everywhere and no
  // ergosphere is drawn.
  function buildErgosphere(params, horizons) {
    if (ergosphere) { scene.remove(ergosphere); ergosphere.geometry.dispose(); ergosphere.material.dispose(); }
    if (ergosphereWire) { scene.remove(ergosphereWire); ergosphereWire.material.dispose(); }
    ergosphere = null; ergosphereWire = null;
    const equatorialLimit = horizons.hasHorizon ? P.outerStaticLimitAtTheta(params, Math.PI / 2) : null;
    if (!horizons.hasHorizon || equatorialLimit === null || equatorialLimit <= horizons.outer) return;
    const profile = [];
    const segments = 48;
    for (let i = 0; i <= segments; i += 1) {
      const theta = (i / segments) * Math.PI;
      const r = P.outerStaticLimitAtTheta(params, theta);
      profile.push(new THREE.Vector2(r * Math.sin(theta), r * Math.cos(theta)));
    }
    const geometry = new THREE.LatheGeometry(profile, 48);
    ergosphere = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      color: 0xd4b483, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false
    }));
    // A faint fill alone is easy to miss; a wireframe overlay on the same
    // geometry makes the boundary itself clearly legible, matching how the
    // 2D view pairs a low-opacity fill with a distinct stroke outline.
    ergosphereWire = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      color: 0xd4b483, wireframe: true, transparent: true, opacity: 0.35, depthWrite: false
    }));
    scene.add(ergosphere, ergosphereWire);
  }

  // Photon-sphere visual. Unlike the ergosphere (a single well-defined
  // theta-dependent surface for any spin), only the *equatorial* circular
  // photon orbits have a simple radius in this engine (see
  // P.photonSphereRadius) -- Kerr's full "photon shell" of inclined
  // spherical photon orbits depends on latitude via a more involved
  // construction this module does not implement. Rendered honestly rather
  // than approximated: a genuine sphere for a=0 (Schwarzschild/Reissner-
  // Nordstrom, where spherical symmetry really does make it one), or two
  // thin rings in the equatorial plane (prograde/retrograde) for Kerr and
  // Kerr-Newman -- never a full sphere where the physics does not actually
  // guarantee one. Without a horizon nothing is drawn, the same
  // graceful-degradation pattern buildErgosphere/buildPlungingRegion use.
  function buildPhotonSphere(params, horizons) {
    for (const object of [photonSphere, photonSphereWire, photonSphereRingPrograde, photonSphereRingRetrograde]) {
      if (!object) continue;
      scene.remove(object);
      object.geometry.dispose();
      object.material.dispose();
    }
    photonSphere = null; photonSphereWire = null;
    photonSphereRingPrograde = null; photonSphereRingRetrograde = null;
    if (!horizons.hasHorizon) return;
    const type = P.detectSpacetime(params);
    const color = 0x9d7fff;
    if (type === "schwarzschild" || type === "reissnerNordstrom") {
      const radius = P.photonSphereRadius(params, "prograde", type);
      if (radius === null || radius <= horizons.outer) return;
      const geometry = new THREE.SphereGeometry(radius, 48, 32);
      photonSphere = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
        color, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false
      }));
      // Same fill+wireframe pairing as the ergosphere, so the boundary
      // itself stays legible rather than just a faint haze.
      photonSphereWire = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
        color, wireframe: true, transparent: true, opacity: 0.3, depthWrite: false
      }));
      scene.add(photonSphere, photonSphereWire);
    } else {
      // A torus (a genuine 3D tube), not a flat ring/annulus, so the orbit
      // locus reads as a curve in space from any camera angle rather than
      // a disc that vanishes edge-on or looks like a filled surface.
      const buildRing = (radius) => {
        const tube = Math.max(0.01, radius * 0.01);
        const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 64), new THREE.MeshBasicMaterial({
          color, transparent: true, opacity: 0.55, depthWrite: false
        }));
        mesh.rotation.x = Math.PI / 2; // lie flat in the X-Z equatorial plane, matching the disk/ergosphere convention
        return mesh;
      };
      const rPrograde = P.photonSphereRadius(params, "prograde", type);
      const rRetrograde = P.photonSphereRadius(params, "retrograde", type);
      if (rPrograde !== null && rPrograde > horizons.outer) {
        photonSphereRingPrograde = buildRing(rPrograde);
        scene.add(photonSphereRingPrograde);
      }
      if (rRetrograde !== null && rRetrograde > horizons.outer) {
        photonSphereRingRetrograde = buildRing(rRetrograde);
        scene.add(photonSphereRingRetrograde);
      }
    }
  }

  // The ISCO the disk starts from and the plunging gas leaves, P.iscoRadius
  // in the prograde sense, as a torus in the equatorial plane like the
  // photon orbits. None without a horizon, where the disk falls back to a
  // radius that is not an ISCO of this spacetime (see buildDisk), nor on the
  // horizon itself, where the exactly extremal ISCO is given (r = M). Drawn
  // over the disk and under the plunging gas (renderOrder 1 and 2): the gas
  // starts 0.01 (isco - r+) inside the ISCO, within the ring's tube, and
  // winds there for a fifth to over half of its fall.
  function buildIscoRing(params) {
    if (iscoRing) { scene.remove(iscoRing); iscoRing.geometry.dispose(); iscoRing.material.dispose(); }
    iscoRing = null;
    const radius = P.iscoRadius(params);
    if (radius === null || radius <= P.horizonData(params).outer) return;
    iscoRing = new THREE.Mesh(new THREE.TorusGeometry(radius, Math.max(0.01, radius * 0.01), 8, 128), new THREE.MeshBasicMaterial({
      color: 0x7ee8a2, transparent: true, opacity: 0.7, depthWrite: false
    }));
    iscoRing.rotation.x = Math.PI / 2;
    iscoRing.renderOrder = 1;
    iscoRing.visible = iscoVisible;
    scene.add(iscoRing);
  }

  // Below the ISCO no stable circular orbit exists: gas that reaches it
  // plunges toward the horizon on a dynamical (near free-fall) timescale
  // instead of the slow viscous inspiral that maintains the disk above it.
  // This seeds a handful of real geodesics with the ISCO circular orbit's
  // own (E, L) -- P.circularOrbitFourVelocity, P.initialStateFromConstants
  // and P.integrateGeodesic are the exact same functions used everywhere
  // else, no new physics module -- starting slightly inside the ISCO
  // (exactly at the ISCO the radial velocity is marginally zero, an
  // unstable equilibrium that takes an unbounded affine time to visibly
  // depart from) and integrates them to the horizon margin. Color is frozen
  // at the temperature the gas had just above the ISCO (the Novikov-Thorne
  // profile's own T=0 exactly at the ISCO is a zero-torque boundary
  // condition, not a statement that the gas itself went dark) and then
  // dimmed/reddened along the fall using the geodesic's own local redshift
  // g = 1/u^t (state[4]), the same ratio already used for the stable disk.
  //
  // Each stream's full (t, position, color) sample table is kept, not
  // flattened into a static point cloud: gas falling from the ISCO to the
  // horizon is a continuous, ongoing flow (there is always more gas
  // arriving), not a single blob that fell once and now sits frozen in
  // space, so updatePlungingRegion() animates several time-phase-staggered
  // "parcels" per stream every frame -- the same sample-table-plus-cursor
  // technique updatePlayback() already uses for the main trajectory,
  // applied per stream instead of once.
  const PLUNGE_PARTICLES_PER_STREAM = 5;
  function buildPlungingRegion(params, isco, horizonOuter) {
    if (plungingRegion) { scene.remove(plungingRegion); plungingRegion.geometry.dispose(); plungingRegion.material.dispose(); }
    plungingRegion = null;
    plungingStreams = [];
    const orbit = P.circularOrbitFourVelocity(params, isco, "prograde");
    if (!orbit) return;
    const baseTemperature = P.diskTemperature(params, isco * 1.05, "prograde", 6500, isco);
    if (!baseTemperature) return;
    // Seed 99% of the way from the horizon to the ISCO (i.e. just inside the
    // ISCO), expressed as a fraction of the horizon-ISCO *gap* so it stays
    // strictly between horizon and ISCO for any spin/charge (anchoring to a
    // flat fraction of isco itself can land inside the horizon once that gap
    // shrinks for high spin).
    //
    // Why 0.99 and not closer to the disk's own inner edge at 1.0*isco: the
    // ISCO is, by construction, a TRIPLE root of the radial effective
    // potential (circular orbit + marginal stability), so near it
    // R(r) = (dr/dlambda)^2 is well-approximated by C*(isco-r)^3, not a
    // linear/exponential departure -- verified numerically (node) by
    // checking that R(r)/(isco-r)^3 converges to a constant over 4+ orders
    // of magnitude in (isco-r), for both Schwarzschild and Kerr. Integrating
    // this cubic law gives the affine time to visibly depart as
    // lambda* ~ (isco-r_seed)^(-1/2) -- a power law, not exponential, and
    // NOT dominated by numerical cancellation until (isco-r)/isco ~ 1e-4 or
    // smaller (also verified directly). So the old 0.85 fraction was not a
    // numerical necessity: it was hiding the real, honest, physically slow
    // first stretch of departure from a marginally stable equilibrium.
    // Seeding at 0.99 of the gap keeps the numerics well-conditioned while
    // showing that slow stretch for what it is, closing the visible gap
    // between the disk's inner edge (isco) and this trajectory's start from
    // 5-10% of the ISCO radius down to well under 1%.
    const seedRadius = horizonOuter + (isco - horizonOuter) * 0.99;
    let result;
    try {
      const seed = P.initialStateFromConstants(params, {
        radius: seedRadius, energy: orbit.energy, angularMomentum: orbit.angularMomentum,
        massive: true, radialDirection: "ingoing"
      });
      // A longer window (was maxLambda:100) is needed to actually reach
      // the horizon from this much closer seed -- verified numerically
      // (node) across a*=0..0.99 (the full range presets and custom
      // launches can reach), Reissner-Nordstrom q*=0.3..0.999 and
      // Kerr-Newman a*=0.1..0.99 with q*=0.05..0.95 (at most lambda~350):
      // worst case (Schwarzschild) needs
      // lambda~360, all cases reach the horizon margin within 400. The
      // coarser step (was 0.01) is a deliberate cost/precision trade-off
      // specific to this illustrative background element -- it is
      // thinned to ~600 render samples regardless, and does not affect
      // the step:0.01 solver used for the user's own chosen trajectory.
      result = P.integrateGeodesic(params, seed, { guardCoordinates: true, maxLambda: 400, step: 0.03, maxSteps: 14000 });
    } catch (_) {
      return;
    }
    // Thin the raw samples out to ~600. The gas winds about the hole before
    // it falls, 6 times in Schwarzschild, 13 at a 0.9, 56 at a 0.998 (40, 81
    // and 349 rad of phi), and updatePlungingRegion() moves its parcels in
    // straight lines between samples: with the ~40 samples used before, 2 to
    // 4 rad apart, they cut chords up to 2.4 M inside the orbit; with ~600
    // the chords stay within 0.08 M of it (0.02 to 0.06 M below a 0.99). The stride rarely lands on the last state,
    // the closest approach to the horizon, so trajectorySamples appends it,
    // as for the user's own trajectory.
    const stride = Math.max(1, Math.floor(result.points.length / 600));
    const { states, lambdas } = C.trajectorySamples(result, { stride, minRadius: horizonOuter });
    // Need at least two samples to interpolate between; a fall reduced to a
    // single valid sample (an extremely short-lived near-extremal one)
    // cannot be animated and no plunging gas is drawn. When the ISCO itself
    // lies within the 0.12 M horizon margin (a spin within about 7e-4 of its
    // extremal value: Kerr a > 0.9993, Kerr-Newman a > 0.9533 at q 0.3),
    // the seed is already inside it and the fall stops at once: these
    // coordinates give nothing to integrate.
    if (lambdas.length < 2) return;
    const streamColors = states.map((state) => P.blackbodyColor(baseTemperature * (state[4] > 0 ? 1 / state[4] : 0)));
    // The gas runs on the disk's clock, the Boyer-Lindquist time t of a
    // distant observer (COORDINATE_TIME_SCALE), not on its own proper time:
    // at the ISCO its dphi/dt is the disk's Omega, so it leaves the disk
    // turning with it, and near the horizon it slows down and dims as seen
    // from far. On its proper time, at 15 M per second, it turned at 36 %
    // of the disk's rate at the ISCO in Schwarzschild, 48 % at a 0.7. A fall
    // lasts about 9 s in Schwarzschild (t = 531 M at the 0.12 M margin),
    // three quarters of it winding just inside the ISCO before it drops.
    const times = states.map((state) => state[0]);
    // Eight streams spread around the ring. The metric does not depend on
    // phi, so they are this one fall turned about the axis: the same r,
    // theta and four-velocity at every step, phi shifted by the stream's
    // angle. Traced one by one from their own phi, as they were before, they
    // came out identical in everything but phi, and within 3e-13 rad in phi
    // (see the plunging-gas test), for eight times the cost: 2.8 s of every
    // Schwarzschild run.
    const streamCount = 8;
    for (let stream = 0; stream < streamCount; stream += 1) {
      const shift = (stream / streamCount) * 2 * Math.PI;
      const streamPositions = states.map(([t, r, theta, phi]) => new THREE.Vector3(...C.scenePosition([t, r, theta, phi + shift])));
      plungingStreams.push({ times, positions: streamPositions, colors: streamColors, timeEnd: times[times.length - 1] });
    }
    const particleCount = plungingStreams.length * PLUNGE_PARTICLES_PER_STREAM;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(particleCount * 3), 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(particleCount * 3), 3));
    plungingRegion = new THREE.Points(geometry, new THREE.PointsMaterial({
      size: 0.05, vertexColors: true, blending: THREE.AdditiveBlending,
      transparent: true, opacity: 0.65, depthWrite: false
    }));
    // After the ISCO ring, so the gas winding inside its tube adds on top of it.
    plungingRegion.renderOrder = 2;
    scene.add(plungingRegion);
    updatePlungingRegion();
  }

  // Advances the plunging region's rendered gas parcels along their own
  // precomputed per-stream tables, driven by diskClock (already correctly
  // paused/resumed and reduced-motion-gated by animate(), so this needs no
  // separate clock or pause bookkeeping of its own). Several time-phase-
  // staggered "generations" per stream keep gas continuously visible along
  // the whole fall instead of one point popping back to the ISCO each loop.
  function updatePlungingRegion() {
    if (!plungingRegion) return;
    const positionsAttribute = plungingRegion.geometry.attributes.position.array;
    const colorsAttribute = plungingRegion.geometry.attributes.color.array;
    let cursor = 0;
    for (const stream of plungingStreams) {
      const { times, positions: streamPositions, colors: streamColors, timeEnd } = stream;
      for (let generation = 0; generation < PLUNGE_PARTICLES_PER_STREAM; generation += 1) {
        const phase = generation * (timeEnd / PLUNGE_PARTICLES_PER_STREAM);
        let localTime = (diskClock * COORDINATE_TIME_SCALE + phase) % timeEnd;
        if (localTime < 0) localTime += timeEnd;
        const { index, nextIndex, fraction } = C.sampleCursor(times, localTime);
        const p0 = streamPositions[index], p1 = streamPositions[nextIndex];
        const c0 = streamColors[index], c1 = streamColors[nextIndex];
        const base = cursor * 3;
        positionsAttribute[base] = p0.x + (p1.x - p0.x) * fraction;
        positionsAttribute[base + 1] = p0.y + (p1.y - p0.y) * fraction;
        positionsAttribute[base + 2] = p0.z + (p1.z - p0.z) * fraction;
        colorsAttribute[base] = c0.r + (c1.r - c0.r) * fraction;
        colorsAttribute[base + 1] = c0.g + (c1.g - c0.g) * fraction;
        colorsAttribute[base + 2] = c0.b + (c1.b - c0.b) * fraction;
        cursor += 1;
      }
    }
    plungingRegion.geometry.attributes.position.needsUpdate = true;
    plungingRegion.geometry.attributes.color.needsUpdate = true;
  }

  // 1 M = 1 scene unit (see setGeometry()), so the camera's scene distance
  // from the hole is already the M-unit radius the lensing table is traced at.
  // Zooming, panning, focus mode and resizing all change it.
  const cameraDistance = () => camera.position.distanceTo(blackHole.position);
  function startLensing() {
    lensing = C.lensingTables({
      trace: (params, cameraRadius) => P.computeLensingTable(params, { cameraRadius }),
      startWorker: () => new Worker("assets/js/black-hole-lensing-worker.js"),
      onTable: (table) => { lensingTable = table; }
    });
  }

  // Draws each star at its primary image and, in secondaryStars, at its
  // secondary image across the hole (see C.lensStarField). Centered on the
  // hole, not on controls.target, which a pan moves away from it. The sky is
  // drawn at 0.9 camera.far, inside the far plane; the stars are drawn first
  // and write no depth (see createScene), so the hole, the disk and the rest
  // cover them even when the camera is farther than that from the hole,
  // which zooming alone no longer reaches (see farPlane) but panning the
  // target away from the hole still does. The images depend only on the camera
  // position, the hole position, the table and that radius, so while none of
  // them changes the stars stay where they are and no buffer is uploaded:
  // relensing them every frame cost about 90 % of the frame's script with
  // the camera still. The camera is compared within 1e-9 of its distance
  // from the hole, not exactly: OrbitControls rebuilds the position from
  // spherical coordinates on every update, and for about 3 % of positions
  // the round trip moves it by one unit in the last place each frame.
  let lensedFor = null;
  function applyLensing() {
    if (!stars || !starDirections) return;
    const radius = 0.9 * camera.far;
    const tolerance = 1e-9 * camera.position.distanceTo(blackHole.position);
    if (lensedFor && lensedFor.table === lensingTable && lensedFor.radius === radius && lensedFor.hole.equals(blackHole.position)
      && lensedFor.camera.distanceTo(camera.position) <= tolerance) return;
    lensedFor = { table: lensingTable, radius, camera: camera.position.clone(), hole: blackHole.position.clone() };
    const primary = stars.geometry.attributes;
    const secondary = secondaryStars.geometry.attributes;
    C.skyPositions(starDirections, camera.position, radius, starSky);
    C.lensStarField(starSky, primary.position.array, camera.position, blackHole.position, lensingTable,
      { positions: secondary.position.array, colors: secondary.color.array, baseColors: primary.color.array });
    primary.position.needsUpdate = true;
    secondary.position.needsUpdate = true;
    secondary.color.needsUpdate = true;
    secondaryStars.visible = lensingTable !== null;
  }

  function createScene() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(60, 1, 0.01, 1000);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    $("#canvas-container").append(renderer.domElement);
    renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute("aria-label", text("scene"));
    renderer.domElement.addEventListener("webglcontextlost", (event) => { event.preventDefault(); failRenderer(); });
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    // Preserve reference orbit/pan/zoom; add keyboard equivalents on the canvas only.
    renderer.domElement.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "+", "=", "-"].includes(event.key)) return;
      event.preventDefault();
      const delta = camera.position.clone().sub(controls.target);
      if (["+", "=", "-"].includes(event.key)) {
        delta.multiplyScalar(event.key === "-" ? 1.1 : 1 / 1.1);
        delta.clampLength(controls.minDistance, controls.maxDistance);
      } else if (event.shiftKey) {
        const horizontal = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
        const vertical = event.key === "ArrowDown" ? -1 : event.key === "ArrowUp" ? 1 : 0;
        const offset = new THREE.Vector3(horizontal, vertical, 0).applyQuaternion(camera.quaternion).multiplyScalar(delta.length() * 0.04);
        controls.target.add(offset);
      } else {
        const spherical = new THREE.Spherical().setFromVector3(delta);
        spherical.theta += event.key === "ArrowLeft" ? 0.08 : event.key === "ArrowRight" ? -0.08 : 0;
        spherical.phi += event.key === "ArrowUp" ? -0.08 : event.key === "ArrowDown" ? 0.08 : 0;
        spherical.makeSafe(); delta.setFromSpherical(spherical);
      }
      camera.position.copy(controls.target).add(delta); controls.update();
    });
    blackHole = new THREE.Mesh(new THREE.SphereGeometry(5, 64, 64), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    scene.add(blackHole);
    // Non-physical, decorative disk shown until the first successful run
    // (see buildDecorativeDisk()); buildDisk() takes over permanently from
    // setGeometry() once a simulation actually executes.
    // No scaling here: blackHole stays at its raw geometry radius (5) until
    // the first run, and the decorative disk's r=[6,24] range is defined in
    // that same unscaled coordinate system, matching the reference scene
    // exactly (blackHole radius 5, disk starting at r=6).
    buildDecorativeDisk();
    // Stars at infinity (see C.skyPositions): directions uniform on the
    // sphere, z = cos(polar angle) uniform in [-1, 1]. They used to fill a
    // fixed 500 M cube around the hole, which the camera could leave and see
    // as a box, and whose stars at finite distance the lensing still bent as
    // if they were at infinity, even those between the camera and the hole.
    // A star at infinity has no apparent size, so each is a fixed number of
    // pixels instead of shrinking with distance.
    starDirections = new Float32Array(4000 * 3); const starColors = new Float32Array(4000 * 3);
    for (let i = 0; i < starDirections.length; i += 3) {
      const z = 2 * Math.random() - 1, azimuth = 2 * Math.PI * Math.random(), across = Math.sqrt(1 - z * z);
      starDirections[i] = across * Math.cos(azimuth);
      starDirections[i + 1] = z;
      starDirections[i + 2] = across * Math.sin(azimuth);
      const color = new THREE.Color().setHSL(0.6 + Math.random() * 0.1, 0.8, 0.5 + Math.random() * 0.5).multiplyScalar(0.8);
      starColors.set([color.r, color.g, color.b], i);
    }
    starSky = new Float32Array(starDirections.length);
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(starDirections.length), 3));
    starGeometry.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    // A background: opaque, drawn before everything else and without depth,
    // so whatever the scene puts in front of the camera covers the sky. The
    // 0.8 the stars were drawn at is in their colors (starColors above).
    stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, depthWrite: false }));
    stars.renderOrder = -1;
    // The sky follows the camera, so a bounding sphere computed once would not.
    stars.frustumCulled = false;
    scene.add(stars);
    // Additive, so a secondary image dimmed toward black adds next to nothing
    // over whatever lies behind it; hidden while there is no lensing table.
    const secondaryGeometry = new THREE.BufferGeometry();
    secondaryGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(starDirections.length), 3));
    secondaryGeometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(starColors.length), 3));
    // Full opacity: the colors already carry the stars' 0.8.
    secondaryStars = new THREE.Points(secondaryGeometry, new THREE.PointsMaterial({
      size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending
    }));
    secondaryStars.frustumCulled = false;
    secondaryStars.renderOrder = -1;
    secondaryStars.visible = false;
    scene.add(secondaryStars);
    // transparent:true so opacity can fade the marker as it nears a
    // horizon-margin stop (see updatePlayback()); opaque MeshBasicMaterial
    // ignores .opacity entirely. depthTest:false + the same renderOrder as
    // the trajectory line fixes the same problem already diagnosed and
    // fixed for that line (see showSimulation()): sitting at disk radius,
    // the marker would otherwise be swallowed by the disk's dense,
    // additively-blended particles, which draw regardless of geometric
    // depth. Radius bumped from the original 0.12 -- the marker is a
    // schematic point-particle indicator with no physical size to begin
    // with, so enlarging it for visibility changes nothing physical.
    particle = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), new THREE.MeshBasicMaterial({ color: 0x66ffff, transparent: true, depthTest: false }));
    particle.renderOrder = 10;
    particle.visible = false; scene.add(particle);
    // A solid dot alone can still read as "one more disk particle" when it
    // happens to sit right at disk radius, surrounded by thousands of
    // similarly bright points. A larger, softer, additively-blended halo
    // around the same position reads as a highlight rather than a point
    // among points, without changing what the solid core marker itself
    // represents -- same technique as the disk/plunging region's own
    // additive blending, just applied to a single indicator object.
    particleHalo = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 16), new THREE.MeshBasicMaterial({
      color: 0x66ffff, transparent: true, opacity: 0.35, depthTest: false, blending: THREE.AdditiveBlending
    }));
    particleHalo.renderOrder = 10;
    particleHalo.visible = false; scene.add(particleHalo);
    resetCamera();
    // No lensing table yet: the decorative intro is non-physical, and
    // applyLensing() already leaves stars at their true positions while
    // lensingTable is null. The first real table is built in
    // showSimulation() once a simulation runs.
    const observer = new ResizeObserver(layoutScene);
    for (const selector of ["#canvas-container", ".scene-header", "#parameter-panel", "footer"]) observer.observe($(selector));
    $("#parameter-panel").addEventListener("toggle", layoutScene);
    window.addEventListener("resize", layoutScene);
    // Runs on every resize regardless of focus mode -- layoutScene() only
    // repositions #focus-toggle from the "Torna al 2D" link when the UI is
    // visible; this is the fallback that keeps it on-screen (and therefore
    // reachable) when the viewport changes size while focus mode hides that
    // link. See clampFocusToggleToViewport()'s comment.
    window.addEventListener("resize", clampFocusToggleToViewport);
    layoutScene();
    // Draw immediately: a preview must not depend on a run or valid form fields.
    applyLensing();
    renderer.render(scene, camera);
  }

  function setGeometry(config) {
    const params = P.dimensionlessParameters(config.physical);
    const horizons = P.horizonData(params);
    // Only blackHole needs `scale`: its geometry has an arbitrary raw radius
    // (5) with no physical meaning, and `scale = horizons.outer/5` maps it
    // to the true horizon radius in M-units. The disk, the ergosphere and
    // the trajectory/particle all build their geometry directly from
    // physics-engine radii already expressed in M-units -- by this same
    // convention that makes 1 M-unit = 1 scene-unit, they must NOT be
    // scaled again, or their true size relative to the horizon is lost
    // (previously the disk/ergosphere were scaled twice, visibly shrinking
    // them so far the disk crept inside the horizon sphere).
    const scale = horizons.hasHorizon ? horizons.outer / 5 : 0.4;
    blackHole.visible = horizons.hasHorizon;
    blackHole.scale.setScalar(scale);
    const { isco, outer: diskOuter } = buildDisk(params);
    disk.material.uniforms.uSize.value = 0.08 * scale * 40;
    disk.material.uniforms.uTime.value = diskClock;
    disk.visible = diskVisible;
    // The plunging region is disk material past its stable inner edge, so
    // it shares the disk's own visibility toggle rather than a separate one.
    buildPlungingRegion(params, isco, horizons.outer);
    if (plungingRegion) plungingRegion.visible = diskVisible;
    buildErgosphere(params, horizons);
    if (ergosphere) { ergosphere.visible = ergosphereVisible; ergosphereWire.visible = ergosphereVisible; }
    buildPhotonSphere(params, horizons);
    for (const object of [photonSphere, photonSphereWire, photonSphereRingPrograde, photonSphereRingRetrograde]) {
      if (object) object.visible = photonSphereVisible;
    }
    buildIscoRing(params);
    // *2: leave visible margin beyond the disk's outer edge for background
    // stars and lensing to read -- framing exactly at diskOuter (the old
    // formula) put the disk's rim against the viewport edge, crowding out
    // everything around it.
    viewRadius = Math.max(config.initial.radius * 1.5, diskOuter * 2);
    particle.scale.setScalar(Math.max(0.3, scale));
    particleHalo.scale.setScalar(Math.max(0.3, scale));
    return params;
  }
  function showSimulation(next) {
    simulation = next;
    ({ states: points, lambdas: times } = C.trajectorySamples(next.result));
    positions = points.map((state) => new THREE.Vector3(...C.scenePosition(state)));
    // g = 1/u^t (state[4]) is the same local redshift factor already used
    // to color the disk/plunging region, here applied to the test-particle
    // itself; t (state[0]) is the Boyer-Lindquist coordinate time the
    // solver integrates alongside the affine parameter lambda but never
    // otherwise surfaces. Both grow/shrink together as a trajectory nears
    // the horizon-margin stop: g -> 0 while t races far ahead of lambda --
    // the calculated analogue of a distant observer never actually seeing
    // anything cross the horizon, only freezing and redshifting toward it.
    // Raw g is a redshift relative to a static observer at infinity, which
    // for almost any launch (even one that never gets close to the
    // horizon) is already noticeably below 1 -- a fast-moving particle's
    // own speed alone lowers u^t via ordinary time dilation, on top of any
    // gravitational contribution. Using raw g as a brightness/color factor
    // therefore dimmed and tinted the *entire* line/marker by default, not
    // just the final approach to a horizon-margin stop, making an
    // otherwise perfectly normal trajectory look faint against the bright
    // disk. Rescaling against this trajectory's own brightest (highest-g)
    // point keeps that same point at full, undimmed brightness -- fading
    // is then shown only relative to it, which is what actually needs
    // illustrating: how much *more* redshifted a later point is than an
    // earlier one on the same worldline, not its redshift against a
    // distant static clock nobody is showing here anyway.
    redshifts = points.map((state) => state[4] > 0 && Number.isFinite(state[4]) ? Math.min(1, 1 / state[4]) : 1);
    redshiftReference = Math.max(1e-6, ...redshifts);
    tValues = points.map((state) => state[0]);
    if (trajectory) { scene.remove(trajectory); trajectory.geometry.dispose(); trajectory.material.dispose(); }
    // An equatorial trajectory sitting at disk radius would otherwise be
    // visually swallowed by the disk's dense, additively-blended particles
    // (which ADD brightness regardless of geometric depth). transparent +
    // depthTest:false, combined with a renderOrder higher than the disk's
    // default (0), moves the line into its own final pass that always
    // draws its own solid color on top, unaffected by what is underneath.
    // Vertex colors (baked once here, not updated per frame -- the line is
    // already redrawn progressively via setDrawRange as playback advances)
    // fade each already-computed vertex from the base cyan toward a dim red
    // as its redshift falls relative to this trajectory's own brightest
    // point (redshiftReference, see above), so the final stretch
    // approaching a horizon-margin stop visibly dims/reddens while the
    // rest of the line renders at full, clearly visible brightness.
    const baseTrajectoryColor = new THREE.Color(0x66ffff);
    const dimTrajectoryColor = new THREE.Color(0x330000);
    const lineColors = new Float32Array(redshifts.length * 3);
    redshifts.forEach((g, i) => {
      const relative = Math.min(1, Math.max(0, g / redshiftReference));
      const shade = baseTrajectoryColor.clone().lerp(dimTrajectoryColor, 1 - relative);
      lineColors.set([shade.r, shade.g, shade.b], i * 3);
    });
    const trajectoryGeometry = new THREE.BufferGeometry().setFromPoints(positions);
    trajectoryGeometry.setAttribute("color", new THREE.BufferAttribute(lineColors, 3));
    const trajectoryMaterial = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthTest: false });
    trajectory = new THREE.Line(trajectoryGeometry, trajectoryMaterial);
    trajectory.renderOrder = 10;
    scene.add(trajectory);
    endTime = times[times.length - 1];
    affineTime = 0; sampleIndex = 0; paused = reducedMotion.matches;
    const params = setGeometry(next.config);
    resetCamera();
    lensing.run(params, cameraDistance());
    particle.visible = true;
    particleHalo.visible = true;
    $("#pause").disabled = false; $("#restart").disabled = false;
    updatePlayback(); updateLabels(); renderDiagnostics();
  }
  const PARTICLE_BASE_COLOR = new THREE.Color(0x66ffff);
  const PARTICLE_DIM_COLOR = new THREE.Color(0x330000);
  const particleShade = new THREE.Color();
  function updatePlayback() {
    if (!simulation) return;
    const cursor = C.sampleCursor(times, affineTime, sampleIndex);
    sampleIndex = cursor.index;
    const { nextIndex, fraction } = cursor;
    particle.position.copy(positions[sampleIndex]).lerp(positions[nextIndex], fraction);
    particleHalo.position.copy(particle.position);
    // Same redshift g = 1/u^t used for the trajectory line's own vertex
    // colors, interpolated the same way as position and rescaled against
    // the same redshiftReference, applied to the marker itself: it stays
    // fully bright and opaque until the final stretch before a
    // horizon-margin stop, then visibly dims and reddens (floor at 0.35
    // opacity so it never vanishes outright -- this is a visualization of
    // the effect, not a claim that the particle itself goes dark). The
    // halo fades the same way but from a lower base opacity (it is a soft
    // highlight, not the marker itself).
    const g = Math.min(1, Math.max(0, (redshifts[sampleIndex] + (redshifts[nextIndex] - redshifts[sampleIndex]) * fraction) / redshiftReference));
    particle.material.opacity = 0.35 + 0.65 * g;
    particle.material.color.copy(particleShade.copy(PARTICLE_BASE_COLOR).lerp(PARTICLE_DIM_COLOR, 1 - g));
    particleHalo.material.opacity = 0.35 * g;
    particleHalo.material.color.copy(particle.material.color);
    trajectory.geometry.setDrawRange(0, affineTime >= endTime ? positions.length : sampleIndex + 1);
    // t is the Boyer-Lindquist coordinate time (state[0]), interpolated the
    // same way; shown next to lambda as concrete evidence of why the marker
    // seems to freeze near a horizon-margin stop -- t grows much faster
    // than the affine parameter lambda there (see showSimulation()).
    const t = tValues[sampleIndex] + (tValues[nextIndex] - tValues[sampleIndex]) * fraction;
    $("#affine-time").textContent = `λ = ${affineTime.toFixed(2)} / ${endTime.toFixed(2)} · t = ${format(t)} M`;
  }
  function animate(now) {
    frame = null;
    if (document.hidden || renderer.getContext().isContextLost()) return;
    const elapsed = previousTime === null ? 0 : Math.min((now - previousTime) / 1000, 0.1);
    previousTime = now;
    if (!paused && simulation) {
      affineTime = Math.min(endTime, affineTime + elapsed * 4);
      updatePlayback();
      if (affineTime >= endTime) { paused = true; updateLabels(); setMessage("end"); }
    }
    if (!reducedMotion.matches && (!simulation || !paused)) {
      diskClock += elapsed;
      // The decorative intro disk (PointsMaterial) has no shader uniforms;
      // it spins rigidly instead, the same way the physical disk did before
      // it moved to per-particle Keplerian rotation.
      if (disk.material.uniforms) disk.material.uniforms.uTime.value = diskClock;
      else disk.rotation.y -= elapsed * 0.18;
    }
    updatePlungingRegion();
    controls.update();
    lensing.cameraMoved(cameraDistance());
    applyLensing();
    renderer.render(scene, camera);
    frame = requestAnimationFrame(animate);
  }
  function startFrames() {
    previousTime = null;
    if (frame === null && renderer && !document.hidden) frame = requestAnimationFrame(animate);
  }
  async function run(config, imported = false) {
    if (computing) return;
    computing = true;
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true; form.setAttribute("aria-busy", "true");
    setMessage("computing"); lastError = null;
    // Paint the busy state before the bounded synchronous solver runs.
    await new Promise((resolve) => setTimeout(resolve, 30));
    try {
      showSimulation(S.run(config));
      formMessageKey = ""; $("[data-simulation-status]").textContent = "";
      setMessage(reducedMotion.matches ? "motionReduced" : imported ? "imported" : "running");
      if (window.matchMedia("(max-width: 700px)").matches) $("#parameter-panel").open = false;
    } catch (error) {
      lastError = error;
      $("[data-simulation-status]").textContent = localError(error);
      setMessage("ready");
      $("#parameter-panel").open = true;
    } finally {
      computing = false; submit.disabled = false; form.removeAttribute("aria-busy");
    }
  }
  form.addEventListener("invalid", (event) => {
    $("#parameter-panel").open = true;
    const details = event.target.closest("details");
    if (details) details.open = true;
  }, true);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    try { run(readConfiguration()); }
    catch (error) { lastError = error; $("[data-simulation-status]").textContent = localError(error); }
  });
  form.addEventListener("input", (event) => {
    try {
      if (event.target.name === "preset") {
        fillConfiguration(S.presetConfiguration(field("preset").value, unitMode));
      } else if (event.target.matches("input, select")) {
        originalConfiguration = null;
        photonEnergy = 1;
        preset = null; field("preset").value = "custom";
        if (event.target.name === "object") {
          const massive = field("object").value === "massive";
          if (!massive) previousMassiveSpeed = Number.parseFloat(field("speed").value);
          field("speed").value = massive ? String(previousMassiveSpeed) : "1";
          field("speed").disabled = !massive;
        }
        updateEquivalents(); updateLabels();
      }
      lastError = null; formMessageKey = simulation ? "changed" : "ready";
      $("[data-simulation-status]").textContent = text(formMessageKey);
    } catch (error) {
      lastError = error;
      $("[data-simulation-status]").textContent = localError(error);
    }
  });
  document.querySelectorAll("[data-unit-mode]").forEach((button) => button.addEventListener("click", () => {
    const physical = physicalInputs();
    if (![physical.massSolar, physical.chargeC, physical.angularMomentum].every(Number.isFinite)) {
      formMessageKey = "invalidConfiguration"; $("[data-simulation-status]").textContent = text(formMessageKey); return;
    }
    unitMode = button.dataset.unitMode; writePhysical(physical); updateLabels(); updateEquivalents();
  }));
  document.querySelectorAll("[data-lang]").forEach((button) => button.addEventListener("click", () => {
    language = button.dataset.lang;
    try { localStorage.setItem("portfolio-language", language); } catch (_) { /* Optional persistence. */ }
    localize();
  }));
  $("#pause").addEventListener("click", () => {
    if (affineTime >= endTime) { affineTime = 0; sampleIndex = 0; }
    paused = !paused; updateLabels(); setMessage(paused ? "pause" : "running");
  });
  $("#restart").addEventListener("click", () => {
    affineTime = 0; sampleIndex = 0; paused = reducedMotion.matches;
    updatePlayback(); updateLabels(); setMessage(paused ? "motionReduced" : "running");
  });
  $("#reset-camera").addEventListener("click", resetCamera);
  $("#disk-toggle").addEventListener("change", (event) => {
    diskVisible = event.target.checked;
    disk.visible = diskVisible;
    if (plungingRegion) plungingRegion.visible = diskVisible;
  });
  $("#ergosphere-toggle").addEventListener("change", (event) => {
    ergosphereVisible = event.target.checked;
    if (ergosphere) { ergosphere.visible = ergosphereVisible; ergosphereWire.visible = ergosphereVisible; }
  });
  $("#photon-sphere-toggle").addEventListener("change", (event) => {
    photonSphereVisible = event.target.checked;
    for (const object of [photonSphere, photonSphereWire, photonSphereRingPrograde, photonSphereRingRetrograde]) {
      if (object) object.visible = photonSphereVisible;
    }
  });
  $("#isco-toggle").addEventListener("change", (event) => {
    iscoVisible = event.target.checked;
    if (iscoRing) iscoRing.visible = iscoVisible;
  });
  // Lives outside #ui-layer (see the HTML) so it stays clickable even while
  // everything else is hidden -- otherwise there would be no way back.
  $("#focus-toggle").addEventListener("click", () => {
    focusMode = !focusMode;
    $("#ui-layer").hidden = focusMode;
    updateLabels();
    layoutScene();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { if (frame !== null) cancelAnimationFrame(frame); frame = null; previousTime = null; }
    else startFrames();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches && simulation) { paused = true; updateLabels(); setMessage("motionReduced"); }
  });
  // Build the visual preview before any configuration conversion can fail.
  if (window.matchMedia("(max-width: 700px)").matches) $("#parameter-panel").open = false;
  localize();
  try { createScene(); } catch (_) { failRenderer(); return; }
  startLensing();
  startFrames();
  try { fillConfiguration(S.presetConfiguration()); }
  catch (error) { lastError = error; $("[data-simulation-status]").textContent = localError(error); }
  const query = new URLSearchParams(location.search);
  const transferred = !query.has("manual") && query.has("from2d") ? S.load3DTransfer() : null;
  const stored = query.has("manual") ? { config: null, error: false } : transferred || S.load();
  if (stored.config) {
    try {
      fillConfiguration(stored.config);
      if (!transferred || transferred.autoRun) run(stored.config, true);
      else setMessage("importedFields");
    } catch (error) {
      lastError = error; $("[data-simulation-status]").textContent = localError(error);
      $("#parameter-panel").open = true;
    }
  } else if (stored.error || transferred) setMessage("storageError");
}());
