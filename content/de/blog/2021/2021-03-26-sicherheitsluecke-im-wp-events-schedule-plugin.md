---
title: Sicherheitslücke im WP Events Schedule Plugin
date: '2021-03-26 16:37:06'
author: Tim Bernhard
slug: sicherheitsluecke-im-wp-events-schedule-plugin
draft: false
categories:
  - WordPress
  - Sicherheit
cover_image: 2021/event_schedule.png
translationKey: vulnerability-in-wp-events-schedule-plugin
---

Dies ist mein erster Beitrag über eine Sicherheitslücke, die ich entdeckt und gemeldet habe.

Es ist allerdings nicht die erste Sicherheitslücke, die ich aufgespürt und gemeldet habe:
Vor ein paar Jahren fand ich einen Weg, E-Mails von und an Adressen zu versenden, zu denen ich eigentlich keinen Zugriff hätte haben dürfen.
Das führte damals dazu, dass mich das entsprechende Unternehmen anstellte, um bei der Verwaltung seiner Softwaresysteme zu helfen.
Aber das ist eine Geschichte für ein anderes Mal.

Heute möchte ich eine Sicherheitslücke im WordPress-Plugin „[Events Schedule](https://demo.curlythemes.com/timetable-wordpress-plugin/)“ offenlegen.
Mit diesem Plugin lässt sich eine Kalenderansicht inklusive zugehöriger Beiträge einrichten.
Außerdem ermöglicht es den Export von Beiträgen bzw. Terminen als iCal-Ereignisse für die bevorzugte Kalender-App.

## Wo liegt das Problem?

Das Problem liegt in der Funktionsweise des iCal-Exports: Er nutzt die Parameter aus der URL für den Export und ignoriert dabei völlig, ob die Daten in der URL tatsächlich mit den in WordPress eingetragenen Termindaten übereinstimmen.

## Warum ist das ein Problem?

Die Tatsache, dass die Daten nicht überprüft werden, ermöglicht die Verbreitung von Falschinformationen durch gefälschte, fehlerhafte oder – noch schlimmer – bösartige Kalendereinträge, die scheinbar aus einer seriösen und vertrauenswürdigen Quelle stammen (z. B. meiner Website oder jeder anderen Seite, die das Plugin einsetzt).

Ein einfaches Beispiel:
Sportverein XY nutzt dieses Plugin, um seine Termine zu planen.
Ein Spieler (A) ist schlechter als ein anderer Spieler (B).
Deshalb möchte A, dass B nicht zu einem Spiel erscheint, da A sonst keine Chance auf einen Einsatz hat.
A kann B nun einfach einen Link schicken, in etwa mit den Worten:
„Schau mal, wir haben an diesem und jenem Datum ein Spiel an Ort X“ –
wobei dieser Ort ein paar tausend Kilometer vom tatsächlichen Spielort entfernt liegt.
Der Link führt zu dem Kalendereintrag, der schlicht durch das Anpassen der URL-Parameter erzeugt wurde.
B fährt also zur falschen Zeit an den falschen Ort und verpasst das Spiel,
während A mit schlechtem Gewissen auf dem Platz steht.

## Was tun?

Die Entwickler geben an, an einer neuen Version des Plugins zu arbeiten, und werden das Problem in der aktuellen Version daher nicht mehr beheben.
Da die neue Version noch etwas Zeit in Anspruch nimmt, sind Nutzerinnen und Nutzer des Plugins vorerst auf sich allein gestellt.

Als Workarounds bieten sich folgende Möglichkeiten an:

- die eigenen Nutzer dafür sensibilisieren, erhaltenen Links nicht blind zu vertrauen – selbst wenn sie die eigene URL enthalten,
- auf ein anderes Plugin umsteigen,
- die iCal-Funktion deaktivieren, indem der Code in der Datei `ical.new.php` (bzw. `wp-content/plugins/weekly-class/api/ical.new.php`) auskommentiert wird (HINWEIS: Dies muss nach jedem Plugin-Update – sofern noch welche erscheinen – erneut durchgeführt werden),
- ein Child-Plugin erstellen, das diese Funktion deaktiviert,
- den Plugin-Code selbst anpassen und eine entsprechende Prüfung einbauen,
- usw.

In den meisten Anwendungsfällen würde ich den Schweregrad dieser Sicherheitslücke ohnehin als eher gering einstufen.

## Zeitlicher Ablauf der Offenlegung

**26.3.2021, 17:30 GMT+2**: Meldung an die Theme-Entwickler:

```txt
Dear Support,

I would like to report an issue in your code that I consider a security issue.
The way the iCal export works, allows an evil entity to distribute fake/false or, worse,
malicious calendar entries seemingly coming from a valid and trusted source (i.e. my website, or whoever is using your plugin).

Please fix this issue, e.g. in such a way to allow export only of actually existing calendar entries.

Best regards,

Tim
```

**26.3.2021, 19:43 GMT+2**: Bestätigung durch die Entwickler mit der Absichtserklärung, das Problem im Rahmen einer vollständigen Überarbeitung des iCal-Exports zu beheben.

**6.4.2021, 20:40 GMT+2**: Bestätigung durch die Entwickler, dass ich diesen Beitrag veröffentlichen darf, obwohl noch kein Fix verfügbar ist. Ankündigung, Version 3 des Plugins zu einem späteren Zeitpunkt zu veröffentlichen, die die nötigen Änderungen enthalten soll.
