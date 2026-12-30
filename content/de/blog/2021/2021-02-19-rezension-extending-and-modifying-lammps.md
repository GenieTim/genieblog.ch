---
title: 'Rezension: Extending and Modifying LAMMPS'
date: '2021-02-19 10:02:06'
author: Tim Bernhard
slug: rezension-extending-and-modifying-lammps
draft: false
categories:
  - LAMMPS
  - Chemie
  - C++
cover_image: 2021/front_cover_extending_lammps.jpg
translationKey: review-of-extending-lammps
---

Der vollständige Titel ist ein ziemlicher Zungenbrecher: „Extending and Modifying LAMMPS —
Writing Your Own Source Code —
A pragmatic guide to extending LAMMPS as per custom simulation requirements“,
ein Buch von Dr. Shafat Mubin und Jichen Li, erschienen bei Packt, mit einem Vorwort von Dr. Steven Plimpton, dem Hauptentwickler von LAMMPS.
ISBN: 978-1-80056-226-4.

Da ich selbst bisher nur in den LAMMPS-Quellcode geschaut habe, um herauszufinden, woher Fehlermeldungen kommen ([mein Beitrag zu LAMMPS](https://github.com/lammps/lammps/pull/2474), ein paar korrigierte Tippfehler in der Dokumentation, zählt nicht), war ich tatsächlich neugierig und hoffte, viel Neues über das Innenleben von LAMMPS zu lernen.

Ich wurde nicht enttäuscht: Auch wenn ich noch keine Zeit hatte, mein neues Wissen zu überprüfen und anzuwenden, hatte ich das Gefühl, einige echte Aha-Momente zu erleben.
Das Buch erklärt verständlich und auf einem angenehmen Niveau wichtige Grundlagen – von der Theorie bis zur tatsächlichen Implementierung in LAMMPS.
Der Aufbau ist sinnvoll und hilfreich, wenn man bereits weiß, wozu man mehr Details sucht.
Beim Lesen begegnet man seinen Lieblingsbefehlen aus LAMMPS, seien es Pair Styles, Computes oder Fixes.
Man erhält sowohl einen Überblick über die chemischen als auch über die rechnerischen Konzepte.
Der allgemeine Einblick in die Implementierungen von LAMMPS ist äußerst wertvoll und bereitet recht gut auf eigene Beiträge vor.
Grundlagen der C++-Programmierung werden ebenso erklärt wie kurze Einführungen in Konzepte des parallelen Rechnens.

Ein Fünf-Sterne-Buch ist es allerdings nicht (was aus meiner Sicht aber auch schwer zu erreichen ist).
Um auch etwas Kritik anzubringen:
Das Buch hat ein paar Eigenheiten.
Zum Beispiel die Screenshots von Code in Notepad++.
Persönlich mag ich Code als Screenshot überhaupt nicht, besonders in einem E-Book:
Er ist nicht nur weder durchsuchbar noch kopierbar, er skaliert auch schlecht (man sieht Pixel! In einem Buch!) und wirkt schlicht nicht besonders professionell.
Es gibt sogar Tabellen, die nur als Bilder eingebunden sind, was die Seriosität des Buches weiter untergräbt.

Andererseits führt das Buch diese komplexen Themen auf nur wenigen Seiten und ohne viele Quellenangaben ein.
Ich vermute, dass diese wenigen Seiten bei manchen Themen nicht ausreichen, wenn man mit den Konzepten noch nicht vertraut ist.
Von einem Buch, das sich an Wissenschaftler richtet (und von solchen geschrieben wurde), hätte ich mehr Literaturverweise erwartet – nicht nur als Grundlage für das dargestellte Wissen, sondern auch als Empfehlungen, wo man weiterlesen kann, wenn man tiefer einsteigen möchte.

Man kann diese Kritikpunkte gerne als Jammern auf hohem Niveau abtun, denn beide sind für den Gesamtnutzen des Buches nicht entscheidend.
Außerdem ist es fairerweise durchaus möglich, dass sich bestimmte Dinge inzwischen geändert haben, da ich ein Vorabexemplar vor der eigentlichen Veröffentlichung erhalten habe.

Zusammenfassend lässt sich sagen, dass das Buch eindeutig eine gute Einführung in den Quellcode und die Architektur von LAMMPS bietet.
Als Must-have würde ich es nicht bezeichnen, da es als Nachschlagewerk nicht detailliert genug und als Einstieg in die Entwicklung nicht grundlegend genug ist. Mit meinem Hintergrund in C++ und High-Performance Computing habe ich dennoch viel über das Innenleben von LAMMPS gelernt – einem Werkzeug, das ich seit einigen Monaten täglich nutze – und bin dankbar, auf dieses Buch gestoßen zu sein.

Das Buch ist z. B. hier bei Amazon erhältlich: [https://smile.amazon.com/Extending-Modifying-LAMMPS-Writing-Source-ebook/dp/B08MQ56ZNK/](https://smile.amazon.com/Extending-Modifying-LAMMPS-Writing-Source-ebook/dp/B08MQ56ZNK/)
(kein Affiliate-Link, sondern ein Link zu Amazon Smile).

## Hinweis
Ich wurde von Packt gebeten, im Austausch für ein kostenloses Exemplar des E-Books eine Rezension zu schreiben.
Packt hat keinerlei Vorgaben, Änderungen oder sonstigen Einfluss auf diesen Text genommen; ich hatte völlige Freiheit zu schreiben, was ich für angemessen hielt.
