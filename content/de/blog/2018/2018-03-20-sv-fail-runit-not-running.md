---
title: 'sv: fail: runit not running'
date: '2018-03-20 14:00:33+00:00'
author: Tim Bernhard
slug: sv-fail-runit-not-running
draft: false
categories:
  - Tutorial
  - Linux
  - Debian
translationKey: 2018-03-20-sv-fail-runit-not-running
aliases:
  - /sv-fail-runit-not-running/
  - /sv-fail-runit-not-running
---

Um diesen Fehler zu beheben, musste ich nur `runit-systemd` installieren.
Dieser Fehler trat nach dem Upgrade von Debian Wheezy über Jezzie zu Stretch auf, wenn versucht wurde, den Status zu erhalten bzw.
zu starten oder zu stoppen, oder einfach irgendetwas mit dem Befehl `sv` zu tun hatte.
Die Installation kann z.B.
mit _apt_ vonstatten gehen: 

`sudo apt-get install runit-systemd`
