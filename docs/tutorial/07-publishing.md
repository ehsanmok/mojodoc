---
title: 7. llms.txt and publishing
section: Tutorial
order: 7
summary: Add notes for coding agents, set the base URL, and deploy to GitHub Pages.
---

# 7. llms.txt and publishing

The site works on your machine. Now put it where people and coding agents can read it.

## Notes for agents

Every build writes `llms.txt`, an index of your pages and public symbols, and `llms-full.txt`, the guides and API in one file. Add what an agent should know first:

```toml
[llms]
enabled = true
notes = """
Import from the package root: `from tinystats import Summary, clamp, mean`.
"""
```

## Set the base URL

A GitHub project site lives under `/tinystats/`, so links and assets must start there. Try the exact build CI will run:

```bash
pixi run -e dev mojodoc ./tinystats --base-url https://you.github.io/tinystats/
```

`target/doc/llms.txt` now begins like this, with absolute links:

```text
# tinystats

> Averages and variance for lists of numbers.

Version 0.1.0. Full API reference in one file: [llms-full.txt](https://you.github.io/tinystats/llms-full.txt)

Import from the package root: `from tinystats import Summary, clamp, mean`.
```

Keep the trailing slash. To preview locally afterwards, build again without `--base-url`, or the pages will ask your local server for `https://you.github.io/...` files.

## Deploy with GitHub Actions

![A push builds the site, uploads it and deploys it to GitHub Pages](../diagrams/tutorial-publish.excalidraw.svg)

The diagram is the workflow below: one job builds `target/doc` and hands it over as an artifact, and a second job deploys it. Save this as `.github/workflows/docs.yml`:

```yaml
name: Docs

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5

      - uses: prefix-dev/setup-pixi@v0.11.2
        with:
          pixi-version: v0.83.0

      - name: Build documentation
        run: pixi run -e dev mojodoc ./tinystats --base-url https://you.github.io/tinystats/

      - uses: actions/upload-pages-artifact@v3
        with:
          path: target/doc

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deploy.outputs.page_url }}
    steps:
      - id: deploy
        uses: actions/deploy-pages@v4
```

In the repository, open Settings, then Pages, and choose GitHub Actions as the source. Push to `main`.

Replace `you` with your account everywhere. Custom domains and troubleshooting are covered in [Publishing](../publishing.md), and the output files in [llms.txt and agent output](../llms-txt.md).

That is the whole path, from a docstring to a published site.
