"""Published test problems for Kerr geodesics: exact values, this site's solver, EinsteinPy.

Writes results.json, which the page's table and the tests read. See README.md.
"""
import json
import math
import subprocess
import sys
import warnings
from importlib.metadata import version
from multiprocessing import Pool
from pathlib import Path

import mpmath as mp
import numpy as np
import sympy as sp
from scipy.integrate import solve_ivp

HERE = Path(__file__).parent
RESULTS = HERE / "results.json"
ORDER = 4            # EinsteinPy's FANTASY integrator, same order as the site's RK4
COUPLINGS = (1.0, 0.01)  # its default omega, and the one its manual advises for captures and grazing orbits
mp.mp.dps = 40


# ---- Exact values, 40 digits -------------------------------------------------

def spherical_photon(label, r):
    """Chan et al. 2018 (GRay2), Table 1: a = M, constants from Teo 2003."""
    a = mp.mpf(1)
    phi = -(r**3 - 3*r**2 + a**2*r + a**2) / (a*(r - 1))
    q = -r**3 * (r**3 - 6*r**2 + 9*r - 4*a**2) / (a**2 * (r - 1)**2)
    # u = cos(theta): a^2 u^4 + (Phi^2 + Q - a^2) u^2 - Q = 0 at the turning points.
    b = phi**2 + q - a**2
    root = mp.sqrt(b**2 + 4*a**2*q)
    u_max, u_low = mp.sqrt((root - b) / (2*a**2)), -(root + b) / (2*a**2)
    delta, p = r**2 - 2*r + a**2, r**2 + a**2 - a*phi
    azimuth = 4 * mp.quad(
        lambda x: (-a + phi/(1 - (u_max*mp.sin(x))**2) + a*p/delta) / (a*mp.sqrt((u_max*mp.sin(x))**2 - u_low)),
        [0, mp.pi/4, mp.pi/2])
    return {"id": f"sphericalPhoton{label}", "measure": "azimuthPerOscillation", "a": 1.0, "step": 0.01,
            "position": [0, float(r), math.pi/2, 0], "momentum": [-1, 0, float(mp.sqrt(q)), float(phi)],
            "maxCosTheta": float(u_max), "exact": float(azimuth)}


def deflection(b):
    """Equatorial photon with impact parameter b = L/E, a = 0.9, between two passages at r = 30."""
    a, far = mp.mpf("0.9"), mp.mpf(30)
    radial = lambda r: (r**2 + a**2 - a*b)**2 - (r**2 - 2*r + a**2)*(b - a)**2
    # R(r) = r (r^3 + (a^2 - b^2) r + 2 (b - a)^2) = r (r - r_min) (r^2 + r_min r + rest).
    r_min = max(mp.re(x) for x in mp.polyroots([1, 0, a**2 - b**2, 2*(b - a)**2], maxsteps=200, extraprec=200)
                if abs(mp.im(x)) < mp.mpf(10)**-25)
    rest = r_min**2 + a**2 - b**2
    # r = r_min + s^2 removes the square root at the closest approach.
    def rate(s):
        r = r_min + s**2
        return 2*(b - a + a*(r**2 + a**2 - a*b)/(r**2 - 2*r + a**2)) / mp.sqrt(r*(r**2 + r_min*r + rest))
    edge = mp.sqrt(far - r_min)
    swept, beyond = 2*mp.quad(rate, [0, 1, edge]), 2*mp.quad(rate, [edge, 10*edge, mp.inf])
    return {"id": f"deflection{'Prograde' if b > 0 else 'Retrograde'}{abs(b)}", "measure": "azimuthBetweenPassages",
            "a": 0.9, "step": 0.01, "impactParameter": b,
            "position": [0, 30, math.pi/2, 0],
            "momentum": [-1, float(-mp.sqrt(radial(far)) / (far**2 - 2*far + a**2)), 0, b],
            "exact": float(swept), "deflection": float(abs(swept + beyond) - mp.pi)}


def massive_orbit():
    """Christian & Chan 2021 (FANTASY), Sect. 5.3, Figs. 3-5: smallest step of Fig. 4, span of Fig. 5."""
    return {"id": "massiveOrbit", "measure": "carterDrift", "a": 0.5, "step": 0.1, "lambda": 1000,
            "position": [0, 20, math.pi/2, 0], "momentum": [-0.9764550153430405, 0, 3.8, 3],
            "carter": 3.8**2, "exact": 0.0}


