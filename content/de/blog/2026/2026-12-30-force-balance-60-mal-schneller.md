---
title: Die Force Balance ist jetzt 60-mal schneller (wenn man einen Cut-off setzt)
date: '2026-12-30 14:00:00'
author: Tim Bernhard
slug: force-balance-60-mal-schneller
draft: false
categories:
  - Programmierung
  - Studium
sketch: hare
translationKey: force-balance-60-times-faster
---

Im März brauchte [pylimer-tools](https://github.com/GenieTim/pylimer-tools) 52 s und 6,7 GB Arbeitsspeicher, um die Steifigkeit eines Polymernetzwerks mit 5 Millionen Perlen vorherzusagen. Mit dem aktuellen Release sind es 0,86 s und 0,32 GB. In diesem Beitrag geht es darum, welches Release welchen Teil dazu beigetragen hat – einschließlich desjenigen, das alles deutlich langsamer machte – und um die eine Option, ohne die man den größten Teil des Geschwindigkeitsgewinns gar nicht sieht.

Die Methode ist die [MEHP Force Balance](https://doi.org/10.1021/acspolymersau.5c00036), die den Gleichgewichts-Schermodul vorhersagt, also die Steifigkeit eines Netzwerks, nachdem alles relaxiert ist. Jeder Polymerstrang wird durch eine Feder ersetzt. Anschließend sucht man die Positionen der Vernetzungspunkte (der Punkte, an denen Stränge miteinander verbunden sind), bei denen sich alle Kräfte aufheben – das ergibt ein dünnbesetztes lineares Gleichungssystem. Aus den Längen der Federn ergibt sich der Modul.

Um ausgehend von nichts weiter als einer Zusammensetzung dorthin zu gelangen, sind drei Schritte nötig:

1. **Vernetzen:** Die Kettenenden per Monte Carlo mit Vernetzungspunkten verbinden, wobei die Wahrscheinlichkeit vom Abstand abhängt.
2. **Aufbauen:** Zufällig Verschlaufungen (Stellen, an denen zwei Ketten nicht durcheinander hindurchgehen können) ziehen und das Federnetzwerk aufbauen.
3. **Lösen** des linearen Gleichungssystems.

## Die Zahlen

Das Testnetzwerk hat 100.000 Stränge mit je 50 Perlen, also 5,05 Millionen Perlen, mit Parametern für PDMS (Silikon), Vernetzungspunkten, die bis zu vier Stränge verbinden, und einem Umsatz von 95 % der möglichen Verbindungen.

![Gestapelte Balken für die Zeiten von Vernetzen, Aufbauen und Lösen pro Release: 51,8 s in 0.3.19, 43,2 s in 0.4.1, nach 90 s in 0.5.0 abgebrochen, 18,5 s in 0.7.0 und 0.8.0, 0,84 s in 0.9.0 und 0,86 s in 0.10.0](/assets/images/2026/force-balance-performance-by-release.png)

_Zeit von der Zusammensetzung bis zum Modul für 5 Millionen Perlen, mit einem Abstands-Cut-off beim Vernetzen._

| Release | Vernetzen (s) | Aufbauen (s) | Lösen (s) | Gesamt (s) | Max. Speicher (GB) | Gesamt, 1 Million Perlen (s) |
| ------- | ------------- | ------------ | --------- | ---------- | ------------------ | ---------------------------- |
| 0.3.19  | 17,9          | 14,5         | 19,4      | 51,8       | 6,7                | 7,1                          |
| 0.4.1   | 18,5          | 13,0         | 11,8      | 43,2       | 7,6                | 7,1                          |
| 0.5.0   | –             | –            | –         | > 90       | –                  | 29,2                         |
| 0.7.0   | 14,7          | 3,3          | 0,45      | 18,5       | 0,32               | 4,9                          |
| 0.8.0   | 15,0          | 3,2          | 0,33      | 18,5       | 0,25–0,28          | 2,6                          |
| 0.9.0   | 0,21          | 0,31         | 0,33      | 0,84       | 0,30               | 0,19                         |
| 0.10.0  | 0,21          | 0,34         | 0,32      | 0,86       | 0,32               | 0,22                         |

Das alles lief auf einem Apple M3 Pro (12 Kerne, 36 GB RAM), wobei jedes Release aus seinem Git-Tag gebaut wurde. 0.3.19 ist vom März 2026 und das letzte vor diesen größeren Umbauten, 0.10.0 ist vom 28. Dezember. Die Werte sind Mediane aus drei Durchläufen – außer bei 5 Millionen Perlen bis einschließlich 0.8.0, die nur ein- oder zweimal liefen. Gleichzeitig liefen andere Programme, Unterschiede unter etwa 20 % sollte man also ignorieren.

Von den 51 s Einsparung entfallen 19 s auf den Solver, 18 s auf das Vernetzen und 14 s auf das Aufbauen. Der Solver – also der Teil, bei dem man es am ehesten erwarten würde – war zwar der größte Posten, machte in 0.3.19 aber trotzdem nur 37 % der Gesamtzeit aus. Bei 1 Million Perlen waren es 13 %.

## Was sich geändert hat

**0.5.0: ein schnellerer Solver.** Der alte Code packte die x-, y- und z-Koordinaten aller _N_ Vernetzungspunkte in eine einzige 3*N*×3*N*-Matrix. Die drei Raumrichtungen hängen jedoch nicht voneinander ab, sodass eine *N*×*N*-Matrix mit drei rechten Seiten ausreicht. Bei derselben Eingabedatei mit 1 Million Perlen sank die Lösungszeit von 0,75 auf 0,15 s. Dieses Release stellte außerdem den Standardalgorithmus vom Gradientenabstieg auf konjugierte Gradienten um und war das erste, das in meinen macOS-Builds mehrere Threads nutzte. Einzeln gemessen habe ich diese Änderungen nicht.

**Ebenfalls 0.5.0: ein deutlich langsameres Aufbauen.** Um Verschlaufungen zu ziehen, schrieb der alte Weg die Positionen aller Perlen aus. Der neue erzeugt jeweils nur die Perlen der gerade betrachteten Stränge neu. Bei 1 Million Perlen senkte das den maximalen Speicherbedarf von 1,6 auf 0,17 GB, erhöhte die Aufbauzeit aber von 2,2 auf 25 s. Bei 5 Millionen Perlen habe ich nach 90 s abgebrochen.

Behoben wurde das vier Tage später in 0.7.0, mit 0,8 s für das Aufbauen bei weiterhin niedrigem Speicherbedarf. 0.6.0, das dazwischen erschien, habe ich nicht gemessen; im Changelog steht dort eine Überarbeitung genau dieses Samplings, der Fix steckt also vermutlich schon dort.

**0.8.0: eine Neuschreibung.** Aus den drei Simulator-Klassen wurde eine einzige, `MEHPSimulator`. Der Solver wurde bei der Datei mit 1 Million Perlen noch einmal dreimal schneller (0,16 auf 0,05 s), an der gesamten Pipeline für 5 Millionen Perlen änderte sich aber nichts.

**0.9.0: das Vernetzen.** Das ist der größte Einzelschritt: von 15,0 auf 0,21 s, etwa 70-mal schneller. Zuvor berechnete jedes Kettenende die Wahrscheinlichkeit für jeden Vernetzungspunkt in Reichweite, um dann einen auszuwählen. Jetzt wählt es zuerst eine Zelle in einem Gitter und akzeptiert oder verwirft dann einen Vernetzungspunkt darin. Die neue Laufzeit hängt kaum noch von der Reichweite ab, die alte hingegen stark: Bei einem Cut-off von 3 statt der hier verwendeten 4 (siehe unten) ging es von 6,8 auf 0,17 s, also etwa 40-mal schneller. Wie im [Changelog](https://github.com/GenieTim/pylimer-tools/blob/main/CHANGELOG.md) beschrieben, fällt der Gewinn kleiner aus, wenn die Stränge unterschiedlich lang sind, und verschwindet fast vollständig, wenn einzelne Stränge viel länger sind als der Rest.

Im selben Release wurde das Ziehen der Verschlaufungen zu einem parallelen Durchlauf über alle Stränge, wodurch das Aufbauen von 3,2 auf 0,31 s sank.

**0.10.0: nichts**, zumindest hier. Die Verbesserungen dieses Releases liegen in anderen Teilen der Bibliothek.

Nebenbei wurde auch das Einlesen von Dateien schneller: Eine LAMMPS-Datendatei mit 1 Million Perlen dauert 0,10 statt 0,80 s. Wenn man von einer solchen Datei startet, dauert der gesamte Weg bis zum Modul 0,31 statt 3,6 s.

Es gibt außerdem einen GPU-Solver für Macs, den ich nicht gemessen habe. Bei einer drittel Sekunde, die noch zu holen ist, fällt das in diesem Fall kaum ins Gewicht.

## Man muss den Cut-off setzen

Alles oben Genannte verwendet einen maximalen Abstand beim Vernetzen – und das ist nicht die Standardeinstellung. Ohne ihn wird für jedes Kettenende jeder freie Vernetzungspunkt in der Box berücksichtigt. Bei 5 Millionen Perlen dauert das in jedem Release, das durchgelaufen ist, 36 bis 42 s; insgesamt kommt man dann also nur von 72 auf 42 s.

Es ist eine einzige Zeile:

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

# 1. vernetzen
generator = MCUniverseGenerator(length, length, length)
generator.set_seed(7)
generator.set_bead_distance(pdms.get("<b>").to(unit).magnitude)
generator.set_mean_squared_bead_distance(b2)
generator.add_strands(n_strands, [n_beads] * n_strands)
generator.add_crosslinkers(n_strands // 2, 4)
generator.use_zscore_max_distance(4.0, b2)  # <- diese hier
generator.link_strands_to_conversion(0.95)

# 2. aufbauen
simulator = generator.get_mehp_simulator(
    nr_of_entanglements_to_sample=int(pdms.get_entanglement_density() * volume),
    upper_cutoff=pdms.get_sampling_cutoff(),
    seed="7",
)

# 3. lösen
simulator.run()

gamma = sum(simulator.get_gamma_factors(pdms.get("R02").to(unit**2).magnitude))
modulus = pdms.get_gamma_conversion_factor().to("MPa").magnitude * gamma / volume
print(f"G = {modulus:.3f} MPa")  # G = 0.285 MPa
```

Die `4.0` ist der Cut-off in Einheiten des typischen (quadratisch gemittelten) End-zu-End-Abstands eines Strangs. Ist er zu klein, fehlen lange Stränge und der Modul fällt zu niedrig aus. In [diesem Beispiel](https://genietim.github.io/pylimer-tools/auto_examples/network_generator/plot_mc_cutoff_and_pbc_artifacts.html) sind Werte ab 3 sicher.

Wer noch auf einem alten Release festhängt, dem kann dieselbe Zeile sogar schaden: Bis einschließlich 0.7.0 dauerte das Vernetzen von 20.000 Strängen mit Cut-off 4 s und ohne nur 1,5 bis 2,1 s. Außerdem stürzte es ab, wenn ich ihn vor dem Hinzufügen der Stränge gesetzt habe. Also zuerst aktualisieren:

```bash
pip install --upgrade pylimer-tools
```

## Kommt noch dasselbe Ergebnis heraus?

Ohne Verschlaufungen ja: Alle sieben Releases liefern für dieselbe Eingabedatei den identischen Modul.

Mit Verschlaufungen liegt der Modul für dieselbe Datei in 0.10.0 um 5 % höher als in 0.3.19. Die Releases ziehen die Verschlaufungen unterschiedlich, und dazwischen gab es Fehlerbehebungen, z. B. beim Sampling. Beide Effekte habe ich nicht getrennt untersucht. Wer mit eigenen älteren Ergebnissen vergleicht, sollte sie neu berechnen.

Der Solver ist auch nicht deshalb schneller geworden, weil er ungenauer geworden wäre. Die Standardtoleranz sieht zwar gröber aus – 10<sup>-9</sup> statt 10<sup>-15</sup> –, aber bis einschließlich 0.7.0 zog der Code zuerst die Quadratwurzel aus dieser Zahl, sodass der alte Standardwert eher bei 3·10<sup>-8</sup> lag (die Abbruchkriterien sind allerdings nicht exakt vergleichbar). In 0.10.0 stimmt der Modul für jede Einstellung zwischen 10<sup>-6</sup> und 10<sup>-15</sup> auf etwa 6 Stellen überein.

Wofür diese Geschwindigkeit gut ist: Der [Vergleich mit 190 Netzwerken aus der Literatur](https://genietim.github.io/pylimer-tools/auto_examples/force_balance/plot_literature_comparison.html) dauerte im Median 5,2 s pro Netzwerk, einschließlich dessen Erzeugung. Zur anderen Methode in der Bibliothek, der Normalmodusanalyse, gibt es [einen eigenen Beitrag](https://www.genieblog.ch/blog/de/2026/normalmodusanalyse-schneller-machen/).

## Hinweis

Ich habe meine Promotion vor mehr als einem Jahr abgeschlossen und stehe in keiner Verbindung zu den in diesem Beitrag erwähnten Institutionen. Die Software ist Open Source und ich bin ihr Hauptentwickler. Ich habe kein finanzielles Interesse daran und erhalte keinerlei Förderung dafür.
Diese Verbesserungen sind rein aus Neugier und Leidenschaft für Performance und Programmierung entstanden und waren vor allem deshalb möglich, weil zwei entscheidende Schritte mit LLM-Tools wie Claude und Antigravity so einfach geworden sind: einerseits das Refactoring, andererseits meinen „alten“ Code prüfen und Verbesserungsvorschläge machen zu lassen.
