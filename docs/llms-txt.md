---
title: llms.txt & AI readiness
section: Distribution
order: 1
summary: Ship clean Markdown for coding agents via llms.txt, llms-full.txt, and Copy as Markdown.
---

# llms.txt & AI readiness

Every `mojodoc` build automatically publishes machine-readable documentation following the [llms.txt](https://llmstxt.org/) specification alongside a one-click **Copy Markdown** button in the UI.

## Generated files

| File | Purpose |
| --- | --- |
| `/llms.txt` | Compact index of every guide, package, module, and public symbol with links and summaries |
| `/llms-full.txt` | Complete self-contained Markdown bundle of all guides and full API signatures/docstrings |

`mojodoc` also injects `<link rel="alternate" type="text/plain" title="llms.txt" href="...">` in `<head>` and links `llms.txt` in the footer so agents and crawlers discover it immediately.

## Multi-line `[llms] notes`

Give AI coding agents project-specific rules, installation commands, or sharp edges using triple-quoted TOML strings in `mojodoc.toml`:

```toml
[llms]
enabled = true
notes = """
Install from mojo-forge before running examples:
  pixi run -e dev mojodoc ./mypkg
Prefer `def` over removed `fn` syntax in Mojo 1.3+.
"""
```

Notes appear near the top of both `llms.txt` and `llms-full.txt` so every agent session starts with the exact context it needs.

## Absolute URLs for deployed sites

Set `[site] base_url` to your full deployed origin so links inside `llms.txt` resolve when fetched outside a browser:

```toml
[site]
base_url = "https://you.github.io/mylib/"
```

With a full origin configured, `mojodoc` automatically converts root-relative paths into absolute URLs inside `llms.txt` while keeping HTML asset paths fast and clean.

## Copy as Markdown

Every guide and API module page includes a **Copy Markdown** button in the page header. Clicking it converts the rendered article into clean Markdown and copies it straight to the clipboard — ideal for pasting a single module or guide into a chat without dragging in navigation chrome.

## Disabling `llms.txt`

If you want to omit `llms.txt` and `llms-full.txt` from a build:

```toml
[llms]
enabled = false
```
