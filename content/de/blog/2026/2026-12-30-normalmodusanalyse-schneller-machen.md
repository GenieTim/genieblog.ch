---
title: Die Normalmodusanalyse schneller machen, vor allem durch weniger Rechnen
date: '2026-12-30 13:00:00'
author: Tim Bernhard
slug: normalmodusanalyse-schneller-machen
draft: false
categories:
  - Programmierung
  - Studium
sketch: tuningfork
translationKey: making-the-normal-mode-analysis-faster
---

Die exakte Normalmodusanalyse in [pylimer-tools](https://github.com/GenieTim/pylimer-tools) ist dieses Jahr auf meinem Computer etwa 9-mal schneller geworden – und nichts davon ist meinem Code zu verdanken.
Der größere Gewinn kommt daher, gar nicht mehr alle Eigenwerte zu berechnen: Ein Netzwerk aus 200.000 Beads dauert jetzt 8 Sekunden.
Es gibt noch eine schnellere Option, aber die liegt bei tiefen Frequenzen daneben – also genau dort, wo Gummi interessant wird.

Die [Normalmodusanalyse](https://doi.org/10.1021/acs.macromol.4c01429) (NMA) sagt vorher, wie ein Polymernetzwerk auf Verformungen bei verschiedenen Frequenzen <inline-math>\omega</inline-math> reagiert. Das Ergebnis sind der Speichermodul <inline-math>G^\prime(\omega)</inline-math>, der elastische Anteil, und der Verlustmodul <inline-math>G^{\prime\prime}(\omega)</inline-math>, der dissipierte Anteil. Beide folgen aus den Eigenwerten der Konnektivitätsmatrix des Netzwerks, die eine Zeile pro Bead (einem kleinen Stück einer Polymerkette) hat. Kleine Eigenwerte gehören zu langsamen, „weichen“ Bewegungen und bestimmen das Verhalten bei tiefen Frequenzen.

Alle Eigenwerte einer vollbesetzten Matrix zu berechnen, braucht Zeit proportional zu <inline-math>N^3</inline-math> und Speicher proportional zu <inline-math>N^2</inline-math>. Bei 200.000 Beads bräuchte allein die Matrix 320 GB.

## Was ich gemessen habe

Die Netzwerke ähneln PDMS (Silikon), mit 45 Beads pro Strang, 95 % umgesetzten reaktiven Gruppen und zufällig gezogenen Verschlaufungen. Die Zeit umfasst die Eigenwerte sowie beide Moduln bei 100 Frequenzen, mit <inline-math>\omega\tau</inline-math> von <inline-math>10^{-5}</inline-math> bis <inline-math>10</inline-math>, wobei <inline-math>\tau</inline-math> die Zeiteinheit des Modells ist (die Reibung eines Beads geteilt durch die Federkonstante).

Alles lief auf einem Apple M3 Pro (12 Kerne, 36 GB RAM). Ich habe jedes Release aus seinem Git-Tag gebaut und allen dieselben Netzwerke gegeben. Version 0.3.19 (März 2026) ist die letzte vor den Optimierungsarbeiten, 0.10.0 ist vom 28. Dezember. Die Zahlen sind Mediane aus drei Durchläufen, außer bei der exakten Methode und den 200.000 Beads, wo es pro Release einen Durchlauf mit bis zu drei internen Wiederholungen gab. Es ist ein Desktop im normalen Betrieb, also sollte man Unterschiede unter etwa 20 % ignorieren.

![Zeit gegen Anzahl der Beads auf logarithmischen Achsen: Die exakte Methode erreicht 8,6 Sekunden bei 8.000 Beads, Hybrid braucht 7,9 Sekunden für 200.000 Beads, und KPM sowie SLQ bleiben unter einer halben Sekunde](/assets/images/2026/nma-time-vs-number-of-beads.png)

_Zeit für eine Analyse mit Version 0.10.0 und zum Vergleich mit 0.3.19 (gestrichelt). Beide Achsen sind logarithmisch._

## Exakt: 9-mal schneller, dank OpenBLAS

Bei 4.004 Beads sank die exakte Berechnung von 14,8 s in 0.3.19 auf 1,5 s in 0.10.0. Beide Versionen rufen dieselbe LAPACK-Routine auf, `dsyevr`. Der Unterschied ist, wer sie bereitstellt: Mein Build von 0.3.19 war gegen das Referenz-LAPACK aus Homebrew gelinkt, die späteren gegen OpenBLAS.

Mit dem gegen OpenBLAS neu gelinkten 0.3.19-Binary – ohne etwas neu zu kompilieren – dauerte es 1,58 s, verglichen mit 1,62 s für 0.10.0 direkt daneben gemessen. Wenn deine Installation also ohnehin schon OpenBLAS oder MKL verwendet hat, hast du hier nichts gewonnen.

Im Februar habe ich mich [gefragt](https://www.genieblog.ch/blog/de/2026/werkzeuge-die-ich-wahrend-meiner-promotion-untersuchen-wollte-aber-nicht-getan-habe/), ob andere Bibliotheken für lineare Algebra meinen Code beschleunigen könnten. Zu prüfen, gegen welche ich überhaupt linke, wäre ein Anfang gewesen.

Seit 0.5.0 ist die Zeit bei dieser Größe unverändert. Große Netzwerke (in 0.10.0 zusammenhängende Teile mit mehr als 5.000 Beads) werden anders behandelt: Ein dünnbesetztes Verfahren sucht die Eigenwerte abschnittsweise, ohne die vollbesetzte Matrix zu speichern. Bei 8.008 Beads blieb der gesamte Prozess bei 90 MB, wo die Matrix allein 513 MB groß wäre. Es dauerte aber trotzdem 8,6 s. Mit 0.4.1, das diese Methode für beide Größen verwendete, dauerte die doppelte Anzahl Beads etwa viermal so lange. Wenn das so weiterginge, würden 200.000 Beads in der Größenordnung von eineinhalb Stunden dauern. Diesmal habe ich es nicht ausprobiert; solche Versuche gab es während meiner Promotion, aber inzwischen erscheinen sie mir nicht mehr lohnend.

## Ein Bug, den ich unterwegs gefunden habe

Der Vergleich der Ergebnisse zwischen den Releases zeigte, dass 0.3.19 für das Netzwerk mit 4.004 Beads nicht nur langsamer, sondern auch falsch war: <inline-math>G^\prime</inline-math> war bei tiefen Frequenzen um bis zu 13,5 % zu niedrig.

Die Ursache war eine einzige Zeile, die winzige Eigenwerte auf null runden sollte. Sie verwendete eine Wahr/Falsch-Maske an einer Stelle, wo Eigen Indizes erwartet, sodass statt der winzigen Eigenwerte immer die Einträge 0 und 1 auf null gesetzt wurden. Ein Netzwerk hat einen Nulleigenwert pro zusammenhängendem Teil. Bei zwei oder mehr Teilen sind die ersten beiden ohnehin null und es passiert nichts. Wenn alles zusammenhängt, geht die weichste echte Mode verloren.

Das ist seit 0.4.1 behoben, und alle Releases seitdem stimmen überein. Falls du eine ältere Version auf einem vollständig zusammenhängenden Netzwerk verwendet hast, [aktualisiere](https://github.com/GenieTim/pylimer-tools/blob/main/CHANGELOG.md) bitte und überprüfe deine Ergebnisse bei tiefen Frequenzen:

```bash
pip install --upgrade pylimer-tools
```

Glücklicherweise betrifft das nicht die veröffentlichten Ergebnisse in unserem [Paper](https://doi.org/10.1021/acs.macromol.4c01429), da dort noch eine andere Software verwendet wurde.

## Nicht alle Eigenwerte berechnen

Die Moduln sind Summen über alle Eigenwerte, daher reicht es zu wissen, wie die Eigenwerte verteilt sind. Drei Methoden schätzen diese Verteilung ab, hauptsächlich über Produkte der dünnbesetzten Matrix mit Zufallsvektoren:

- **KPM** (Kernel Polynomial Method, seit 0.4.1) nähert die Verteilung durch Polynome an, was Details verschmiert.
- **SLQ** (Stochastic Lanczos Quadrature, seit 0.7.0) stellt sie durch eine kleine Menge gut gewählter Stützstellen und Gewichte dar.
- **Hybrid** (seit 0.7.0) berechnet die 100 weichsten Moden exakt und überlässt den Rest SLQ.

Das sind die Zeiten für 50.050 Beads mit Standardeinstellungen:

| Release | KPM     | SLQ     | Hybrid |
| ------- | ------- | ------- | ------ |
| 0.4.1   | 6,10 s  | –       | –      |
| 0.5.0   | 0,168 s | –       | –      |
| 0.7.0   | 0,083 s | 0,145 s | 2,09 s |
| 0.8.0   | 0,084 s | 0,140 s | 2,11 s |
| 0.9.0   | 0,043 s | 0,083 s | 1,91 s |
| 0.10.0  | 0,055 s | 0,089 s | 1,34 s |

KPM wurde insgesamt etwa 110-mal schneller. Der größte Einzelschritt war 0.5.0 mit einem Faktor von 36. Dieses Release brachte Multithreading, Unterstützung für Apple-GPUs und die Verarbeitung mehrerer Zufallsvektoren pro Durchlauf über die Matrix. Später kam in 0.9.0 eine Produktidentität hinzu, die pro Matrixprodukt zwei Polynomterme liefert. Ich habe das nicht getrennt gemessen, aber der größte Teil des Gewinns braucht keine GPU: Auf der CPU allein braucht 0.10.0 0,27 s.

Für 200.200 Beads sank Hybrid von 16,2 s in 0.7.0 auf 7,9 s in 0.10.0 und beim Speicher von 2,9 GB auf 0,95 GB.

### Die GPU ist nicht immer eine gute Idee

| Beads   | KPM, CPU / GPU  | SLQ, CPU / GPU  | Hybrid, CPU / GPU |
| ------- | --------------- | --------------- | ----------------- |
| 4.004   | 0,020 / 0,043 s | 0,017 / 0,067 s | 0,059 / 0,123 s   |
| 50.050  | 0,271 / 0,061 s | 0,117 / 0,089 s | 1,23 / 1,32 s     |
| 200.200 | 1,80 / 0,42 s   | 0,63 / 0,34 s   | nicht gemessen    |

Bei großen Netzwerken macht die GPU KPM etwa 4-mal schneller. Bei Hybrid hilft sie nicht. Bei 4.004 Beads ist sie 2- bis 4-mal _langsamer_ als die CPU, aber die automatische Auswahl nutzt sie bereits ab 3.000 Beads. SLQ erhielt in 0.9.0 GPU-Unterstützung und stieg bei dieser Größe von 0,018 s auf 0,067 s. Der Schwellenwert ist zu niedrig, zumindest auf diesem Rechner. Bis das geändert ist, hilft `backend=pt.ComputeBackend.CPU` in der Konfiguration.

## Schnell, aber falsch, wo es darauf ankommt

![Relativer Fehler des Speichermoduls gegen die Frequenz: Bei tiefen Frequenzen liegt KPM um fast 500 Prozent daneben, SLQ um etwa 1,4 Prozent und Hybrid um 0,03 Prozent; oberhalb einer Frequenz von 0,01 liegen alle innerhalb von etwa 3 Prozent](/assets/images/2026/nma-error-vs-frequency.png)

_Fehler von <inline-math>G^\prime</inline-math> im Vergleich zur exakten Berechnung, für 4.004 Beads und Version 0.10.0. Beide Achsen sind logarithmisch._

Bei hohen Frequenzen liegen alle drei innerhalb weniger Prozent. Für <inline-math>\omega\tau</inline-math> unter <inline-math>10^{-3}</inline-math> liegt KPM im Schnitt um 363 % daneben, weil es die wenigen weichsten Moden nicht auflösen kann. Fairerweise muss man sagen, dass dieses <inline-math>G^\prime</inline-math> dort winzig ist, was relative Fehler aufbläht, und der vollständige Speichermodul auch noch den Gleichgewichtsmodul enthält, der anderswoher kommen muss, z. B. aus der [Force Balance](https://www.genieblog.ch/blog/de/2026/force-balance-60-mal-schneller/).

SLQ sieht hier mit 1,4 % gut aus, aber darauf sollte man sich nicht verlassen. In [diesem Beispiel](https://genietim.github.io/pylimer-tools/auto_examples/normal_mode_analysis/plot_kpm_limitations_and_hybrid.html) mit Netzwerken, die gerade so zusammenhängen, liegt <inline-math>G^\prime</inline-math> bei <inline-math>\omega\tau = 10^{-5}</inline-math> mit SLQ um 89 % und mit KPM um 88 bis 97 % daneben. Mit Hybrid liegt der Fehler unter 0,01 %.

## Welche Methode man wählen sollte

- **Bis zu einigen tausend Beads:** `solve_exact()`. Das dauert ein oder zwei Sekunden.
- **Größer, und tiefe Frequenzen sind wichtig:** `HybridConfig`.
- **Größer, und nur hohe Frequenzen sind wichtig** (<inline-math>\omega\tau</inline-math> oberhalb von ungefähr <inline-math>10^{-2}</inline-math>), oder für schnelle Übersichten: SLQ oder KPM. Beide sind ähnlich schnell; ich würde SLQ nehmen.

Beachte, dass `solve_approx()` ohne Konfiguration Hybrid nur bis 30.000 Beads wählt und darüber SLQ. Für große Netzwerke solltest du Hybrid explizit anfordern:

```python
import numpy as np
import pylimer_tools_cpp as pt

# ein Eintrag pro Bindung (oder Verschlaufung): die Indizes der beiden Beads
bonds = [(i, i + 1) for i in range(299)] + [(20, 150), (90, 270)]
bond_from, bond_to = zip(*bonds)
analyzer = pt.NormalModeAnalyzer(bond_from, bond_to)

omega = np.logspace(-5, 1, 100)  # in Einheiten von 1/τ
spectrum = analyzer.solve_approx(pt.HybridConfig(num_exact_low_modes=100))
storage, loss = spectrum.moduli(omega)

# wenn das Netzwerk klein genug ist, überprüfen:
storage_exact, loss_exact = analyzer.solve_exact().moduli(omega)
```

Mach diese Prüfung einmal an einem kleineren Netzwerk derselben Art. [Dieses Beispiel](https://genietim.github.io/pylimer-tools/auto_examples/normal_mode_analysis/plot_kpm_vs_exact_pdms.html) tut genau das für verschiedene Stranglängen und Umsätze; der Rest steht in der [Dokumentation](https://genietim.github.io/pylimer-tools/), und die Software ist in [diesem Paper](https://doi.org/10.5334/jors.609) beschrieben.
