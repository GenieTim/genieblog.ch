---
title: Apple Superdrive mit Windows verwenden
date: '2018-01-12 13:00:49+00:00'
author: Tim Bernhard
slug: apple-superdrive-mit-windows-verwenden
draft: false
categories:
  - Windows
  - Apple
  - Tutorial
translationKey: 2018-01-12-apple-superdrive-mit-windows-verwenden
aliases:
  - /apple-superdrive-mit-windows-verwenden/
  - /apple-superdrive-mit-windows-verwenden
---

Das Apple Superdrive Laufwerk lässt sich problemlos unter Windows verwenden.
Allerdings muss dafür der entsprechende Treiber installiert werden.

Das geht folgendermassen: Laden Sie sich die [Apple Boot Camp-Support-Software](https://support.apple.com/kb/DL1837?viewlocale=de_DE&locale=de_CH) herunter.
Die Datei ist eine Zip-Datei, also um einen «Zip-komprimierten Ordner», wie Windows das nennt.
Entpacken Sie die Datei und öffnen anschliessend den entpackten Ordner.
Gehen Sie darin zum Unterordner /BootCamp/Drivers/Apple.
Dort finden Sie eine Datei namens «AppleODDInstaller64.exe» (eventuell ist die Endung «.exe» nicht zu sehen). Installieren Sie mithilfe dieser Datei den Treiber, indem Sie auf sie doppelklicken und dem Installationsassistenten folgen.
Das war es schon! Beim nächsten Anhängen des Apple-SuperDrive Laufwerks sollte Ihr Windows dieses nun erkennen und damit arbeiten können.
