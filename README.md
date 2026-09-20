# genieblog.ch

<!-- markdown-link-check-disable -->
[![Staging Current](https://github.com/GenieTim/genieblog.ch/workflows/Publish%20Staging/badge.svg)](https://github.com/GenieTim/genieblog.ch/actions?query=workflow%3A%22Publish+Staging%22)
[![Webmentions Updated](https://github.com/GenieTim/genieblog.ch/workflows/Fetch%20Webmentions/badge.svg)](https://github.com/GenieTim/genieblog.ch/actions?query=workflow%3A%22Fetch+Webmentions%22)
[![Broken Links](https://github.com/GenieTim/genieblog.ch/workflows/Check%20Markdown%20links/badge.svg)](https://github.com/GenieTim/genieblog.ch/actions?query=workflow%3A%22Check+Markdown+links%22)
[![Lighthouse Budget](https://github.com/GenieTim/genieblog.ch/workflows/Lighthouse%20Budget%20Check/badge.svg)](https://github.com/GenieTim/genieblog.ch/actions?query=workflow%3A%22Lighthouse+Budget+Check%22)
[![FOSSA Status](https://app.fossa.com/api/projects/git%2Bgithub.com%2FGenieTim%2Fgenieblog.ch.svg?type=shield)](https://app.fossa.com/projects/git%2Bgithub.com%2FGenieTim%2Fgenieblog.ch?ref=badge_shield)
<!-- markdown-link-check-enable -->

Personal website and notebook of Tim Bernhard (ETH Zürich Materials Ph.D., Computational Science & Engineering MSc, and founder of Bernhard Webstudio).

[View the live site at genieblog.ch](https://genieblog.ch/)

---

## Architecture & Tooling

The site is built with **[Hugo](https://gohugo.io/)**, providing pure static generation with sub-second build times (~200 ms for 450+ bilingual pages).

- **Static Site Generator**: Hugo (extended)
- **Styling**: Native modern CSS with CSS variables, responsive grid/flexbox, light/dark themes (`assets/css/main.css`).
- **Search**: Pure client-side fuzzy search (`assets/js/search.js`) with Hugo-generated index (`search.json`).
- **Internationalization**: Bilingual (English `en` and German `de`) with Hugo i18n bundles (`i18n/`).
- **Interactive Lattice**: Canvas-based kinetic lattice simulation visualizing materials science and computational systems (`assets/js/main.js`).

---

## Getting Started

### Prerequisites

- [Hugo](https://gohugo.io/installation/) (v0.120+ extended recommended)
- [Node.js](https://nodejs.org/) & [Yarn](https://yarnpkg.com/) (for authoring & helper scripts)

### Installation

```bash
git clone https://github.com/GenieTim/genieblog.ch.git
cd genieblog.ch
yarn install
```

### Local Development

Run the Hugo local development server with live reload:

```bash
yarn development
# or directly:
hugo server -D
```

Open `http://localhost:1313/` in your browser.

---

## Building

```bash
# Local build (outputs to public/)
yarn build

# Production build (outputs to build_production/)
yarn production

# Staging build (outputs to build_staging/)
yarn staging

# GitHub Pages build (outputs to build_gh-pages/)
yarn gh-pages
```

---

## Testing

End-to-end automated tests are implemented using [Playwright](https://playwright.dev/):

```bash
yarn test
```

The test suite validates:
- **Search Functionality**: Modal triggers (button click, `/` and `⌘K` shortcuts, `ESC` close), proper icon dimensions, live match filtering, keyword highlighting, clean snippet entity decoding, and empty state handling.
- **Startpage & Navigation**: Clean brand logo (without "ETH ZRH"), inline Bernhard Webstudio lead link, 2-button hero actions, consolidated `#about` dossier section, and backward-compatible redirects from legacy `/pages/en/about/`.
- **Theme & Internationalization**: Dark/light mode switching, state persistence, and English/German bilingual language toggling.

---

## Writing & Managing Posts

Posts are organized by language and year:
- English: `content/en/blog/<year>/<YYYY-MM-DD>-<slug>.md`
- German: `content/de/blog/<year>/<YYYY-MM-DD>-<slug>.md`

### Post Frontmatter Format

```yaml
---
title: "Post Title"
date: '2026-02-09 14:45:20'
author: Tim Bernhard
slug: post-slug
draft: false
categories:
  - LaTeX
  - Python
translationKey: post-slug
---
```

You can also use the interactive authoring script with automatic translation:

```bash
node bin/writePost.mjs
```

---

## License

[![FOSSA Status](https://app.fossa.com/api/projects/git%2Bgithub.com%2FGenieTim%2Fgenieblog.ch.svg?type=large)](https://app.fossa.com/projects/git%2Bgithub.com%2FGenieTim%2Fgenieblog.ch?ref=badge_large)