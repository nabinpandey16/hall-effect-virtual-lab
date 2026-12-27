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
