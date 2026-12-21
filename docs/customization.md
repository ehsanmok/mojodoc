---
title: Customization
section: Authoring
order: 2
summary: Theme presets, one-line brand accents, fonts, custom CSS, logos, and navigation controls.
---

# Customization

`mojodoc` looks great with zero config, and lets you customize as little or as much as you want through composable layers in `mojodoc.toml` (or `[tool.mojodoc]` inside `pixi.toml`).

![Customization precedence stack](diagrams/customization-layers.excalidraw.svg)

## Built-in theme presets

Pick one of five carefully tuned light + dark presets with a single line:

```toml
[theme]
preset = "nord" # inferno | midnight | nord | paper | forest
```

| Preset | Character | Accent |
| --- | --- | --- |
| `inferno` *(default)* | Warm charcoal + vibrant Mojo ember | `#ff6b35` |
| `midnight` | Deep slate-indigo developer console | `#60a5fa` |
| `nord` | Calm arctic blue-grey palette | `#88c0d0` |
| `paper` | Crisp editorial serif-friendly ink | `#d9480f` |
| `forest` | Organic dark pine + emerald glow | `#34d399` |

Every preset automatically adapts to both light and dark modes with a zero-FOUC inline `<head>` script so there is never a white flash on page load.

## Accent color, mode & typography

Layer your own accent color, initial mode, or custom fonts right on top of any preset:

```toml
[theme]
preset = "midnight"
mode = "auto" # "auto" | "light" | "dark"
accent = "#a855f7"
font_sans = '"Plus Jakarta Sans", system-ui, sans-serif'
font_mono = '"Berkeley Mono", "JetBrains Mono", monospace'
```

> [!TIP]
> When you set `font_sans` or `font_mono`, `mojodoc` skips loading Google Fonts so your custom self-hosted or system fonts render with zero third-party requests.

## Logo, favicon, footer & `brand.css`

All file paths in `[theme]` are resolved relative to the config file and copied into `assets/custom/`:

```toml
[theme]
logo = "docs/logo.svg"
favicon = "docs/logo.svg"
custom_css = "docs/brand.css"
footer = "Acme Corp · Apache-2.0"
```

Inside `brand.css`, you can override any of `mojodoc`'s CSS variables cleanly:

| Variable | Role |
| --- | --- |
| `--ember` / `--ember-strong` | Primary brand accent & hover state |
| `--bg-base` / `--bg-surface` / `--bg-elevated` | Page background, cards, and modals |
| `--text-primary` / `--text-secondary` / `--text-muted` | Body, secondary, and caption ink |
| `--border-subtle` / `--border-default` | Dividers and card strokes |
| `--font-sans` / `--font-mono` | UI/prose and code typography |
| `--sidebar-w` / `--toc-w` / `--header-h` | 3-column layout dimensions |

## Navigation, ordering & hiding internals

Control the header links and API sidebar tree under `[nav]`:

```toml
[nav]
order = ["core", "client", "errors"]
hide = ["_internal", "bench"]
links = [
  { label = "GitHub", url = "https://github.com/you/mylib" },
  { label = "Changelog", url = "https://github.com/you/mylib/releases" },
]
```

- `order` pins named top-level modules first; remaining modules follow alphabetically.
- `hide` omits internal helper modules from the navigation tree.
- `links` adds external or companion links to the sticky top header.

## Complete `mojodoc.toml` reference

```toml
[package]
name = "mylib"
version = "1.0.0"

[site]
title = "mylib"
description = "Fast Mojo utilities."
base_url = "https://you.github.io/mylib/"
repository = "https://github.com/you/mylib"
edit_link = true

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
