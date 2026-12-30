---
title: Making the Normal Mode Analysis faster, mostly by computing less
date: '2026-12-30 13:00:00'
author: Tim Bernhard
slug: making-the-normal-mode-analysis-faster
draft: false
categories:
  - Programming
  - Studies
sketch: tuningfork
translationKey: making-the-normal-mode-analysis-faster
---

The exact Normal Mode Analysis in [pylimer-tools](https://github.com/GenieTim/pylimer-tools) got about 9 times faster this year on my computer, and none of that is thanks to my code.
The larger gain comes from no longer computing all eigenvalues: a network of 200,000 beads now takes 8 seconds.
There is a faster option still, but it is wrong at low frequencies, which is where rubber gets interesting.

The [Normal Mode Analysis](https://doi.org/10.1021/acs.macromol.4c01429) (NMA) predicts how a polymer network responds to being deformed at different frequencies <inline-math>\omega</inline-math>. The result is the storage modulus <inline-math>G^\prime(\omega)</inline-math>, the elastic part, and the loss modulus <inline-math>G^{\prime\prime}(\omega)</inline-math>, the part that is dissipated. Both follow from the eigenvalues of the network's connectivity matrix, which has one row per bead (a small piece of a polymer chain). Small eigenvalues belong to slow, "soft" motions, and determine the behaviour at low frequencies.

Computing all eigenvalues of a dense matrix takes time proportional to <inline-math>N^3</inline-math> and memory proportional to <inline-math>N^2</inline-math>. For 200,000 beads, the matrix alone would need 320 GB.

## What I measured

The networks resemble PDMS (silicone), with 45 beads per strand, 95% of the reactive sites reacted, and randomly sampled entanglements. The time covers the eigenvalues plus both moduli at 100 frequencies, with <inline-math>\omega\tau</inline-math> from <inline-math>10^{-5}</inline-math> to <inline-math>10</inline-math>, where <inline-math>\tau</inline-math> is the time unit of the model (the friction of a bead divided by the spring constant).

Everything ran on an Apple M3 Pro (12 cores, 36 GB RAM). I built each release from its git tag and gave them all the same networks. Version 0.3.19 (March 2026) is the last one before the optimization work, 0.10.0 is from the 28th of December. The numbers are medians of three runs, except for the exact method and the 200,000 beads, which had one run per release with up to three repetitions inside. It is a desktop in normal use, so ignore differences below about 20%.

![Time versus number of beads on logarithmic axes: the exact method reaches 8.6 seconds at 8,000 beads, Hybrid needs 7.9 seconds for 200,000 beads, and KPM and SLQ stay below half a second](/assets/images/2026/nma-time-vs-number-of-beads.png)

_Time for one analysis with version 0.10.0, and with 0.3.19 for comparison (dashed). Both axes are logarithmic._

## Exact: 9 times faster, thanks to OpenBLAS

With 4,004 beads, the exact calculation went from 14.8 s in 0.3.19 to 1.5 s in 0.10.0. Both versions call the same LAPACK routine, `dsyevr`. The difference is who provides it: my build of 0.3.19 was linked to the reference LAPACK from Homebrew, the later ones to OpenBLAS.

With the 0.3.19 binary relinked against OpenBLAS, and nothing recompiled, it took 1.58 s, compared to 1.62 s for 0.10.0 measured alongside. So if your installation already used OpenBLAS or MKL, you gained nothing here.

In February, I [wondered](https://www.genieblog.ch/blog/en/2026/tools-i-wanted-to-investigate-during-my-phd-but-did-not/) whether other linear algebra libraries could speed up my codes. Checking which one I was linking to would have been a start.

Since 0.5.0, the time at this size has been flat. Large networks (in 0.10.0, connected parts of more than 5,000 beads) are handled differently: a sparse method finds the eigenvalues slice by slice, without storing the dense matrix. For 8,008 beads, the whole process stayed at 90 MB, where the matrix alone would be 513 MB. But it still took 8.6 s. With 0.4.1, which used this method for both sizes, twice the beads took about four times as long. If that continued, 200,000 beads would take on the order of one and a half hours. I did not try this time; such attempts were made while during my PhD, but feel unworthy now.

## A bug I found on the way

Comparing the results between releases showed that 0.3.19 was not only slower, but also wrong for the network with 4,004 beads: <inline-math>G^\prime</inline-math> was up to 13.5% too low at low frequencies.

The cause is one line that was supposed to round tiny eigenvalues to zero. It used a true/false mask where Eigen expects indices, so instead of the tiny eigenvalues, it always set entries 0 and 1 to zero. A network has one zero eigenvalue per connected part. With two or more parts, the first two are zero anyway and nothing happens. If everything is connected, the softest real mode is lost.

This is fixed since 0.4.1, and all releases since then agree with each other. If you used an older version on a fully connected network, please [update](https://github.com/GenieTim/pylimer-tools/blob/main/CHANGELOG.md) and check your low-frequency results:

```bash
pip install --upgrade pylimer-tools
```

Thankfully, this does not affect the published results in our [paper](https://doi.org/10.1021/acs.macromol.4c01429), as yet another software was used there.

## Not computing all eigenvalues

The moduli are sums over all eigenvalues, so it is enough to know how the eigenvalues are distributed. Three methods estimate that, mainly from products of the sparse matrix with random vectors:

- **KPM** (Kernel Polynomial Method, since 0.4.1) approximates the distribution by polynomials, which smears out details.
- **SLQ** (Stochastic Lanczos Quadrature, since 0.7.0) represents it by a small set of well-chosen points and weights.
- **Hybrid** (since 0.7.0) computes the 100 softest modes exactly, and leaves the rest to SLQ.

These are the times for 50,050 beads, with default settings:

| Release | KPM     | SLQ     | Hybrid |
| ------- | ------- | ------- | ------ |
| 0.4.1   | 6.10 s  | –       | –      |
| 0.5.0   | 0.168 s | –       | –      |
| 0.7.0   | 0.083 s | 0.145 s | 2.09 s |
| 0.8.0   | 0.084 s | 0.140 s | 2.11 s |
| 0.9.0   | 0.043 s | 0.083 s | 1.91 s |
| 0.10.0  | 0.055 s | 0.089 s | 1.34 s |

KPM became about 110 times faster in total. The biggest single step is 0.5.0 with a factor of 36. That release added multithreading, support for Apple GPUs, and working on several random vectors per pass over the matrix. Later, 0.9.0 added a product identity that yields two polynomial terms per matrix product. I did not measure these separately, but most of the gain does not need the GPU: on the CPU alone, 0.10.0 takes 0.27 s.

For 200,200 beads, Hybrid went from 16.2 s in 0.7.0 to 7.9 s in 0.10.0, and from 2.9 GB of memory to 0.95 GB.

### The GPU is not always a good idea

| Beads   | KPM, CPU / GPU  | SLQ, CPU / GPU  | Hybrid, CPU / GPU |
| ------- | --------------- | --------------- | ----------------- |
| 4,004   | 0.020 / 0.043 s | 0.017 / 0.067 s | 0.059 / 0.123 s   |
| 50,050  | 0.271 / 0.061 s | 0.117 / 0.089 s | 1.23 / 1.32 s     |
| 200,200 | 1.80 / 0.42 s   | 0.63 / 0.34 s   | not measured      |

For large networks, the GPU makes KPM about 4 times faster. For Hybrid, it does not help. At 4,004 beads, it is 2 to 4 times _slower_ than the CPU, but the automatic choice uses it from 3,000 beads on. SLQ got its GPU support in 0.9.0, and at this size went from 0.018 s to 0.067 s. The threshold is too low, at least on this machine. Until that is changed, `backend=pt.ComputeBackend.CPU` in the configuration helps.

## Fast, but wrong where it matters

![Relative error of the storage modulus versus frequency: at low frequencies KPM is off by almost 500 percent, SLQ by about 1.4 percent and Hybrid by 0.03 percent; above a frequency of 0.01 all are within about 3 percent](/assets/images/2026/nma-error-vs-frequency.png)

_Error of <inline-math>G^\prime</inline-math> compared to the exact calculation, for 4,004 beads and version 0.10.0. Both axes are logarithmic._

At high frequencies, all three are within a few percent. For <inline-math>\omega\tau</inline-math> below <inline-math>10^{-3}</inline-math>, KPM is off by 363% on average, as it cannot resolve the few softest modes. In fairness, this <inline-math>G^\prime</inline-math> is tiny there, which inflates relative errors, and the full storage modulus also contains the equilibrium modulus, which has to come from elsewhere, e.g., from the [Force Balance](https://www.genieblog.ch/blog/en/2026/force-balance-60-times-faster/).

SLQ looks fine here, with 1.4%, but do not rely on it. In [this example](https://genietim.github.io/pylimer-tools/auto_examples/normal_mode_analysis/plot_kpm_limitations_and_hybrid.html), with networks that are only just connected, <inline-math>G^\prime</inline-math> at <inline-math>\omega\tau = 10^{-5}</inline-math> is off by 89% with SLQ and by 88 to 97% with KPM. With Hybrid, the error is below 0.01%.

## Which one to use

- **Up to a few thousand beads:** `solve_exact()`. It takes a second or two.
- **Larger, and low frequencies matter:** `HybridConfig`.
- **Larger, and only high frequencies matter** (<inline-math>\omega\tau</inline-math> above roughly <inline-math>10^{-2}</inline-math>), or for quick scans: SLQ or KPM. They are similarly fast; I would take SLQ.

Note that `solve_approx()` without a configuration only picks Hybrid up to 30,000 beads, and SLQ above. For large networks, ask for Hybrid explicitly:

```python
import numpy as np
import pylimer_tools_cpp as pt

# one entry per bond (or entanglement): the indices of the two beads
bonds = [(i, i + 1) for i in range(299)] + [(20, 150), (90, 270)]
bond_from, bond_to = zip(*bonds)
analyzer = pt.NormalModeAnalyzer(bond_from, bond_to)

omega = np.logspace(-5, 1, 100)  # in units of 1/τ
spectrum = analyzer.solve_approx(pt.HybridConfig(num_exact_low_modes=100))
storage, loss = spectrum.moduli(omega)

# if the network is small enough, check:
storage_exact, loss_exact = analyzer.solve_exact().moduli(omega)
```

Do that check once on a smaller network of the same kind. [This example](https://genietim.github.io/pylimer-tools/auto_examples/normal_mode_analysis/plot_kpm_vs_exact_pdms.html) does so for different strand lengths and conversions; the rest is in the [documentation](https://genietim.github.io/pylimer-tools/), and the software is described in [this paper](https://doi.org/10.5334/jors.609).
