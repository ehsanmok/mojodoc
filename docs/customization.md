---
title: Customization
section: Authoring
order: 2
summary: Theme presets, accent color overrides, fonts, custom CSS, logos, and navigation controls.
---

# Customization

`mojodoc` works without a config file, and you can override colors, fonts, logos, CSS, and navigation through `mojodoc.toml` (or `[tool.mojodoc]` inside `pixi.toml`).

![Customization precedence stack](diagrams/customization-layers.excalidraw.svg)

## Built-in theme presets

Pick one of five built-in light and dark presets with a single line:

```toml
[theme]
preset = "nord" # inferno | midnight | nord | paper | forest
```

| Preset | Palette | Accent |
| --- | --- | --- |
| `inferno` *(default)* | Warm charcoal with Mojo orange accent | `#ff6b35` |
| `midnight` | Dark slate-indigo with blue accent | `#60a5fa` |
| `nord` | Cool blue-grey arctic palette | `#88c0d0` |
| `paper` | High-contrast ink palette for long reading | `#d9480f` |
| `forest` | Dark pine surfaces with emerald accent | `#34d399` |

Every preset supports both light and dark modes. A short inline `<head>` script resolves the active theme before first paint so pages load without a white flash.

## Accent color, mode, and typography

Override the accent color, initial mode, or fonts on top of any preset:

```toml
[theme]
preset = "midnight"
mode = "auto" # "auto" | "light" | "dark"
accent = "#a855f7"
font_sans = '"Plus Jakarta Sans", system-ui, sans-serif'
font_mono = '"Berkeley Mono", "JetBrains Mono", monospace'
```

> [!NOTE]
> In light mode, the `midnight`, `nord`, `paper` and `forest` presets keep their own accent. To override it there, set `--ember` under `:root[data-theme="light"]` in `custom_css`.

> [!TIP]
> When `font_sans` or `font_mono` is set, `mojodoc` omits the Google Fonts `<link>` so self-hosted or system fonts render without external requests.

## Logo, favicon, footer, and `brand.css`

File paths under `[theme]` resolve relative to the config file and copy into `assets/custom/`:

```toml
[theme]
logo = "docs/logo.svg"
favicon = "docs/logo.svg"
custom_css = "docs/brand.css"
footer = "Acme Corp · Apache-2.0"
```

Inside `brand.css`, you can override any of `mojodoc`'s CSS variables:

| Variable | Role |
| --- | --- |
| `--ember` / `--ember-glow` | Primary accent and hover state |
| `--bg-void` / `--bg-surface` / `--bg-elevated` | Page background, cards, and modals |
| `--text-primary` / `--text-secondary` / `--text-muted` | Body, secondary, and caption text |
| `--border-subtle` / `--border-default` | Dividers and card borders |
| `--font-sans` / `--font-mono` | UI/prose and code fonts |
| `--sidebar-width` / `--toc-width` / `--header-height` | 3-column layout dimensions |

## Navigation, ordering, and hiding internals

Configure header links and the API sidebar tree under `[nav]`:

```toml
[nav]
order = ["core", "client", "errors"]
hide = ["_internal", "bench"]
links = [
  { label = "GitHub", url = "https://github.com/you/mylib" },
  { label = "Changelog", url = "https://github.com/you/mylib/releases" },
]
```

- `order` places named top-level modules first; remaining modules follow alphabetically.
- `hide` omits internal helper modules from the navigation tree.
- `links` adds external links to the sticky top header (both `{ label = "...", url = "..." }` tables and `"Label|URL"` strings are supported).

## Complete `mojodoc.toml` reference

The project name and version come from `[workspace]` (or `[package]`) in `pixi.toml`.

```toml
[site]
title = "mylib"
description = "Fast Mojo utilities."
base_url = "https://you.github.io/mylib/"
repository = "https://github.com/you/mylib"

[theme]
preset = "inferno"
mode = "auto"
accent = "#ff6b35"
logo = "docs/logo.svg"
favicon = "docs/logo.svg"
custom_css = "docs/brand.css"
footer = "Built with mojodoc"

[pages]
dir = "docs"
title = "Guides"
sections = ["Start Here", "Authoring", "Distribution"]

[nav]
order = ["core", "net"]
hide = ["_internal"]
links = [{ label = "Releases", url = "https://github.com/you/mylib/releases" }]

[llms]
enabled = true
notes = """
Multi-line guidance for coding agents using this library.
"""
```
