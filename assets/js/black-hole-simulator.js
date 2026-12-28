(function () {
  "use strict";

  const P = window.KerrNewmanPhysics;
  if (!P) return;

  const S = window.BlackHoleSimulation;
  const { PRESETS } = S;
  let lastSuccessfulConfiguration = null;

  let elements;
  let unitMode = "physical";
  let language = "it";
  let currentPhysical = null;
  let currentParams = null;
  let currentSpacetime = null;
  let lastSimulation = null;
  let activePreset = "photonCapture";
  let shownMetric = null;
  // The message under the form, as a function of the copy, so a language
  // change can write the same message again.
  let statusMessage = () => "";
  let initialized = false;
  let validationResult = null;
  let validationError = null;
  let validationPromise = null;
  // Step-doubling estimate of a computed trajectory: { simulation, estimate },
  // shown only while that simulation is the one on the page.
  let convergence = null;
  let shownShadowContour = null;
  let shadowAspect = 0.64;

  const numberValue = (input) => Number.parseFloat(input.value);
  const isFiniteNumber = (value) => Number.isFinite(value);
  const formatNumber = (value, digits = 6) => {
    if (value === null || value === undefined || !Number.isFinite(value)) return "N/A";
    if (value === 0) return "0";
    const magnitude = Math.abs(value);
    if (magnitude >= 1e5 || magnitude < 1e-4) return value.toExponential(4);
    return value.toFixed(digits).replace(/\.?0+$/, "");
  };

  function content() {
    return window.PORTFOLIO_CONTENT?.[language]?.blackHoleSimulator || {};
  }

  function localizedError(error) {
    return content().errors?.[error.code] || content().errors?.unexpected || error.message;
  }

  function showStatus(message) {
    statusMessage = message;
    elements.status.replaceChildren(...[message(content())].flat());
  }

  function showError(error) {
    showStatus((copy) => `${copy.initialConditionError}: ${localizedError(error)}`);
  }

  function cacheElements() {
    elements = {
      form: document.querySelector("[data-simulator-form]"),
      mass: document.querySelector("#bh-mass"),
      charge: document.querySelector("#bh-charge"),
      angularMomentum: document.querySelector("#bh-angular-momentum"),
      object: document.querySelector("#bh-object"),
      preset: document.querySelector("#bh-preset"),
      presetState: document.querySelector("[data-preset-state]"),
      radius: document.querySelector("#bh-radius"),
      energy: document.querySelector("#bh-energy"),
      lz: document.querySelector("#bh-lz"),
      direction: document.querySelector("#bh-direction"),
      massKg: document.querySelector("[data-mass-kg]"),
      impactParameter: document.querySelector("[data-impact-parameter]"),
      massLabel: document.querySelector("[data-mass-label]"),
      chargeLabel: document.querySelector("[data-charge-label]"),
      angularMomentumLabel: document.querySelector("[data-angular-momentum-label]"),
      status: document.querySelector("[data-simulation-status]"),
      spacetimeName: document.querySelector("[data-spacetime-name]"),
      warning: document.querySelector("[data-extremality-warning]"),
      properties: document.querySelector("[data-properties]"),
      metricLatex: document.querySelector("[data-metric-latex]"),
      canvas: document.querySelector("[data-geodesic-canvas]"),
      legend: document.querySelector("[data-plot-legend]"),
      shadowCanvas: document.querySelector("[data-shadow-canvas]"),
      shadowLegend: document.querySelector("[data-shadow-legend]"),
      shadowReadout: document.querySelector("[data-shadow-readout]"),
      inclination: document.querySelector("#bh-inclination"),
      inclinationValue: document.querySelector("[data-inclination-value]"),
      checks: document.querySelector("[data-numerical-checks]"),
      initialMetric: document.querySelector("[data-initial-metric]"),
      inverseMetric: document.querySelector("[data-inverse-metric]"),
      initialVector: document.querySelector("[data-initial-vector]"),
      integrationParameters: document.querySelector("[data-integration-parameters]"),
      christoffel: document.querySelector("[data-christoffel]"),
      calculationPanel: document.querySelector("#calculation-details"),
      calculationLink: document.querySelector("a[href='#calculation-details']"),
      validationStatus: document.querySelector("[data-validation-status]"),
      validationResults: document.querySelector("[data-validation-results]"),
      convergenceDetail: document.querySelector("[data-convergence-detail]"),
      firstRk4Step: document.querySelector("[data-first-rk4-step]"),
      codeComparison: document.querySelector("[data-code-comparison]"),
      codeMetrics: document.querySelector("[data-code-metrics]")
    };
    // The width/height attributes in the HTML set the plot's proportions;
    // drawShadow then resizes the buffer to the displayed width.
    if (elements.shadowCanvas) shadowAspect = elements.shadowCanvas.height / elements.shadowCanvas.width;
  }

  function renderLists() {
    const copy = content();
    document.querySelectorAll("[data-simulator-list]").forEach((list) => {
      const items = copy[list.dataset.simulatorList] || [];
      list.innerHTML = items.map((item) => `<li>${item}</li>`).join("");
    });
  }

  function setInputValuesFromPhysical(physical) {
    currentPhysical = { ...physical };
    if (unitMode === "physical") {
      elements.mass.value = formatInput(physical.massSolar);
      elements.charge.value = formatInput(physical.chargeC);
      elements.angularMomentum.value = formatInput(physical.angularMomentum);
    } else {
      const geometry = P.physicalToGeometrized(physical);
      elements.mass.value = formatInput(geometry.massMeters / 1000);
      elements.charge.value = formatInput(geometry.chargeMeters / 1000);
      elements.angularMomentum.value = formatInput(geometry.angularMomentumMeters2 / 1e6);
    }
  }

  function formatInput(value) {
    if (!Number.isFinite(value)) return "0";
    return Math.abs(value) >= 1e8 || (Math.abs(value) > 0 && Math.abs(value) < 1e-5)
      ? value.toExponential(10)
      : String(Number(value.toPrecision(12)));
  }

  function readPhysicalInputs() {
    if (unitMode === "physical") {
      return {
        massSolar: numberValue(elements.mass),
        chargeC: numberValue(elements.charge),
        angularMomentum: numberValue(elements.angularMomentum)
      };
    }
    return P.geometrizedToPhysical({
      massKm: numberValue(elements.mass),
      chargeKm: numberValue(elements.charge),
      angularMomentumKm2: numberValue(elements.angularMomentum)
    });
  }

  function setUnitMode(nextMode) {
    const physical = readPhysicalInputs();
    // A blank field has no value to convert.
    if (![physical.massSolar, physical.chargeC, physical.angularMomentum].every(Number.isFinite)) {
      showError({ code: "invalidConfiguration" });
      return;
    }
    unitMode = nextMode;
    document.querySelectorAll("[data-unit-mode]").forEach((button) => {
      const active = button.dataset.unitMode === unitMode;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    setInputValuesFromPhysical(physical);
    updateUnitLabels();
    updateGeometry({ preserveTrajectory: true, quiet: true });
  }

  function updateUnitLabels() {
    if (!elements) return;
    const copy = content();
    elements.massLabel.textContent = unitMode === "physical"
      ? copy.massLabelPhysical : copy.massLabelGeometrized;
    elements.chargeLabel.textContent = unitMode === "physical"
      ? copy.chargeLabelPhysical : copy.chargeLabelGeometrized;
    elements.angularMomentumLabel.textContent = unitMode === "physical"
      ? copy.angularMomentumLabelPhysical : copy.angularMomentumLabelGeometrized;
  }

  function selectedSpacetimeFromInputs() {
    const charge = numberValue(elements.charge);
    const angularMomentum = numberValue(elements.angularMomentum);
    return P.classifySpacetime(
      isFiniteNumber(charge) && charge !== 0,
      isFiniteNumber(angularMomentum) && angularMomentum !== 0
    );
  }

  function renderConfigurationState() {
    const copy = content();
    if (activePreset && PRESETS[activePreset]) {
      elements.preset.value = activePreset;
      elements.presetState.textContent = `${copy.activePreset}: ${copy.presets?.[activePreset] || activePreset}`;
      elements.presetState.dataset.configuration = "preset";
      return;
    }
    elements.preset.value = "custom";
    elements.presetState.textContent = copy.customConfiguration;
    elements.presetState.dataset.configuration = "custom";
  }

  function markConfigurationCustom() {
    if (!activePreset) return;
    activePreset = null;
    renderConfigurationState();
  }

  // The fields show about eleven digits of a preset, enough to read; its runs
  // take the exact values from readConfiguration.
  function fillForm(config) {
    const { physical, initial, preset } = config;
    const shown = preset ? formatInput : String;
    setInputValuesFromPhysical(physical);
    elements.object.value = initial.massive ? "massive" : "photon";
    elements.radius.value = shown(initial.radius);
    elements.energy.value = shown(initial.energy);
    elements.lz.value = shown(initial.angularMomentum);
    elements.direction.value = initial.radialDirection;
    activePreset = preset;
    renderConfigurationState();
    updateImpactParameter();
  }

  function applyPreset(presetName) {
    if (!PRESETS[presetName]) return;
    fillForm(S.presetConfiguration(presetName, unitMode));
    updateGeometry({ preserveTrajectory: false, quiet: false });
  }

  function updateImpactParameter() {
    const energy = numberValue(elements.energy);
    const lz = numberValue(elements.lz);
    // L_z/E is an impact parameter only for photons; a massive object has none.
    const photon = elements.object.value !== "massive";
    elements.impactParameter.textContent = photon && energy !== 0 && isFiniteNumber(energy) && isFiniteNumber(lz)
      ? formatNumber(lz / energy) : "N/A";
  }

  // Everything that belongs to the last run, or its absence.
  function renderRun() {
    renderVisualization(lastSimulation, currentParams && P.geometryProperties(currentParams, currentSpacetime));
    renderNumericalChecks(lastSimulation);
    renderCalculationDetails(lastSimulation);
  }

  function markTrajectoryStale() {
    lastSimulation = null;
    renderRun();
    // Without a geometry the message already says which value is wrong.
    if (currentParams) showStatus((copy) => copy.initialConditionsChanged);
  }

  function renderGeometry() {
    const properties = currentParams && P.geometryProperties(currentParams, currentSpacetime);
    elements.massKg.textContent = currentParams ? `${formatNumber(currentParams.geometry.massKg)} kg` : "—";
    renderProperties(currentParams, currentPhysical, properties);
    renderMetric(currentSpacetime);
    renderShadow(currentParams);
  }

  function updateGeometry({ preserveTrajectory = false, quiet = false } = {}) {
    let failure = null;
    try {
      const physical = readPhysicalInputs();
      currentParams = P.dimensionlessParameters(physical);
      currentPhysical = physical;
      currentSpacetime = selectedSpacetimeFromInputs();
    } catch (error) {
      // Results of the previous values must not pass for results of these.
      currentParams = currentPhysical = currentSpacetime = null;
      failure = error;
    }
    if (failure || !preserveTrajectory) lastSimulation = null;
    renderGeometry();
    renderRun();
    if (failure) showError(failure);
    else if (!quiet) showStatus((copy) => copy.geometryLive);
  }

  function spacetimeDisplayName(type) {
    return {
      schwarzschild: "Schwarzschild",
      reissnerNordstrom: "Reissner–Nordström",
      kerr: "Kerr",
      kerrNewman: "Kerr–Newman"
    }[type] || type;
  }

  // Null and 0 both mean that the surface does not exist: no horizon at all,
  // or, without spin and charge, no inner one.
  function radialDisplay(value, massMeters) {
    if (!(value > 0)) return content().horizonAbsent;
    return `${formatNumber(value)} M (${formatNumber(value * massMeters / 1000)} km)`;
  }

  function renderProperties(params, physical, properties) {
    const copy = content();
    if (!params) {
      elements.spacetimeName.textContent = "—";
      elements.warning.hidden = true;
      elements.properties.innerHTML = "";
      return;
    }
    elements.spacetimeName.textContent = spacetimeDisplayName(properties.spacetime);
    elements.warning.hidden = properties.hasHorizon;
    const geometry = params.geometry;
    const rows = [
      [copy.massProperty, `${formatNumber(physical.massSolar)} M☉ = ${formatNumber(geometry.massKg)} kg`],
      [copy.chargeProperty, `${formatNumber(physical.chargeC)} C; Q/M = ${formatNumber(params.q)}`],
      [copy.angularMomentumProperty, `${formatNumber(physical.angularMomentum)} kg·m²/s`],
      [copy.spinLength, `${formatNumber(params.a)} M (${formatNumber(geometry.aMeters / 1000)} km)`],
      [copy.dimensionlessSpin, formatNumber(params.a)],
      [copy.outerHorizon, radialDisplay(properties.outer, geometry.massMeters)],
      [copy.innerHorizon, radialDisplay(properties.inner, geometry.massMeters)],
      [copy.staticLimit, radialDisplay(properties.outerStaticLimit, geometry.massMeters)],
      [copy.extremality, `${formatNumber(properties.extremality)} M²`],
      [copy.isco, localizedOrbitValue(properties.orbitInfo.isco)],
      [copy.photonOrbit, localizedOrbitValue(properties.orbitInfo.photon)]
    ];
    elements.properties.innerHTML = rows.map(([label, value]) =>
      `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("");
  }

  function localizedOrbitValue(value) {
    const copy = content();
    return value
      .replaceAll("N/A", copy.notAvailable)
      .replaceAll("prograde", copy.prograde)
      .replaceAll("retrograde", copy.retrograde);
  }

  function metricLatex(type) {
    if (type === "schwarzschild") {
      return String.raw`\[f(r)=1-\frac{2M}{r},\qquad ds^2=-f(r)\,dt^2+f(r)^{-1}dr^2+r^2\left(d\theta^2+\sin^2\theta\,d\phi^2\right).\]`;
    }
    if (type === "reissnerNordstrom") {
      return String.raw`\[f(r)=1-\frac{2M}{r}+\frac{Q^2}{r^2},\qquad ds^2=-f(r)\,dt^2+f(r)^{-1}dr^2+r^2\left(d\theta^2+\sin^2\theta\,d\phi^2\right).\]`;
    }
    if (type === "kerr") {
      return String.raw`\[\Sigma=r^2+a^2\cos^2\theta,\qquad\Delta=r^2-2Mr+a^2,\]
\[\begin{aligned}ds^2={}&-\left(1-\frac{2Mr}{\Sigma}\right)dt^2-\frac{4Mar\sin^2\theta}{\Sigma}\,dt\,d\phi+\frac{\Sigma}{\Delta}dr^2+\Sigma\,d\theta^2\\&+\left(r^2+a^2+\frac{2Mra^2\sin^2\theta}{\Sigma}\right)\sin^2\theta\,d\phi^2.\end{aligned}\]`;
    }
    return String.raw`\[\Sigma=r^2+a^2\cos^2\theta,\qquad\Delta=r^2-2Mr+a^2+Q^2,\]
\[\begin{aligned}ds^2={}&-\left(1-\frac{2Mr-Q^2}{\Sigma}\right)dt^2-\frac{2a(2Mr-Q^2)\sin^2\theta}{\Sigma}\,dt\,d\phi+\frac{\Sigma}{\Delta}dr^2+\Sigma\,d\theta^2\\&+\left(r^2+a^2+\frac{a^2(2Mr-Q^2)\sin^2\theta}{\Sigma}\right)\sin^2\theta\,d\phi^2.\end{aligned}\]`;
  }

  // The formula depends on the family alone, so typing a value within one
  // family leaves it as it is.
  function renderMetric(type) {
    if (type === shownMetric) return;
    shownMetric = type;
    elements.metricLatex.textContent = type ? metricLatex(type) : "—";
    if (window.MathJax?.typesetPromise) {
      if (window.MathJax.typesetClear) window.MathJax.typesetClear([elements.metricLatex]);
      window.MathJax.typesetPromise([elements.metricLatex]);
    }
  }

  // A preset runs with its exact values, not with the rounded ones the fields
  // show: rounding takes the circular orbits off their radius.
  function readConfiguration() {
    if (activePreset) return S.presetConfiguration(activePreset, unitMode);
    return S.validate({ version: 1, physical: readPhysicalInputs(), unitMode, preset: null,
      initial: { radius: numberValue(elements.radius), energy: numberValue(elements.energy),
        angularMomentum: numberValue(elements.lz), massive: elements.object.value === "massive",
        radialDirection: elements.direction.value },
      maxLambda: P.NUMERICS.maxLambda });
  }

  function runSimulation(event, restoredConfiguration = null) {
    if (event) event.preventDefault();
    try {
      const simulation = S.run(restoredConfiguration || readConfiguration());
      const { params, physical, properties, result } = simulation;
      lastSimulation = simulation;
      lastSuccessfulConfiguration = simulation.config;
      const saved = S.save(simulation.config);
      currentParams = params;
      currentPhysical = physical;
      currentSpacetime = properties.spacetime;
      scheduleConvergence(simulation);
      renderGeometry();
      renderRun();
      showStatus((copy) => [copy.simulationReady, copy.stopReasons[result.stopReason] || result.stopReason,
        ...(saved ? [] : [copy.threeD.storageError])].join(" "));
    } catch (error) {
      lastSimulation = null;
      renderRun();
      showError(error);
    }
  }

  function drawCircle(context, centerX, centerY, radius, style) {
    if (!(radius > 0)) return;
    context.save();
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    Object.assign(context, style);
    if (style.fillStyle) context.fill();
    if (style.strokeStyle) context.stroke();
    context.restore();
  }

  // Without properties, that is without a valid geometry, only the axes.
  function renderVisualization(simulation, properties) {
    const canvas = elements.canvas;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const points = simulation?.result.points || [];
    const radii = points.map((state) => state[1]).filter((value) => Number.isFinite(value));
    const referenceRadius = Math.max(
      4,
      properties?.outerStaticLimit || 0,
      properties?.outer || 0,
      ...radii
    );
    const scale = Math.min(width, height) * 0.43 / referenceRadius;

    context.clearRect(0, 0, width, height);
    context.fillStyle = "#080b10";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "rgba(155, 183, 212, 0.12)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(0, centerY);
    context.lineTo(width, centerY);
    context.moveTo(centerX, 0);
    context.lineTo(centerX, height);
    context.stroke();

    if (properties?.hasHorizon && properties.outerStaticLimit > properties.outer) {
      drawCircle(context, centerX, centerY, properties.outerStaticLimit * scale, {
        fillStyle: "rgba(212, 180, 131, 0.12)", strokeStyle: "rgba(212, 180, 131, 0.55)", lineWidth: 2
      });
    }
    if (properties?.hasHorizon) {
      drawCircle(context, centerX, centerY, properties.outer * scale, {
        fillStyle: "rgba(8, 10, 14, 0.96)", strokeStyle: "#d4b483", lineWidth: 3
      });
      context.setLineDash([7, 7]);
      drawCircle(context, centerX, centerY, properties.inner * scale, {
        strokeStyle: "rgba(155, 183, 212, 0.7)", lineWidth: 2
      });
      context.setLineDash([]);
    } else if (properties) {
      drawCircle(context, centerX, centerY, 5, { fillStyle: "#d4b483" });
    }

    if (points.length > 1) {
      context.strokeStyle = "#9bb7d4";
      context.lineWidth = 3;
      context.beginPath();
      points.forEach((state, index) => {
        const x = centerX + state[1] * Math.cos(state[3]) * scale;
        const y = centerY - state[1] * Math.sin(state[3]) * scale;
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.stroke();

      const first = points[0];
      drawCircle(context, centerX + first[1] * Math.cos(first[3]) * scale,
        centerY - first[1] * Math.sin(first[3]) * scale, 6, { fillStyle: "#e8e3d8" });
      const last = points[points.length - 1];
      const previous = points[points.length - 2];
      const lastX = centerX + last[1] * Math.cos(last[3]) * scale;
      const lastY = centerY - last[1] * Math.sin(last[3]) * scale;
      const previousX = centerX + previous[1] * Math.cos(previous[3]) * scale;
      const previousY = centerY - previous[1] * Math.sin(previous[3]) * scale;
      const angle = Math.atan2(lastY - previousY, lastX - previousX);
      context.fillStyle = "#9bb7d4";
      context.beginPath();
      context.moveTo(lastX, lastY);
      context.lineTo(lastX - 13 * Math.cos(angle - 0.45), lastY - 13 * Math.sin(angle - 0.45));
      context.lineTo(lastX - 13 * Math.cos(angle + 0.45), lastY - 13 * Math.sin(angle + 0.45));
      context.closePath();
      context.fill();
    }
    renderLegend(properties, points.length > 1);
  }

  function renderLegend(properties, hasTrajectory) {
    const copy = content();
    const items = hasTrajectory
      ? [["trajectory", copy.trajectory], ["initial", copy.initialPoint]] : [];
    if (properties?.hasHorizon) {
      items.push(["outer-horizon", copy.outerEventHorizon]);
      if (properties.inner > 1e-6) items.push(["inner-horizon", copy.innerEventHorizon]);
      if (properties.outerStaticLimit > properties.outer) items.push(["ergoregion", copy.ergoregion]);
    }
    elements.legend.innerHTML = items.map(([className, label]) =>
      `<span><i class="legend-swatch ${className}"></i>${label}</span>`).join("");
  }

  // Shadow contour alpha(beta) seen by a distant observer at the chosen
  // inclination (P.shadowContour), in the palette of the geodesic plot.
  function renderShadow(params) {
    if (!elements.shadowCanvas) return;
    const copy = content().shadowPanel || {};
    const inclination = numberValue(elements.inclination);
    elements.inclinationValue.textContent = `${inclination}°`;
    let contour = null;
    let failure = null;
    if (params) {
      try {
        // The readout shows four decimals and takes the height from the
        // highest sample: 256 of them miss the top by 2e-4 M.
        contour = P.shadowContour(params, inclination * Math.PI / 180, 2049);
      } catch (error) {
        failure = localizedError(error);
      }
    }
    shownShadowContour = contour;
    drawShadow();

    const legend = [["schwarzschild-shadow", copy.schwarzschild]];
    if (contour) legend.unshift(["shadow-edge", copy.edge]);
    elements.shadowLegend.innerHTML = legend.map(([className, label]) =>
      `<span><i class="legend-swatch ${className}"></i>${label}</span>`).join("");
    if (!params) {
      elements.shadowReadout.innerHTML = "";
      return;
    }
    if (!contour) {
      elements.shadowReadout.innerHTML = `<div><dd>${failure || copy.noShadow}</dd></div>`;
      return;
    }
    // Round-off can leave the center shift of a symmetric shadow at ~1e-16.
    const value = (number) => formatNumber(Math.abs(number) < 1e-9 ? 0 : number, 4);
    const alphas = contour.points.map((point) => point.alpha);
    const alphaMin = Math.min(...alphas);
    const alphaMax = Math.max(...alphas);
    const betaMax = Math.max(...contour.points.map((point) => point.beta));
    const rows = [
      [copy.horizontalRange, `[${value(alphaMin)}, ${value(alphaMax)}] M`],
      [copy.height, `${value(2 * betaMax)} M`],
      [copy.centerShift, `${value((alphaMin + alphaMax) / 2)} M`],
      [copy.photonOrbits, contour.rpMin === contour.rpMax
        ? `${value(contour.rpMin)} M` : `[${value(contour.rpMin)}, ${value(contour.rpMax)}] M`]
    ];
    elements.shadowReadout.innerHTML = rows.map(([label, text]) =>
      `<div><dt>${label}</dt><dd>${text}</dd></div>`).join("");
  }

  // Draws the last computed contour at the canvas's displayed size and pixel
  // ratio, in CSS pixels, so the labels keep a readable size on a phone. A
  // canvas without a layout box is skipped: the ResizeObserver in bindEvents
  // draws it once it is displayed.
  function drawShadow() {
    const canvas = elements.shadowCanvas;
    const width = canvas.getBoundingClientRect().width;
    if (!(width > 0)) return;
    const height = width * shadowAspect;
    const ratio = window.devicePixelRatio || 1;
    const bufferWidth = Math.round(width * ratio);
    const bufferHeight = Math.round(height * ratio);
    // Assigning the size reallocates and clears the buffer, so only on change.
    if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
      canvas.width = bufferWidth;
      canvas.height = bufferHeight;
    }
    const context = canvas.getContext("2d");
    context.setTransform(bufferWidth / width, 0, 0, bufferHeight / height, 0, 0);
    const contour = shownShadowContour;
    const fontSize = Math.min(16, Math.max(12, width / 62));
    // Bands along the edges hold the tick labels and axis titles, so no text
    // is drawn over the shadow or the reference circle.
    const band = 2 * fontSize;
    const centerX = width / 2;
    const centerY = height / 2;
    const schwarzschildRadius = 3 * Math.sqrt(3);
    const radius = Math.max(schwarzschildRadius,
      ...(contour ? contour.points.flatMap((point) => [Math.abs(point.alpha), Math.abs(point.beta)]) : []));
    const scale = Math.min(width / 2 - 1.5 * band, height / 2 - band) / (1.06 * radius);
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#080b10";
    context.fillRect(0, 0, width, height);
    if (contour) {
      context.beginPath();
      contour.points.forEach(({ alpha, beta }, index) => {
        const x = centerX + alpha * scale;
        const y = centerY - beta * scale;
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.closePath();
      context.fillStyle = "#000";
      context.fill();
      context.strokeStyle = "#d4b483";
      context.lineWidth = 2.5;
      context.stroke();
    }
    // The reference circle, axes and labels go on top, so they stay visible
    // across the shadow.
    context.setLineDash([6, 5]);
    drawCircle(context, centerX, centerY, schwarzschildRadius * scale, {
      strokeStyle: "rgba(155, 183, 212, 0.7)", lineWidth: 1.5
    });
    context.setLineDash([]);
    context.strokeStyle = "rgba(155, 183, 212, 0.2)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(0, centerY);
    context.lineTo(width, centerY);
    context.moveTo(centerX, 0);
    context.lineTo(centerX, height);
    context.stroke();
    // Ticks every 2 M (4 M when they would crowd): short marks on the axes,
    // numbers in the bottom and left bands.
    const tickStep = scale < fontSize ? 4 : 2;
    const ticks = (halfSpan) => {
      const last = tickStep * Math.floor(halfSpan / scale / tickStep);
      const values = [];
      for (let tick = -last; tick <= last; tick += tickStep) if (tick !== 0) values.push(tick);
      return values;
    };
    const alphaTicks = ticks(width / 2 - band);
    const betaTicks = ticks(height / 2 - band);
    context.strokeStyle = "rgba(155, 183, 212, 0.45)";
    context.beginPath();
    alphaTicks.forEach((tick) => {
      context.moveTo(centerX + tick * scale, centerY - 3);
      context.lineTo(centerX + tick * scale, centerY + 3);
    });
    betaTicks.forEach((tick) => {
      context.moveTo(centerX - 3, centerY - tick * scale);
      context.lineTo(centerX + 3, centerY - tick * scale);
    });
    context.stroke();
    context.fillStyle = "rgba(232, 227, 216, 0.6)";
    context.font = `${fontSize}px sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "bottom";
    alphaTicks.forEach((tick) => context.fillText(String(tick), centerX + tick * scale, height - 0.4 * fontSize));
    context.textAlign = "left";
    context.textBaseline = "middle";
    betaTicks.forEach((tick) => context.fillText(String(tick), 0.5 * fontSize, centerY - tick * scale));
    context.textAlign = "right";
    context.textBaseline = "bottom";
    context.fillText("α / M", width - 0.5 * fontSize, centerY - 0.4 * fontSize);
    context.textAlign = "left";
    context.textBaseline = "top";
    context.fillText("β / M", centerX + 0.5 * fontSize, 0.4 * fontSize);
  }

  function renderNumericalChecks(simulation) {
    const copy = content();
    const checks = simulation?.result.checks;
    const stop = simulation?.result.stopReason;
    const momentumValue = checks
      ? checks.angularMomentumIsZero
        ? `N/A (|ΔL_z| = ${formatNumber(checks.absoluteAngularMomentumChange)})`
        : formatNumber(checks.relativeAngularMomentumChange)
      : "—";
    const rows = [
      [copy.normalizationError, checks ? formatNumber(checks.normalizationError) : "—"],
      [copy.energyChange, checks ? formatNumber(checks.relativeEnergyChange) : "—"],
      [copy.momentumChange, momentumValue],
      [copy.thetaDrift, checks ? formatNumber(checks.thetaDrift) : "—"],
      [copy.stopReason, stop ? copy.stopReasons[stop] || stop : "—"],
      ...convergenceRows(simulation)
    ];
    elements.checks.innerHTML = rows.map(([label, value]) =>
      `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("");
    renderConvergenceDetail(simulation);
  }

  // Repeats the trajectory at 2h and 4h in two idle callbacks, so no single
  // task blocks the page for long (up to ~0.3 s in node on the longest
  // preset), and keeps the estimate only while that trajectory is shown.
  function scheduleConvergence(simulation) {
    convergence = { simulation, estimate: null, failed: false };
    const { params, initialState, result } = simulation;
    const later = (task) => ("requestIdleCallback" in window
      ? window.requestIdleCallback(task, { timeout: 1500 })
      : window.setTimeout(task, 0));
    const shown = () => lastSimulation === simulation;
    const finish = (estimate) => {
      convergence = { simulation, estimate, failed: !estimate };
      renderNumericalChecks(lastSimulation);
    };
    later(() => {
      if (!shown()) return;
      let at2h;
      try {
        at2h = P.integrateCoarser(params, initialState, result, 2);
      } catch (_) {
        finish(null);
        return;
      }
      later(() => {
        if (!shown()) return;
        try {
          const at4h = P.integrateCoarser(params, initialState, result, 4);
          finish(P.convergenceEstimate(params, initialState, result, [at2h, at4h]));
        } catch (_) {
          finish(null);
        }
      });
    });
  }

  function convergenceFor(simulation) {
    return simulation && convergence?.simulation === simulation ? convergence : null;
  }

  function convergenceRows(simulation) {
    const copy = content().convergence;
    const state = convergenceFor(simulation);
    const labels = [copy.order, copy.error, copy.interval];
    if (!simulation) return labels.map((label) => [label, "—"]);
    if (!state || (!state.estimate && !state.failed)) return labels.map((label) => [label, copy.pending]);
    const { estimate } = state;
    if (!estimate) return labels.map((label) => [label, copy.unavailable]);
    const order = estimate.status === "roundOff" ? "N/A" : formatNumber(estimate.order, 2);
    const error = estimate.status === "reliable"
      ? `≈ ${formatNumber(estimate.errorEstimate)} M`
      : estimate.status === "roundOff"
        ? `≲ ${formatNumber(estimate.errorEstimate)} M (${copy.upperBound})`
        : "—";
    const interval = `Δλ = ${formatNumber(estimate.comparedLambda)} (${estimate.samples} ${copy.points})`;
    return [[labels[0], order], [labels[1], error], [labels[2], interval]];
  }

  function renderConvergenceDetail(simulation) {
    if (!elements.convergenceDetail) return;
    const copy = content().convergence;
    const estimate = convergenceFor(simulation)?.estimate;
    if (!estimate) {
      elements.convergenceDetail.innerHTML = "";
      return;
    }
    const note = estimate.reason ? `<p>${copy.reasons[estimate.reason]}</p>` : "";
    // d1 belongs to step h, d2 to step 2h; the plot only means something when
    // the estimate is reliable.
    const plot = estimate.status === "reliable"
      ? convergencePlot(
        estimate.differences.map((value, index) => ({ step: estimate.steps[index], value })),
        { title: copy.chartTitle, desc: copy.chartDesc, yLabel: copy.differenceAxis }
      )
      : "";
    elements.convergenceDetail.innerHTML = note + plot;
  }

  function formatMatrix(matrix) {
    return matrix.map((row) => `[ ${row.map((value) => formatNumber(value, 8).padStart(13)).join("  ")} ]`).join("\n");
  }

  function renderCalculationDetails(simulation) {
    if (!simulation) {
      [elements.initialMetric, elements.inverseMetric, elements.initialVector, elements.integrationParameters,
        elements.firstRk4Step, elements.christoffel].forEach((panel) => { panel.textContent = "—"; });
      return;
    }
    const { params, initialState, result } = simulation;
    const g = P.metric(params, initialState[1], initialState[2]);
    const inverse = P.inverseMetric(g);
    const constants = P.conservedQuantities(params, initialState);
    const vector = initialState.slice(4);
    const copy = content();
    elements.initialMetric.textContent = formatMatrix(g);
    elements.inverseMetric.textContent = formatMatrix(inverse);
    elements.initialVector.textContent = [
      `v^μ = [${vector.map((value) => formatNumber(value, 10)).join(", ")}]`,
      `E = ${formatNumber(constants.energy, 10)}`,
      `L_z = ${formatNumber(constants.angularMomentum, 10)}`,
      `g_μν v^μ v^ν = ${formatNumber(constants.normalization, 12)}`
    ].join("\n");
    elements.integrationParameters.textContent = [
      `${copy.calculationCoordinates} = (t, r, θ, φ)`,
      `${copy.calculationState} = (t, r, θ, φ, v^t, v^r, v^θ, v^φ)`,
      `${copy.calculationIntegrator} = RK4`,
      `${copy.calculationStep} = ${result.settings.step}`,
      `${copy.calculationMaximumInterval} = ${result.settings.maxLambda}`,
      `${copy.calculationCompletedInterval} = ${formatNumber(result.lambda)}`,
      `${copy.calculationStoredPoints} = ${result.points.length}`
    ].join("\n");
    const stages = P.rk4Stages(params, initialState, result.settings.step);
    const vectorText = (values) => `[${values.map((value) => formatNumber(value, 8)).join(", ")}]`;
    elements.firstRk4Step.textContent = [
      `h = ${result.settings.step}`,
      `Y₀ = ${vectorText(initialState)}`,
      `k₁ = F(Y₀) = ${vectorText(stages.k1)}`,
      `k₂ = F(Y₀ + h k₁/2) = ${vectorText(stages.k2)}`,
      `k₃ = F(Y₀ + h k₂/2) = ${vectorText(stages.k3)}`,
      `k₄ = F(Y₀ + h k₃) = ${vectorText(stages.k4)}`,
      `Y₁ = Y₀ + h/6 (k₁ + 2k₂ + 2k₃ + k₄) = ${vectorText(stages.next)}`
    ].join("\n");
    elements.christoffel.textContent = P.nonzeroChristoffelAt(
      params, initialState[1], initialState[2]
    ).map((entry) => `${entry.label} = ${formatNumber(entry.value, 10)}`).join("\n");
  }

  function formatValidationNumber(value) {
    if (!Number.isFinite(value)) return "N/A";
    if (value === 0) return "0";
    const magnitude = Math.abs(value);
    if (magnitude < 1e-4 || magnitude >= 1e5) return value.toExponential(3);
    return Number(value.toPrecision(9)).toString();
  }

  function validationCell(label, value, className = "") {
    return `<div class="validation-cell ${className}" role="cell"><span class="validation-cell-label">${label}</span>${value}</div>`;
  }

  function validationRow(name, reference, computed, error, passed) {
    const copy = content().validation;
    const status = passed ? copy.pass : copy.fail;
    return `<div class="validation-row" role="row">
      ${validationCell(copy.checkColumn, `<strong>${name}</strong>`, "validation-check")}
      ${validationCell(copy.referenceColumn, reference)}
      ${validationCell(copy.computedColumn, computed)}
      ${validationCell(copy.errorColumn, error)}
      ${validationCell(copy.statusColumn, `<span class="validation-badge ${passed ? "pass" : "fail"}">${status}</span>`)}
    </div>`;
  }

  function validationTable(rows) {
    const copy = content().validation;
    const header = `<div class="validation-row validation-table-header" role="row">
      <div role="columnheader">${copy.checkColumn}</div>
      <div role="columnheader">${copy.referenceColumn}</div>
      <div role="columnheader">${copy.computedColumn}</div>
      <div role="columnheader">${copy.errorColumn}</div>
      <div role="columnheader">${copy.statusColumn}</div>
    </div>`;
    return `<div class="validation-table" role="table">${header}${rows.join("")}</div>`;
  }

  let convergencePlotCount = 0;

  // Log-log plot of a quantity against the step, with the slope-4 line a
  // fourth-order method follows, drawn through the finest point. The caption
  // says which line is which, since the points of a converging run lie on the
  // reference line, and lists the values, which are also in each point's
  // tooltip, so the plot is not the only way to read them.
  function convergencePlot(points, { title, desc, yLabel }) {
    const copy = content().convergence;
    convergencePlotCount += 1;
    const id = `convergence-plot-${convergencePlotCount}`;
    const width = 320;
    const height = 200;
    const margin = { left: 52, right: 14, top: 12, bottom: 40 };
    const xs = points.map((point) => Math.log10(point.step));
    const ys = points.map((point) => Math.log10(point.value));
    const finest = xs.indexOf(Math.min(...xs));
    const reference = (x) => ys[finest] + 4 * (x - xs[finest]);
    const xMin = Math.min(...xs) - 0.12;
    const xMax = Math.max(...xs) + 0.12;
    const yMin = Math.floor(Math.min(...ys, reference(xMin)));
    const yMax = Math.ceil(Math.max(...ys, reference(xMax)));
    const px = (x) => margin.left + (x - xMin) / (xMax - xMin) * (width - margin.left - margin.right);
    const py = (y) => height - margin.bottom - (y - yMin) / (yMax - yMin) * (height - margin.top - margin.bottom);
    const decades = [];
    for (let y = yMin; y <= yMax; y += 1) decades.push(y);
    const grid = decades.map((y) => `<line class="cp-grid" x1="${margin.left}" x2="${width - margin.right}" y1="${py(y)}" y2="${py(y)}"/>
      <text class="cp-axis-text" x="${margin.left - 6}" y="${py(y) + 4}" text-anchor="end">10<tspan dy="-5" font-size="8">${y}</tspan></text>`).join("");
    const ticks = points.map((point, index) => `<text class="cp-axis-text" x="${px(xs[index])}" y="${height - margin.bottom + 15}" text-anchor="middle">${formatNumber(point.step)}</text>`).join("");
    const order = xs.map((x, index) => index).sort((a, b) => xs[a] - xs[b]);
    const line = order.map((index, position) => `${position ? "L" : "M"}${px(xs[index])},${py(ys[index])}`).join(" ");
    const marks = points.map((point, index) => `<g><title>h = ${formatNumber(point.step)}: ${formatNumber(point.value)} M</title>
      <circle class="cp-hit" cx="${px(xs[index])}" cy="${py(ys[index])}" r="10"/>
      <circle class="cp-point" cx="${px(xs[index])}" cy="${py(ys[index])}" r="4"/></g>`).join("");
    const caption = points.map((point) => `h = ${formatNumber(point.step)}: ${formatNumber(point.value)} M`).join(" · ");
    return `<figure class="convergence-plot">
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-title ${id}-desc">
        <title id="${id}-title">${title}</title>
        <desc id="${id}-desc">${desc}</desc>
        ${grid}${ticks}
        <line class="cp-reference" x1="${px(xMin)}" y1="${py(reference(xMin))}" x2="${px(xMax)}" y2="${py(reference(xMax))}"/>
        <text class="cp-reference-label" x="${px((xMin + xMax) / 2) + 6}" y="${py(reference((xMin + xMax) / 2)) + 18}">${copy.slope}</text>
        <path class="cp-series" d="${line}"/>
        ${marks}
        <text class="cp-axis-text" x="${(margin.left + width - margin.right) / 2}" y="${height - 6}" text-anchor="middle">${copy.stepAxis}</text>
        <text class="cp-axis-text" transform="translate(12 ${(margin.top + height - margin.bottom) / 2}) rotate(-90)" text-anchor="middle">${yLabel}</text>
      </svg>
      <figcaption><span class="cp-legend">${copy.legend}</span>${title}: ${caption}</figcaption>
    </figure>`;
  }

  // Language-independent part of the code comparison; the cell text is in
  // content.js under codeComparison.rows, keyed by the same ids. `metrics`
  // holds numbers published by each code's authors, copied as written, with
  // the exact place in the source; their quantity and conditions are in
  // content.js under codeComparison.metrics, keyed by metric id. This
  // simulator's numbers are measured on the page instead (ownMetrics).
  const CODE_COMPARISON = Object.freeze([
    { id: "thisCode", source: { label: "black-hole-physics.js", url: "assets/js/black-hole-physics.js" }, metrics: [] },
    { id: "einsteinpy", name: "EinsteinPy", url: "https://github.com/einsteinpy/einsteinpy",
      source: { label: "Zenodo DOI", url: "https://doi.org/10.5281/zenodo.2582387" }, metrics: [
        // EinsteinPy's Geodesic module runs the FANTASY integrator.
        { id: "fantasyCircular", value: null,
          source: { label: "Christian &amp; Chan 2021 (FANTASY)", url: "https://arxiv.org/abs/2010.02237", locator: "Sect. 5.1" } },
        { id: "fantasyOrder", value: "2, 4",
          source: { label: "Christian &amp; Chan 2021 (FANTASY)", url: "https://arxiv.org/abs/2010.02237", locator: "Sect. 5.3, Fig. 4" } }
      ] },
    { id: "gyoto", name: "GYOTO", url: "https://github.com/gyoto/Gyoto",
      source: { label: "Vincent et al. 2011", url: "https://arxiv.org/abs/1109.4769" }, metrics: [
        { id: "gyotoInvariants", value: "10<sup>−5</sup>",
          source: { label: "Aimar et al. 2023 (GYOTO 2.0)", url: "https://arxiv.org/abs/2311.18802", locator: "Sect. 3.1" } },
        { id: "gyotoImageTime", value: "~15 min",
          source: { label: "Vincent et al. 2011", url: "https://arxiv.org/abs/1109.4769", locator: "Appendix" } }
      ] },
    { id: "geokerr", name: "geokerr", url: "https://faculty.washington.edu/agol/geokerr/index.html",
      source: { label: "Dexter &amp; Agol 2009", url: "https://arxiv.org/abs/0903.0620" }, metrics: [
        { id: "geokerrDigits", value: "≥ 14",
          source: { label: "Dexter &amp; Agol 2009", url: "https://arxiv.org/abs/0903.0620", locator: "Sect. 5" } },
        { id: "geokerrSpeedup", value: "5–500×",
          source: { label: "Dexter &amp; Agol 2009", url: "https://arxiv.org/abs/0903.0620", locator: "Sect. 5" } }
      ] },
    { id: "gray2", name: "GRay2", url: "https://github.com/luxsrc/gray",
      source: { label: "Chan et al. 2018", url: "https://arxiv.org/abs/1706.07062" }, metrics: [
        { id: "gray2Order", value: "4",
          source: { label: "Chan et al. 2018", url: "https://arxiv.org/abs/1706.07062", locator: "Sect. 3.1, Figs. 4–5" } },
        { id: "gray2StepCpu", value: "66.0 ns",
          source: { label: "Chan et al. 2018", url: "https://arxiv.org/abs/1706.07062", locator: "Sect. 4, Table 2" } },
        { id: "gray2StepGpu", value: "1.15 ns",
          source: { label: "Chan et al. 2018", url: "https://arxiv.org/abs/1706.07062", locator: "Sect. 4, Table 2" } }
      ] },
    { id: "raptor", name: "RAPTOR", url: "https://github.com/tbronzwaer/raptor",
      source: { label: "Bronzwaer et al. 2018", url: "https://arxiv.org/abs/1801.10452" }, metrics: [
        { id: "raptorOrder", value: "2 (Verlet), 4 (RK4)",
          source: { label: "Bronzwaer et al. 2018", url: "https://arxiv.org/abs/1801.10452", locator: "Sect. 4.1, Fig. 3" } },
        { id: "raptorCpu", value: "10 707",
          source: { label: "Bronzwaer et al. 2018", url: "https://arxiv.org/abs/1801.10452", locator: "Sect. 4.2.2, App. B" } },
        { id: "raptorGpu", value: "104 900",
          source: { label: "Bronzwaer et al. 2018", url: "https://arxiv.org/abs/1801.10452", locator: "Sect. 4.2.2, App. B" } },
        { id: "raptorCrossCode", value: "≲ 0.6%", source: { label: "Gold et al. 2020", url: "https://doi.org/10.3847/1538-4357/ab96c6", locator: "Sect. 3.2, Table 2" } }
      ] }
  ]);
  // Read by the tests, which check every metric's source and copy.
  window.BlackHoleCodeComparison = CODE_COMPARISON;

  // RK4 steps per second on this device (shown as time per step) for a fixed Kerr–Newman photon run
  // of 2000 steps, after one warm-up run so the integrator is compiled. Each
  // step includes the invariant checks integrateGeodesic always makes.
  let stepRate = null;

  function measureStepRate() {
    const params = { M: 1, a: 0.7, q: 0.2 };
    const state = P.initialStateFromConstants(params, {
      radius: 20, energy: 1, angularMomentum: 7, massive: false, radialDirection: "ingoing"
    });
    const settings = { step: 0.01, maxLambda: 20, maxSteps: 2000, sampleEvery: 2000 };
    P.integrateGeodesic(params, state, settings);
    const start = performance.now();
    const result = P.integrateGeodesic(params, state, settings);
    const seconds = (performance.now() - start) / 1000;
    return seconds > 0 ? Math.round(result.lambda / settings.step) / seconds : null;
  }

  // This simulator's numbers, measured on the page: from the scientific
  // validation once it has run, and the step rate on this device.
  function ownMetrics() {
    const benchmark = (id) => validationResult?.geodesicCases.find((entry) => entry.id === id);
    const measured = (entry, id) => entry?.measurements.find((measurement) => measurement.id === id)?.computed;
    const infall = benchmark("radialInfall");
    const inclined = benchmark("kerrNewmanInclined");
    return [
      { id: "ownOrder", value: measured(infall, "convergenceOrderFine"), digits: 3, where: "#scientific-validation" },
      { id: "ownAnalyticError", value: measured(infall, "analyticalRadius"), where: "#scientific-validation" },
      { id: "ownEnergyDrift", value: measured(inclined, "relativeEnergy"), where: "#scientific-validation" },
      { id: "ownCarterDrift", value: measured(inclined, "carterConstant"), where: "#scientific-validation" },
      { id: "ownStepTime", value: stepRate === null ? null : 1e6 / stepRate, digits: 1, unit: "µs" }
    ];
  }

  function renderCodeMetrics() {
    const copy = content().codeComparison;
    if (!elements?.codeMetrics || !copy?.metricsColumns) return;
    const columns = copy.metricsColumns;
    const header = `<div class="validation-row validation-table-header" role="row">
      ${["code", "quantity", "value", "conditions", "source"].map((key) => `<div role="columnheader">${columns[key]}</div>`).join("")}
    </div>`;
    const row = (name, metricId, value, source) => `<div class="validation-row" role="row">
      ${validationCell(columns.code, `<strong>${name}</strong>`, "validation-check")}
      ${validationCell(columns.quantity, `<span>${copy.metrics[metricId].quantity}</span>`)}
      ${validationCell(columns.value, `<span>${value}</span>`)}
      ${validationCell(columns.conditions, `<span>${copy.metrics[metricId].conditions}</span>`)}
      ${validationCell(columns.source, `<span>${source}</span>`)}
    </div>`;
    const own = ownMetrics().map((metric) => row(
      copy.rows.thisCode.name,
      metric.id,
      metric.value === undefined || metric.value === null
        ? copy.measuring
        : `${formatNumber(metric.value, metric.digits ?? 6)}${metric.unit ? ` ${metric.unit}` : ""}`,
      metric.where ? `<a href="${metric.where}">${copy.measuredHere}</a>` : copy.measuredOnDevice
    ));
    const published = CODE_COMPARISON.flatMap((code) => code.metrics.map((metric) => row(
      code.name,
      metric.id,
      copy.metrics[metric.id].value ?? metric.value,
      externalLink(metric.source.url, `${metric.source.label}, ${metric.source.locator}`)
    )));
    elements.codeMetrics.innerHTML = `<div class="validation-table" role="table" aria-label="${copy.metricsTitle}">${header}${own.join("")}${published.join("")}</div>`;
  }

  const externalLink = (url, label) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

  function renderCodeComparison() {
    const copy = content().codeComparison;
    if (!elements?.codeComparison || !copy) return;
    const { columns } = copy;
    const textColumns = ["integration", "coordinates", "shadow", "kerrNewman"];
    const header = `<div class="validation-row validation-table-header" role="row">
      ${["code", ...textColumns].map((key) => `<div role="columnheader">${columns[key]}</div>`).join("")}
    </div>`;
    const rows = CODE_COMPARISON.map((code) => {
      const text = copy.rows[code.id];
      const name = code.url ? externalLink(code.url, code.name) : text.name;
      return `<div class="validation-row" role="row">
        ${validationCell(columns.code, `<div><strong>${name}</strong><br><span class="muted">${text.meta}</span><br>${externalLink(code.source.url, code.source.label)}</div>`, "validation-check")}
        ${textColumns.map((key) => validationCell(columns[key], `<span>${text[key]}</span>`)).join("")}
      </div>`;
    });
    elements.codeComparison.innerHTML = `<div class="validation-table" role="table" aria-label="${copy.tableLabel}">${header}${rows.join("")}</div>`;
  }

  function scientificValue(value, unit = "") {
    return `${formatValidationNumber(value)}${unit ? ` ${unit}` : ""}`;
  }

  function renderScientificValidation() {
    if (!elements?.validationStatus || !elements.validationResults) return;
    const copy = content().validation || {};
    if (validationError) {
      elements.validationStatus.className = "validation-status failed";
      elements.validationStatus.textContent = copy.unavailable || "Validation unavailable.";
      elements.validationResults.hidden = true;
      return;
    }
    if (!validationResult) {
      elements.validationStatus.className = "validation-status running";
      elements.validationStatus.innerHTML = `<span class="validation-spinner" aria-hidden="true"></span><span>${content().validationRunning || "Running validation…"}</span>`;
      elements.validationResults.hidden = true;
      return;
    }

    const result = validationResult;
    elements.validationStatus.className = `validation-status ${result.passed ? "passed" : "failed"}`;
    elements.validationStatus.innerHTML = `<span class="validation-badge ${result.passed ? "pass" : "fail"}">${result.passed ? copy.pass : copy.fail}</span><span>${result.passed ? copy.overallPass : copy.overallFail}</span>`;

    const analyticalRow = (entry) => validationRow(
      copy.benchmarks[entry.id],
      scientificValue(entry.reference, entry.unit),
      scientificValue(entry.computed, entry.unit),
      `${scientificValue(entry.error)}; ${copy.tolerance} ≤ ${scientificValue(entry.tolerance)}`,
      entry.passed
    );
    const analyticalRows = result.analyticalCases.map(analyticalRow);
    const shadowRows = result.shadowCases.map(analyticalRow);
    const familyRows = result.familyCases.map((entry) => validationRow(
      copy.benchmarks[entry.id],
      spacetimeDisplayName(entry.reference),
      spacetimeDisplayName(entry.computed),
      copy.exactMatch,
      entry.passed
    ));
    const tensorRows = result.tensorCases.map((entry) => validationRow(
      copy.benchmarks[entry.id],
      scientificValue(entry.reference),
      scientificValue(entry.computed),
      `${scientificValue(entry.error)}; ${copy.tolerance} ≤ ${scientificValue(entry.tolerance)}`,
      entry.passed
    ));
    const geodesicGroups = result.geodesicCases.map((benchmark) => {
      const rows = benchmark.measurements.map((entry) => validationRow(
        copy.measurements[entry.id],
        scientificValue(entry.reference),
        scientificValue(entry.computed),
        `${scientificValue(entry.error)}; ${copy.tolerance} ≤ ${scientificValue(entry.tolerance)}`,
        entry.passed
      ));
      const note = copy.geodesicNotes?.[benchmark.id];
      const intervalState = benchmark.completed ? copy.completedInterval : copy.incompleteInterval;
      return `<article class="validation-geodesic">
        <div class="validation-geodesic-heading">
          <div><h4>${copy.benchmarks[benchmark.id]}</h4>${note ? `<p>${note}</p>` : ""}</div>
          <p class="validation-metadata">Δλ = ${formatValidationNumber(benchmark.maxLambda)} · h = ${formatValidationNumber(benchmark.step)} · ${intervalState}</p>
        </div>
        ${validationTable(rows)}
        ${benchmark.convergence ? convergencePlot(
          benchmark.convergence.map(({ step, error }) => ({ step, value: error })),
          { title: content().convergence.validationChartTitle, desc: content().convergence.validationChartDesc, yLabel: content().convergence.errorAxis }
        ) : ""}
      </article>`;
    }).join("");
    const lensingRows = result.lensingCases.map((entry) => validationRow(
      copy.benchmarks[entry.id],
      scientificValue(entry.weakFieldReference, "°"),
      entry.deflection === null ? "N/A" : scientificValue(entry.deflection, "°"),
      `${scientificValue(entry.relativeError)}; ${copy.tolerance} ≤ ${scientificValue(entry.tolerance)}`,
      entry.passed
    ));

    elements.validationResults.innerHTML = `
      <section class="validation-group"><h3>${copy.analyticalTitle}</h3>${validationTable(analyticalRows)}</section>
      <section class="validation-group"><h3>${copy.familyTitle}</h3>${validationTable(familyRows)}</section>
      <section class="validation-group"><h3>${copy.tensorTitle}</h3><p>${copy.tensorPoint}</p>${validationTable(tensorRows)}</section>
      <section class="validation-group"><h3>${copy.geodesicTitle}</h3>${geodesicGroups}</section>
      <section class="validation-group"><h3>${copy.lensingTitle}</h3><p>${copy.lensingNote}</p>${validationTable(lensingRows)}</section>
      <section class="validation-group"><h3>${copy.shadowTitle}</h3><p>${copy.shadowNote}</p>${validationTable(shadowRows)}</section>`;
    elements.validationResults.hidden = false;
  }

  function scheduleScientificValidation() {
    if (!elements.validationResults || validationPromise) return;
    renderScientificValidation();
    validationPromise = new Promise((resolve) => {
      const run = () => {
        try {
          validationResult = P.runScientificValidation();
        } catch (error) {
          validationError = error;
        }
        renderScientificValidation();
        renderCodeMetrics();
        resolve(validationResult);
        // Measured after the validation so the two do not compete for the CPU.
        const measure = () => {
          stepRate = measureStepRate();
          renderCodeMetrics();
        };
        if ("requestIdleCallback" in window) window.requestIdleCallback(measure, { timeout: 2000 });
        else window.setTimeout(measure, 0);
      };
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(run, { timeout: 800 });
      } else {
        window.setTimeout(run, 0);
      }
    });
  }

  function bindEvents() {
    document.querySelectorAll("[data-unit-mode]").forEach((button) => {
      button.addEventListener("click", () => setUnitMode(button.dataset.unitMode));
    });
    [elements.mass, elements.charge, elements.angularMomentum].forEach((input) => {
      input.addEventListener("input", () => {
        markConfigurationCustom();
        updateGeometry({ preserveTrajectory: false, quiet: false });
      });
    });
    elements.preset.addEventListener("change", () => applyPreset(elements.preset.value));
    elements.object.addEventListener("change", () => {
      markConfigurationCustom();
      updateImpactParameter();
      markTrajectoryStale();
    });
    [elements.energy, elements.lz].forEach((input) => input.addEventListener("input", () => {
      markConfigurationCustom();
      updateImpactParameter();
      markTrajectoryStale();
    }));
    elements.radius.addEventListener("input", () => {
      markConfigurationCustom();
      markTrajectoryStale();
    });
    elements.direction.addEventListener("change", () => {
      markConfigurationCustom();
      markTrajectoryStale();
    });
    elements.inclination.addEventListener("input", () => renderShadow(currentParams));
    elements.calculationLink?.addEventListener("click", () => {
      elements.calculationPanel.open = true;
    });
    elements.form.addEventListener("submit", runSimulation);
    elements.form.addEventListener("invalid", (event) => {
      const details = event.target.closest("details");
      if (details) details.open = true;
    }, true);
    document.querySelector("[data-open-3d]").addEventListener("click", (event) => {
      if (!elements.form.reportValidity()) { event.preventDefault(); return; }
      try {
        const config = readConfiguration();
        const comparable = (value) => value ? JSON.stringify({ physical: value.physical, initial: value.initial, maxLambda: value.maxLambda }) : "";
        const autoRun = comparable(config) === comparable(lastSuccessfulConfiguration);
        if (S.transferTo3D(config, autoRun)) return;
        event.preventDefault();
        const link = document.createElement("a");
        link.href = "black-hole-simulator-3d.html?manual=1";
        showStatus((copy) => {
          link.textContent = copy.threeD.openManual;
          return [`${copy.threeD.storageError} `, link];
        });
        link.focus();
      } catch (error) {
        event.preventDefault();
        showError(error);
        elements.status.scrollIntoView({ block: "nearest" });
      }
    });
    // Redraw the shadow, without recomputing it, when its displayed width or
    // the screen's pixel ratio changes; the observer also draws the first
    // frame once the canvas has a layout box.
    let shadowFrame = 0;
    const scheduleShadowDraw = () => {
      cancelAnimationFrame(shadowFrame);
      shadowFrame = requestAnimationFrame(drawShadow);
    };
    new ResizeObserver(scheduleShadowDraw).observe(elements.shadowCanvas.parentElement);
    const watchPixelRatio = () => window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
      .addEventListener("change", () => { scheduleShadowDraw(); watchPixelRatio(); }, { once: true });
    watchPixelRatio();
    window.addEventListener("resize", () => {
      if (currentParams) {
        renderVisualization(lastSimulation, currentParams,
          P.geometryProperties(currentParams, currentSpacetime));
      }
    });
  }

  function initialize() {
    if (!document.querySelector("[data-simulator-form]")) return;
    cacheElements();
    language = document.documentElement.lang || "it";
    renderLists();
    renderCodeComparison();
    renderCodeMetrics();
    fillForm(S.presetConfiguration(activePreset, unitMode));
    updateUnitLabels();
    bindEvents();
    initialized = true;
    updateGeometry({ preserveTrajectory: false, quiet: true });
    const stored = S.load();
    if (stored.config) {
      lastSuccessfulConfiguration = stored.config;
      unitMode = stored.config.unitMode;
      fillForm(stored.config);
      setUnitMode(unitMode);
      runSimulation(null, stored.config);
    } else if (stored.error) {
      showStatus((copy) => copy.threeD.storageError);
    }
    scheduleScientificValidation();
  }

  window.updateBlackHoleSimulatorLanguage = function (nextLanguage) {
    language = nextLanguage;
    renderLists();
    if (!initialized) return;
    renderScientificValidation();
    renderCodeComparison();
    renderCodeMetrics();
    updateUnitLabels();
    renderConfigurationState();
    renderGeometry();
    renderRun();
    showStatus(statusMessage);
  };

  document.addEventListener("DOMContentLoaded", initialize);
}());
