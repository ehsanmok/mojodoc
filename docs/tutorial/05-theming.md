---
title: 5. Theme, logo and favicon
section: Tutorial
order: 5
summary: Pick a preset and accent color, add a logo and favicon, and adjust the rest with a stylesheet.
---

# 5. Theme, logo and favicon

A site that looks like your project is easier to recognize among browser tabs. Everything here is optional.

## Draw a logo

Save this as `docs/logo.svg` and copy it to `docs/favicon.svg`:

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="14" fill="#0ea5a4"/>
  <path d="M14 46V34h8v12zm14 0V18h8v28zm14 0V28h8v18z" fill="#ffffff"/>
</svg>
```

## Configure the theme

Add a `[theme]` table to `mojodoc.toml`:

```toml
[theme]
preset = "forest"
mode = "auto"
accent = "#0ea5a4"
logo = "docs/logo.svg"
favicon = "docs/favicon.svg"
custom_css = "docs/brand.css"
footer = "tinystats v0.1.0 · MIT"
```

Then create `docs/brand.css`:

```css
:root {
  --content-max-width: 900px;
}

.logo-img {
  height: 32px;
}

:root[data-theme="dark"] {
  --bg-void: #061211;
}

:root[data-theme="light"] {
  --ember: #0f766e;
}
```

File paths are relative to `mojodoc.toml`. A missing file stops the build with `Theme file not found`.

## How the layers stack

![Theme layers: defaults, preset, accent, custom CSS](../diagrams/customization-layers.excalidraw.svg)

Read the diagram from left to right. The preset (1) sets the palette, and `accent`, `mode` and the fonts (2) adjust it. Your stylesheet (3) loads after both, so its rules win over theirs. The last box holds the logo, favicon, footer and ordering, which add content to the page and leave the colors alone. There is one exception to the order. A preset other than `inferno` defines its own light-mode accent with a more specific selector, which beats `accent`. That is why `brand.css` above sets `--ember` again for light mode.

For the same reason, write `:root[data-theme="..."]` when you override a color. A bare `:root` loses against the preset's light palette.

The [customization reference](../customization.md) lists the presets and variables.

Next: [6. Diagrams and math](06-diagrams-and-math.md).
