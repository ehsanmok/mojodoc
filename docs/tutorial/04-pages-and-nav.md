---
title: 4. Pages and navigation
section: Tutorial
order: 4
summary: Add a home page and guides in Markdown, link them to each other and to the API.
---

# 4. Pages and navigation

Reference pages say what each symbol does. A reader who is new also needs a page that says where to start.

## Add two pages

Create `docs/index.md`:

```markdown
---
title: Overview
section: Start Here
order: 0
summary: Averages and variance for lists of numbers.
---

# tinystats

Start with [getting started](getting-started.md), or open the [API](tinystats/index.html).
```

And `docs/getting-started.md`:

```markdown
---
title: Getting started
section: Start Here
order: 1
summary: Summarize your first list.
---

# Getting started

Build a `Summary` and print it. See [the math](guides/variance.md#formula).
```

And `docs/guides/variance.md`:

```markdown
---
title: Variance
section: Guides
order: 1
summary: What the variance field means.
---

# Variance

## Formula

The average squared distance from the mean.
```

## Turn pages on

Replace `mojodoc.toml` with:

```toml
[site]
title = "tinystats"
description = "Averages and variance for lists of numbers."

[pages]
dir = "docs"
sections = ["Start Here", "Guides"]

[nav]
order = ["summary", "basic"]
links = [
  { label = "Start", url = "/docs/getting-started/index.html" },
  "Changelog|https://github.com/you/tinystats/releases",
]
```

`sections` sets the order of the sidebar groups. `links` adds entries to the header, in either of the two forms shown. A path such as `/docs/...` is placed under your base URL, and a full `https://` address opens in a new tab.

## Where each file lands

![Markdown files, assets and modules map to URLs](../diagrams/tutorial-urls.excalidraw.svg)

Read each row left to right. `docs/index.md` is special because it becomes the home page, which replaces the redirect from chapter 1. Other pages go under `/docs/`, keeping their folders, while the API keeps its own path.

That decides how you link:

- Between pages, write the relative `.md` path. `mojodoc` rewrites it to the built URL.
- To an API page, write the relative HTML path as it will be served. These links are not rewritten. From the home page it is `tinystats/index.html`; from `docs/getting-started.md` it is `../../tinystats/index.html`, because that page is served two folders down.

## Preview while writing

```bash
pixi run -e dev mojodoc ./tinystats --open
```

Saving a page rebuilds and reloads the tab.

## Common mistakes

- Leaving out `summary`. The first block of the page is used instead, and if that block is a subheading you get `## Formula` in search results and `llms.txt`.
- A project with no Mojo code does not need a package path: with `[pages] dir` set, `mojodoc --pages-only` builds the Markdown alone.

Every frontmatter field is listed in [Guides and pages](../guides-and-pages.md#frontmatter).

Next: [5. Theme, logo and favicon](05-theming.md).
