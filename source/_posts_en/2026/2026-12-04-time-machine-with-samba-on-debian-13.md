---
author: Tim Bernhard & Antigravity
categories:
cover_image: false
canonical_url: https://www.genieblog.ch/blog/en/2026/time-machine-with-samba-on-debian-13
date: 2026-12-04 07:02:24
description: false
draft: false
extends: _layouts.post
language: en
layout: post
slug: time-machine-with-samba-on-debian-13
social_image: false
template: post
title: "Time Machine with Samba (SMB3) on Debian 13"
translations:
  en: time-machine-with-samba-on-debian-13
  de: time-machine-mit-samba-unter-debian-13
---

This is another one of the "notes for my future self" posts – this time written after replacing the main drive of my home server and upgrading to Debian 13 (*Trixie*), set up and debugged together with Antigravity.

Now that Apple has finally deprecated and removed AFP (`netatalk`) in newer macOS versions, **SMB3** with Samba's Apple extensions (`vfs_fruit`) is once again the standard way to run Time Machine backups on a local network.

## 1. Install packages

On Debian 13, `samba` (version 4.22 here, already compiled with `libavahi-client`) and `avahi-daemon` are sufficient for Bonjour/mDNS discovery – a separate `netatalk` installation or manual Avahi XML files are no longer needed:

```bash
sudo apt-get update
sudo apt-get install samba avahi-daemon
```

## 2. Create backup directories

For two Macs (here `MacMini` and `MacBookPro`), it is a good idea to create separate directories and shares so the backups do not compete with each other for disk space:

```bash
mkdir -p /home/myuser/macbackup/MacMini /home/myuser/macbackup/MacBookPro
chmod 750 /home/myuser/macbackup/MacMini /home/myuser/macbackup/MacBookPro
```

If the user does not have a Samba password yet (e.g., after a fresh installation):

```bash
sudo smbpasswd -a myuser
```

## 3. Samba configuration (`/etc/samba/smb.conf`)

The important parts are the `fruit` options in the `[global]` section as well as `fruit:time machine = yes` and an explicit limit via `fruit:time machine max size` per share (otherwise Time Machine sees the entire free disk and grows without bound):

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

Then validate the configuration and restart the services:

```bash
testparm -s
sudo systemctl restart smbd nmbd avahi-daemon
```

On each Mac, the shares appear automatically via Bonjour under **System Settings → General → Time Machine → Add Backup Disk…** (or via **Finder → Go → Connect to Server…** using `smb://<server-ip>`).
