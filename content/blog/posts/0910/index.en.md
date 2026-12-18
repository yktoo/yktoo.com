---
type: post
date: "2026-12-18T12:12:12+01:00"
title: "3.21.0 Ormeau"
tags:
    - Comentario
    - web
    - software
    - development
    - release
    - Go
    - Angular
image: "https://res.cloudinary.com/yktoo/image/upload/v1797592261/uek1d3ehngz48jg5fmkc.jpg"
imageCredit: "AI-generated image."
series: comentario
software: comentario
---

**Comentario** [**3.21.0 Ormeau**](https://gitlab.com/comentario/comentario/-/releases/v3.21.0) is out. Long comments now get a "Read more" button, each domain can have its own Terms of Service and Privacy Policy, and PostgreSQL 19 is in while 10 to 13 are out.

[Comentario](/software/comentario) is a fast and powerful free comment server for web pages, written in Go.

![AI-generated image.](https://res.cloudinary.com/yktoo/image/upload/v1797592261/uek1d3ehngz48jg5fmkc.jpg)

> <i class="fas fa-info-circle"></i> You can follow relevant news in the [Comentario blog](/series/comentario) or via {{< rss-permalink "/series/comentario" "RSS" >}}.

## What's new

<!--more-->

### Breaking changes

This release has two breaking changes, and announces a third one.

#### PostgreSQL support policy

**PostgreSQL 10 to 13 are no longer supported**. From now on, Comentario follows an explicit [support policy](https://docs.comentario.app/en/installation/database/#supported-postgresql-versions): it supports every major PostgreSQL version maintained upstream, plus the most recently retired one for about six months after its end of life, to give you time to upgrade. Right now that means versions 14 to 19, with the recently added **PostgreSQL 19** and with 14 supported until about May 2027.

Comentario doesn't refuse to start on an older server, though: it logs a warning, and may well keep working. It just isn't tested against it anymore, and any future release may start using features it lacks. So if you're still on PostgreSQL 13 or older, now is a good time to upgrade; the new [Database](https://docs.comentario.app/en/installation/database/) documentation page explains how.

#### Page titles from private addresses

Comentario fetches the titles of commented pages from the website itself. It no longer does that for websites resolving to private, loopback, link-local, multicast, or CGNAT addresses, the same way avatar downloads were guarded in the [previous release](/blog/posts/0908). If your Comentario serves an intranet website, enable the new `--private-pages` [option](https://docs.comentario.app/en/configuration/backend/static/) (`privatePages` in the Helm chart, which is now at version 2.2.0).

We also fixed several issues with title fetching: a failed fetch (HTTP 404 etc.) no longer wipes an existing page title, and fetching doesn't overwrite other page data anymore.

#### Perspective API shutdown

**A heads-up:** Google is shutting down the [Perspective API](https://docs.comentario.app/en/configuration/frontend/domain/extensions/perspective/) on December 31, 2026. The Administration UI now warns about that on domains using it, and the next Comentario release will remove Perspective support altogether. If you rely on it for toxicity checks, consider switching to another extension.

> [!INFO] Going forward, we want to phase out other extensions, too, in favour of AI-based checks: the technology has moved on, and so should we.

### Read more

Someone grumpy (or otherwise) may want to write a whole novel in the comments under your post, which isn't something everyone appreciates, nor does it always contribute to a quality discussion.

Comments taller than 300 pixels are now clipped in the embedded widget, with a *Read more* button revealing the rest ([#196](https://gitlab.com/comentario/comentario/-/issues/196)), so a single wall of text no longer pushes the rest of the discussion off the screen:

![Clipped comment text.](https://res.cloudinary.com/yktoo/image/upload/v1797594060/gbkynopk8kxzgo6klskf.png)
{.border .shadow}

The limit is set with the new [`max-comment-height`](https://docs.comentario.app/en/configuration/embedding/comments-tag/max-comment-height/) attribute of the comments tag; `0` turns clipping off:

```html
<comentario-comments max-comment-height="500px"></comentario-comments>
```

Comments exceeding the limit by just a line or two are shown in full, since a button hiding two lines would be silly. A comment is also expanded automatically when it's opened via a direct link, has just been added, is pending moderation (for moderators), or when the browser navigates into its hidden part, for example, by <kbd>Tab</kbd>bing to a link.

As a bonus fix, voting on a comment no longer re-renders its text, which used to close any spoilers you'd opened.

### Per-domain Terms of Service and Privacy Policy

The commenter sign-up dialog links to the Terms of Service and Privacy Policy, which, until now, were the same for every domain on an instance. That's not ideal when one Comentario serves websites belonging to different people. Each domain can now set its own URLs ([#241](https://gitlab.com/comentario/comentario/-/issues/241)), and there are global defaults ([1](https://docs.comentario.app/en/configuration/backend/dynamic/domain.defaults.legal.tosurl/), [2](https://docs.comentario.app/en/configuration/backend/dynamic/domain.defaults.legal.privacypolicyurl/)) for them, too.

![Custom legal pages domain settings.](https://res.cloudinary.com/yktoo/image/upload/v1797594502/s8tfgqrjrlqkdl8c2hih.png)
{.border .shadow}

Comentario picks the domain value first, then the default, and finally falls back to the static configuration.

### Signing out from the website

The comments tag got a public [`logout()`](https://docs.comentario.app/en/configuration/frontend/domain/authentication/sso/non-interactive/#logout-method) method ([#200](https://gitlab.com/comentario/comentario/-/issues/200)). It allows the embedding website to sign the user out of Comentario, for example, when they log out of the website using [non-interactive SSO](https://docs.comentario.app/en/configuration/frontend/domain/authentication/sso/non-interactive/):

```js
document.querySelector('comentario-comments').logout();
```

### Performance

Static files are now rendered once, cached in memory, gzip-compressed, and served with proper caching headers, instead of being processed on every request. The fonts were also moved to their own stylesheet, which isn't loaded at all when the [`no-fonts`](https://docs.comentario.app/en/configuration/embedding/comments-tag/no-fonts/) attribute is set ([#237](https://gitlab.com/comentario/comentario/-/issues/237)).

### Other changes

* Backend: apply moderation rules to the new text when a comment is edited
* Backend: restrict fetching a comment to comments the user may see ([#240](https://gitlab.com/comentario/comentario/-/issues/240))
* Backend: record mails sent on the system's own in the [audit log](https://docs.comentario.app/en/kb/audit-log/)
* Backend: migrate named anonymous Commento++ commenters as Anonymous with their name; fix vote attribution in [Commento migration](https://docs.comentario.app/en/installation/migration/commento/) ([#238](https://gitlab.com/comentario/comentario/-/issues/238))
* Admin UI: fix overflow of long values and comment texts; wide comment tables are now scrollable
* Docs: a *Copy* button on code blocks, collapsible spoilers, scrolling tables
* I18n: Serbian (Latin) translation by [Ljuba Ranković](https://gitlab.com/ljubar) ([!78](https://gitlab.com/comentario/comentario/-/merge_requests/78))
* Toolchain/dependency updates (Node.js 26, goldmark v2); dependencies are now kept up to date by Renovate.

{{< include-file "/blog/_snippets/_comentario-footer.en.md" >}}
