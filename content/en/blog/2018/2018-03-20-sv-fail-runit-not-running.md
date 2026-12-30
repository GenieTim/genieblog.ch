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

To fix this error, all I had to do is install `runit-systemd`. This error appeared after the upgrade from Debian wheezy over jezzie to stretch when trying to get the status respectively start or stop, or do anything with the command `sv`. The installation may happen e.g.
with _apt_: 

    
    sudo apt-get install runit-systemd
