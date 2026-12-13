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

### Performance

Back in the day, I sweated quite a bit trying to make Ymuse process lists faster, the play queue in particular. In fact, that was one of my main reasons for developing my own MPD client in the first place: Sonata, which I was using at the time, was incredibly sluggish (unsurprisingly, given that it was written in Python).

Ymuse coped just fine with my playlist of **16 thousand**-odd tracks, but any change to it (reloading the list, adding or removing tracks, etc.) was still slow. Finding a solution was complicated by the fact that the GTK documentation is pretty scarce, while its features' implementations are inconsistent, and prone to changes from version to version. On top of that came quirks of `gotk3`, the library that makes it possible to use GTK in Go programs in the first place.

And then came Claude, which essentially meant a revolution in application programming (and I'm still trying to wrap my head around it). I asked it to find out where all the ~~money~~ resources went. Just six minutes later it discovered that the main slowdown came from the list clearing procedure: it removed rows from first to last, and every removal forces GTK to recalculate the filter for all the remaining ones. The "why" question I'd rather leave to the developers of `gtk_list_store_clear()`. Claude, meanwhile, ran a benchmark with the removal order reversed, from the last row to the first, and the results were, well, peculiar:

{{< table "table" >}}
| Rows   | Removal from the start | Removal from the end | Filling the list (for comparison) |
|--------|------------------------|----------------------|-----------------------------------|
| 10,000 | 0.68 s                 | 0.034 s              | 0.31 s                            |
| 20,000 | 3.99 s                 | 0.060 s              | 0.74 s                            |
| 40,000 | 21.06 s                | 0.127 s              | 1.52 s                            |
{{< /table >}}

On a list of **40 thousand** rows, removal became no less than **166** times faster! We then optimised loading even further by hiding rows from the filter (`GtkTreeModelFilter`) when it isn't in use, and pulled a couple more tricks. As a result, Ymuse is as snappy as ever with my playlist.

### Dark mode

[Andy Bruce](https://github.com/andychenbruce) [contributed](https://github.com/yktoo/ymuse/pull/100) support for the system colour scheme: Ymuse reads it from the XDG Settings portal, so it switches between the light and dark variants of your GTK theme together with the rest of the desktop, including when the preference changes while it's running.

### Stability

Most of the work in this release went into what isn't visible, at least as long as things go well. Ymuse used to freeze while trying to reach an MPD server that wasn't there, and would max out the CPU after losing the connection. Connecting and disconnecting now happen fully in the background, and every MPD call has a timeout, so a stalled server can no longer hang the UI.

I've also tracked down a long-standing random crash ([#63](https://github.com/yktoo/ymuse/issues/63)): Go's garbage collector released GTK objects from its own thread, which GTK doesn't tolerate. Ymuse now hands them over to the main loop.

### Under the hood

The MPD protocol library Ymuse relied on, [gompd](https://github.com/fhs/gompd), is now part of Ymuse itself, which made it possible to add timeouts and fix a few protocol-level issues. Ymuse also has a proper test suite now: it runs against an emulated MPD server and, in CI, against a real one.

## Installation

Refer to the [application page](/software/ymuse) to learn how to install it. Ymuse is available in [Ubuntu](https://packages.ubuntu.com/search?suite=all&searchon=names&keywords=ymuse) and [Debian](https://packages.debian.org/source/sid/ymuse) repositories, [Snap store](https://snapcraft.io/ymuse), [Flathub](https://flathub.org/apps/com.yktoo.ymuse), [AUR](https://aur.archlinux.org/packages/ymuse), and as `.deb`/`.rpm` packages on the [releases page](https://github.com/yktoo/ymuse/releases/tag/v0.23).
