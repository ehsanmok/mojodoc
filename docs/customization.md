---
title: Customization
section: Guides
order: 2
summary: Change colors, fonts, logo, navigation and footer from one small config file.
---

# Customization

Everything is optional and lives in **`mojodoc.toml`** next to your `pixi.toml` (or under `[tool.mojodoc]` in `pixi.toml`). Precedence: CLI flags, then `mojodoc.toml`, then `[tool.mojodoc]`, then defaults. Paths in the file are relative to the file.

## The 60-second restyle

```toml
[theme]
accent = "#7c5cff"      # links, active items, tags: everything derives from this
mode = "auto"           # auto (follow the OS) | light | dark
logo = "docs/logo.svg"
footer = "© 2026 Acme"
```

Rebuild and your whole site is re-themed. Visitors can still toggle light/dark; their choice is remembered.

## Fonts

```toml
[theme]
font_sans = "'Source Serif 4', Georgia, serif"
font_mono = "'Fira Code', monospace"
```

Fonts are plain CSS `font-family` values. The default Inter and JetBrains Mono load from Google Fonts. To use your own font, load it in `custom_css`:

```css
@font-face {
  font-family: "Acme Sans";
  src: url("https://example.com/acme-sans.woff2") format("woff2");
}
```

## Custom CSS

`custom_css` is loaded after the built-in styles, so anything you set wins. Override the CSS variables to restyle surfaces without touching selectors:

```toml
[theme]
custom_css = "docs/brand.css"
```

```css
/* docs/brand.css */
:root {
  --content-max-width: 960px;   /* wider reading column */
  --sidebar-width: 320px;
  --radius-lg: 4px;             /* squarer cards */
  --color-struct: #22c55e;      /* tag color for structs */
}

/* Dark surfaces (the default theme) */
:root, [data-theme="dark"] {
  --bg-void: #0b0f17;           /* page background */
  --bg-surface: #111827;        /* cards */
  --bg-elevated: #1f2937;       /* inline code, hovers */
}

/* Light surfaces */
[data-theme="light"] {
  --bg-void: #fbfaf7;
  --bg-surface: #ffffff;
}
```

| Variable | Controls |
| --- | --- |
| `--ember` | Accent color (set by `accent`) |
| `--bg-void`, `--bg-deep`, `--bg-surface`, `--bg-raised`, `--bg-elevated` | Backgrounds, darkest to lightest |
| `--text-primary`, `--text-secondary`, `--text-muted`, `--text-dim` | Text colors |
| `--border-subtle`, `--border-default` | Borders |
| `--font-sans`, `--font-mono` | Fonts |
| `--content-max-width`, `--sidebar-width`, `--header-height` | Layout |
| `--radius-sm` … `--radius-xl` | Corner rounding |
| `--color-function`, `--color-struct`, `--color-trait`, `--color-alias`, `--color-field`, `--color-module` | Kind tag colors |

## Navigation

```toml
[nav]
order = ["core", "net"]          # listed names first, at every level of the tree
hide = ["internal", "net.tls"]   # bare names or dotted paths
links = [
  "Changelog|/docs/changelog/index.html",
  "Discord|https://discord.gg/xyz",
]
```

- `order` and `hide` apply to the API tree in the sidebar. Everything else stays alphabetical.
- `links` adds buttons to the header bar. A URL starting with `/` is relative to your site; anything with `https://` is external.

## Site details

```toml
[site]
title = "mylib docs"                         # browser tab title
description = "Fast things for Mojo."
repository = "https://github.com/me/mylib"   # source links; auto-detected from git
base_url = "/mylib/"                         # for GitHub Pages project sites
```

## Reference

| Section | Key | Default |
| --- | --- | --- |
| `[site]` | `title`, `description`, `repository`, `base_url`, `edit_link` | from `pixi.toml` / git |
| `[theme]` | `accent`, `mode`, `font_sans`, `font_mono`, `logo`, `favicon`, `custom_css`, `footer` | stock theme, `auto` |
| `[nav]` | `order`, `hide`, `links` | empty |
| `[pages]` | `dir`, `title`, `sections` | no pages, `Docs` |
| `[llms]` | `enabled`, `summary`, `notes` | `true` |
| `[output]` | `dir` | `target/doc` |

Unknown keys are ignored, so a typo will not fail your build; if a setting seems to have no effect, check its spelling.
