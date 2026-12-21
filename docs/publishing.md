---
title: Publishing
section: Distribution
order: 2
summary: Deploy your mojodoc site automatically to GitHub Pages from CI using mojo-forge.
---

# Publishing

`target/doc/` is a self-contained static directory with zero server dependencies — deploy it to GitHub Pages, Cloudflare Pages, Netlify, or any static bucket.

## 1. Set your `base_url`

For a GitHub Pages project site (`https://you.github.io/mylib/`), pass `--base-url` in CI or set it once in `mojodoc.toml`:

```toml
[site]
base_url = "https://you.github.io/mylib/"
```

> [!IMPORTANT]
> Always include the trailing slash on `base_url`. Using the full `https://...` URL ensures links inside `llms.txt` are absolute too.

## 2. Add the GitHub Actions workflow

With `mojodoc` installed from `mojo-forge` in your `pixi.toml`, CI builds stay fast and reproducible:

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

Then open **Settings → Pages** in your GitHub repository and select **GitHub Actions** as the source.

## 3. Custom domains

If you configure a custom domain (e.g. `docs.mylib.dev`), set `base_url = "https://docs.mylib.dev/"` and place a `CNAME` file in `target/doc/` right before `upload-pages-artifact`.

## Troubleshooting

- **Missing styles or 404 assets on Pages**: Double-check that `base_url` matches your repository path (`/mylib/`) and ends with `/`.
- **`mojo doc` fails in CI**: Fix any Mojo compile errors reported by `mojo doc`; `mojodoc` invokes `mojo doc` directly through Pixi so your project's exact Mojo toolchain is used.
- **No Mojo package in repo**: Run `mojodoc --pages-only` (or ensure `[pages] dir` is set) to publish Markdown guides without invoking Mojo.
- **Want to inspect the built site locally before pushing?**: Run `pixi run -e dev mojodoc ./mylib --open` to verify every link, diagram, and search result at `http://localhost:3000/`.
