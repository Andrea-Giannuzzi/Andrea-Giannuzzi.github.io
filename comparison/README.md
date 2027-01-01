# Published test problems

Errors of this site's geodesic solver and of [EinsteinPy](https://github.com/einsteinpy/einsteinpy) 0.5.0 on test problems taken from the literature, against exact values computed to 40 digits. The page shows three of the 11 cases; `results.json` holds all of them.

| Cases | Source | Quantity |
|---|---|---|
| Five spherical photon orbits, a = M | Chan et al. 2018 (GRay2), Sect. 3.1, Table 1 | azimuth swept in one full oscillation in latitude |
| Inclined massive orbit, a = 0.5 M | Christian & Chan 2021 (FANTASY), Sect. 5.3, Figs. 3–5 | largest relative change of the Carter constant over 1000 M |
| Five equatorial photons, a = 0.9 M | Gold et al. 2020 (EHT), Sect. 3.1, Fig. 1 | azimuth swept between two passages at r = 30 M |

- Orbit C of the GRay2 table is left out: it crosses the poles, where Boyer–Lindquist coordinates, used by both codes, are singular.
- Gold et al. do not describe the setup of their deflection test. The spin and the impact parameters are chosen here; the exact value is the elliptic integral of Iyer & Hansen 2009, computed by quadrature. `deflection` is the full angle, from infinity to infinity; the errors are on the angle swept between the two passages. Here b = L/E is positive for photons co-rotating with the black hole; in their Fig. 1 it is negative.
- Both codes start from the same position and covariant momentum and take the same fixed step of the affine parameter. The last fraction of a step, up to the event that ends the measurement, is one shorter RK4 step for this site and a DOP853 run at 1e-13 for EinsteinPy.
- EinsteinPy runs at order 4 with two couplings ω: 1, its default, and 0.01, which its manual advises for captures and grazing geodesics. `null` means that the photon was lost before the end of the measurement. The massive orbit diverges with 0.01.
- With step 1 and ω = 1, EinsteinPy gives the errors of Fig. 4 of Christian & Chan: 1.7e-4 at order 2 and 1.1e-4 at order 4.

To run it again (a few minutes; needs Node):

```sh
python3 -m venv /tmp/benchmarks
/tmp/benchmarks/bin/pip install -r comparison/requirements.txt
/tmp/benchmarks/bin/python comparison/run.py
```
