---
title: Publishing
section: Guides
order: 5
summary: Deploy your docs to GitHub Pages from CI.
---

# Publishing

The output in `target/doc/` is a static site: host it anywhere. For a GitHub Pages **project site** (`https://you.github.io/mylib/`) set the base URL so links and assets resolve:

```bash
pixi run -e dev mojodoc ./mylib --base-url /mylib/
```

Use the full `https://you.github.io/mylib/` form if you want absolute links in `llms.txt` (see [llms.txt](llms-txt.md)). Or set it once in `mojodoc.toml`:

```toml
[site]
base_url = "https://you.github.io/mylib/"
```

## GitHub Actions

```yaml
# .github/workflows/docs.yml
name: Docs
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  docs:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deploy.outputs.page_url }}
    steps:
      - uses: actions/checkout@v5
      - uses: prefix-dev/setup-pixi@v0.9.4
      - run: pixi run -e dev mojodoc ./mylib
      - uses: actions/upload-pages-artifact@v3
        with:
          path: target/doc
      - id: deploy
        uses: actions/deploy-pages@v4
```

Then enable Pages in the repository settings with **GitHub Actions** as the source.

## Troubleshooting

- **"Mojo is not available"**: run through pixi (`pixi run -e dev mojodoc ...`) so the project's Mojo is used.
- **Build fails with compile errors**: mojodoc needs your package to compile with `mojo doc`. Fix the errors it prints.
- **Styles or links broken on Pages**: the `base_url` is missing or wrong.
- **A setting does nothing**: unknown config keys are ignored; check the spelling against [Customization](customization.md).
