---
title: Einige Arbeiten, die ich nie geschrieben habe, jetzt zumindest als Entwürfe
date: '2026-12-30 17:00:00'
author: Tim Bernhard
slug: einige-arbeiten-die-ich-nie-geschrieben-habe-jetzt-zumindest-als-entwuerfe
draft: false
categories:
  - Studium
  - Idee
sketch: manuscript
translationKey: some-papers-i-never-wrote-now-at-least-drafts
---

Im Februar habe ich [sechs Ideen für Arbeiten aufgelistet, die ich nie geschrieben habe](https://www.genieblog.ch/blog/de/2026/einige-ideen-fur-arbeiten-die-ich-nie-geschrieben-habe/).
Drei davon existieren inzwischen als erster Entwurf, zwei sind teilweise fertig und eine ist noch unangetastet.

„Entwurf“ ist dabei locker gemeint: Es handelt sich um Beispiele in der [Dokumentation](https://genietim.github.io/pylimer-tools/auto_examples/index.html) von [pylimer-tools](https://github.com/GenieTim/pylimer-tools), also ein Skript, ein paar Abbildungen und etwas Text. Sie stammen von einem einzigen Autor (oder mehr, schätze ich, wenn man LLMs mitzählt, Claude und Antigravity – sie haben endlich einen Stand erreicht, auf dem sie im Forschungsprozess tatsächlich mitdenken und hilfreich sind, weit über einfaches Programmieren und Tippfehlerkorrigieren hinaus, wie es während meiner Promotion noch der Fall war), sind nicht begutachtet (kein Peer-Review) und nutzen teilweise kleine Systeme. Bitte lies die folgenden Zahlen entsprechend mit Vorsicht.

| #   | Idee                                                       | Status                                       |
| --- | ---------------------------------------------------------- | -------------------------------------------- |
| 1   | Verschränkungserkennung                                    | Erste Version, Vergleich fehlt               |
| 2   | Relevanz der Verschränkungserkennung                       | Teilweise, nur mit meiner eigenen Erkennung  |
| 3   | Unterschied zwischen MD- und MC-Strukturen                 | Teilweise                                    |
| 4   | Quervernetzungs-Cut-off in MD-Simulationen                 | Nicht begonnen                               |
| 5   | Polydispersität und Gleichgewichtsschermodul               | Fertig                                       |
| 6   | Korrelieren von Eigenwerten mit topologischen Eigenschaften | Fertig, für kleine Netzwerke                |

Ein paar Begriffe für alle außerhalb dieser Nische:

- Das [MEHP-Force-Balance-Verfahren](https://doi.org/10.1021/acspolymersau.5c00036) sagt den Gleichgewichtsschermodul voraus, also die Steifigkeit eines Netzwerks, nachdem alles relaxiert ist, indem es jene Positionen der Vernetzungspunkte sucht, an denen sich alle Kräfte aufheben.
- Die [Normalmodusanalyse](https://doi.org/10.1021/acs.macromol.4c01429) (NMA) sagt das frequenzabhängige (viskoelastische) Verhalten aus den Eigenwerten der Konnektivitätsmatrix des Netzwerks voraus.
- Der Umsatz _p_ ist der Anteil der reaktiven Gruppen, die reagiert haben.
- Ein „Phantom“-Netzwerk ist eines ohne Verschränkungen: Die Ketten können einander durchdringen.

## 1. Verschränkungserkennung

Das [Beispiel](https://genietim.github.io/pylimer-tools/auto_examples/structure_analysis/plot_loop_entanglement_detection_pdms.html) sucht nach kurzen Schleifen in einem Netzwerk und berechnet mithilfe der Gaußschen Verschlingungszahl, wie oft jedes Paar davon ineinander verschlungen ist. Das Vorzeichen zählt dabei mit: Ein Strang, der durch eine Schleife sticht und wieder heraustritt, summiert sich zu null und wird nicht mitgezählt.

Für PDMS-(Silikon-)Netzwerke bei _p_ = 0,92 sinkt die Dichte der erkannten Verschränkungen von 0,083 auf 0,037 nm<sup>-3</sup>, wenn die Stränge von 30 auf 150 Beads anwachsen. Der Wert, den ich für PDMS aus Literaturparametern verwende, 0,061 nm<sup>-3</sup>, liegt dazwischen. Allerdings hängt die Dichte auch sehr stark vom Umsatz ab, von 0,0007 nm<sup>-3</sup> bei _p_ = 0,74 bis 0,154 nm<sup>-3</sup> bei _p_ = 0,97 (60 Beads pro Strang). Wenige Schleifen, wenige verschlungene Schleifen. Was hier also eigentlich verglichen werden sollte, ist die Dichte elastisch aktiver Verschränkungen.

**Was für ein Paper fehlt:** die eigentliche Fragestellung, nämlich wie das Verfahren im Vergleich zu Z1 und TEPPP abschneidet. Außerdem haben die Netzwerke kein ausgeschlossenes Volumen, die Simulationsboxen sind klein, und mit 5 Zufalls-Seeds sind die Konfidenzintervalle breit.

## 2. Relevanz der Verschränkungserkennung

Dasselbe Beispiel übergibt die erkannten Verschränkungen an das Force-Balance-Verfahren und vergleicht den resultierenden Modul mit dem aus zufällig gezogenen Verschränkungen, was ich bisher verwendet habe.

![Schermodul in Abhängigkeit vom Umsatz für vier Arten, Verschränkungen zu behandeln: Mit erkannten Verschränkungen ist der Modul bis zu einem Umsatz von 0,92 niedriger als mit zufälliger Auswahl und bei 0,97 höher](/assets/images/2026/detected-vs-random-entanglements-shear-modulus.png)

_Schermodul mit erkannten (orange, und grün für ein strengeres Abstandskriterium) sowie zufällig ausgewählten (rot) Verschränkungen und ganz ohne Verschränkungen (blau). Die schwarzen Linien zeigen die analytische Theorie._

Bei _p_ = 0,80 liefern die erkannten Verschränkungen 0,020 MPa und die zufälligen 0,076 MPa. Bei _p_ = 0,97 ist es umgekehrt, mit 0,42 ± 0,10 MPa gegenüber 0,26 ± 0,02 MPa. Die Wahl der Methode macht also einen Unterschied.

**Was für ein Paper fehlt:** eine Referenz. In diesem Beispiel gibt es kein Experiment, daher lässt sich nicht sagen, welche der beiden Methoden besser ist. Auch Z1, TEPPP und die NMA fehlen hier noch.

## 3. Unterschied zwischen MD- und MC-Strukturen

Dieses Thema bin ich auf zwei Wegen angegangen.

Zuerst über einen Umweg: [Das Beispiel](https://genietim.github.io/pylimer-tools/auto_examples/dpd_simulations/plot_dpd_dynamic_curing_vs_mc.html) vergleicht Monte-Carlo-(MC-)Netzwerke mit solchen, die während einer Dissipative-Particle-Dynamics-(DPD-)Simulation vernetzt wurden. DPD verwendet deutlich weichere Beads als die übliche Molekulardynamik (MD), daher beantwortet dies die ursprüngliche Frage noch nicht vollständig.

Bei 2.700 Vernetzungspunkten und 5.400 Strängen zu je 20 Beads sind sich die beiden recht ähnlich. Die aktiven, hängenden und löslichen Fraktionen unterscheiden sich um höchstens 0,02, und die Anzahl primärer Schleifen (Stränge, deren beide Enden am selben Vernetzungspunkt sitzen) stimmt innerhalb der 95-%-Konfidenzintervalle überein. Die räumliche Anordnung hingegen nicht: Die DPD-Vernetzungspunkte sind deutlich gleichmäßiger verteilt als die MC-Vernetzungspunkte, die nahezu zufällig liegen.

Die DPD-Stränge sind außerdem etwa 2,5 % länger, mit einem End-zu-End-Abstand von 6,02 statt 5,88 (in DPD-Einheiten) bei _p_ = 0,94. Letzteres ist der Idealwert; die DPD-Ketten sind also leicht gequollen, passend zur weichen Abstoßung zwischen den Beads. Der Phantom-Modul ist bei DPD um 6 % höher (0,057 gegenüber 0,054), was in etwa durch die längeren Stränge erklärbar ist. Näher am Gelpunkt ist der relative Unterschied größer, mit 32 % bei _p_ = 0,70. Mit zufällig ausgewählten Verschränkungen liegt der Modul bei DPD über alle Umsätze hinweg um 7 bis 9 % höher. Das Quellen erklärt das nicht vollständig, und ich bin dem nicht weiter nachgegangen.

Eine frühere Version hatte nur 100 Vernetzungspunkte und einen 1,7-mal so hohen Phantom-Modul für DPD wie für MC. Fast alles davon war ein Artefakt: Der MC-Generator verbindet immer mit dem nächsten periodischen Bild, sodass er in einer so kleinen Box gar keine ausreichend langen Stränge erzeugen kann. Prüfe deine Boxgröße.

Zweitens mit den Strukturen, wegen denen ich das überhaupt untersuchen wollte: den (Kremer-Grest-)MD-Netzwerken hinter [Gusev & Schwarz (2022)](https://genietim.github.io/pylimer-tools/auto_examples/force_balance/plot_literature_comparison.html#deviations-per-publication), die ich von meinem Kollegen bekommen habe. Drei davon sind Ausreißer im Literaturvergleich, nämlich jene mit Vernetzungspunkten für bis zu drei Stränge (_f_ = 3) und dem niedrigsten Umsatz, _p_ = 0,85. Mit MC-Netzwerken gleicher Zusammensetzung sagt das Force-Balance-Verfahren einen um 15 bis 24 % zu niedrigen Modul voraus. Mit den MD-Strukturen bleiben nur 4 bis 5 % übrig. Der Großteil des Unterschieds kommt also aus der Struktur, nicht aus der Methode. (Das macht die MD-Strukturen nicht generell besser: Für die anderen 27 Systeme liefern sie im Mittel einen um 5 % zu hohen Modul, die MC-Netzwerke dagegen 1 %.)

Während der Promotion habe ich End-zu-End-Abstände, Schleifenverteilungen, Gyrationsradien und so weiter verglichen, aber nie etwas gefunden, das den Unterschied erklärt hätte. Inzwischen habe ich es gefunden: Die Funktionalität, also wie viele Stränge tatsächlich an jedem Vernetzungspunkt hängen, ist anders verteilt.

![Anteil der Vernetzungspunkte nach Anzahl der verbundenen Stränge bei einem Umsatz von 0,85 für Vernetzungspunkte mit bis zu drei und bis zu vier Strängen: Die MC-Netzwerke folgen der Binomialverteilung, während die MD-Netzwerke mehr vollständig verbundene Vernetzungspunkte, mehr mit keinem oder nur einem Strang und weniger mit genau einem fehlenden Strang aufweisen](/assets/images/2026/md-vs-mc-crosslink-functionality.png)

_Anteil der Vernetzungspunkte nach Anzahl der mit ihnen verbundenen Stränge bei gleichem Umsatz. Die Balken sind der Mittelwert über drei Stranglängen, die Fehlerbalken die Spannweite dazwischen. Die gestrichelten Linien zeigen die Binomialverteilung._

In MC hat praktisch jede reaktive Gruppe dieselbe Chance zu reagieren, sodass das Ergebnis nahe an einer Binomialverteilung liegt. In MD konzentrieren sich die reagierten Gruppen auf weniger Vernetzungspunkte: Für _f_ = 3 sind 69,5 % der Vernetzungspunkte vollständig verbunden statt 61,8 %, und 12,0 % haben höchstens einen Strang statt 6,4 %. Im Gegenzug gibt es deutlich weniger Vernetzungspunkte, denen genau ein Strang fehlt (18,5 statt 31,8 %). Alle 40 MD-Netzwerke, die ich aus dieser Serie habe, weichen in diese Richtung ab – bei _f_ = 3 und 4, Umsätzen von 0,85 bis 0,98 und Strängen von 19 bis 159 Beads. Bei längeren Strängen wird die Abweichung kleiner.

Genau für die drei Ausreißer fällt das am stärksten ins Gewicht. Bei _f_ = 3 kann nur ein vollständig verbundener Vernetzungspunkt eine Verzweigung bilden; mit zwei Strängen verlängert er lediglich einen Strang. Und _p_ = 0,85 liegt in diesem Datensatz am nächsten am Gelpunkt (etwa 0,71).

Um das zu testen, habe ich die Positionen der Vernetzungspunkte aus den MD-Netzwerken beibehalten, die Stränge aber zufällig neu verbunden: einmal mit den Funktionalitäten aus MD, einmal mit binomialverteilten. Allein das senkt den Phantom-Modul für die drei Stranglängen um 23, 17 und 17 % (Standardfehler etwa 2 %). Zum Vergleich liegen die MC-Netzwerke um 23, 25 und 8 % unter den MD-Netzwerken, allerdings mit nur jeweils einem MD-Netzwerk. Die Funktionalität erklärt also den Großteil des Unterschieds, aber nicht die Details je Stranglänge. Die Anzahl der Schleifen ist in beiden ähnlich und erklärt es nicht. Was ebenfalls beitragen könnte: Die Stränge sind in den meisten MD-Netzwerken etwas stärker gedehnt als ideale Ketten, und es gibt etwas mehr Stränge ohne reagiertes Ende als erwartet.

Für das Warum habe ich nur einen Hinweis. In MD-Simulationen, die ich selbst durchgeführt habe (_f_ = 4), ist die Verteilung bei niedrigem Umsatz nahezu binomial und wird breiter, je mehr reagiert hat. Vielleicht geht es gegen Ende vor allem darum, ob überhaupt noch ein freies Strangende in der Nähe ist: Manche Bereiche werden fertig, andere hungern aus. Getestet habe ich das nicht.

**Was für ein Paper fehlt:** die eigentliche Ursache für die Verteilung und wie sie davon abhängt, wie die Vernetzung simuliert wird. Außerdem mehr als ein MD-Netzwerk pro System sowie derselbe Test mit Verschränkungen, da der obige nur für den Phantom-Modul gilt.

## 4. Quervernetzungs-Cut-off in MD-Simulationen

Noch nichts. Es gibt zwar Beispiele mit „cut-off“ im Namen, aber sie handeln von anderen Cut-offs: dem Abstand, bis zu dem [Verschränkungen gezogen werden](https://genietim.github.io/pylimer-tools/auto_examples/force_balance/plot_sampling_cutoff_effect.html), und jenem, bis zu dem der [MC-Generator nach Reaktionspartnern sucht](https://genietim.github.io/pylimer-tools/auto_examples/network_generator/plot_mc_cutoff_and_pbc_artifacts.html). Wie der Reaktionsabstand in einer Simulation das resultierende Netzwerk beeinflusst, ist weiterhin offen.

Der DPD-Simulator in pylimer-tools kann während eines Laufs Bindungen mit einstellbarem Abstand knüpfen; für einen ersten Versuch gibt es also zumindest ein Werkzeug.

## 5. Polydispersität und Gleichgewichtsschermodul

Im Februar habe ich geschrieben, dass ich erwarte, der Einfluss sei „nicht sehr groß und daher nicht besonders interessant“. [Ich kann nun bestätigen](https://genietim.github.io/pylimer-tools/auto_examples/force_balance/plot_polydispersity_study.html), dass er nicht sehr groß ist.

![Schermodul in Abhängigkeit vom Polydispersitätsindex von 1,0 bis 1,8: Der Gesamtmodul und der Verschränkungsanteil sind fast flach, der Phantom-Modul nimmt leicht ab](/assets/images/2026/polydispersity-vs-shear-modulus.png)

_Gesamtschermodul (blau) sowie dessen Anteile aus Verschränkungen (grün) und aus dem Phantom-Netzwerk (rot) für zunehmend polydisperse Stränge._

Bei 10.000 Strängen mit durchschnittlich 50 Beads und _p_ = 0,925 senkt eine Erhöhung des Polydispersitätsindex von 1,0 auf 1,8 den Gesamtmodul von 0,247 auf 0,242 MPa, also um etwa 2 %. Der Phantom-Anteil nimmt um etwa 9 % ab, ist aber der kleinere Teil; der Beitrag der Verschränkungen bleibt unverändert.

**Was für ein Paper fehlt:** andere mittlere Stranglängen, Umsätze und andere Verteilungen als die Log-Normalverteilung.

## 6. Korrelieren von Eigenwerten mit topologischen Eigenschaften

[Dieses Beispiel](https://genietim.github.io/pylimer-tools/auto_examples/normal_mode_analysis/plot_topology_eigenvalues_viscoelasticity.html) besteht aus zwei Teilen: Zunächst wird ausgehend von einem Referenznetzwerk jeweils eine strukturelle Eigenschaft einzeln variiert, anschließend wird eine Regression über 84 verschiedene Netzwerke durchgeführt.

Die Dichte der Verschränkungen dominiert sowohl den Gleichgewichtsmodul G<sub>eq</sub> als auch das langsame Ende des Eigenwertspektrums. Ohne Verschränkungen fällt G<sub>eq</sub> um 91 %. Ohne primäre Schleifen ändert er sich um 4 %, was gut im Rauschen liegt. Die weichsten Moden sitzen vor allem auf den hängenden Ketten, und entsprechend bestimmen der hängende Anteil und die Verschränkungsdichte den Verlustmodul bei niedrigen Frequenzen. Bei mittleren Frequenzen erklärt die Regression kaum etwas (R² = 0,30).

**Was für ein Paper fehlt:** größere Netzwerke, da diese hier nur wenige tausend Beads umfassen. Außerdem handelt es sich um Korrelationen innerhalb einer von mir gewählten Menge an Netzwerken mit von mir gezogenen Verschränkungen.

## Jetzt auch öffentlich: Vergleich mit der Literatur

Das Ergebnis unserer Studien, auf das ich wohl am stolzesten bin: [wie gut das Force-Balance-Verfahren gemessene Moduli vorhersagt](https://genietim.github.io/pylimer-tools/auto_examples/force_balance/plot_literature_comparison.html). Es umfasst 190 PDMS-Netzwerke aus der Literatur, davon 145 aus Experimenten und 45 aus MD-Simulationen. Kein einziger Parameter wurde an diese Moduli angepasst.
Diese Abbildung wurde bereits in [unserer früheren Arbeit](https://doi.org/10.1021/acspolymersau.5c00036) gezeigt, mit leicht anderen Zahlen aufgrund kleinerer Fehlerbehebungen seither.

![Vorhergesagter gegen veröffentlichten Schermodul auf logarithmischen Achsen für 190 Netzwerke: Die meisten Punkte liegen nahe der Diagonalen und innerhalb eines Faktors zwei](/assets/images/2026/force-balance-vs-literature-shear-modulus.png)

_Vorhergesagter gegen veröffentlichten Schermodul. Das dunkle Band entspricht einer Abweichung von 10 %, das helle einem Faktor von 2._

Der Medianfehler liegt aktuell bei 4,6 % für die MD-Netzwerke und bei 20 % für 105 der experimentellen Netzwerke. Für die übrigen 40 beträgt er 32 %, und das bereits mit etwas Nachhilfe: Deren Autoren fanden den höchsten Modul weit abseits des idealen Mischungsverhältnisses, und ich habe das Verhältnis entsprechend umskaliert. Das nutzt Wissen aus der Messung und ist daher keine reine Vorhersage. Neun der experimentellen Netzwerke weichen um mehr als einen Faktor 2 ab.

Ein Netzwerk zu erzeugen und das Force-Balance-Verfahren zu lösen dauerte im Median 5,2 s auf einem M3 Pro, bei sechs gleichzeitig laufenden Netzwerken mit jeweils 0,8 bis 37 Millionen Beads. Wie es so schnell wurde, ist Thema [eines anderen Beitrags](https://www.genieblog.ch/blog/de/2026/force-balance-60-mal-schneller/).

## Greif zu

Wenn eines dieser Themen nahe an dem liegt, woran du arbeitest, greif es gerne auf. Die Skripte liegen im Ordner [`examples`](https://github.com/GenieTim/pylimer-tools/tree/main/examples) des Repositorys. Die Ergebnisse sind direkt daneben zwischengespeichert, sodass das Ausführen eines Skripts nur die Abbildungen neu zeichnet; mit `--recompute` werden die Simulationen neu berechnet.

Wenn du sie verwendest, ist die Software in [diesem Paper](https://doi.org/10.5334/jors.609) beschrieben. Und falls du einen Fehler findest, [öffne bitte ein Issue](https://github.com/GenieTim/pylimer-tools/issues).