def cases():
    three = mp.sqrt(3)
    orbits = [("A", mp.mpf("1.8")), ("B", mp.mpf(2)), ("D", 1 + three), ("E", mp.mpf(3)), ("F", 1 + 2*mp.sqrt(2))]
    return [*(spherical_photon(*orbit) for orbit in orbits), massive_orbit(), *(deflection(b) for b in (-10, -8, 4, 5, 10))]


# ---- EinsteinPy ----------------------------------------------------------------

def hamiltonian_flow():
    """dx/dlambda and dp/dlambda in Kerr, for the last fraction of a step."""
    r, th, pt, pr, pth, pph, a = symbols = sp.symbols("r th pt pr pth pph a")
    delta = r**2 - 2*r + a**2
    h = (delta*pr**2 + pth**2 + (pph/sp.sin(th) + a*sp.sin(th)*pt)**2
         - ((r**2 + a**2)*pt + a*pph)**2/delta) / (2*(r**2 + a**2*sp.cos(th)**2))
    slopes = sp.lambdify(symbols, [*(sp.diff(h, p) for p in (pt, pr, pth, pph)), -sp.diff(h, r), -sp.diff(h, th)], "math", cse=True)

    def flow(a_value):
        def right_hand_side(_, y):
            t, radius, theta, phi, fr, fth = slopes(y[1], y[2], y[4], y[5], y[6], y[7], a_value)
            return [t, radius, theta, phi, 0, fr, fth, 0]
        return right_hand_side
    return flow


def einsteinpy_value(job):
    entry, omega = job
    from einsteinpy.geodesic.utils import _kerr
    from einsteinpy.integrators import GeodesicIntegrator
    a, step, timelike = entry["a"], entry["step"], entry["measure"] == "carterDrift"
    integrator = GeodesicIntegrator(metric=_kerr, metric_params=(a,), q0=np.array(entry["position"], dtype=float),
                                    p0=np.array(entry["momentum"], dtype=float), time_like=timelike,
                                    delta=step, order=ORDER, omega=omega, suppress_warnings=True)

    def advance():
        integrator.step()
        return np.concatenate(integrator.res_list[:2]).astype(float)

    if timelike:
        def carter(y):
            return y[6]**2 + math.cos(y[2])**2*(a**2*(1 - y[4]**2) + y[7]**2/math.sin(y[2])**2)
        initial = carter(np.concatenate([entry["position"], entry["momentum"]]))
        return entry["id"], omega, max(abs(carter(advance())/initial - 1) for _ in range(round(entry["lambda"]/step)))
    component, target, momentum = (2, math.pi/2, 6) if entry["measure"] == "azimuthPerOscillation" else (1, entry["position"][1], 5)
    y = advance()
    while integrator.step_num < 100/step:
        following = advance()
        if not np.all(np.isfinite(following)) or following[1] < 1:
            break
        if y[component] < target <= following[component] and following[momentum] > 0:
            def event(_, state):
                return state[component] - target
            event.terminal = True
            last = solve_ivp(hamiltonian_flow()(a), [0, 2*step], y, method="DOP853", rtol=1e-13, atol=1e-15, events=event)
            return entry["id"], omega, float(last.y_events[0][0][3])
        y = following
    return entry["id"], omega, None  # the photon was lost


def main():
    entries = cases()
    RESULTS.write_text(json.dumps({"cases": entries}))
    ours = json.loads(subprocess.run(["node", HERE / "simulator.cjs"], check=True, capture_output=True, text=True).stdout)
    print({k: ours[k] - next(e["exact"] for e in entries if e["id"] == k) for k in ours}, flush=True)
    with Pool(5) as pool:
        theirs = pool.map(einsteinpy_value, [(entry, omega) for entry in entries for omega in COUPLINGS], chunksize=1)
    for entry in entries:
        entry["simulatorError"] = abs(ours[entry["id"]] - entry["exact"])
        errors = {omega: None if value is None else abs(value - entry["exact"]) for name, omega, value in theirs if name == entry["id"]}
        entry["einsteinpyErrors"] = {str(omega): error for omega, error in errors.items()}
    packages = {name: version(name) for name in ("einsteinpy", "numpy", "scipy", "sympy", "mpmath")}
    RESULTS.write_text(json.dumps({"python": sys.version.split()[0], "packages": packages, "einsteinpyOrder": ORDER, "cases": entries}, indent=2) + "\n")


if __name__ == "__main__":
    main()
