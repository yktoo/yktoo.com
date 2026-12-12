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

Drie jaar na de vorige release is [Ymuse](/software/ymuse) versie [**0.23 Ylem**](https://github.com/yktoo/ymuse/releases/tag/v0.23) uitgebracht.

**Ymuse** is een snelle en handige cliëntapplicatie voor de [Music Player Daemon](https://www.musicpd.org/).

## Wat is er nieuw

De belangrijkste vernieuwingen:

<!--more-->

* De prestaties van de wachtrij zijn aanzienlijk verbeterd, vooral bij een grote afspeellijst.
* De lichte en donkere varianten van het thema volgen de systeeminstelling ([#98](https://github.com/yktoo/ymuse/issues/98), [#100](https://github.com/yktoo/ymuse/pull/100))
* De interface bevriest niet meer als MPD onbereikbaar is of de verbinding wegvalt ([#101](https://github.com/yktoo/ymuse/issues/101))
* Crashes verholpen die ontstonden doordat GTK-objecten buiten de hoofdlus werden vrijgegeven ([#63](https://github.com/yktoo/ymuse/issues/63))
* Het wachtrijfilter gaat open zodra je in de wachtrij begint te typen, en filtert sneller
* Numerieke kolommen in de wachtrij, zoals het track- of disknummer, worden als getallen gesorteerd
* Afspeellijsten zijn op naam gesorteerd ([#90](https://github.com/yktoo/ymuse/issues/90))
* Het hoofdvenster onthoudt of het gemaximaliseerd was
* Alle waarden van tags met meerdere waarden, zoals meerdere artiesten, worden getoond
* Verholpen: een wegvallende slash in stream-URI's, en zoeken in de bibliotheek naar speciale tekens
* De configuratie wordt bij het laden gecontroleerd en veilig opgeslagen
* Het binaire archief bevat de ontbrekende iconen ([#81](https://github.com/yktoo/ymuse/issues/81))

Nu wat meer details.

### Donkere modus

[Andy Bruce](https://github.com/andychenbruce) heeft ondersteuning voor het systeemkleurenschema [bijgedragen](https://github.com/yktoo/ymuse/pull/100): Ymuse leest het uit via het XDG Settings-portaal en wisselt samen met de rest van het bureaublad tussen de lichte en donkere variant van je GTK-thema, ook als de instelling verandert terwijl Ymuse draait.

### Stabiliteit

Het meeste werk in deze release zit in wat je niet ziet, tenminste zolang alles goed gaat. Vroeger bleef Ymuse hangen terwijl het probeerde een MPD-server te bereiken die er niet was, en kon het na het verliezen van de verbinding de processor nutteloos belasten. Verbinden en verbreken gebeuren nu volledig op de achtergrond, en elke MPD-aanroep heeft een time-out, zodat een vastgelopen server de interface niet meer kan laten hangen.

Ook heb ik de oorzaak van een oude, willekeurige crash gevonden ([#63](https://github.com/yktoo/ymuse/issues/63)): de garbage collector van Go gaf GTK-objecten vrij vanuit zijn eigen thread, wat GTK niet verdraagt. Ymuse geeft ze nu door aan de hoofdlus.

### Onder de motorkap

De bibliotheek voor het MPD-protocol waar Ymuse op leunde, [gompd](https://github.com/fhs/gompd), is nu onderdeel van Ymuse zelf. Daardoor kon ik time-outs toevoegen en een aantal problemen op protocolniveau verhelpen. Ymuse heeft nu ook een volwaardige testsuite, die draait tegen een geëmuleerde MPD-server en in CI ook tegen een echte.

## Installatie

Hoe je Ymuse installeert, lees je op de [applicatiepagina](/software/ymuse). Het is beschikbaar in de repository's van [Ubuntu](https://packages.ubuntu.com/search?suite=all&searchon=names&keywords=ymuse) en [Debian](https://packages.debian.org/source/sid/ymuse), in de [Snap store](https://snapcraft.io/ymuse), op [Flathub](https://flathub.org/apps/com.yktoo.ymuse), in [AUR](https://aur.archlinux.org/packages/ymuse), en als `.deb`/`.rpm`-pakketten op de [releasepagina](https://github.com/yktoo/ymuse/releases/tag/v0.23).
