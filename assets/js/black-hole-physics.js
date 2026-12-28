/*
 * Kerr-Newman geodesics in Boyer-Lindquist coordinates, signature (-+++).
 * The numerical solver always uses M = 1 after conversion to geometrized units.
 * This file deliberately keeps tensor construction separate from the UI.
 */
(function () {
  "use strict";

  const SI = Object.freeze({
    G: 6.67430e-11,
    c: 299792458,
    epsilon0: 8.8541878128e-12,
    solarMass: 1.98847e30
  });

  const NUMERICS = Object.freeze({
    step: 0.01,
    maxLambda: 80,
    maxSteps: 12000,
    sampleEvery: 4,
    horizonMargin: 1.2e-1,
    singularityRadius: 5e-2
  });

  // Central tolerances for controlled regression checks. They are deliberately
  // looser than machine precision while remaining strict for the current RK4.
  const VALIDATION_TOLERANCES = Object.freeze({
    analyticalAbsolute: 1e-12,
    tensorResidual: 1e-12,
    christoffelSymmetry: 1e-12,
    relativeRadialDrift: 1e-8,
    normalization: 1e-10,
    relativeConservation: 1e-10,
    equatorialDrift: 1e-10,
    // RK4 at VALIDATION_INTEGRATION.infallStep (0.01) lands at 2.5e-13 (r) and
    // 1.5e-12 (t) against the radial infall closed form; a third-order method
    // reaches ~1e-9 and fails here. Re-measure this bound if that step changes.
    analyticalInfallRelative: 1e-11,
    // Observed order log2(e(2h)/e(h)) must lie within 4 ± 0.5 for RK4.
    convergenceOrder: 0.5,
    // Deliberately loose: this checks a weak-field deflection against the
    // leading-order formula -4M/b (bending toward the hole), itself only an
    // approximation (see computeLensingTable). A physical sanity bound, not
    // a numerical-precision one.
    lensingWeakFieldRelative: 0.02
  });

  const VALIDATION_INTEGRATION = Object.freeze({
    step: 0.01,
    photonMaxLambda: 10,
    massiveMaxLambda: 20,
    infallMaxLambda: 12,
    // Its own step: below h ≈ 0.005 the infall error reaches the round-off
    // floor (~3e-14) and the observed order stops measuring RK4.
    infallStep: 0.01,
    sampleEvery: 1,
    maxSteps: 4000
  });

  const zeroMatrix = () => Array.from({ length: 4 }, () => Array(4).fill(0));
  const physicsError = (code, message) => {
    const error = new Error(message);
    error.code = code;
    return error;
  };

  function physicalToGeometrized({ massSolar, chargeC, angularMomentum }) {
    const massKg = massSolar * SI.solarMass;
    const massMeters = SI.G * massKg / (SI.c * SI.c);
    const chargeMeters = Math.sqrt(SI.G / (4 * Math.PI * SI.epsilon0))
      * chargeC / (SI.c * SI.c);
    const angularMomentumMeters2 = SI.G * angularMomentum / Math.pow(SI.c, 3);
    const aMeters = angularMomentumMeters2 / massMeters;

    return {
      massKg,
      massMeters,
      chargeMeters,
      angularMomentumMeters2,
      aMeters,
      aStar: aMeters / massMeters,
      qStar: chargeMeters / massMeters
    };
  }

  function geometrizedToPhysical({ massKm, chargeKm, angularMomentumKm2 }) {
    const massMeters = massKm * 1000;
    const chargeMeters = chargeKm * 1000;
    const angularMomentumMeters2 = angularMomentumKm2 * 1e6;
    const massKg = massMeters * SI.c * SI.c / SI.G;
    const chargeC = chargeMeters * SI.c * SI.c
      / Math.sqrt(SI.G / (4 * Math.PI * SI.epsilon0));
    const angularMomentum = angularMomentumMeters2 * Math.pow(SI.c, 3) / SI.G;

    return {
      massSolar: massKg / SI.solarMass,
      massKg,
      chargeC,
      angularMomentum
    };
  }

  function angularMomentumForSpin(massSolar, aStar) {
    const massKg = massSolar * SI.solarMass;
    return aStar * SI.G * massKg * massKg / SI.c;
  }

  function dimensionlessParameters(physical) {
    const geometry = physicalToGeometrized(physical);
    if (!(geometry.massMeters > 0) || !Number.isFinite(geometry.massMeters)) {
      throw physicsError("invalidMass", "Mass must be finite and positive.");
    }
    if (![geometry.aStar, geometry.qStar].every(Number.isFinite)) {
      throw physicsError("invalidConfiguration", "Charge and angular momentum must be finite.");
    }
    return { M: 1, a: geometry.aStar, q: geometry.qStar, geometry };
  }

  function classifySpacetime(hasCharge, hasSpin) {
    if (!hasCharge && !hasSpin) return "schwarzschild";
    if (hasCharge && !hasSpin) return "reissnerNordstrom";
    if (!hasCharge && hasSpin) return "kerr";
    return "kerrNewman";
  }

  function detectSpacetime(params, tolerance = 1e-9) {
    return classifySpacetime(
      Math.abs(params.q) > tolerance,
      Math.abs(params.a) > tolerance
    );
  }

  function horizonData(params) {
    const extremality = params.M * params.M - params.a * params.a - params.q * params.q;
    if (extremality < 0) {
      return { extremality, hasHorizon: false, outer: null, inner: null };
    }
    const root = Math.sqrt(Math.max(0, extremality));
    return {
      extremality,
      hasHorizon: true,
      outer: params.M + root,
      inner: params.M - root
    };
  }

  function geometryProperties(params, spacetime = detectSpacetime(params)) {
    const horizons = horizonData(params);
    const staticDiscriminant = params.M * params.M - params.q * params.q;
    const outerStaticLimit = staticDiscriminant >= 0
      ? params.M + Math.sqrt(staticDiscriminant)
      : null;
    return {
      spacetime,
      ...horizons,
      outerStaticLimit,
      orbitInfo: horizons.hasHorizon
        ? circularOrbitInformation(params, spacetime)
        : { isco: "N/A", photon: "N/A" }
    };
  }

  // General (theta-dependent) outer static-limit radius: the ergosphere
  // boundary in Boyer-Lindquist coordinates, where g_tt = 0. This is the
  // same formula geometryProperties().outerStaticLimit uses, generalized
  // from the equatorial case (theta = pi/2, where cos(theta) = 0 drops the
  // spin term entirely) to any polar angle. At the poles (theta = 0 or pi)
  // it reduces exactly to the outer horizon radius -- the ergosphere is
  // tangent to the horizon there, a standard check used in validation.
  function outerStaticLimitAtTheta(params, theta) {
    const discriminant = params.M * params.M
      - params.a * params.a * Math.cos(theta) * Math.cos(theta)
      - params.q * params.q;
    return discriminant >= 0 ? params.M + Math.sqrt(discriminant) : null;
  }

  // Numeric ISCO / photon-sphere radii, in M-units, exposed so callers (the
  // disk geometry in particular) can place features exactly rather than by
  // display-string convention. Schwarzschild and Kerr use their standard
  // closed forms (Kerr via the Bardeen-Press-Teukolsky z1/z2 construction).
  // Reissner-Nordstrom has one too, below, up to the extremal charge, and
  // Kerr-Newman a root found by bisection, for the ISCO and the photon orbit
  // alike. Without a horizon both are null for every spacetime, as the 2D
  // panel's "N/A": Kerr with a > 1 used to get 1 M from a spin clamped to 1,
  // while a 1.1 with q 1e-6 got null.
  function iscoRadius(params, sense = "prograde", type = detectSpacetime(params)) {
    if (!horizonData(params).hasHorizon) return null;
    if (type === "schwarzschild") return 6;
    if (type === "kerr") {
      const spin = Math.abs(params.a);
      const z1 = 1 + Math.cbrt(1 - spin * spin)
        * (Math.cbrt(1 + spin) + Math.cbrt(1 - spin));
      const z2 = Math.sqrt(3 * spin * spin + z1 * z1);
      const radical = Math.sqrt((3 - z1) * (3 + z1 + 2 * z2));
      return sense === "retrograde" ? 3 + z2 + radical : 3 + z2 - radical;
    }
    if (type === "reissnerNordstrom") {
      // Where the circular-orbit L_z is minimal: the root of
      // r^3 - 6r^2 + 9q^2 r - 4q^4 = 0 outside the horizon, 6 at q = 0 and 4
      // at q = 1, the same for both senses. With r = 2 + t it reads
      // t^3 + p t + c = 0, whose discriminant c^2/4 + p^3/27 is positive for
      // 0 < q < 1 (one real root, Cardano) and 0 at both ends, where the
      // other two roots meet at r = 0 and at the horizon r = 1.
      const q2 = params.q * params.q;
      const p = 9 * q2 - 12;
      const c = 18 * q2 - 4 * q2 * q2 - 16;
      const root = Math.sqrt(Math.max(0, c * c / 4 + p * p * p / 27));
      return 2 + Math.cbrt(-c / 2 + root) + Math.cbrt(-c / 2 - root);
    }
    if (type === "kerrNewman") {
      // The outermost root of
      // M r (6Mr - r^2 - 9q^2 + 3a^2) + 4q^2 (q^2 - a^2) -+ 8|a| (Mr - q^2)^(3/2) = 0
      // (minus prograde, plus retrograde), which is the Kerr condition
      // r^2 - 6Mr +- 8|a| sqrt(Mr) - 3a^2 = 0 at q = 0 and the cubic above at
      // a = 0; the tests check it against the least L_z of the circular orbits.
      // The root lies inside 9M (extremal Kerr, retrograde).
      const horizons = horizonData(params);
      const { M, q } = params;
      const spin = Math.abs(params.a);
      const side = sense === "retrograde" ? -1 : 1;
      return outermostRoot((r) => M * r * (6 * M * r - r * r - 9 * q * q + 3 * spin * spin)
        + 4 * q * q * (q * q - spin * spin) - side * 8 * spin * Math.pow(M * r - q * q, 1.5),
      10 * M, horizons.outer, 0.01 * M, horizons.extremality === 0);
    }
    return null;
  }

  // The outermost root of fn outside the horizon: stepping in from `start`,
  // outside every root, to the first sign change, then bisecting. The steps
  // stop half a step above r_+ and the last interval, up to 1.5 steps long,
  // ends on the horizon itself: near the extremal limit the prograde
  // ISCO and photon orbit come closer to r_+ than one step (photon orbit at
  // 1.000443 M for r_+ = 1.000346 M, a 0.8, q 0.5999999), and both functions
  // have the inside sign at r_+. null only when fn keeps the outside sign down
  // to r_+. At exact extremality (`rootAtHorizon`) both vanish at r_+ = M for
  // any a and q, so with no root above it the orbit is the horizon itself,
  // the Boyer-Lindquist degeneracy of extremal Kerr (Bardeen, Press &
  // Teukolsky 1972): returned exactly, since fn there is flat and its sign is
  // rounding noise, which bisection turned into r = M + 1.5e-5 M or null. A
  // grid point within rounding of r_+ did the same, hence the half step. The
  // price, at exact extremality only: an orbit less than half a step above
  // r_+, for a/M just past the value where it leaves the horizon, is given
  // at r_+.
  function outermostRoot(fn, start, horizon, step, rootAtHorizon = false) {
    const signOutside = Math.sign(fn(start));
    let outer = start;
    for (let r = start - step; r > horizon + 0.5 * step; r -= step) {
      if (Math.sign(fn(r)) !== signOutside) return bisectSignChange(fn, r, outer);
      outer = r;
    }
    if (rootAtHorizon) return horizon;
    return Math.sign(fn(horizon)) !== signOutside ? bisectSignChange(fn, horizon, outer) : null;
  }

  // Null without a horizon, as iscoRadius: Reissner-Nordstrom with
  // 1 < q^2 <= 9/8 still has a photon sphere but no horizon.
  function photonSphereRadius(params, sense = "prograde", type = detectSpacetime(params)) {
    if (!horizonData(params).hasHorizon) return null;
    if (type === "schwarzschild") return 3;
    if (type === "reissnerNordstrom") return (3 + Math.sqrt(9 - 8 * params.q * params.q)) / 2;
    if (type === "kerr") {
      const spin = Math.abs(params.a);
      return sense === "retrograde"
        ? 2 * (1 + Math.cos((2 / 3) * Math.acos(spin)))
        : 2 * (1 + Math.cos((2 / 3) * Math.acos(-spin)));
    }
    if (type === "kerrNewman") {
      // The equatorial circular photon orbit: the outermost root of
      // r^2 - 3Mr + 2q^2 +- 2|a| sqrt(Mr - q^2) = 0 (plus prograde, minus
      // retrograde), which is Kerr's r^2 - 3Mr +- 2|a| sqrt(Mr) = 0 at q = 0
      // and Reissner-Nordstrom's r^2 - 3Mr + 2q^2 = 0 at a = 0; the tests
      // check it against the null circular orbits and the shadow contour's
      // photon-orbit range. The root lies inside 4M (extremal Kerr, retrograde).
      const horizons = horizonData(params);
      const { M, q } = params;
      const spin = Math.abs(params.a);
      const side = sense === "retrograde" ? -1 : 1;
      return outermostRoot((r) => r * r - 3 * M * r + 2 * q * q + side * 2 * spin * Math.sqrt(M * r - q * q),
        5 * M, horizons.outer, 0.01 * M, horizons.extremality === 0);
    }
    return null;
  }

  // Constants xi = L_z/E and eta = Q/E^2 of the spherical photon orbit at
  // radius rp, from R(rp) = R'(rp) = 0 on the radial potential
  // R = (E(r^2 + a^2) - a L_z)^2 - Delta (Q + (L_z - aE)^2) (thesis eq. 9.25).
  // Grenzebach, Perlick & Lammerzahl, PRD 89, 124004 (2014), eq. (15), with
  // NUT charge and cosmological constant zero:
  //   a xi = rp^2 + a^2 - 4 rp Delta / Delta',   K/E^2 = 16 rp^2 Delta / Delta'^2,
  // where K = Q + (L_z - aE)^2; eta = K/E^2 - (xi - a)^2 converts to the Q of
  // conservedQuantities (Perlick & Tsupko, Phys. Rep. 947 (2022), eq. 56).
  // Same pair as Takahashi, PASJ 57, 273 (2005), eqs. (6)-(7). Without spin
  // only xi^2 + eta = b_c^2 is fixed, not xi and eta separately: null.
  // Where Delta <= 0, g_rr = Sigma/Delta is not positive and no orbit of
  // constant r exists: throws.
  function criticalImpactParameters(params, rp) {
    const type = detectSpacetime(params);
    if (type === "schwarzschild" || type === "reissnerNordstrom") return null;
    const { M, a, q } = params;
    const delta = rp * rp - 2 * M * rp + a * a + q * q;
    const dDelta = 2 * (rp - M);
    const xi = ((rp * rp + a * a) * dDelta - 4 * rp * delta) / (a * dDelta);
    const eta = 16 * rp * rp * delta / (dDelta * dDelta) - (xi - a) ** 2;
    if (!(delta > 0) || !Number.isFinite(xi) || !Number.isFinite(eta)) {
      throw physicsError("invalidPhotonOrbit", "No spherical photon orbit at this radius.");
    }
    return { xi, eta };
  }

  // beta^2 = Theta(theta_o)/E^2 for a photon with constants (xi, eta); the
  // polar potential Theta does not involve the charge.
  function celestialBetaSquared(params, xi, eta, inclination) {
    const cosI = Math.cos(inclination);
    return eta + params.a * params.a * cosI * cosI - (xi * cosI / Math.sin(inclination)) ** 2;
  }

  // Bardeen's celestial coordinates on the sky of an observer at infinity at
  // polar angle (inclination) theta_o: alpha is the apparent displacement
  // perpendicular to the projected spin axis, beta the displacement along it
  // (Bardeen 1973, eqs. 42a-b, as transcribed in Perlick & Tsupko 2022,
  // eq. 57; Takahashi 2005, eqs. 12-13):
  //   alpha = -xi / sin(theta_o),
  //   beta^2 = eta + a^2 cos^2(theta_o) - xi^2 cot^2(theta_o).
  // alpha has the sign of -L_z: for a > 0 the extended, counter-rotating side
  // of the shadow lies at alpha > 0. Only |beta| is returned, since images are
  // symmetric under beta -> -beta; beta is null when beta^2 < 0, i.e. when the
  // photon never reaches theta_o.
  function celestialCoordinates(params, xi, eta, inclination) {
    if (![xi, eta, inclination].every(Number.isFinite) || inclination <= 0 || inclination >= Math.PI) {
      throw physicsError("invalidCelestialRequest", "Invalid celestial-coordinate request.");
    }
    const betaSquared = celestialBetaSquared(params, xi, eta, inclination);
    return { alpha: -xi / Math.sin(inclination), beta: betaSquared >= 0 ? Math.sqrt(betaSquared) : null };
  }

  function bisectSignChange(fn, lo, hi, signLo = Math.sign(fn(lo))) {
    if (Math.sign(fn(hi)) === signLo) {
      throw physicsError("invalidShadowRequest", "Bracket without a sign change while tracing the shadow.");
    }
    for (let i = 0; i < 100; i += 1) {
      const mid = 0.5 * (lo + hi);
      if (Math.sign(fn(mid)) === signLo) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  }

  function outwardSignChange(fn, start, signStart = Math.sign(fn(start))) {
    for (let r = 2 * start, i = 0; i < 60; r *= 2, i += 1) {
      if (Math.sign(fn(r)) !== signStart) return r;
    }
    throw physicsError("invalidShadowRequest", "No sign change found while bracketing the shadow.");
  }

  // Shadow boundary alpha(beta) seen from infinity at inclination theta_o,
  // parametrized by the radius rp of the spherical photon orbit each boundary
  // ray approaches. Points run along the upper half (beta >= 0) from its
  // smallest-alpha end to its largest-alpha end (rp increasing for a > 0,
  // decreasing for a < 0), then back along the mirrored lower half: a closed
  // curve.
  // Without spin it is the circle of radius b_c = r_ph / sqrt(f(r_ph)),
  // f = 1 - 2M/r + q^2/r^2 (Perlick & Tsupko 2022, eqs. 17 and 24). With spin
  // the rp range is where beta^2 >= 0 (Takahashi 2005, below eq. 13). It is
  // bracketed without a grid, which would miss the O(a)-wide range at small
  // spin: beta^2 < 0 at the outer horizon (Delta = 0 gives K = 0 and
  // xi - a = r+^2/a, with |a| <= r+) and at large rp (eta ~ -rp^4/a^2), while
  // where xi = a sin^2(theta_o) the algebra reduces beta^2 to K/E^2 > 0.
  // Null without a horizon (a naked singularity casts an arc, not a disk) and
  // for an exactly extremal spinning hole, where Delta'(r+) = 0 and rp cannot
  // reach the straight edge of the extremal shadow.
  function shadowContour(params, inclination, samples = 128) {
    if (!Number.isInteger(samples) || samples < 2 || !(inclination > 0 && inclination < Math.PI)) {
      throw physicsError("invalidShadowRequest", "Invalid shadow-contour request.");
    }
    const horizons = horizonData(params);
    if (!horizons.hasHorizon) return null;
    const type = detectSpacetime(params);
    const upper = [];
    let rpMin;
    let rpMax;
    if (type === "schwarzschild" || type === "reissnerNordstrom") {
      rpMin = photonSphereRadius(params, "prograde", type);
      rpMax = rpMin;
      const radius = rpMin / Math.sqrt(1 - 2 * params.M / rpMin + params.q * params.q / (rpMin * rpMin));
      for (let i = 0; i < samples; i += 1) {
        const angle = Math.PI * (1 - i / (samples - 1));
        upper.push({ alpha: radius * Math.cos(angle), beta: radius * Math.sin(angle), rp: rpMin });
      }
    } else {
      if (horizons.extremality <= 0) return null;
      const sinI = Math.sin(inclination);
      const xiOffset = (rp) => criticalImpactParameters(params, rp).xi - params.a * sinI * sinI;
      const betaSquaredAt = (rp) => {
        const { xi, eta } = criticalImpactParameters(params, rp);
        return celestialBetaSquared(params, xi, eta, inclination);
      };
      // Signs at the outer horizon come from the argument above, so nothing is
      // evaluated on Delta = 0: there xi - a sin^2 = a cos^2 + r+^2/a has the
      // sign of a, and beta^2 < 0.
      const xiSignAtHorizon = Math.sign(params.a);
      const rpTop = bisectSignChange(xiOffset, horizons.outer,
        outwardSignChange(xiOffset, horizons.outer, xiSignAtHorizon), xiSignAtHorizon);
      rpMin = bisectSignChange(betaSquaredAt, horizons.outer, rpTop, -1);
      rpMax = bisectSignChange(betaSquaredAt, rpTop, outwardSignChange(betaSquaredAt, rpTop));
      for (let i = 0; i < samples; i += 1) {
        // Chebyshev spacing: denser at the ends, where beta -> 0 and the
        // curve turns vertical.
        const rp = rpMin + (rpMax - rpMin) * (1 - Math.cos(Math.PI * i / (samples - 1))) / 2;
        const { xi, eta } = criticalImpactParameters(params, rp);
        const { alpha, beta } = celestialCoordinates(params, xi, eta, inclination);
        // beta^2 can round just below zero at the two ends.
        upper.push({ alpha, beta: beta === null ? 0 : beta, rp });
      }
      // a -> -a maps xi -> -xi at the same rp, mirroring alpha.
      if (params.a < 0) upper.reverse();
    }
    const lower = upper.slice(1, -1).reverse().map((point) => ({ ...point, beta: -point.beta }));
    return { rpMin, rpMax, points: upper.concat(lower) };
  }

  const formatOrbitRadius = (radius) => radius === null ? "N/A" : `${radius.toFixed(6)} M`;

  // With spin the prograde and retrograde orbits differ, so both are listed,
  // each on its own: a missing prograde radius does not hide the retrograde one.
  function circularOrbitInformation(params, type = detectSpacetime(params)) {
    const spinning = type === "kerr" || type === "kerrNewman";
    const describe = (radiusFor) => {
      const prograde = radiusFor("prograde");
      if (!spinning) return formatOrbitRadius(prograde);
      const retrograde = radiusFor("retrograde");
      if (prograde === null && retrograde === null) return "N/A";
      return `prograde ${formatOrbitRadius(prograde)}; retrograde ${formatOrbitRadius(retrograde)}`;
    };
    return {
      isco: describe((sense) => iscoRadius(params, sense, type)),
      photon: describe((sense) => photonSphereRadius(params, sense, type))
    };
  }

  function metric(params, r, theta) {
    const { M, a, q } = params;
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);
    const sin2 = sinTheta * sinTheta;
    const sigma = r * r + a * a * cosTheta * cosTheta;
    const delta = r * r - 2 * M * r + a * a + q * q;
    const source = 2 * M * r - q * q;
    if (!Number.isFinite(sigma) || !Number.isFinite(delta) || sigma <= 1e-14 || Math.abs(delta) <= 1e-14) {
      throw physicsError("invalidMetric", "Singular or invalid Boyer-Lindquist metric state.");
    }

    const g = zeroMatrix();
    const sourceOverSigma = source / sigma;
    g[0][0] = -(1 - sourceOverSigma);
    g[0][3] = -a * sourceOverSigma * sin2;
    g[3][0] = g[0][3];
    g[1][1] = sigma / delta;
    g[2][2] = sigma;
    g[3][3] = (r * r + a * a + a * a * sourceOverSigma * sin2) * sin2;
    return g;
  }

  function metricDerivatives(params, r, theta) {
    const { M, a, q } = params;
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);
    const sin2 = sinTheta * sinTheta;
    const dSin2Theta = 2 * sinTheta * cosTheta;
    const sigma = r * r + a * a * cosTheta * cosTheta;
    const delta = r * r - 2 * M * r + a * a + q * q;
    const source = 2 * M * r - q * q;
    const dSigmaR = 2 * r;
    const dSigmaTheta = -2 * a * a * sinTheta * cosTheta;
    const dDeltaR = 2 * r - 2 * M;
    const sourceOverSigma = source / sigma;
    const dSourceOverSigmaR = (2 * M * sigma - source * dSigmaR) / (sigma * sigma);
    const dSourceOverSigmaTheta = -source * dSigmaTheta / (sigma * sigma);
    const derivatives = Array.from({ length: 4 }, zeroMatrix);
    const dr = derivatives[1];
    const dTheta = derivatives[2];

    dr[0][0] = dSourceOverSigmaR;
    dr[0][3] = -a * dSourceOverSigmaR * sin2;
    dr[3][0] = dr[0][3];
    dr[1][1] = (dSigmaR * delta - sigma * dDeltaR) / (delta * delta);
    dr[2][2] = dSigmaR;
    dr[3][3] = (2 * r + a * a * dSourceOverSigmaR * sin2) * sin2;

    dTheta[0][0] = dSourceOverSigmaTheta;
    dTheta[0][3] = -a * (dSourceOverSigmaTheta * sin2 + sourceOverSigma * dSin2Theta);
    dTheta[3][0] = dTheta[0][3];
    dTheta[1][1] = dSigmaTheta / delta;
    dTheta[2][2] = dSigmaTheta;
    const azimuthalBracket = r * r + a * a + a * a * sourceOverSigma * sin2;
    const dAzimuthalBracket = a * a
      * (dSourceOverSigmaTheta * sin2 + sourceOverSigma * dSin2Theta);
    dTheta[3][3] = dAzimuthalBracket * sin2 + azimuthalBracket * dSin2Theta;

    return derivatives;
  }

  function inverseMetric(matrix) {
    const augmented = matrix.map((row, rowIndex) => [
      ...row,
      ...Array.from({ length: 4 }, (_, columnIndex) => rowIndex === columnIndex ? 1 : 0)
    ]);

    for (let column = 0; column < 4; column += 1) {
      let pivotRow = column;
      for (let row = column + 1; row < 4; row += 1) {
        if (Math.abs(augmented[row][column]) > Math.abs(augmented[pivotRow][column])) pivotRow = row;
      }
      if (Math.abs(augmented[pivotRow][column]) < 1e-14) {
        throw physicsError("nonInvertibleMetric", "Metric is not invertible.");
      }
      [augmented[column], augmented[pivotRow]] = [augmented[pivotRow], augmented[column]];

      const pivot = augmented[column][column];
      for (let entry = 0; entry < 8; entry += 1) augmented[column][entry] /= pivot;
      for (let row = 0; row < 4; row += 1) {
        if (row === column) continue;
        const factor = augmented[row][column];
        for (let entry = 0; entry < 8; entry += 1) {
          augmented[row][entry] -= factor * augmented[column][entry];
        }
      }
    }
    return augmented.map((row) => row.slice(4));
  }

  function christoffelSymbols(params, r, theta) {
    const g = metric(params, r, theta);
    const gInverse = inverseMetric(g);
    const derivatives = metricDerivatives(params, r, theta);
    const gamma = Array.from({ length: 4 }, () =>
      Array.from({ length: 4 }, () => Array(4).fill(0)));

    // Γ^μ_{αβ} = 1/2 g^{μν}(∂αg_{νβ} + ∂βg_{να} - ∂νg_{αβ}).
    for (let mu = 0; mu < 4; mu += 1) {
      for (let alpha = 0; alpha < 4; alpha += 1) {
        for (let beta = 0; beta < 4; beta += 1) {
          let contraction = 0;
          for (let nu = 0; nu < 4; nu += 1) {
            contraction += gInverse[mu][nu] * (
              derivatives[alpha][nu][beta]
              + derivatives[beta][nu][alpha]
              - derivatives[nu][alpha][beta]
            );
          }
          gamma[mu][alpha][beta] = 0.5 * contraction;
        }
      }
    }
    return gamma;
  }

  function metricContraction(g, vector) {
    let value = 0;
    for (let mu = 0; mu < 4; mu += 1) {
      for (let nu = 0; nu < 4; nu += 1) value += g[mu][nu] * vector[mu] * vector[nu];
    }
    return value;
  }

  function conservedQuantities(params, state) {
    const g = metric(params, state[1], state[2]);
    const velocity = state.slice(4, 8);
    const energy = -(g[0][0] * velocity[0] + g[0][3] * velocity[3]);
    const angularMomentum = g[3][0] * velocity[0] + g[3][3] * velocity[3];
    const normalization = metricContraction(g, velocity);
    const polarMomentum = g[2][2] * velocity[2];
    // Carter Q is distinct from the electric charge q of the background.
    const carter = polarMomentum * polarMomentum + Math.cos(state[2]) ** 2 * (
      params.a ** 2 * (-normalization - energy ** 2)
      + angularMomentum ** 2 / Math.sin(state[2]) ** 2
    );
    return { energy, angularMomentum, normalization, carter };
  }

  // Equatorial circular-orbit angular velocity, derived directly from the
  // metric rather than a Newtonian approximation. For a stationary,
  // axisymmetric metric the circular-orbit condition partial_r(g_tt + 2*Omega*g_tphi
  // + Omega^2*g_phiphi) = 0 gives Omega = (-dg_tphi +/- sqrt(dg_tphi^2 - dg_tt*dg_phiphi)) / dg_phiphi,
  // independent of the orbit's timelike/null normalization. It reduces to the
  // Schwarzschild Omega = sqrt(M/r^3) and Kerr Omega = sqrt(M)/(r^1.5 +/- a*sqrt(M))
  // closed forms, both checked in runScientificValidation. Returns null where
  // no real circular orbit exists at this radius (inside the photon region).
  // "prograde" co-rotates with the hole, Omega with the sign of a, as in
  // iscoRadius and photonSphereRadius, which take |a|. With "prograde" read
  // as Omega > 0, a hole with J < 0 got its disk at the co-rotating ISCO but
  // every particle on the counter-rotating orbit, unstable or spacelike there,
  // and no plunging gas at all. For a < 0 both roots change sign:
  // Omega_prograde(-a) = -Omega_prograde(a).
  function keplerianAngularVelocity(params, radius, sense = "prograde") {
    const derivatives = metricDerivatives(params, radius, Math.PI / 2);
    const dr = derivatives[1];
    const discriminant = dr[0][3] * dr[0][3] - dr[0][0] * dr[3][3];
    if (!(discriminant >= 0) || dr[3][3] === 0) return null;
    const sign = (sense === "retrograde" ? -1 : 1) * (params.a < 0 ? -1 : 1);
    const omega = (-dr[0][3] + sign * Math.sqrt(discriminant)) / dr[3][3];
    return Number.isFinite(omega) ? omega : null;
  }

  // Full 4-velocity data for a circular equatorial orbit: u^mu = u^t(1,0,0,Omega),
  // normalized via g_uv u^u u^v = -1, then converted to the conserved
  // energy and axial angular momentum per unit mass (E = -(g_tt + Omega*g_tphi)*u^t,
  // L = (g_tphi + Omega*g_phiphi)*u^t -- the standard Killing-vector
  // projections). u^t = 1/g(r) is also exactly the gravitational+orbital
  // redshift factor for a circular orbit (see diskRedshiftFactor). Returns
  // null where no timelike circular orbit exists at this radius.
  function circularOrbitFourVelocity(params, radius, sense = "prograde") {
    const omega = keplerianAngularVelocity(params, radius, sense);
    if (omega === null) return null;
    const g = metric(params, radius, Math.PI / 2);
    const normValue = g[0][0] + 2 * omega * g[0][3] + omega * omega * g[3][3];
    if (!(normValue < 0) || !Number.isFinite(normValue)) return null;
    const uT = 1 / Math.sqrt(-normValue);
    return {
      omega, uT,
      energy: -(g[0][0] + omega * g[0][3]) * uT,
      angularMomentum: (g[0][3] + omega * g[3][3]) * uT
    };
  }

  // Gravitational + orbital redshift factor g(r) = 1/u^t for a circular
  // equatorial orbit, i.e. the ratio (observed frequency)/(emitted frequency)
  // for a distant polar observer. This is the standard approximation used for
  // accretion-disk emission; it is exact only for that observer position (it
  // does not trace the emitted photon's actual path to an arbitrary camera,
  // which is the same class of problem as gravitational lensing). Returns
  // null where no timelike circular orbit exists at this radius.
  function diskRedshiftFactor(params, radius, sense = "prograde") {
    const state = circularOrbitFourVelocity(params, radius, sense);
    return state ? 1 / state.uT : null;
  }

  // Disk temperature profile: T(r) ~ (r_isco/r)^(3/4) * (1 - sqrt(r_isco/r))^(1/4),
  // the fourth root of the Shakura-Sunyaev zero-torque flux
  // F ~ r^-3 (1 - sqrt(r_isco/r)): zero exactly at the ISCO rather than
  // needing an artificial cutoff, hottest at r = (49/36) r_isco, T ~ r^(-3/4)
  // far out. (The bracket used to enter as its square root, which put the
  // peak at (16/9) r_isco.) peakKelvin, the temperature at that peak, is a
  // display constant, not derived from an accretion rate -- none is modeled
  // here, so only the RELATIVE falloff shape is physical, not the absolute
  // scale; 6500 K keeps the hottest color the disk had before the fix.
  // Returns 0 at/inside the ISCO, or null where the ISCO itself is not known
  // for this spacetime (see iscoRadius).
  const DISK_PEAK_SHAPE = Math.pow(36 / 49, 0.75) * Math.pow(1 / 7, 0.25);
  function diskTemperature(params, radius, sense = "prograde", peakKelvin = 6500, iscoOverride = null) {
    const isco = iscoOverride !== null ? iscoOverride : iscoRadius(params, sense);
    if (isco === null) return null;
    if (!(radius > isco)) return 0;
    const x = isco / radius;
    return peakKelvin * Math.pow(x, 0.75) * Math.pow(1 - Math.sqrt(x), 0.25) / DISK_PEAK_SHAPE;
  }

  // Rough blackbody color approximation (Kelvin -> sRGB components in
  // [0,1]), self-contained so no external lookup texture/asset is needed.
  // This is a display convenience, not a radiative-transfer calculation: the
  // standard piecewise polynomial fit to blackbody chromaticity (public
  // domain, widely used in real-time graphics), valid over [1000K, 40000K]
  // and clamped to that range.
  function blackbodyColor(temperatureKelvin) {
    const t = Math.min(40000, Math.max(1000, temperatureKelvin)) / 100;
    let red;
    let green;
    if (t <= 66) {
      red = 255;
      green = 99.4708025861 * Math.log(t) - 161.1195681661;
    } else {
      red = 329.698727446 * Math.pow(t - 60, -0.1332047592);
      green = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    }
    let blue;
    if (t >= 66) blue = 255;
    else if (t <= 19) blue = 0;
    else blue = 138.5177312231 * Math.log(t - 10) - 305.0447927307;
    const clamp01 = (value) => Math.min(1, Math.max(0, value / 255));
    return { r: clamp01(red), g: clamp01(green), b: clamp01(blue) };
  }

  const AXIS_MARGIN = 1e-6;
  function checkCoordinateState(params, state, horizons = horizonData(params), limits = NUMERICS) {
    if (!state.every(Number.isFinite)) throw physicsError("nonFinite", "Non-finite coordinate state.");
    if (state[2] <= AXIS_MARGIN || state[2] >= Math.PI - AXIS_MARGIN) {
      throw physicsError("coordinateAxis", "The trajectory reached the polar coordinate boundary.");
    }
    if (horizons.hasHorizon && state[1] <= horizons.outer + limits.horizonMargin) {
      throw physicsError("outerHorizon", "The trajectory reached the outer-horizon coordinate margin.");
    }
    if (state[1] <= limits.singularityRadius) {
      throw physicsError("singularState", "The trajectory reached the inner coordinate boundary.");
    }
    // Only active when a caller opts in via limits.escapeRadius (e.g. lensing
    // ray tracing); NUMERICS has no such field, so every existing caller is
    // unaffected.
    if (Number.isFinite(limits.escapeRadius) && state[1] >= limits.escapeRadius) {
      throw physicsError("escapedToLarge", "The trajectory escaped beyond the configured tracing radius.");
    }
  }

  // The ZAMO frame wherever it exists, outside the horizon and off the axis.
  // The coordinate margins of the solver are a launch rule, checked by the
  // two launch-side callers below, not here: the 3D disk needs the frame
  // down to a near-extremal ISCO, 1.008 M for r_+ = 1.000346 M (a 0.8,
  // q 0.5999999), well inside the 0.12 M horizon margin.
  function zamoFrame(params, radius, theta) {
    const g = metric(params, radius, theta);
    const lapseSquared = -(g[0][0] - g[0][3] ** 2 / g[3][3]);
    if (![g[1][1], g[2][2], g[3][3], lapseSquared].every((v) => Number.isFinite(v) && v > 0)) {
      throw physicsError("invalidLocalFrame", "A timelike ZAMO frame is not available here.");
    }
    return { lapse: Math.sqrt(lapseSquared), omega: -g[0][3] / g[3][3],
      radialScale: Math.sqrt(g[1][1]), polarScale: Math.sqrt(g[2][2]), azimuthalScale: Math.sqrt(g[3][3]) };
  }

  function initialStateFromLocal(params, options) {
    const { radius, latitude, azimuth, elevation, speed, massive, photonEnergy = 1 } = options;
    if (![radius, latitude, azimuth, elevation, speed, photonEnergy].every(Number.isFinite)
      || Math.abs(latitude) >= 90 || Math.abs(azimuth) > 180 || Math.abs(elevation) > 90
      || typeof massive !== "boolean" || speed < 0 || (massive ? speed >= 1 : speed !== 1) || photonEnergy <= 0) {
      throw physicsError("invalidLocalConditions", "Invalid local launch conditions.");
    }
    const theta = Math.PI / 2 - latitude * Math.PI / 180;
    checkCoordinateState(params, [0, radius, theta, 0]);
    const frame = zamoFrame(params, radius, theta);
    const alpha = azimuth * Math.PI / 180;
    const beta = elevation * Math.PI / 180;
    const localEnergy = massive ? 1 / Math.sqrt((1 - speed) * (1 + speed)) : photonEnergy;
    const momentum = localEnergy * speed;
    // Positive elevation points north (-e_theta); azimuth zero points outward.
    const radial = momentum * Math.cos(beta) * Math.cos(alpha);
    const polar = -momentum * Math.sin(beta);
    const azimuthal = momentum * Math.cos(beta) * Math.sin(alpha);
    const time = localEnergy / frame.lapse;
    const state = [0, radius, theta, 0, time, radial / frame.radialScale,
      polar / frame.polarScale, azimuthal / frame.azimuthalScale + frame.omega * time];
    if (!state.every(Number.isFinite)) throw physicsError("invalidLocalConditions", "Invalid local launch conditions.");
    const norm = conservedQuantities(params, state).normalization;
    if (!Number.isFinite(norm) || Math.abs(norm - (massive ? -1 : 0)) > (massive ? 1e-6 : 1e-10 * localEnergy ** 2)) {
      throw physicsError("localPrecision", "The requested launch exceeds numerical normalization precision.");
    }
    return state;
  }

  function localConditionsFromState(params, state, massive) {
    checkCoordinateState(params, [0, state[1], state[2], 0]);
    const frame = zamoFrame(params, state[1], state[2]);
    const energy = frame.lapse * state[4];
    const radial = frame.radialScale * state[5];
    const polar = frame.polarScale * state[6];
    const azimuthal = frame.azimuthalScale * (state[7] - frame.omega * state[4]);
    const momentum = Math.hypot(radial, polar, azimuthal);
    if (!(energy > 0) || !Number.isFinite(energy) || !Number.isFinite(momentum)) {
      throw physicsError("invalidLocalFrame", "The state is not future-directed in the local frame.");
    }
    return { radius: state[1], latitude: 90 - state[2] * 180 / Math.PI,
      azimuth: momentum ? Math.atan2(azimuthal, radial) * 180 / Math.PI : 0,
      elevation: momentum ? Math.atan2(-polar, Math.hypot(radial, azimuthal)) * 180 / Math.PI : 0,
      speed: massive ? momentum / energy : 1, massive, photonEnergy: massive ? 1 : energy };
  }

  function initialStateFromConstants(params, options) {
    const theta = Math.PI / 2;
    const g = metric(params, options.radius, theta);
    const gInverse = inverseMetric(g);
    const kappa = options.massive ? -1 : 0;
    const velocity = [
      -gInverse[0][0] * options.energy + gInverse[0][3] * options.angularMomentum,
      0,
      0,
      -gInverse[0][3] * options.energy + gInverse[3][3] * options.angularMomentum
    ];
    const nonRadialNorm = metricContraction(g, velocity);
    let radialSquared = (kappa - nonRadialNorm) / g[1][1];
    // At a turning point the terms of the normalization cancel, and what is
    // left of them is no motion. A positive residue counts as one only at
    // round-off level: its square root, 2.6e-8 for a residue of 7e-16, is
    // enough to throw a photon off an unstable circular orbit. The circular
    // presets leave at most 8.3 epsilon of the terms with every input two ulp
    // off, while constants typed with 14 digits leave 27 and do move. A
    // negative residue also covers constants typed with about ten digits. Both
    // are relative to the terms, which scale with the energy squared.
    const termScale = (Math.abs(kappa) + metricContraction(
      g.map((row) => row.map(Math.abs)), velocity.map(Math.abs)
    )) / g[1][1];
    if (radialSquared < 16 * Number.EPSILON * termScale && radialSquared > -1e-10 * termScale) radialSquared = 0;
    if (!Number.isFinite(radialSquared) || radialSquared < 0) {
      throw physicsError(
        "nonRealRadialVelocity",
        "The selected E and L_z do not produce a real radial velocity at r_0."
      );
    }
    const direction = options.radialDirection === "outgoing" ? 1 : -1;
    velocity[1] = direction * Math.sqrt(radialSquared);
    return [0, options.radius, theta, 0, ...velocity];
  }

  function geodesicRightHandSide(params, state) {
    const gamma = christoffelSymbols(params, state[1], state[2]);
    const derivative = Array(8).fill(0);
    for (let mu = 0; mu < 4; mu += 1) derivative[mu] = state[4 + mu];
    for (let mu = 0; mu < 4; mu += 1) {
      let acceleration = 0;
      for (let alpha = 0; alpha < 4; alpha += 1) {
        for (let beta = 0; beta < 4; beta += 1) {
          acceleration -= gamma[mu][alpha][beta] * state[4 + alpha] * state[4 + beta];
        }
      }
      derivative[4 + mu] = acceleration;
    }
    return derivative;
  }

  function addScaled(state, derivative, scale) {
    return state.map((value, index) => value + scale * derivative[index]);
  }

  // One classical RK4 step with its four stage derivatives, so the page can
  // show the k1..k4 of a real step; rk4Step keeps only the advanced state.
  function rk4Stages(params, state, step, guard = null) {
    const derivative = (point) => {
      if (guard) guard(point);
      return geodesicRightHandSide(params, point);
    };
    const k1 = derivative(state);
    const k2 = derivative(addScaled(state, k1, step / 2));
    const k3 = derivative(addScaled(state, k2, step / 2));
    const k4 = derivative(addScaled(state, k3, step));
    const next = state.map((value, index) => value + step * (
      k1[index] + 2 * k2[index] + 2 * k3[index] + k4[index]
    ) / 6);
    return { k1, k2, k3, k4, next };
  }

  function rk4Step(params, state, step, guard = null) {
    return rk4Stages(params, state, step, guard).next;
  }

  function integrateGeodesic(params, initialState, configuration = {}) {
    const settings = { ...NUMERICS, ...configuration };
    const horizons = horizonData(params);
    const guard = settings.guardCoordinates ? (point) => checkCoordinateState(params, point, horizons, settings) : null;
    if (guard) guard(initialState);
    const initialConstants = conservedQuantities(params, initialState);
    const points = [initialState.slice()];
    const sampleLambdas = [0];
    let state = initialState.slice();
    let lambda = 0;
    const intervalSteps = Math.ceil(settings.maxLambda / settings.step);
    // A step budget that runs out before maxLambda must not pass for a completed interval.
    let stopReason = intervalSteps > settings.maxSteps ? "maximumSteps" : "maximumInterval";
    let maxNormalizationError = 0;
    let maxEnergyChange = 0;
    let maxAngularMomentumChange = 0;
    let maxThetaDrift = 0;
    let maxCarterChange = 0;

    const stepCount = Math.min(settings.maxSteps, intervalSteps);
    for (let index = 0; index < stepCount; index += 1) {
      if (horizons.hasHorizon && state[1] <= horizons.outer + settings.horizonMargin) {
        stopReason = "outerHorizon";
        break;
      }
      if (!horizons.hasHorizon && state[1] <= settings.singularityRadius) {
        stopReason = "singularState";
        break;
      }
      if (Number.isFinite(settings.escapeRadius) && state[1] >= settings.escapeRadius) {
        stopReason = "escapedToLarge";
        break;
      }

      try {
        const candidate = rk4Step(params, state, settings.step, guard);
        if (guard) guard(candidate);
        state = candidate;
      } catch (error) {
        stopReason = guard && ["coordinateAxis", "outerHorizon", "singularState", "nonFinite", "escapedToLarge"].includes(error.code)
          ? error.code : "invalidMetric";
        break;
      }
      // Multiplied, not summed: lambda += step drifts by ~2e-13 over 1200 steps,
      // as much as the RK4 error the validation measures.
      lambda = (index + 1) * settings.step;
      if (!state.every(Number.isFinite)) {
        stopReason = "nonFinite";
        break;
      }
      // The step was too long for the motion here, close to a naked singularity
      // or at a very high energy. The sign of r says nothing physical: RK4 can
      // throw even an outgoing photon past the center.
      if (state[1] <= 0) {
        stopReason = "steppedPastCenter";
        break;
      }

      const constants = conservedQuantities(params, state);
      maxNormalizationError = Math.max(
        maxNormalizationError,
        Math.abs(constants.normalization - initialConstants.normalization)
      );
      maxEnergyChange = Math.max(maxEnergyChange, Math.abs(constants.energy - initialConstants.energy));
      maxAngularMomentumChange = Math.max(
        maxAngularMomentumChange,
        Math.abs(constants.angularMomentum - initialConstants.angularMomentum)
      );
      maxThetaDrift = Math.max(maxThetaDrift, Math.abs(state[2] - Math.PI / 2));
      maxCarterChange = Math.max(maxCarterChange, Math.abs(constants.carter - initialConstants.carter));
      // Sample n is the state after n * sampleEvery steps, at an exact multiple
      // of sampleEvery * step: runs at h, 2h and 4h share sample lambdas.
      if ((index + 1) % settings.sampleEvery === 0) {
        points.push(state.slice());
        sampleLambdas.push(lambda);
      }
    }

    const energyScale = Math.max(Math.abs(initialConstants.energy), 1e-14);
    const angularMomentumScale = Math.max(Math.abs(initialConstants.angularMomentum), 1e-14);
    return {
      points,
      sampleLambdas,
      finalState: state,
      lambda,
      stopReason,
      settings,
      initialConstants,
      checks: {
        normalizationError: maxNormalizationError,
        relativeEnergyChange: maxEnergyChange / energyScale,
        relativeAngularMomentumChange: maxAngularMomentumChange / angularMomentumScale,
        absoluteAngularMomentumChange: maxAngularMomentumChange,
        angularMomentumIsZero: Math.abs(initialConstants.angularMomentum) < 1e-14,
        thetaDrift: maxThetaDrift,
        absoluteCarterChange: maxCarterChange,
        scaledCarterChange: maxCarterChange / Math.max(1, Math.abs(initialConstants.carter))
      }
    };
  }

  // The same trajectory at factor times the step of baseResult, with every
  // other setting kept, so that its samples line up with the base run's.
  function integrateCoarser(params, initialState, baseResult, factor) {
    return integrateGeodesic(params, initialState, { ...baseResult.settings, step: factor * baseResult.settings.step });
  }

  const plottedPosition = ([, r, theta, phi]) => [
    r * Math.sin(theta) * Math.cos(phi), r * Math.sin(theta) * Math.sin(phi), r * Math.cos(theta)
  ];
  const sameStopClass = (reason) => reason === "maximumSteps" ? "maximumInterval" : reason;

  // Step-doubling check of a computed trajectory. The run at step h is
  // compared with the same run at 2h and 4h at the lambdas all three sample,
  // lambda = 4 * sampleEvery * h * k, up to the earliest stop. The largest
  // differences of the plotted position, d1 = |X_h - X_2h| and
  // d2 = |X_2h - X_4h|, give the observed order p = log2(d2 / d1) and
  // Richardson's estimate d1 / (2^p - 1) of the position error left at h.
  // Final states are not compared: they share a lambda only when the step
  // counts are exactly proportional. Exact circular orbits have zero RK4
  // truncation error, so their differences are round-off: reported as the
  // upper bound d1, not as a failure. The coarse runs can be passed in, so
  // the page can compute them in separate idle callbacks.
  function convergenceEstimate(params, initialState, baseResult,
    coarseRuns = [2, 4].map((factor) => integrateCoarser(params, initialState, baseResult, factor))) {
    const runs = [baseResult, ...coarseRuns];
    // Sample k of the 4h run sits at the lambda of sample 2k at 2h and 4k at h.
    const strides = [4, 2, 1];
    let samples = 0;
    let d1 = 0;
    let d2 = 0;
    let scale = 0;
    let comparedLambda = 0;
    for (let k = 1; runs.every((run, index) => run.points[k * strides[index]]); k += 1) {
      const [atH, at2h, at4h] = runs.map((run, index) => plottedPosition(run.points[k * strides[index]]));
      d1 = Math.max(d1, Math.hypot(atH[0] - at2h[0], atH[1] - at2h[1], atH[2] - at2h[2]));
      d2 = Math.max(d2, Math.hypot(at2h[0] - at4h[0], at2h[1] - at4h[1], at2h[2] - at4h[2]));
      scale = Math.max(scale, Math.hypot(...atH));
      comparedLambda = baseResult.sampleLambdas[4 * k];
      samples += 1;
    }
    const order = Math.log2(d2 / d1);
    const estimate = {
      steps: runs.map((run) => run.settings.step),
      differences: [d1, d2],
      order,
      errorEstimate: null,
      comparedLambda,
      samples
    };
    if (new Set(runs.map((run) => sameStopClass(run.stopReason))).size > 1) {
      return { ...estimate, status: "unreliable", reason: "stopMismatch" };
    }
    if (samples < 2) return { ...estimate, status: "unreliable", reason: "tooShort" };
    if (order >= 3 && order <= 5 && d1 >= 1e-13 * scale) {
      return { ...estimate, status: "reliable", reason: null, errorEstimate: d1 / (2 ** order - 1) };
    }
    if (d1 < 1e-11 * scale) return { ...estimate, status: "roundOff", reason: "roundOff", errorEstimate: d1 };
    return { ...estimate, status: "unreliable", reason: "orderOutOfRange" };
  }

  // Precomputed deflection table for gravitational lensing of the starfield,
  // built from real backward-traced photon geodesics (not a substitute
  // formula). For a spread of angles from the black hole's projected center,
  // a photon is launched from the camera's equatorial position AIMED AT the
  // black hole (azimuth 180 degrees, turned by `angle` toward -phi) and
  // integrated forward. Reversing time alone is not a symmetry of a spinning
  // hole, (t, phi) -> (-t, -phi) is: this ray, run backward and mirrored in
  // phi, is the photon the camera receives from azimuth 180 - angle (the +phi
  // side), with the same E and L_z. A photon that reaches escapeRadius tells
  // us the true sky direction of the star actually visible at this angular
  // offset from the black hole; a photon absorbed by the horizon means that
  // offset falls inside the shadow. For a > 0 the +phi side is the
  // counter-rotating one, so the table's shadow edge is the wider Bardeen
  // edge (alpha > 0 in shadowContour). The trajectory is kept exactly
  // equatorial (elevation 0), which is an exact symmetry of this metric
  // family, not an approximation -- but the table itself is still 1-D (angle
  // only, one side of the hole, not inclination relative to the spin axis),
  // so the narrower co-rotating side and Kerr-Newman's frame-dragging lensing
  // asymmetry for cameras away from the equator are not captured; a
  // documented limitation, not an oversight. Multiple images need no more
  // than this map from viewing angle to escape direction: a star has one
  // image wherever the escape direction reaches it, on its side of the hole
  // or across it (the 3D view draws the first two, BlackHole3DCore.lensStarField).
  //
  // The deflection is measured against the local launch direction at the
  // camera's own (finite) radius, in fixed plane coordinates anchored there
  // -- not against the idealized "source and observer both at infinity"
  // textbook formula. It therefore does not converge to 4M/b unless the
  // camera radius is large compared to the impact parameter b (checked in
  // runScientificValidation with a small angle at a large camera radius,
  // where that condition holds); at closer cameras it correctly reports a
  // smaller deflection, because part of the bending a distant-source photon
  // would have accumulated already happened before it reached the camera.
  //
  // Without an explicit maxAngle the angles run from the shadow edge to 25
  // degrees past it, and at least to 60: a camera close to the hole, whose
  // shadow is wider than 60 degrees (66.7 at r = 4 in Schwarzschild), still
  // gets stars to deflect. Eight more samples then carry it on to 180 degrees,
  // the ray straight away from the hole, so the 3D view deflects every star
  // without a jump at maxAngle: the deflection there is still -5.6 degrees
  // (Schwarzschild, camera 38), -47.5 at camera 6, and falls smoothly to 0 at
  // 180 (+0.04 for Kerr a = 0.9, frame dragging). Past 90 the traced ray
  // leaves outward: the photon received there never came closer than the
  // camera. They are traced like the others rather than fitted to a weak-field
  // law, which the finite camera radius rules out (above); densest at
  // maxAngle, they keep the linear interpolation within 0.03 degrees of the
  // traced curve at camera 38 and 0.35 at camera 4, for ~40% more time per
  // table. An explicit maxAngle samples from 0 to it, with no tail.
  //
  // Up to a camera at 225 M the rays escape at 450 M with step 0.3. Farther
  // out, escape radius, interval and step all grow with the camera radius,
  // so the escape radius stays twice the camera's, every ray keeps its
  // 4000-step budget and a table costs the same at any distance; with a
  // fixed 450 M a camera beyond it got no lensing at all, its rays counted
  // as escaped at launch. The larger step loses little, since a far camera's
  // rays pass the hole at many M: against a 4x finer step the ray closest
  // to the shadow is off by 5e-4 degrees at 1000 M and 0.011 at 20000 M,
  // 0.3 % of its deflection, a fraction that stops growing farther out.
  function computeLensingTable(params, options = {}) {
    const distanceScale = Math.max(1, options.cameraRadius / 225);
    const {
      cameraRadius,
      // All but the edge sample escape: at camera radius 38 the 20 rays cost
      // about what 28 from the center did, 8 of them captured in the shadow.
      samples = 20,
      escapeRadius = 450 * distanceScale,
      maxLambda = 1200 * distanceScale,
      step = 0.3 * distanceScale,
      maxSteps = 4000
    } = options;
    if (!Number.isFinite(cameraRadius) || cameraRadius <= 0) {
      throw physicsError("invalidLensingRequest", "Invalid lensing table request.");
    }
    const { minAngle, maxAngle } = options.maxAngle === undefined
      ? defaultLensingRange(params, cameraRadius) : { minAngle: 0, maxAngle: options.maxAngle };
    if (![samples, maxAngle, escapeRadius, maxLambda, step, maxSteps].every(Number.isFinite)
      || samples < 2 || maxAngle <= minAngle || maxAngle >= 90) {
      throw physicsError("invalidLensingRequest", "Invalid lensing table request.");
    }
    const settings = {
      step, maxLambda, maxSteps, sampleEvery: maxSteps, escapeRadius,
      guardCoordinates: true, horizonMargin: NUMERICS.horizonMargin, singularityRadius: NUMERICS.singularityRadius
    };
    // Geometric spacing concentrates samples at minAngle -- the shadow
    // boundary by default -- where deflection is large and varies rapidly;
    // the outer samples (large angle, large impact parameter) need only a
    // few points since deflection there is small and smooth.
    const angles = [];
    for (let i = 0; i < samples; i += 1) {
      const t = i / (samples - 1);
      angles.push(minAngle + (maxAngle - minAngle) * t * t);
    }
    if (options.maxAngle === undefined) {
      for (let k = 1; k <= 8; k += 1) {
        const t = k / 8;
        angles.push(maxAngle + (180 - maxAngle) * t * t);
      }
    }
    const samplesOut = [];
    for (const angle of angles) {
      let impactParameter = null;
      let deflection = null;
      let stopReason;
      try {
        const initial = initialStateFromLocal(params, {
          radius: cameraRadius, latitude: 0, azimuth: angle - 180,
          elevation: 0, speed: 1, massive: false, photonEnergy: 1
        });
        // L_z / E, shared with the received photon: it places the sample
        // against the critical impact parameters of the shadow edge.
        const { energy, angularMomentum } = conservedQuantities(params, initial);
        impactParameter = angularMomentum / energy;
        const result = integrateGeodesic(params, initial, settings);
        stopReason = result.stopReason;
        if (stopReason === "escapedToLarge") deflection = escapeDeflection(result.finalState, angle);
      } catch (error) {
        stopReason = error.code || "invalidMetric";
      }
      samplesOut.push({ angle, impactParameter, deflection, stopReason });
    }
    return { cameraRadius, settings, samples: samplesOut };
  }

  // Angle from the direction of the hole at which an equatorial ZAMO camera
  // sees the shadow edge on the +phi side, the side computeLensingTable
  // samples; null without a shadow, 90 when the edge lies outside the
  // hemisphere facing the hole.
  function lensingShadowEdgeAngle(params, cameraRadius) {
    const contour = shadowContour(params, Math.PI / 2, 2);
    if (!contour) return null;
    // At inclination pi/2, alpha = -xi, and the +phi side receives xi < 0.
    const xi = -Math.max(...contour.points.map((point) => point.alpha));
    const frame = zamoFrame(params, cameraRadius, Math.PI / 2);
    // A photon launched at azimuth angle - 180 with unit local energy has
    // L = -azimuthalScale sin(angle) and E = lapse + omega L; solve L/E = xi.
    const sine = -xi * frame.lapse / (frame.azimuthalScale * (1 - frame.omega * xi));
    return sine > 0 && sine < 1 ? Math.asin(sine) * 180 / Math.PI : 90;
  }

  function defaultLensingRange(params, cameraRadius) {
    const edge = lensingShadowEdgeAngle(params, cameraRadius);
    if (edge === null || edge >= 89) return { minAngle: 0, maxAngle: 60 };
    return { minAngle: edge, maxAngle: Math.min(89, Math.max(60, edge + 25)) };
  }

  // Deflection in degrees of a lensing-table ray that escaped after a launch
  // at azimuth angle - 180; negative means bent toward the hole. Its direction
  // of motion in fixed (X = r cos phi, Y = r sin phi) plane coordinates
  // anchored at the launch point (phi = 0 there) is phi + atan2(r dphi, dr):
  // the same direction as atan2(dY, dX), without folding it into
  // (-180, 180], so a ray that winds around the hole near the shadow edge
  // keeps its turns and the table stays continuous for the 3D interpolation.
  // Mirrored in phi (see computeLensingTable), 180 + that direction is the
  // escape direction measured from the inward (-X) launch axis in the same
  // sense as `angle`.
  function escapeDeflection(finalState, angle) {
    const [, r, , phi, , radialVelocity, , azimuthalVelocity] = finalState;
    const direction = phi + Math.atan2(r * azimuthalVelocity, radialVelocity);
    return 180 + direction * 180 / Math.PI - angle;
  }

  function nonzeroChristoffelAt(params, r, theta, tolerance = 1e-9) {
    const gamma = christoffelSymbols(params, r, theta);
    const coordinates = ["t", "r", "θ", "φ"];
    const entries = [];
    for (let mu = 0; mu < 4; mu += 1) {
      for (let alpha = 0; alpha < 4; alpha += 1) {
        for (let beta = alpha; beta < 4; beta += 1) {
          const value = gamma[mu][alpha][beta];
          if (Math.abs(value) > tolerance) {
            entries.push({
              label: `Γ^${coordinates[mu]}_{${coordinates[alpha]}${coordinates[beta]}}`,
              value
            });
          }
        }
      }
    }
    return entries;
  }

  function matrixProduct(left, right) {
    return left.map((row, i) => right[0].map((_, j) =>
      row.reduce((sum, value, k) => sum + value * right[k][j], 0)));
  }

  function maxIdentityResidual(matrix, matrixInverse = inverseMetric(matrix)) {
    const product = matrixProduct(matrix, matrixInverse);
    let residual = 0;
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        const identityEntry = row === column ? 1 : 0;
        residual = Math.max(residual, Math.abs(product[row][column] - identityEntry));
      }
    }
    return residual;
  }

  function maxChristoffelSymmetryResidual(gamma) {
    let residual = 0;
    for (let mu = 0; mu < 4; mu += 1) {
      for (let alpha = 0; alpha < 4; alpha += 1) {
        for (let beta = 0; beta < 4; beta += 1) {
          residual = Math.max(
            residual,
            Math.abs(gamma[mu][alpha][beta] - gamma[mu][beta][alpha])
          );
        }
      }
    }
    return residual;
  }

  function validationMeasurement(id, computed, tolerance, reference = 0) {
    const error = Math.abs(computed - reference);
    return {
      id,
      reference,
      computed,
      error,
      tolerance,
      passed: Number.isFinite(computed) && error <= tolerance
    };
  }

  // A check that throws (an invalid local frame, a singular metric, ...)
  // fails on its own instead of aborting the whole validation run.
  function isolated(run, failed) {
    try {
      return run();
    } catch (error) {
      return failed(error);
    }
  }

  // stopReason for a check that threw; tolerates a thrown non-Error value.
  const failureReason = (error) => error?.code || error?.name || String(error);

  function integrateValidationGeodesic(params, initialState, maxLambda, configuration = {}) {
    return integrateGeodesic(params, initialState, {
      step: VALIDATION_INTEGRATION.step,
      maxLambda,
      maxSteps: VALIDATION_INTEGRATION.maxSteps,
      sampleEvery: VALIDATION_INTEGRATION.sampleEvery,
      ...configuration
    });
  }

  function invariantMeasurements(checks) {
    return [
      validationMeasurement("normalization", checks.normalizationError, VALIDATION_TOLERANCES.normalization),
      validationMeasurement("relativeEnergy", checks.relativeEnergyChange, VALIDATION_TOLERANCES.relativeConservation),
      validationMeasurement(
        "relativeAngularMomentum",
        checks.relativeAngularMomentumChange,
        VALIDATION_TOLERANCES.relativeConservation
      )
    ];
  }

  function geodesicBenchmarkResult(id, results, maxLambda, measurements) {
    const incomplete = results.find((result) => result.stopReason !== "maximumInterval");
    const completed = !incomplete;
    return {
      id,
      maxLambda,
      step: results[results.length - 1].settings.step,
      completed,
      stopReason: (incomplete || results[results.length - 1]).stopReason,
      measurements,
      passed: completed && measurements.every((measurement) => measurement.passed)
    };
  }

  function runGeodesicBenchmark(configuration) {
    const params = { M: 1, a: 0, q: 0 };
    const initialState = initialStateFromConstants(params, {
      radius: configuration.radius,
      energy: configuration.energy,
      angularMomentum: configuration.angularMomentum,
      massive: configuration.massive,
      radialDirection: "outgoing"
    });
    const result = integrateValidationGeodesic(params, initialState, configuration.maxLambda);
    const states = [...result.points, result.finalState];
    const radialDrift = states.reduce((maximum, state) => Math.max(
      maximum,
      Math.abs(state[1] - configuration.radius) / configuration.radius
    ), 0);
    const measurements = [
      validationMeasurement(
        "relativeRadialDrift",
        radialDrift,
        VALIDATION_TOLERANCES.relativeRadialDrift
      ),
      ...invariantMeasurements(result.checks),
      validationMeasurement(
        "equatorialDrift",
        result.checks.thetaDrift,
        VALIDATION_TOLERANCES.equatorialDrift
      )
    ];
    return {
      ...geodesicBenchmarkResult(configuration.id, [result], configuration.maxLambda, measurements),
      radius: configuration.radius
    };
  }

  // Schwarzschild radial fall from rest at infinity (E = 1, L = 0): the affine
  // parameter is proper time and r(tau), t(tau) have closed forms, so unlike
  // the circular orbits this benchmark sees the RK4 truncation error.
  // Repeating it at 8h, 4h and 2h gives the observed order of convergence and
  // the points of the page's convergence plot. Below h the error reaches the
  // round-off floor, so the step is not halved further.
  function runRadialInfallBenchmark({ id, maxLambda }) {
    const params = { M: 1, a: 0, q: 0 };
    const startRadius = 10;
    const step = VALIDATION_INTEGRATION.infallStep;
    const radiusAt = (tau) => Math.pow(Math.pow(startRadius, 1.5) - 1.5 * Math.SQRT2 * tau, 2 / 3);
    // t = -4 [G(x)] from x0 to x, with x = sqrt(r / 2M).
    const primitive = (x) => x * x * x / 3 + x + 0.5 * Math.log((x - 1) / (x + 1));
    const timeAt = (tau) => -4 * (primitive(Math.sqrt(radiusAt(tau) / 2)) - primitive(Math.sqrt(startRadius / 2)));
    const initialState = initialStateFromConstants(params, {
      radius: startRadius, energy: 1, angularMomentum: 0, massive: true, radialDirection: "ingoing"
    });
    // Only the finest run stores every step, for the pointwise check.
    const sizes = [8 * step, 4 * step, 2 * step, step];
    const results = sizes.map((size, index) => integrateValidationGeodesic(params, initialState, maxLambda, {
      step: size,
      sampleEvery: index === sizes.length - 1 ? 1 : VALIDATION_INTEGRATION.maxSteps
    }));
    const finest = results[results.length - 1];
    let radialError = 0;
    let timeError = 0;
    finest.points.forEach((state, index) => {
      if (index === 0) return;
      const tau = finest.sampleLambdas[index];
      radialError = Math.max(radialError, Math.abs(state[1] - radiusAt(tau)) / radiusAt(tau));
      timeError = Math.max(timeError, Math.abs(state[0] - timeAt(tau)) / timeAt(tau));
    });
    const errors = results.map((result) => Math.abs(result.finalState[1] - radiusAt(result.lambda)));
    // The two order rows keep comparing 4h with 2h and 2h with h.
    const measurements = [
      validationMeasurement("analyticalRadius", radialError, VALIDATION_TOLERANCES.analyticalInfallRelative),
      validationMeasurement("analyticalCoordinateTime", timeError, VALIDATION_TOLERANCES.analyticalInfallRelative),
      validationMeasurement(
        "convergenceOrderCoarse",
        Math.log2(errors[1] / errors[2]),
        VALIDATION_TOLERANCES.convergenceOrder,
        4
      ),
      validationMeasurement(
        "convergenceOrderFine",
        Math.log2(errors[2] / errors[3]),
        VALIDATION_TOLERANCES.convergenceOrder,
        4
      )
    ];
    return {
      ...geodesicBenchmarkResult(id, results, maxLambda, measurements),
      convergence: sizes.map((size, index) => ({ step: size, error: errors[index] }))
    };
  }

  // Non-equatorial orbit around a rotating, charged hole: there is no closed
  // form, but E, L_z, the Carter constant and the normalization are exact
  // invariants. A first-order integrator drifts far outside these tolerances.
  function runInvariantBenchmark(configuration) {
    const { id, params, initial, maxLambda } = configuration;
    // Only the invariant checks are read, and integrateGeodesic tracks those
    // at every step, so no trajectory points are stored.
    const result = integrateValidationGeodesic(
      params, initialStateFromLocal(params, initial), maxLambda,
      { guardCoordinates: true, sampleEvery: VALIDATION_INTEGRATION.maxSteps }
    );
    const measurements = [
      ...invariantMeasurements(result.checks),
      validationMeasurement(
        "carterConstant",
        result.checks.scaledCarterChange,
        VALIDATION_TOLERANCES.relativeConservation
      )
    ];
    return geodesicBenchmarkResult(id, [result], maxLambda, measurements);
  }

  // At the photon sphere the circular-orbit frequency from the geodesic
  // condition (keplerianAngularVelocity) must also make the orbit null.
  function photonSphereNullResidual(params, sense) {
    const radius = photonSphereRadius(params, sense);
    const omega = radius === null ? null : keplerianAngularVelocity(params, radius, sense);
    if (omega === null) return NaN;
    const g = metric(params, radius, Math.PI / 2);
    return g[0][0] + 2 * omega * g[0][3] + omega * omega * g[3][3];
  }

  // Weak-field check of the lensing deflection formula (re-implemented here,
  // not read from computeLensingTable): with the camera far from the hole
  // compared to the impact parameter (b/r small), the deflection should
  // approach the textbook 4M/b bending toward the hole, i.e. -4M/b here. See
  // computeLensingTable for why this only holds in that regime.
  // Runs computeLensingTable itself, with two samples (0 and `angle`), so
  // the page validation covers the table's launch and deflection rather
  // than a copy of them.
  function runLensingWeakFieldCheck(configuration) {
    const { id, params, cameraRadius, angle, escapeRadius, maxLambda, step, maxSteps, tolerance } = configuration;
    const sample = computeLensingTable(params, {
      cameraRadius, samples: 2, maxAngle: angle, escapeRadius, maxLambda, step, maxSteps
    }).samples[1];
    const impactParameter = Math.abs(sample.impactParameter ?? NaN);
    const { deflection } = sample;
    // Bending toward the hole brings the asymptotic angle below the launch
    // angle, so in this convention the expected deflection is -4M/b.
    const weakFieldReference = -4 * params.M / impactParameter * 180 / Math.PI;
    const relativeError = deflection === null
      ? Infinity : Math.abs(deflection - weakFieldReference) / Math.abs(weakFieldReference);
    return {
      id,
      impactParameter,
      deflection,
      weakFieldReference,
      stopReason: sample.stopReason,
      relativeError,
      tolerance,
      passed: deflection !== null && relativeError <= tolerance
    };
  }

  function runScientificValidation() {
    const schwarzschild = { M: 1, a: 0, q: 0 };
    const kerr = { M: 1, a: 0.7, q: 0 };
    const schwarzschildProperties = () => geometryProperties(schwarzschild, "schwarzschild");
    const reissnerNordstrom = { M: 1, a: 0, q: 0.6 };
    const kerrNewman = { M: 1, a: 0.6, q: 0.48 };
    const analyticalMeasurement = (entry) => ({
      ...validationMeasurement(
        entry.id,
        isolated(entry.computed, () => NaN),
        VALIDATION_TOLERANCES.analyticalAbsolute,
        entry.reference
      ),
      unit: entry.unit
    });
    const analyticalCases = [
      {
        id: "schwarzschildHorizon",
        reference: 2,
        computed: () => schwarzschildProperties().outer,
        unit: "M"
      },
      {
        id: "schwarzschildPhotonOrbit",
        reference: 3,
        computed: () => Number.parseFloat(schwarzschildProperties().orbitInfo.photon),
        unit: "M"
      },
      {
        id: "schwarzschildIsco",
        reference: 6,
        computed: () => Number.parseFloat(schwarzschildProperties().orbitInfo.isco),
        unit: "M"
      },
      {
        id: "kerrHorizon",
        reference: 1 + Math.sqrt(1 - 0.7 * 0.7),
        computed: () => horizonData(kerr).outer,
        unit: "M"
      },
      {
        // r± = M ± sqrt(M² - a² - q²); these parameters make both roots exact decimals.
        id: "reissnerNordstromOuterHorizon",
        reference: 1.8,
        computed: () => horizonData(reissnerNordstrom).outer,
        unit: "M"
      },
      {
        id: "reissnerNordstromInnerHorizon",
        reference: 0.2,
        computed: () => horizonData(reissnerNordstrom).inner,
        unit: "M"
      },
      {
        id: "kerrNewmanOuterHorizon",
        reference: 1.64,
        computed: () => horizonData(kerrNewman).outer,
        unit: "M"
      },
      {
        id: "kerrNewmanInnerHorizon",
        reference: 0.36,
        computed: () => horizonData(kerrNewman).inner,
        unit: "M"
      },
      {
        id: "reissnerNordstromPhotonSphere",
        reference: 0,
        computed: () => photonSphereNullResidual(reissnerNordstrom, "prograde"),
        unit: ""
      },
      {
        // q² = 5/8 puts the photon sphere exactly at r = 2.5M.
        id: "reissnerNordstromPhotonSphereRadius25",
        reference: 2.5,
        computed: () => photonSphereRadius({ M: 1, a: 0, q: Math.sqrt(5 / 8) }),
        unit: "M"
      },
      {
        id: "kerrPhotonSpherePrograde",
        reference: 0,
        computed: () => photonSphereNullResidual(kerr, "prograde"),
        unit: ""
      },
      {
        id: "kerrPhotonSphereRetrograde",
        reference: 0,
        computed: () => photonSphereNullResidual(kerr, "retrograde"),
        unit: ""
      },
      {
        id: "kerrNewmanPhotonSpherePrograde",
        reference: 0,
        computed: () => photonSphereNullResidual(kerrNewman, "prograde"),
        unit: ""
      },
      {
        id: "kerrNewmanPhotonSphereRetrograde",
        reference: 0,
        computed: () => photonSphereNullResidual(kerrNewman, "retrograde"),
        unit: ""
      },
      {
        id: "schwarzschildKeplerOmega",
        reference: Math.sqrt(1 / Math.pow(10, 3)),
        computed: () => keplerianAngularVelocity(schwarzschild, 10, "prograde"),
        unit: "M⁻¹"
      },
      {
        id: "kerrKeplerOmegaPrograde",
        reference: Math.sqrt(kerr.M) / (Math.pow(10, 1.5) + kerr.a * Math.sqrt(kerr.M)),
        computed: () => keplerianAngularVelocity(kerr, 10, "prograde"),
        unit: "M⁻¹"
      },
      {
        id: "kerrKeplerOmegaRetrograde",
        reference: -Math.sqrt(kerr.M) / (Math.pow(10, 1.5) - kerr.a * Math.sqrt(kerr.M)),
        computed: () => keplerianAngularVelocity(kerr, 10, "retrograde"),
        unit: "M⁻¹"
      },
      {
        // Standard closed form for the redshift of matter on a circular
        // Schwarzschild orbit at the ISCO: g = sqrt(1 - 3M/r).
        id: "schwarzschildIscoRedshift",
        reference: Math.sqrt(1 - 3 / 6),
        computed: () => diskRedshiftFactor(schwarzschild, 6, "prograde"),
        unit: ""
      },
      {
        // The ergosphere drawn in 3D is the surface g_tt = 0. (It used to be
        // checked against the horizon at the pole, where both formulas give
        // M + sqrt(M^2 - a^2 - q^2) and nothing could fail.)
        id: "kerrNewmanStaticLimit",
        reference: 0,
        computed: () => metric(kerrNewman, outerStaticLimitAtTheta(kerrNewman, Math.PI / 3), Math.PI / 3)[0][0],
        unit: ""
      },
      {
        // Standard closed-form Schwarzschild ISCO orbital constants.
        id: "schwarzschildIscoEnergy",
        reference: 2 * Math.sqrt(2) / 3,
        computed: () => circularOrbitFourVelocity(schwarzschild, 6, "prograde").energy,
        unit: ""
      },
      {
        id: "schwarzschildIscoAngularMomentum",
        reference: 2 * Math.sqrt(3),
        computed: () => circularOrbitFourVelocity(schwarzschild, 6, "prograde").angularMomentum,
        unit: "M"
      },
      // At the Kerr ISCO, and only there, the circular-orbit energy from the
      // metric is E = sqrt(1 - 2M/(3r)) (Bardeen, Press & Teukolsky 1972):
      // a check of iscoRadius that shares nothing with its z1/z2 formula.
      ...["prograde", "retrograde"].map((sense) => {
        const radius = iscoRadius(kerr, sense);
        return {
          id: sense === "prograde" ? "kerrIscoEnergyPrograde" : "kerrIscoEnergyRetrograde",
          reference: Math.sqrt(1 - 2 / (3 * radius)),
          computed: () => circularOrbitFourVelocity(kerr, radius, sense).energy,
          unit: ""
        };
      })
    ].map(analyticalMeasurement);

    // Edges of the shadow contour drawn on the page, for a distant observer on
    // the equator (theta_o = pi/2, where alpha = -xi), against closed forms
    // that share no root finding with shadowContour.
    const kerrShadow = { M: 1, a: 0.9, q: 0 };
    // Bardeen's equatorial circular photon orbits r = 2M(1 + cos[(2/3) arccos(-+a/M)])
    // and their impact parameter xi = -(r^3 - 3Mr^2 + a^2 r + a^2 M) / (a (r - M)).
    const bardeenOrbit = (sign) => 2 * (1 + Math.cos(2 / 3 * Math.acos(sign * kerrShadow.a)));
    const bardeenXi = (r) => -(r ** 3 - 3 * r ** 2 + kerrShadow.a ** 2 * (r + 1)) / (kerrShadow.a * (r - 1));
    const edgeAlphas = (params) => shadowContour(params, Math.PI / 2).points.map((point) => point.alpha);
    const shadowCases = [
      {
        id: "schwarzschildShadowRadius",
        reference: 3 * Math.sqrt(3),
        computed: () => Math.max(...edgeAlphas(schwarzschild)),
        unit: "M"
      },
      {
        // q^2 = 5/8 puts the photon sphere at r_p = 2.5M, where f(r_p) = 0.3
        // and the shadow radius is r_p / sqrt(f(r_p)).
        id: "reissnerNordstromShadowRadius",
        reference: 2.5 / Math.sqrt(0.3),
        computed: () => Math.max(...edgeAlphas({ M: 1, a: 0, q: Math.sqrt(5 / 8) })),
        unit: "M"
      },
      {
        id: "kerrShadowProgradeEdge",
        reference: -bardeenXi(bardeenOrbit(-1)),
        computed: () => Math.min(...edgeAlphas(kerrShadow)),
        unit: "M"
      },
      {
        id: "kerrShadowRetrogradeEdge",
        reference: -bardeenXi(bardeenOrbit(1)),
        computed: () => Math.max(...edgeAlphas(kerrShadow)),
        unit: "M"
      }
    ].map(analyticalMeasurement);

    const familyCases = [
      { id: "schwarzschildFamily", q: 0, a: 0, reference: "schwarzschild" },
      { id: "reissnerNordstromFamily", q: 0.2, a: 0, reference: "reissnerNordstrom" },
      { id: "kerrFamily", q: 0, a: 0.7, reference: "kerr" },
      { id: "kerrNewmanFamily", q: 0.2, a: 0.7, reference: "kerrNewman" }
    ].map((entry) => {
      const computed = classifySpacetime(entry.q !== 0, entry.a !== 0);
      return { ...entry, computed, passed: computed === entry.reference };
    });

    const tensorPoint = { params: { M: 1, a: 0.7, q: 0.2 }, r: 10, theta: Math.PI / 3 };
    const tensorCases = [
      validationMeasurement(
        "metricInverse",
        isolated(() => {
          const tensorMetric = metric(tensorPoint.params, tensorPoint.r, tensorPoint.theta);
          return maxIdentityResidual(tensorMetric, inverseMetric(tensorMetric));
        }, () => NaN),
        VALIDATION_TOLERANCES.tensorResidual
      ),
      validationMeasurement(
        "christoffelSymmetry",
        isolated(
          () => maxChristoffelSymmetryResidual(christoffelSymbols(tensorPoint.params, tensorPoint.r, tensorPoint.theta)),
          () => NaN
        ),
        VALIDATION_TOLERANCES.christoffelSymmetry
      )
    ];

    // A benchmark that throws keeps the shape of a result, so the page shows
    // it as one failed row next to the others.
    const failedBenchmark = (configuration, error) => ({
      id: configuration.id,
      maxLambda: configuration.maxLambda,
      completed: false,
      stopReason: failureReason(error),
      measurements: [{ id: "computationError", reference: NaN, computed: NaN, error: NaN, tolerance: NaN, passed: false }],
      passed: false
    });
    const geodesicCases = [
      [runGeodesicBenchmark, {
        id: "photonCircular",
        radius: 3,
        energy: 1,
        angularMomentum: 3 * Math.sqrt(3),
        massive: false,
        maxLambda: VALIDATION_INTEGRATION.photonMaxLambda
      }],
      [runGeodesicBenchmark, {
        id: "massiveCircular",
        radius: 8,
        energy: (1 - 2 / 8) / Math.sqrt(1 - 3 / 8),
        angularMomentum: Math.sqrt(8) / Math.sqrt(1 - 3 / 8),
        massive: true,
        maxLambda: VALIDATION_INTEGRATION.massiveMaxLambda
      }],
      [runRadialInfallBenchmark, { id: "radialInfall", maxLambda: VALIDATION_INTEGRATION.infallMaxLambda }],
      [runInvariantBenchmark, {
        id: "kerrNewmanInclined",
        params: { M: 1, a: 0.7, q: 0.2 },
        initial: { radius: 12, latitude: 23, azimuth: 110, elevation: 20, speed: 0.4, massive: true, photonEnergy: 1 },
        maxLambda: VALIDATION_INTEGRATION.massiveMaxLambda
      }]
    ].map(([run, configuration]) => isolated(
      () => run(configuration),
      (error) => failedBenchmark(configuration, error)
    ));

    const lensingCases = [
      {
        id: "schwarzschildWeakFieldDeflection",
        params: schwarzschild,
        cameraRadius: 2000,
        angle: 8,
        escapeRadius: 40000,
        maxLambda: 80000,
        // h = 8 keeps the integration error (~2e-7 degrees) negligible next to
        // the ~0.6 % gap from the leading-order 4M/b formula measured here.
        step: 8,
        maxSteps: 40000,
        tolerance: VALIDATION_TOLERANCES.lensingWeakFieldRelative
      }
    ].map((configuration) => isolated(() => runLensingWeakFieldCheck(configuration), (error) => ({
      id: configuration.id,
      deflection: null,
      weakFieldReference: NaN,
      stopReason: failureReason(error),
      relativeError: Infinity,
      tolerance: configuration.tolerance,
      passed: false
    })));

    const passed = analyticalCases.every((entry) => entry.passed)
      && familyCases.every((entry) => entry.passed)
      && tensorCases.every((entry) => entry.passed)
      && geodesicCases.every((entry) => entry.passed)
      && lensingCases.every((entry) => entry.passed)
      && shadowCases.every((entry) => entry.passed);
    return {
      passed,
      tolerances: VALIDATION_TOLERANCES,
      integration: VALIDATION_INTEGRATION,
      analyticalCases,
      familyCases,
      tensorPoint,
      tensorCases,
      geodesicCases,
      lensingCases,
      shadowCases
    };
  }

  window.KerrNewmanPhysics = Object.freeze({
    SI,
    NUMERICS,
    VALIDATION_TOLERANCES,
    VALIDATION_INTEGRATION,
    physicalToGeometrized,
    geometrizedToPhysical,
    angularMomentumForSpin,
    dimensionlessParameters,
    classifySpacetime,
    detectSpacetime,
    horizonData,
    geometryProperties,
    outerStaticLimitAtTheta,
    iscoRadius,
    photonSphereRadius,
    circularOrbitInformation,
    keplerianAngularVelocity,
    circularOrbitFourVelocity,
    diskRedshiftFactor,
    diskTemperature,
    blackbodyColor,
    metric,
    metricDerivatives,
    inverseMetric,
    christoffelSymbols,
    conservedQuantities,
    initialStateFromConstants,
    initialStateFromLocal,
    localConditionsFromState,
    zamoFrame,
    geodesicRightHandSide,
    rk4Step,
    rk4Stages,
    integrateGeodesic,
    integrateCoarser,
    convergenceEstimate,
    computeLensingTable,
    escapeDeflection,
    nonzeroChristoffelAt,
    matrixProduct,
    maxIdentityResidual,
    maxChristoffelSymmetryResidual,
    runGeodesicBenchmark,
    runScientificValidation,
    criticalImpactParameters,
    celestialCoordinates,
    shadowContour
  });
}());
