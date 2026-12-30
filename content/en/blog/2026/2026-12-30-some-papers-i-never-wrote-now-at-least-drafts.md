---
title: Some papers I never wrote, now at least as drafts
date: '2026-12-30 17:00:00'
author: Tim Bernhard
slug: some-papers-i-never-wrote-now-at-least-drafts
draft: false
categories:
  - Studies
  - Idea
sketch: manuscript
translationKey: some-papers-i-never-wrote-now-at-least-drafts
---

In February, I listed [six ideas for papers I never wrote](https://www.genieblog.ch/blog/en/2026/some-ideas-for-papers-i-never-wrote/).
Three of them now exist as a first draft, two are partly done, and one is still untouched.

"Draft" is meant loosely: they are examples in the [documentation](https://genietim.github.io/pylimer-tools/auto_examples/index.html) of [pylimer-tools](https://github.com/GenieTim/pylimer-tools), i.e., a script, some figures and a bit of text. They have a single author (or, more I guess if you count LLMs, Claude and Antigravity – they have finally reached a state where they are actually comprehending and helpful in the research process, more than just basic programming and typo fixing as was the case during the PhD), are not peer reviewed, and some of them use small systems. Please read the numbers below accordingly.

| #   | Idea                                                | Status                                 |
| --- | --------------------------------------------------- | -------------------------------------- |
| 1   | Entanglement detection                              | First version, comparison missing      |
| 2   | Relevance of entanglement detection                 | Partly, only with my own detection     |
| 3   | Difference between MD and MC structures             | Partly                                 |
| 4   | Cross-linking cut-off in MD simulations             | Not started                            |
| 5   | Polydispersity and equilibrium shear modulus        | Done                                   |
| 6   | Correlate eigenvalues with topological properties   | Done, for small networks               |

A few terms, for those outside this niche:

- The [MEHP Force Balance](https://doi.org/10.1021/acspolymersau.5c00036) predicts the equilibrium shear modulus, i.e., the stiffness of a network after everything has relaxed, by finding the positions of the cross-links at which all forces cancel.
- The [Normal Mode Analysis](https://doi.org/10.1021/acs.macromol.4c01429) (NMA) predicts the frequency-dependent (viscoelastic) behaviour from the eigenvalues of the network's connectivity matrix.
- The conversion _p_ is the fraction of reactive sites that have reacted.
- A "phantom" network is one without entanglements: the chains can pass through each other.

## 1. Entanglement detection

The [example](https://genietim.github.io/pylimer-tools/auto_examples/structure_analysis/plot_loop_entanglement_detection_pdms.html) searches the short loops in a network and computes how often each pair of them is linked, using the Gauss linking number. The sign matters: a strand that pokes through a loop and comes back out again adds up to zero, and is not counted.

For PDMS (silicone) networks at _p_ = 0.92, the density of detected entanglements falls from 0.083 to 0.037 nm<sup>-3</sup> as the strands grow from 30 to 150 beads. The value I use for PDMS from literature parameters, 0.061 nm<sup>-3</sup>, lies in between. However, the density also depends very strongly on the conversion, from 0.0007 nm<sup>-3</sup> at _p_ = 0.74 to 0.154 nm<sup>-3</sup> at _p_ = 0.97 (60 beads per strand). Few loops, few linked loops. So what should be compared here is the density of elastically active entanglements.

**Missing for a paper:** the actual question, which was how it compares to Z1 and TEPPP. Also, the networks have no excluded volume, the boxes are small, and with 5 random seeds, the confidence intervals are wide.

## 2. Relevance of entanglement detection

The same example passes the detected entanglements to the Force Balance, and compares the resulting modulus to the one from randomly sampled entanglements, which is what I used so far.

![Shear modulus versus conversion for four ways to treat entanglements: with detected entanglements, the modulus is lower than with random sampling up to a conversion of 0.92, and higher at 0.97](/assets/images/2026/detected-vs-random-entanglements-shear-modulus.png)

_Shear modulus with detected (orange, and green for a stricter distance criterion) and randomly sampled (red) entanglements, and without any (blue). The black lines are analytical theory._

At _p_ = 0.80, the detected entanglements give 0.020 MPa and the random ones 0.076 MPa. At _p_ = 0.97, it is the other way around, with 0.42 ± 0.10 MPa against 0.26 ± 0.02 MPa. So the choice of method matters.

**Missing for a paper:** a reference. There is no experiment in this example, so it does not tell which of the two is better. Z1, TEPPP and the NMA are missing here, too.

## 3. Difference between MD and MC structures

I approached this one in two ways.

First, with a detour: [the example](https://genietim.github.io/pylimer-tools/auto_examples/dpd_simulations/plot_dpd_dynamic_curing_vs_mc.html) compares Monte Carlo (MC) networks to ones cross-linked during a dissipative particle dynamics (DPD) simulation. DPD has much softer beads than the usual molecular dynamics (MD), so this does not fully answer the original question.

With 2,700 cross-links and 5,400 strands of 20 beads, the two are rather similar. The active, dangling and soluble fractions differ by at most 0.02, and the number of primary loops (strands with both ends on the same cross-link) agrees within the 95% confidence intervals. The arrangement in space does not: the DPD cross-links are spaced clearly more evenly than the MC ones, which are close to random.

The DPD strands are also about 2.5% longer, with an end-to-end distance of 6.02 instead of 5.88 (in DPD units) at _p_ = 0.94. The latter is the ideal value, so the DPD chains are slightly swollen, consistent with the soft repulsion between the beads. The phantom modulus is 6% higher for DPD (0.057 against 0.054), which is about what the longer strands would explain. Closer to the gel point, the relative difference is larger, with 32% at _p_ = 0.70. With randomly sampled entanglements, the modulus is 7 to 9% higher for DPD at all conversions. The swelling does not fully explain that, and I have not looked into it further.

An earlier version had only 100 cross-links, and a phantom modulus 1.7 times as high for DPD as for MC. Nearly all of that was an artefact: the MC generator always connects to the nearest periodic image, so in a box that small, it cannot make strands as long as they should be. Check your box size.

Second, with the structures that made me want to investigate this in the first place: the (Kremer-Grest) MD networks behind [Gusev & Schwarz (2022)](https://genietim.github.io/pylimer-tools/auto_examples/force_balance/plot_literature_comparison.html#deviations-per-publication), which I got from my colleague. Three of them are outliers in the comparison with the literature, namely those with cross-links for up to three strands (_f_ = 3) and the lowest conversion, _p_ = 0.85. With MC networks of the same composition, the Force Balance predicts a modulus that is 15 to 24% too low. With the MD structures instead, only 4 to 5% remain. So most of the difference comes from the structure, not from the method. (This does not make the MD structures better in general: for the other 27 systems, they give a modulus that is 5% too high on average, and the MC networks 1%.)

During the PhD, I compared end-to-end distances, loop distributions, radii of gyration, and so on, but never found something that would explain it. Meanwhile, I have: the functionality, i.e., how many strands are actually connected to each cross-link, is distributed differently.

![Share of cross-links by number of connected strands at a conversion of 0.85, for cross-links with up to three and up to four strands: the MC networks follow the binomial distribution, while the MD networks have more fully connected cross-links, more with none or only one strand, and fewer with one strand missing](/assets/images/2026/md-vs-mc-crosslink-functionality.png)

_Share of cross-links by the number of strands connected to them, at the same conversion. The bars are the mean over three strand lengths, the error bars the range between them. The dashed lines are the binomial distribution._

In MC, every reactive site has practically the same chance to react, so the result is close to a binomial distribution. In MD, the reacted sites are concentrated on fewer cross-links: for _f_ = 3, 69.5% of the cross-links are fully connected instead of 61.8%, and 12.0% have one strand or none instead of 6.4%. In return, there are far fewer with exactly one strand missing (18.5 instead of 31.8%). All 40 MD networks I have from this series deviate in this direction, with _f_ = 3 and 4, conversions from 0.85 to 0.98, and strands from 19 to 159 beads. The deviation gets smaller for longer strands.

This matters most for exactly the three outliers. With _f_ = 3, only a fully connected cross-link can branch; with two strands, it merely makes a strand longer. And _p_ = 0.85 is the closest to the gel point (about 0.71) in this set.

To test it, I kept the cross-link positions of the MD networks, but connected the strands anew at random: once with the functionalities from MD, once with binomial ones. This alone lowers the phantom modulus by 23, 17 and 17% for the three strand lengths (standard error about 2%). For comparison, the MC networks are 23, 25 and 8% below the MD ones, though with only one MD network each. So the functionality can explain most of the difference, but not the details per strand length. The number of loops is similar in both and does not explain it. What may contribute as well: the strands in most of the MD networks are stretched slightly more than ideal ones, and there are a few more strands with no reacted end than expected.

As for the why, I only have a hint. In MD simulations I ran myself (_f_ = 4), the distribution is nearly binomial at low conversion, and gets broader the more has reacted. Maybe, towards the end, it is mostly a question of whether there is still a free strand end nearby: some regions finish, others starve. I have not tested that.

**Missing for a paper:** the actual reason for the distribution, and how it depends on the way the cross-linking is simulated. Also, more than one MD network per system, and the same test with entanglements, as the one above is for the phantom modulus only.

## 4. Cross-linking cut-off in MD simulations

Nothing yet. There are examples with "cut-off" in their name, but they are about other cut-offs: the distance up to which [entanglements are sampled](https://genietim.github.io/pylimer-tools/auto_examples/force_balance/plot_sampling_cutoff_effect.html), and the one up to which the [MC generator looks for partners](https://genietim.github.io/pylimer-tools/auto_examples/network_generator/plot_mc_cutoff_and_pbc_artifacts.html). How the reaction distance in a simulation affects the resulting network is still up for grabs.

The DPD simulator in pylimer-tools can form bonds during a run, with an adjustable distance, so there is at least a tool for a first attempt.

## 5. Polydispersity and equilibrium shear modulus

In February, I wrote that I expect the effect to be "not very large and thus not very interesting". [I can now confirm](https://genietim.github.io/pylimer-tools/auto_examples/force_balance/plot_polydispersity_study.html) that it is not very large.

![Shear modulus versus polydispersity index from 1.0 to 1.8: the total modulus and the entanglement contribution are almost flat, the phantom modulus decreases slightly](/assets/images/2026/polydispersity-vs-shear-modulus.png)

_Total shear modulus (blue), and its contributions from entanglements (green) and from the phantom network (red), for increasingly polydisperse strands._

With 10,000 strands of 50 beads on average and _p_ = 0.925, going from a polydispersity index of 1.0 to 1.8 lowers the total modulus from 0.247 to 0.242 MPa, about 2%. The phantom part decreases by about 9%, but it is the smaller part; the contribution of the entanglements stays the same.

**Missing for a paper:** other mean strand lengths, conversions and distributions than the log-normal one.

## 6. Correlate eigenvalues with topological properties

[This example](https://genietim.github.io/pylimer-tools/auto_examples/normal_mode_analysis/plot_topology_eigenvalues_viscoelasticity.html) has two parts: one structural property at a time is changed around a reference network, and then a regression is done over 84 different networks.

The density of entanglements dominates both the equilibrium modulus G<sub>eq</sub> and the slow end of the eigenvalue spectrum. Without entanglements, G<sub>eq</sub> drops by 91%. Without primary loops, it changes by 4%, which is well within the noise. The softest modes sit mainly on the dangling chains, and accordingly, the dangling fraction and the entanglement density are what drives the loss modulus at low frequencies. At intermediate frequencies, the regression explains hardly anything (R² = 0.30).

**Missing for a paper:** larger networks, as these have only a few thousand beads. Also, these are correlations within a set of networks I chose, with entanglements I sampled.

## Now also public: comparison with the literature

The result of our studies I am probably most proud of: [how well the Force Balance predicts measured moduli](https://genietim.github.io/pylimer-tools/auto_examples/force_balance/plot_literature_comparison.html). It covers 190 PDMS networks from the literature, 145 of them from experiments and 45 from MD simulations. No parameter was fitted to these moduli.
This plot has been shown in [our previous work](https://doi.org/10.1021/acspolymersau.5c00036) with slightly different numbers due to minor bug fixes since then.

![Predicted versus literature shear modulus on logarithmic axes for 190 networks: most points lie close to the diagonal and within a factor of two](/assets/images/2026/force-balance-vs-literature-shear-modulus.png)

_Predicted against published shear modulus. The dark band is a deviation of 10%, the light one a factor of 2._

The median error is currently at 4.6% for the MD networks and 20% for 105 of the experimental ones. For the other 40, it is 32%, and that is after some help: their authors found the highest modulus far from the ideal mixing ratio, and I rescaled the ratio accordingly. This uses knowledge from the measurement, so it is not a pure prediction. Nine of the experimental networks are off by more than a factor of 2.

Generating one network and solving the Force Balance took 5.2 s (median) on an M3 Pro, with six networks running at the same time and 0.8 to 37 million beads each. How it got that fast is the topic of [another post](https://www.genieblog.ch/blog/en/2026/force-balance-60-times-faster/).

## Take one

If one of these is close to what you work on, please take it up. The scripts are in the [`examples`](https://github.com/GenieTim/pylimer-tools/tree/main/examples) folder of the repository. The results are cached next to them, so running a script only redraws the figures; with `--recompute`, the simulations are run again.

If you do use them, the software is described in [this paper](https://doi.org/10.5334/jors.609). And if you find a mistake, please [open an issue](https://github.com/GenieTim/pylimer-tools/issues).
