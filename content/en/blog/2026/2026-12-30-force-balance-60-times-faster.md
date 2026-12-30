---
title: The Force Balance is now 60 times faster (if you set a cut-off)
date: '2026-12-30 14:00:00'
author: Tim Bernhard
slug: force-balance-60-times-faster
draft: false
categories:
  - Programming
  - Studies
sketch: hare
translationKey: force-balance-60-times-faster
---

In March, [pylimer-tools](https://github.com/GenieTim/pylimer-tools) needed 52 s and 6.7 GB of memory to predict the stiffness of a polymer network with 5 million beads. With the current release, it is 0.86 s and 0.32 GB. This post is about which release contributed what, including the one that made it a lot slower, and the option without which you will not see most of the gain.

The method is the [MEHP Force Balance](https://doi.org/10.1021/acspolymersau.5c00036), which predicts the equilibrium shear modulus, i.e., the stiffness of a network after everything has relaxed. Every polymer strand is replaced by a spring. Then, you search for the positions of the cross-links (the points where strands are tied together) at which all forces cancel, which is a sparse system of linear equations. The lengths of the springs give the modulus.

To get there from nothing but a composition, there are three steps:

1. **Link:** connect the chain ends to cross-links by Monte Carlo, with a probability that depends on the distance.
2. **Set up:** randomly sample entanglements (places where two chains cannot pass through each other) and build the network of springs.
3. **Solve** the linear system.

## The numbers

The test network has 100,000 strands of 50 beads each, so 5.05 million beads, with parameters for PDMS (silicone), cross-links that connect up to four strands, and 95% of the possible connections made.

![Stacked bars of the time for linking, setup and solving per release: 51.8 s in 0.3.19, 43.2 s in 0.4.1, stopped after 90 s in 0.5.0, 18.5 s in 0.7.0 and 0.8.0, 0.84 s in 0.9.0 and 0.86 s in 0.10.0](/assets/images/2026/force-balance-performance-by-release.png)

_Time from composition to modulus for 5 million beads, with a distance cut-off for the linking._

| Release | Link (s) | Set up (s) | Solve (s) | Total (s) | Peak memory (GB) | Total, 1 million beads (s) |
| ------- | -------- | ---------- | --------- | --------- | ---------------- | -------------------------- |
| 0.3.19  | 17.9     | 14.5       | 19.4      | 51.8      | 6.7              | 7.1                        |
| 0.4.1   | 18.5     | 13.0       | 11.8      | 43.2      | 7.6              | 7.1                        |
| 0.5.0   | –        | –          | –         | > 90      | –                | 29.2                       |
| 0.7.0   | 14.7     | 3.3        | 0.45      | 18.5      | 0.32             | 4.9                        |
| 0.8.0   | 15.0     | 3.2        | 0.33      | 18.5      | 0.25–0.28        | 2.6                        |
| 0.9.0   | 0.21     | 0.31       | 0.33      | 0.84      | 0.30             | 0.19                       |
| 0.10.0  | 0.21     | 0.34       | 0.32      | 0.86      | 0.32             | 0.22                       |

All of this ran on an Apple M3 Pro (12 cores, 36 GB RAM), with every release built from its git tag. 0.3.19 is from March 2026 and the last one before these major iterations, 0.10.0 is from 28 December. The values are medians of three runs, except for 5 million beads up to 0.8.0, which ran only once or twice. Other programs were running at the same time, so ignore differences below about 20%.

Of the 51 s saved, 19 s are from the solver, 18 s from the linking and 14 s from the setup. So the solver, the part one would expect to matter, was the largest item, but still only 37% of the time in 0.3.19. At 1 million beads, it was 13%.

## What changed

**0.5.0: a faster solver.** The old code put the x, y and z coordinates of all _N_ links into one 3*N*×3*N* matrix. The three directions do not depend on each other, though, so one *N*×*N* matrix with three right-hand sides is enough. On the same input file with 1 million beads, solving went from 0.75 to 0.15 s. This release also changed the default algorithm from a gradient descent to conjugate gradients, and was the first to use multiple threads in my builds on macOS. I did not measure these separately.

**Also 0.5.0: a much slower setup.** To sample entanglements, the old route wrote out the positions of all beads. The new one only regenerates the beads of the strands it currently looks at. For 1 million beads, this reduced the peak memory from 1.6 to 0.17 GB, and increased the setup time from 2.2 to 25 s. With 5 million beads, I stopped it after 90 s.

This was fixed by 0.7.0, four days later, with 0.8 s for the setup and the memory still low. I did not measure 0.6.0, which came out in between; its changelog lists a rework of exactly this sampling, so the fix is probably in there.

**0.8.0: a rewrite.** The three simulator classes became one, `MEHPSimulator`. The solver got another 3 times faster on the 1-million-bead file (0.16 to 0.05 s), but the whole pipeline for 5 million beads did not change.

**0.9.0: the linking.** This is the largest single step: from 15.0 to 0.21 s, about 70 times faster. Before, each chain end calculated the probability for every cross-link within range, to then pick one. Now, it first picks a cell of a grid, and then accepts or rejects a cross-link in it. The new time hardly depends on the range, but the old one did: with a cut-off of 3 instead of the 4 I used here (see below), it went from 6.8 to 0.17 s, about 40 times faster. As seen in the [changelog](https://github.com/GenieTim/pylimer-tools/blob/main/CHANGELOG.md), the gain is smaller if the strands have different lengths, and nearly gone if a few are much longer than the rest.

In the same release, the sampling of entanglements became a parallel scan over all strands, and the setup went from 3.2 to 0.31 s.

**0.10.0: nothing**, at least here. The improvements in that release are in other parts of the library.

Reading files got faster along the way as well: a LAMMPS data file with 1 million beads takes 0.10 instead of 0.80 s. If you start from such a file, the way to the modulus takes 0.31 instead of 3.6 s in total.

There is also a solver for the GPU on Macs, which I did not measure. With a third of a second left to gain, it hardly matters for this case.

## You have to set the cut-off

All of the above uses a maximum distance for the linking, and that is not the default. Without it, every free cross-link in the box is considered for every chain end. For 5 million beads, that takes 36 to 42 s in every release that finished, so in total, you only get from 72 to 42 s.

It is one line:

```python
from pylimer_tools.io.bead_spring_parameter_provider import (
    ParameterType,
    get_parameters_for_polymer,
)
from pylimer_tools_cpp import MCUniverseGenerator

pdms = get_parameters_for_polymer("PDMS", ParameterType.GAUSSIAN)
unit = pdms.get("distance_units")
b2 = pdms.get("<b^2>").to(unit**2).magnitude

n_strands, n_beads = 20_000, 50
volume = (n_strands * n_beads + n_strands // 2) / pdms.get_bead_density()
length = volume ** (1 / 3)

# 1. link
generator = MCUniverseGenerator(length, length, length)
generator.set_seed(7)
generator.set_bead_distance(pdms.get("<b>").to(unit).magnitude)
generator.set_mean_squared_bead_distance(b2)
generator.add_strands(n_strands, [n_beads] * n_strands)
generator.add_crosslinkers(n_strands // 2, 4)
generator.use_zscore_max_distance(4.0, b2)  # <- this one
generator.link_strands_to_conversion(0.95)

# 2. set up
simulator = generator.get_mehp_simulator(
    nr_of_entanglements_to_sample=int(pdms.get_entanglement_density() * volume),
    upper_cutoff=pdms.get_sampling_cutoff(),
    seed="7",
)

# 3. solve
simulator.run()

gamma = sum(simulator.get_gamma_factors(pdms.get("R02").to(unit**2).magnitude))
modulus = pdms.get_gamma_conversion_factor().to("MPa").magnitude * gamma / volume
print(f"G = {modulus:.3f} MPa")  # G = 0.285 MPa
```

The `4.0` is the cut-off in units of the typical (root mean square) end-to-end distance of a strand. If it is too small, long strands are missing, and the modulus is too low. In [this example](https://genietim.github.io/pylimer-tools/auto_examples/network_generator/plot_mc_cutoff_and_pbc_artifacts.html), values from 3 on are safe.

If you are stuck on an old release, the same line can hurt: up to 0.7.0, linking 20,000 strands took 4 s with the cut-off, and 1.5 to 2.1 s without. It also crashed if I set it before adding the strands. So, upgrade first:

```bash
pip install --upgrade pylimer-tools
```

## Is it still the same result?

Without entanglements, yes: all seven releases give the identical modulus for the same input file.

With entanglements, the modulus for the same file is 5% higher in 0.10.0 than in 0.3.19. The releases sample the entanglements differently, and there were bug fixes in between, e.g., to the sampling. I did not separate the two. If you compare to older results of yours, recalculate them.

The solver did not get its speed from being sloppy, either. The default tolerance looks looser, 10<sup>-9</sup> instead of 10<sup>-15</sup>, but up to 0.7.0, the code took the square root of that number first, so the old default was closer to 3·10<sup>-8</sup> (the stopping criteria are not exactly comparable, though). In 0.10.0, the modulus is the same to about 6 digits for any setting between 10<sup>-6</sup> and 10<sup>-15</sup>.

What this speed is good for: the [comparison with 190 networks from the literature](https://genietim.github.io/pylimer-tools/auto_examples/force_balance/plot_literature_comparison.html) took 5.2 s (median) per network, including generating it. The other method in the library, the Normal Mode Analysis, has [its own post](https://www.genieblog.ch/blog/en/2026/making-the-normal-mode-analysis-faster/).

## Disclaimer

I have finished my PhD more than a year ago, and I am not affiliated with any of the institutions mentioned in this post. The software is open source, and I am its main developer. I have no financial interest in it, and I do not receive any funding for it.
These improvements are purely out of curiosity and passion for performance and programming, and were mostly possible thanks to two key steps becoming so easy with LLM tools like Claude and Antigravity: one the one hand, refactoring; one the other hand, having it review my "old" code and suggest improvements.
