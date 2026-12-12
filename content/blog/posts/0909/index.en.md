---
type: post
date: "2026-12-12T17:40:30+01:00"
title: "0.23 Ylem"
tags:
    - Ymuse
    - software
    - MPD
    - Media Player Daemon
    - Go
    - GTK
    - Linux
    - Ubuntu
    - Debian
    - Yktoo Solutions
image: "https://res.cloudinary.com/yktoo/image/upload/v1696435031/blog/kk4yvcrmub7dmqq25tc7.png"
series: ymuse
software: ymuse
---

Three years after the previous release, [Ymuse](/software/ymuse) version [**0.23 Ylem**](https://github.com/yktoo/ymuse/releases/tag/v0.23) is out.

**Ymuse** is a snappy and convenient [Music Player Daemon](https://www.musicpd.org/) client application.

## What's new

New version highlights:

<!--more-->

* Massively improved queue performance, especially on a large playlist.
* Light and dark theme variants follow the system preference ([#98](https://github.com/yktoo/ymuse/issues/98), [#100](https://github.com/yktoo/ymuse/pull/100))
* The UI no longer freezes when MPD is unreachable or the connection is lost ([#101](https://github.com/yktoo/ymuse/issues/101))
* Fixed crashes caused by releasing GTK objects outside the main loop ([#63](https://github.com/yktoo/ymuse/issues/63))
* The queue filter opens as soon as you start typing in the queue, and filters faster
* Numeric queue columns, such as track or disc number, sort by number
* Playlists are ordered by name ([#90](https://github.com/yktoo/ymuse/issues/90))
* The main window remembers whether it was maximized
* All values of multi-valued tags, such as several artists, are shown
* Fixed stream URIs losing a slash, and library search for special characters
* The configuration is validated and saved safely
* The binary archive includes the missing icons ([#81](https://github.com/yktoo/ymuse/issues/81))

Now a bit more details on the above.

### Dark mode

[Andy Bruce](https://github.com/andychenbruce) [contributed](https://github.com/yktoo/ymuse/pull/100) support for the system colour scheme: Ymuse reads it from the XDG Settings portal, so it switches between the light and dark variants of your GTK theme together with the rest of the desktop, including when the preference changes while it's running.

### Stability

Most of the work in this release went into what isn't visible, at least as long as things go well. Ymuse used to freeze while trying to reach an MPD server that wasn't there, and would max out the CPU after losing the connection. Connecting and disconnecting now happen fully in the background, and every MPD call has a timeout, so a stalled server can no longer hang the UI.

I've also tracked down a long-standing random crash ([#63](https://github.com/yktoo/ymuse/issues/63)): Go's garbage collector released GTK objects from its own thread, which GTK doesn't tolerate. Ymuse now hands them over to the main loop.

### Under the hood

The MPD protocol library Ymuse relied on, [gompd](https://github.com/fhs/gompd), is now part of Ymuse itself, which made it possible to add timeouts and fix a few protocol-level issues. Ymuse also has a proper test suite now: it runs against an emulated MPD server and, in CI, against a real one.

## Installation

Refer to the [application page](/software/ymuse) to learn how to install it. Ymuse is available in [Ubuntu](https://packages.ubuntu.com/search?suite=all&searchon=names&keywords=ymuse) and [Debian](https://packages.debian.org/source/sid/ymuse) repositories, [Snap store](https://snapcraft.io/ymuse), [Flathub](https://flathub.org/apps/com.yktoo.ymuse), [AUR](https://aur.archlinux.org/packages/ymuse), and as `.deb`/`.rpm` packages on the [releases page](https://github.com/yktoo/ymuse/releases/tag/v0.23).
