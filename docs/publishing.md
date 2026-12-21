---
title: Publishing
section: Distribution
order: 2
summary: Deploy a mojodoc site to GitHub Pages from CI using mojo-forge.
---

# Publishing

`target/doc/` is a static directory with no server requirements, so you can host it on GitHub Pages, Cloudflare Pages, Netlify, or any static object store.

## 1. Set your `base_url`

For a GitHub Pages project site (`https://you.github.io/mylib/`), pass `--base-url` in CI or set it once in `mojodoc.toml`:

```toml
[site]
base_url = "https://you.github.io/mylib/"
```

> [!IMPORTANT]
> Include the trailing slash on `base_url`. Using the full `https://...` URL makes links inside `llms.txt` absolute as well.

## 2. Add the GitHub Actions workflow

With `mojodoc` installed from `mojo-forge` in `pixi.toml`, CI builds stay quick and reproducible:

```yaml
# .github/workflows/docs.yml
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
        run: pixi run -e dev mojodoc ./mylib --base-url https://you.github.io/mylib/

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

Open Settings, then Pages in your GitHub repository and select GitHub Actions as the source.

## 3. Custom domains

If you use a custom domain such as `docs.mylib.dev`, set `base_url = "https://docs.mylib.dev/"` and write a `CNAME` file into `target/doc/` before `upload-pages-artifact`.

## Troubleshooting

- Missing styles or 404 assets on Pages: check that `base_url` matches your repository path (`/mylib/`) and ends with `/`.
- `mojo doc` fails in CI: fix the Mojo compiler errors it prints. `mojodoc` runs `mojo doc` through Pixi using your project's Mojo toolchain.
- No Mojo package in the repository: run `mojodoc --pages-only` (or set `[pages] dir`) to publish Markdown guides without invoking Mojo.
- Previewing before pushing: run `pixi run -e dev mojodoc ./mylib --open` to check links, diagrams, and search at `http://localhost:3000/`.
