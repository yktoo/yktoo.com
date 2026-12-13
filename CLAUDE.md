# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Ground rules

- Never run `git commit`. When work is done, propose a commit message for the user to use instead. The message must not
  include any Claude tags or annotations (no `Co-Authored-By: Claude…`, `Claude-Session:` or "Generated with Claude
  Code" lines).

## What this is

The source of [yktoo.com](https://yktoo.com/) — a trilingual (en/ru/nl) Hugo static site combining a blog, a
software/downloads section, a music (Radiolaria) section and a video catalogue. No JS framework: Bootstrap 5 + jQuery,
bundled by Hugo Pipes. Deployed to Netlify (`netlify.toml`); CI in `.github/workflows/build.yml`.

Requires **Hugo extended** at the minimum set in `module.hugoVersion` in the config, and Node with Yarn 4 via Corepack.
The exact Hugo and Node versions are pinned in the CI workflow and `netlify.toml`; bump all three Hugo versions together.
Node no longer bundles Corepack (since v25), so CI installs it from npm; Netlify installs its own copy.

## Commands

```bash
yarn install                     # Yarn 4 (Corepack); use --immutable in CI
yarn start                       # dev server on :1313 (-DFO: drafts, future, expired, open browser)
yarn build                       # development environment (no Google Analytics)
yarn build:prod                  # production environment
./_dev_/new-post [lang]          # create the next blog post (auto-increments the numeric ID); lang defaults to en
```

`build`/`build:prod` run `clean` then `hugo --gc --minify` then `copy-assets`; the latter hoists `public/en/_redirects`
to `public/` and deletes `public/index.html` (see "Languages & the root URL").

### Tests

E2E is Cypress against a **production-environment** server (GA assertions need it), so the dev server from `yarn start`
will not do:

```bash
yarn start:e2e &                 # hugo server, production env, :1313
yarn cy                          # interactive runner (Chrome)
yarn cy:ci                       # headless Chrome, no video
yarn cypress run --spec cypress/e2e/site.cy.ts   # a single spec
```

If port 1313 is taken (e.g. by `yarn start`), Hugo silently picks another one and the tests hit the wrong server. Use:
`yarn start:e2e --port 14313 --renderToMemory` together with `CYPRESS_BASE_URL=http://localhost:14313 yarn cy:ci`.

`cypress/support/e2e.ts` applies to every test: requests to third-party hosts are answered by stubs (`stubs.ts`), any
`console.error()` on the page fails the test, and the cookie bar is suppressed. Pages used by the specs are listed in
`support/util.ts`: pick old, stable content there, never "the latest post". When adding a layout, add a page using it
to `smoke.cy.ts`. Netlify `_redirects` aren't covered, since the Hugo server doesn't process them: see
`_dev_/redirects-check` below.

`yarn test` is not wired up — it exits 1.

Link checking uses [lychee](https://lychee.cli.rs/) offline over the built `public/`: internal links, images, scripts
and `#fragment` anchors. Absolute `https://yktoo.com/…` links (canonical, hreflang, footer) are remapped onto
`public/` so they are checked too; URLs that only work through Netlify `_redirects` are excluded. Options live in
`lychee.toml`, shared by the CI step (`lycheeverse/lychee-action`) and the local Docker wrapper:

```bash
yarn build:prod && ./_dev_/link-check
```

`_dev_/redirects-check` validates the generated `public/_redirects` (root and 404 rules, existing targets, a permalink
for every post); CI runs it after the production build.

`_dev_/link-check` pins the lychee version bundled by the action; keep the two in step when Dependabot bumps the
action.

`layouts/partials/lang-url.html` localises a site path for the current language, falling back to the default-language
page when there's no translation (e.g. the English-only privacy policy and TOS in the footer menu). Use it rather than
bare `absLangURL` for links to pages that may not be translated.

## Architecture

### Configuration

`config/_default/hugo.yaml` holds everything: languages, params, `permalinks`, `taxonomies`, `outputs`,
`outputFormats`, module mounts and all three menus (`nav`, `blog`, `footer`). `config/development/hugo.yaml` only
overrides the site title; the practical difference of the `development` environment is that
`layouts/partials/google-analytics.html` skips the GA snippet.

### Content model

Content type drives layout selection (`type:` in front matter), and `permalinks` rewrites the URLs so the on-disk
layout has little to do with the public path:

| On disk                                       | Type                           | Public URL                                                     |
|-----------------------------------------------|--------------------------------|----------------------------------------------------------------|
| `content/blog/posts/NNNN/index.<lang>.md`     | `post`                         | `/blog/post/YYYY/MM/DD-title/`                                 |
| `content/software/<product>/_index.<lang>.md` | `software` (`layout: product`) | `/software/<product>/`                                         |
| `content/radiolaria/tracks/…`, `…/articles/…` | `radiolaria`, `musicalbums`    | `/radiolaria/…`                                                |
| taxonomy terms                                | —                              | `/blog/tags/…`, `/blog/series/…`, `/blog/places/…`, `/video/…` |

Blog posts are **page bundles named by a zero-padded numeric ID** (`0905/index.en.md`); `_dev_/new-post` finds the
highest ID, increments it, and calls `hugo new` with `archetypes/default.md`. Translations are sibling files in the
same bundle (`index.ru.md`), so a post exists in 1–3 languages.

Taxonomies (`tags`, `series`, `glossary`, `places`, `musicalbums`, `videoartists`, `videoevents`, `videocategories`,
`videotracks`) are declared in the config; `series` and `software` front-matter values also feed Hugo's `related`
indices for "see also" listings.

Structured data that isn't page content lives in `data/`: `downloads.yml` (per-product download lists with
`{version}` placeholders, rendered by `layouts/software/downloads.html`), `blog.yml` (subscribe links),
`about.yml`, `datefmt.yml`.

### Languages & the root URL

`defaultContentLanguageInSubdir: true`, so every real page lives under `/en/`, `/ru/` or `/nl/` and **nothing is served
from `/`**. The root is handled by Netlify redirects generated from `layouts/index.redir` via the custom `redir`
output format: it emits language/country-based 302s, per-post legacy `/blog/post/<ID>` redirects (with and without
leading zeros, and language-free variants), and the 404 rules. That file is generated into `public/en/_redirects`,
which `yarn copy-assets` copies to `public/_redirects`.

Localisation strings are in `i18n/*.yaml` (`{{ T "id" }}`). **Dates do not use Hugo's `.Format`** — Hugo lacks date
localisation, so `layouts/partials/date.html` expands the `dateFormat`/`shortDateFormat` param patterns
(`DOW`, `D`, `DD`, `MON`, `MONTH`, `YYYY`…) against `data/datefmt.yml`. Call it as
`{{ partial "date.html" (dict "date" .Date "long" true) }}`.

### Layouts

`layouts/_default/baseof.html` defines the blocks every layout can override: `title`, `schema-dot-org`, `breadcrumbs`,
`secondary-navbar`, `heading`, `main`, `bottom-navbar`, `extra-scripts`. Per-type directories (`layouts/post/`,
`layouts/blog/`, `layouts/software/`, `layouts/radiolaria/`, …) hold the type-specific templates plus fragments such as
`post/card.html`, `post/list-item.html`, `post/_rss-item.xml`.

The link render hook `layouts/_default/_markup/render-link.html` is load-bearing: markdown links without a scheme are
resolved to actual pages, tagged `class="internal"`, and titled with the page's series prefix — **an unresolvable
internal link calls `errorf` and fails the build**. A link may target another language with an `xx;` prefix, e.g.
`[text](ru;/blog/…)`.

Markdown tables go through `layouts/_default/_markup/render-table.html`, which wraps them in `.table-responsive` and always
adds the `table` class. Put extra classes on the line right after the table (no blank line in between):
`{.table-striped .table-narrow}`. A `#` immediately following the leftmost `|` turns the row into a subheading.

Markdown images go through `layouts/_default/_markup/render-image.html`. An image in a paragraph of its own,
`![Caption with *markup*](url)`, becomes a zoomable `<figure>` with a caption; extra image classes go on the next line:
`{.border .shadow}`. Keep a blank line around it, otherwise it's rendered as a plain inline `<img>`; in a list item,
indent it. The URL is either absolute or the name of a page resource (a missing one fails the build). Bare URLs in a
caption aren't autolinked, so write them as `[text](url)`.

An image carousel is a fenced code block with the `carousel` language, handled by
`layouts/_default/_markup/render-codeblock-carousel.html`. Each line is an image URL or page resource name, optionally
followed by a description.

Blockquotes go through `layouts/_default/_markup/render-blockquote.html`, which turns GitHub-style alerts
(`> [!WARNING] Optional title`, with the text on the following `>` lines) into Bootstrap alerts. Extra classes go on the
line right after the quote.

Custom shortcodes in `layouts/shortcodes/` are used heavily in content (`opener-image`, `toc`,
`spoiler`, `wiki`, `abbr`, `fl` for foreign-language spans, `video`, `stats`, `snapcraft-card`,
`rss-permalink`, `audio-page-player`, …). Read the shortcode's comment header for its argument order before using it.

### Assets

`module.mounts` maps `node_modules` into `assets/node_modules`, so SCSS and JS reference dependencies straight from
there. `assets/main.scss` sets brand variables (primary `#089664`, accent `#ffcc00`) *before* importing Bootstrap,
FontAwesome, magnific-popup and cookieconsent, then adds site styles — Bootstrap customisation goes through those
variables, not overrides. `layouts/partials/scripts.html` concatenates jQuery → Popper → Bootstrap → magnific-popup →
cookieconsent → GSAP/ScrollTrigger → `assets/main.js` into one minified bundle; **a new JS dependency must be appended
to that slice**, and FontAwesome webfonts are mounted into `static/webfonts`.

SCSS is compiled with Dart Sass (`css.Sass` with `transpiler: dartsass` in `layouts/_default/baseof.html`). The
compiler comes from the `sass-embedded` dev dependency: **run Hugo through `yarn`**, which puts `node_modules/.bin` on
the `PATH`; a bare `hugo` fails with "Dart Sass not found" unless `sass` is installed globally. Plain-CSS dependencies
(magnific-popup, cookieconsent) can only be inlined via `@import` under an `.scss` name, so they are mounted into
`assets/vendor/*.scss` in the config. `@import` deprecations are silenced, as are all deprecations in dependencies,
because Bootstrap 5 relies on them; in our own SCSS use the `sass:color` module rather than the global colour functions.

`assets/main.js` is a single jQuery-ready block: GSAP scroll animations (`[data-slide-in]`), cookie consent (strings
injected from i18n by the template), scroll-to-top, image lightbox (`.image-popup`), copy-permalink, the audio player
(`a[type="audio/mpeg"]` playlists), the client-side `#filterBox` filter over `.filterable` elements, and contact-form
validation.

Post images are hosted on Cloudinary (`res.cloudinary.com/yktoo/…`), referenced by absolute URL in front matter and
Markdown images. `_dev_/cloudinary-backup` (`yarn backup`) and `_dev_/reimage` are Python maintenance scripts for that asset
store.
