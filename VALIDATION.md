# Validation log
Simulation only — no physical specimen observations.

## Executed numerical checks
- Node.js 24: **18/18 tests passed** using `node test-model.js`: SI benchmark, electron/hole sign, I/B parity, zero limits, current/field/density/thickness scaling, single-carrier magnetoresistance, tensor inversion, mixed-carrier low/high-field limits, compensation, offset rejection, zero-field resistivity, n/p density and mobility recovery, OLS, degenerate regression, unresolved sign, noise reproducibility and dataset consistency.
- Python 3.12: `python verify.py` passed independent SI benchmark and rational closed-form two-carrier comparison at 0, 0.1, 1 and 5 T. Default benchmark V_H = −1.872452722 mV, rho0 = 0.004623340055 Ω·m.
- JavaScript syntax check: model.js and app.js pass Node syntax checks.
- Four-polarity correction has a tolerance for 1 µV quantization, even when Gaussian noise is set to zero.
- No empirical validation, real instrument calibration, or standalone LaTeX compilation performed.

## Reproduction
```sh
node test-model.js
python verify.py
node --check app.js
```
The browser is intended for modern desktop and mobile screens. Browser interaction and deployed site checks are separate from analytical validation.

## Live browser verification (27 December 2026)
- GitHub Pages deployment completed successfully; opened the public site at https://nabinpandey16.github.io/hall-effect-virtual-lab/.
- Verified all ten pushed files matched the generated local content before this documentation update.
- Default n-type true Hall voltage −1.872 mV; B reversal +1.872 mV; both I and B reversed −1.872 mV; p-type sample +1.872 mV.
- Ideal-instrument nine-point sweep: RH = −6.24e−4 m³/C, n = 1.00e16 cm⁻³, mobility = 1350.0 cm²/(V·s), rho0 = 4.62e−3 Ω·m, R² displayed as 1.00000 (rounded).
- Verified blind mode conceals model voltage and carrier density controls. Inspected bench/data screenshots and native displayed equations in desktop Chrome.
- CSV, Markdown report, and LaTeX source each triggered completed browser downloads. No empirical measurement, physical device, mobile browser, or compiled LaTeX document was tested.
