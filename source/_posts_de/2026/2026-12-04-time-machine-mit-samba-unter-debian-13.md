---
author: Tim Bernhard & Antigravity
categories:
cover_image: false
canonical_url: https://www.genieblog.ch/blog/de/2026/time-machine-mit-samba-unter-debian-13
date: 2026-12-04 07:02:24
description: false
draft: false
extends: _layouts.post
language: de
layout: post
slug: time-machine-mit-samba-unter-debian-13
social_image: false
template: post
title: "Time Machine mit Samba (SMB3) unter Debian 13"
translations:
  en: time-machine-with-samba-on-debian-13
  de: time-machine-mit-samba-unter-debian-13
---

Dies ist ein weiterer der „Notizen für mein zukünftiges Ich“-Posts – diesmal entstanden nach dem Tausch der Hauptfestplatte meines Heimservers und dem Umstieg auf Debian 13 (*Trixie*), gemeinsam eingerichtet und debuggt mit Antigravity.

Nachdem Apple AFP (`netatalk`) endgültig abgekündigt bzw. in neueren macOS-Versionen entfernt hat, ist **SMB3** mit den Apple-Erweiterungen von Samba (`vfs_fruit`) wieder der Standardweg für Time-Machine-Backups im lokalen Netz.

## 1. Pakete installieren

Unter Debian 13 sind `samba` (hier 4.22, bereits mit `libavahi-client` kompiliert) und `avahi-daemon` für die Bonjour/mDNS-Ankündigung ausreichend – ein separates `netatalk` oder manuelle Avahi-XML-Dateien sind nicht mehr nötig:

```bash
sudo apt-get update
sudo apt-get install samba avahi-daemon
```

## 2. Backup-Verzeichnisse anlegen

Für zwei Macs (hier `MacMini` und `MacBookPro`) empfiehlt es sich, getrennte Verzeichnisse und Freigaben anzulegen, damit sich die Backups nicht gegenseitig den Speicherplatz streitig machen:

```bash
mkdir -p /home/myuser/macbackup/MacMini /home/myuser/macbackup/MacBookPro
chmod 750 /home/myuser/macbackup/MacMini /home/myuser/macbackup/MacBookPro
```

Falls der Benutzer noch kein Samba-Passwort hat (z. B. nach einer Neuinstallation):

```bash
sudo smbpasswd -a myuser
```

## 3. Samba-Konfiguration (`/etc/samba/smb.conf`)

Wichtig sind die `fruit`-Optionen im `[global]`-Abschnitt sowie pro Share `fruit:time machine = yes` und ein explizites Limit über `fruit:time machine max size` (sonst sieht Time Machine die gesamte freie Platte und wächst unbegrenzt):

```ini
[global]
   workgroup = WORKGROUP
   server role = standalone server
   mdns name = mdns

   fruit:aapl = yes
   vfs objects = catia fruit streams_xattr
   fruit:resource = file
   fruit:metadata = netatalk
   fruit:locking = none
   fruit:encoding = native

[TimeMachine-MacMini]
   comment = Time Machine Backup (MacMini)
   path = /home/myuser/macbackup/MacMini
   browseable = yes
   read only = no
   guest ok = no
   valid users = myuser
   vfs objects = catia fruit streams_xattr
   fruit:time machine = yes
   fruit:time machine max size = 2T
   fruit:wipe_intentionally_left_blank_rfork = yes
   fruit:delete_empty_adfiles = yes
   spotlight = no

[TimeMachine-MacBookPro]
   comment = Time Machine Backup (MacBookPro)
   path = /home/myuser/macbackup/MacBookPro
   browseable = yes
   read only = no
   guest ok = no
   valid users = myuser
   vfs objects = catia fruit streams_xattr
   fruit:time machine = yes
   fruit:time machine max size = 2T
   fruit:wipe_intentionally_left_blank_rfork = yes
   fruit:delete_empty_adfiles = yes
   spotlight = no
```

Danach die Konfiguration prüfen und die Dienste neu starten:

```bash
testparm -s
sudo systemctl restart smbd nmbd avahi-daemon
```

Auf jedem Mac tauchen die Freigaben unter **Systemeinstellungen → Allgemein → Time Machine → Backup-Volume hinzufügen…** automatisch per Bonjour auf (alternativ über **Finder → Gehe zu → Mit Server verbinden…** via `smb://<server-ip>`).
