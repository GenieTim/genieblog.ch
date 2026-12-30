---
title: Gleichgewichtskonzentrationen eines Mehrreaktionssystems berechnen
date: '2017-08-07 17:00:00+00:00'
author: Tim Bernhard
slug: gleichgewichtskonzentrationen-eines-mehrreaktionssystems-berechnen
draft: false
categories:
  - Chemie
  - Mathematik
translationKey: 2017-08-07-calculating-eq-c-of-a-multireaction-system
---

Wenn man die Energien der Zustände sowie der Übergangszustände – oder bereits die Gleichgewichtskonstanten – gegeben hat, lassen sich die Gleichgewichtskonzentrationen berechnen.
Der Weg dorthin besteht darin, die allgemeinen Formeln für die Gleichgewichtskonstante <inline-math>K=exp(-E_A/(R \cdot T))</inline-math> (mit <inline-math>E_A=E_{Educt} - E_{TransitionState}</inline-math>) und <inline-math>K=C_{Product}/C_{Educt}</inline-math> heranzuziehen und anzuwenden.

Hat man jedoch ein System mit mehr als einer Reaktion, kann die Berechnung der zugehörigen Gleichgewichtskonzentrationen sehr schnell zu einer mühsamen Aufgabe werden.
Genau dann wünscht man sich einen anderen Ansatz.
Genauer gesagt braucht man ein Programm, das diese Arbeit für einen erledigt.
Im Allgemeinen muss dieses ein Gleichungssystem mit genauso vielen Gleichungen wie Reaktionen lösen.
Das lässt sich grundsätzlich mithilfe einer Matrix umsetzen; in diesem Fall hat die Matrix so viele Zeilen wie Reaktionen und so viele Spalten wie Stoffe, die an der Reaktionsstöchiometrie beteiligt sind.
Abgesehen von den Werten in der Matrix entspricht das einer stöchiometrischen Matrix.
Für die folgenden Berechnungen starten wir daher mit einer stöchiometrischen Matrix.

Der wichtigste Schritt besteht nun darin, die Werte der einzelnen Matrixzellen zu bestimmen.
Überprüfe am besten kurz auf einem Blatt Papier, ob die folgenden Aussagen auch für deinen Fall gelten.
<inline-math>m_{ij}</inline-math> ist der Wert der neuen, nicht-stöchiometrischen Matrix, während <inline-math>n_{ij}</inline-math> der Wert der stöchiometrischen Matrix ist. <inline-math>K_i</inline-math> ist die Gleichgewichtskonstante für die Reaktion <inline-math>i</inline-math>.

<math>m_{ij} = -1 \cdot  n_{ij} \cdot K_i^{(n_{ij}+1)/2}</math>

<div class="alert">
Dies funktioniert nur für eine Stöchiometrie von 1/-1/0, da ich noch keine Möglichkeit gefunden habe, die Konzentration zu quadrieren.
Dafür müssten neue Spalten eingeführt werden, aber der Zusammenhang z. B. zwischen [A] und [A]<sup>2</sup> ließe sich so nicht abbilden :/.

Außerdem lag dieser Beitrag 3 Jahre lang als Entwurf herum – keine Ahnung mehr, was der genaue Kontext war.
Aber hey, vielleicht hilft es ja jemand anderem weiter.
</div>
