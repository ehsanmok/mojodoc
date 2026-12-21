---
title: llms.txt and agent output
section: Distribution
order: 1
summary: Publish Markdown for coding agents with llms.txt, llms-full.txt, and Copy as Markdown.
---

# llms.txt and agent output

Every `mojodoc` build writes machine-readable documentation following the [llms.txt](https://llmstxt.org/) format and adds a Copy Markdown button to every page.

## Generated files

| File | Purpose |
| --- | --- |
| `/llms.txt` | Compact index of every guide, package, module, and public symbol with links and summaries |
| `/llms-full.txt` | Single Markdown file containing all guides and full API signatures and docstrings |

`mojodoc` also emits `<link rel="alternate" type="text/plain" title="llms.txt" href="...">` in `<head>` and links `llms.txt` in the footer so agents and crawlers find it automatically.

## Multi-line `[llms] notes`

Add project-specific instructions, install commands, or caveats using triple-quoted TOML strings in `mojodoc.toml`:

```toml
[llms]
enabled = true
notes = """
Install from mojo-forge before running examples:
  pixi run -e dev mojodoc ./mypkg
All public entry points are re-exported from the root __init__.mojo.
"""
```

These notes appear near the top of both `llms.txt` and `llms-full.txt`.

## Absolute URLs for deployed sites

Set `[site] base_url` to your full deployed origin so links inside `llms.txt` resolve when fetched outside a browser:

```toml
[site]
base_url = "https://you.github.io/mylib/"
```

With a full origin configured, `mojodoc` emits absolute URLs inside `llms.txt`.

## Copy as Markdown

Every guide and API module page has a Copy Markdown button in the page header. Clicking it converts the main article into Markdown and copies it to the clipboard, leaving out navigation chrome.

## Disabling `llms.txt`

To omit `llms.txt` and `llms-full.txt` from a build:

```toml
[llms]
enabled = false
```
