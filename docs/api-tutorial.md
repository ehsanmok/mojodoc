---
title: API generation tutorial
section: Start Here
order: 2
summary: Walk through the bundled `ember` stub Mojo library to see how docstrings, traits, structs, parameters, and re-exports turn into live API docs.
---

# API generation tutorial

This site builds its own live **API Reference** from a small stub Mojo library bundled right in the repository at [`examples/showcase/ember/`](https://github.com/ehsanmok/mojodoc/tree/main/examples/showcase/ember). Use it as a blueprint for documenting your own Mojo package.

> [!TIP]
> Every link below jumps directly into the live generated API pages for `ember` so you can compare the Mojo source against the rendered HTML side-by-side.

## 1. Package layout

```text
examples/showcase/ember/
├── __init__.mojo   # Package overview + public API re-exports
├── palette.mojo    # Trait, comptime alias, structs with math & methods
├── metrics.mojo    # Structs, raising functions & compile-time parameters
└── errors.mojo     # Typed Writable error struct
```

Build the docs for this package (and these guides) with a single command:

```bash
pixi run docs-build
# or with live reload:
pixi run docs
```

## 2. Package overview & Public API (`__init__.mojo`)

The module docstring at the top of `__init__.mojo` becomes the [**`ember` package overview**](../../ember/index.html), supporting Markdown, admonitions, and runnable code examples.

Every symbol re-exported via `from .<module> import ...` is automatically promoted into the **Public API** section on the package landing page:

```mojo
from .errors import EmberError
from .metrics import Counter, clamp_ms, summarize_latency
from .palette import Color, HexColor, Palette, Renderable
```

- See the rendered package page: [**`ember`**](../../ember/index.html)

## 3. Traits, aliases, structs & LaTeX math (`palette.mojo`)

`palette.mojo` demonstrates four common Mojo constructs in one compact file:

- **Compile-time type alias** (`comptime HexColor = String`) → [**`HexColor`**](../../ember/palette/index.html#hexcolor)
- **Trait with required methods** (`trait Renderable`) → [**`Renderable`**](../../ember/palette/index.html#renderable)
- **Struct with fields, collapsible methods & KaTeX display math** (`$$L = 0.2126 R + 0.7152 G + 0.0722 B$$`) → [**`Color`**](../../ember/palette/index.html#color)
- **Cross-linked struct types** (`Palette` references `Color`, automatically linked inside signatures and field tables) → [**`Palette`**](../../ember/palette/index.html#palette)

Try clicking **Collapse methods** or **Copy Markdown** in the top-right header of [**`ember.palette`**](../../ember/palette/index.html).

## 4. Raising functions & compile-time parameters (`metrics.mojo`)

`metrics.mojo` shows how `mojodoc` formats Google-style `Parameters:`, `Args:`, `Returns:`, `Raises:`, and `Example:` sections:

- **Mutable methods & default arguments** (`Counter.increment(mut self, delta: Int = 1)`) → [**`Counter`**](../../ember/metrics/index.html#counter)
- **Raising function with `Raises:` table** → [**`summarize_latency`**](../../ember/metrics/index.html#summarize-latency)
- **Compile-time parameterized function** (`clamp_ms[low: Int, high: Int](value: Int) -> Int`) → [**`clamp_ms`**](../../ember/metrics/index.html#clamp-ms)

## 5. Typed errors & trait conformance (`errors.mojo`)

`errors.mojo` defines a small `Writable` error type with generic `write_to[W: Writer]`:

- See the rendered module: [**`ember.errors`**](../../ember/errors/index.html) and [**`EmberError`**](../../ember/errors/index.html#embererror).

## 6. Try Spotlight search on `ember`

Press `⌘K` (or `/`) right now and try these queries against the live stub package:

| Query | What it demonstrates |
| --- | --- |
| `struct:Palette` | Kind-prefixed filtering |
| `trait:Renderable` | Filtering directly to traits |
| `Int -> String` | Type-signature search (finds `summarize_latency`) |
| `-> Float64` | Return-type search (finds `Color.luminance`) |
| `mod:metrics` | Jump straight to a module |
| `sumlat` | Fuzzy subsequence matching (`summarize_latency`) |
