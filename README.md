# Hall Effect and Semiconductor Characterization Virtual Laboratory

**Created by Nabin Pandey** · B.Sc. Physics, Tribhuvan University, Nepal.

An open educational browser laboratory for undergraduate solid-state physics, developed as part of the Virtual Physics Lab series. Explore how charge transport responds to perpendicular magnetic fields, how instrument offsets contaminate a measurement, and how the carrier type, density, and mobility can be inferred from data.

## Run

Open [the GitHub Pages lab](https://nabinpandey16.github.io/hall-effect-virtual-lab/), or download this repository and open `index.html`. No external runtime libraries, accounts, or network calls are required. MathML renders the equations natively; the LaTeX source is in `equations.tex`. Browser support for native MathML can vary.

## Experiments

- **n/p-type Hall measurement:** adjust current, field, carrier density, mobility, and sample geometry; reverse the field and current; inspect the animated Hall bar and meter polarity.
- **Instrumentation:** set contact misalignment, fixed voltage offset, noise and seed. The transverse raw reading includes longitudinal pickup and synthetic Gaussian noise with 1 µV quantization.
- **Four-polarity reversal:** record V(++), V(+−), V(−+), V(−−), plus two zero-field longitudinal readings. Compare raw, field-only, and odd–odd corrected signals.
- **Field sweep:** create a constant-current dataset, compare regressions, examine residuals, and estimate Hall coefficient, carrier density, resistivity and mobility. 95% slope intervals reflect regression scatter; density bounds are transformed from coefficient bounds only when the sign is resolved.
- **Two-carrier challenge:** the full classical Drude conductivity tensor describes electrons and holes; investigate nonlinear response and mobility-weighted sign.
- **Unknown specimen:** make an inference without being shown the carrier parameters, then reveal the synthetic reference. Not a secure examination or randomized hidden sample.
- Export raw reversal data and setup parameters as CSV, or a Markdown lab report with written observations. Changing setup requires a new dataset; current and field polarity can be reversed within a dataset. Noise sequence is reproducible from initial seed and action sequence.

## Physics and conventions

SI is used internally. Conventional current is along x and the signed magnetic field is along z. The transverse meter reports V(-y) − V(+y) = E_y w. For one carrier:

```math
R_H=\frac{1}{Nq},\quad V_H=\frac{R_H I B}{t},\quad
\rho_0=\frac{V_{xx}}{I}\frac{wt}{L},\quad \mu_H=\frac{|R_H|}{\rho_0}.
```

The ideal Hall voltage is odd in current and magnetic field. The estimator
`(V++ − V+− − V−+ + V−−)/4` rejects DC offset and current-odd, field-even longitudinal pickup. Real effects odd in both current and field are not rejected. For the mixed-carrier mode, conductivity tensor inversion yields field-dependent rhoXX and rhoYX; an ordinary one-carrier fit is only apparent. See the complete derivation in `equations.tex`.

## Research basis
1. NIST, [Resistivity and Hall Measurements](https://www.nist.gov/pml/nanoscale-device-characterization-division/popular-links/hall-effect/resistivity-and-hall). Experimental Hall polarity, carrier inference, offsets and field reversal. The NIST method uses van der Pauw geometry; this lab models a rectangular Hall bar instead.
2. University of Cologne, [Condensed Matter Physics I: Exercise 5 — Semiconductors](https://ph2.uni-koeln.de/fileadmin/Images/Arbeitsgruppen/Loosdrecht/Lectures/cmp1/SSP_EX5_SOL.pdf), WS14/15. Two-carrier Drude transport tensor.
3. ETH Zürich, [Lecture 17: Drude Model of Electric Current](https://ethz.ch/content/dam/ethz/special-interest/chab/icb/shih-lab-dam/documents/IEM-lecture/Lecture_2025/L17.pdf). Classical semiconductor transport.

## Scientific validation
Run `node test-model.js` and `python verify.py` (Python standard library and Node.js only). See [VALIDATION.md](VALIDATION.md). The model is benchmarked against analytical limits and independently implemented formulas, not real measurement data.

## Limitations

Assumes a homogeneous ohmic conductor with uniform perpendicular field, fixed mobility and density, ideal geometry, Hall factor 1 and no heating or quantum effects. Specimens are illustrative; measured transport can differ. Uncertainties omit thickness, current/field calibration, contact geometry, noise drift, and model error. Gaussian meter noise and resolution are pedagogical assumptions. A fit of a nonlinear mixed-carrier response is model-mismatched; the regression interval is not a complete physical uncertainty. The particle illustration is schematic and not to scale; relative population drawn is not quantitative. No observations from a physical apparatus are claimed.

## Acknowledgment

This project was conceived as part of Nabin Pandey's physics education initiative. OpenAI ChatGPT assisted with literature synthesis, implementation, documentation, and numerical verification. The scientific design and software remain open to review and correction. Inspired by the need for more accessible experimental physics learning, especially in settings where equipment access is limited.
