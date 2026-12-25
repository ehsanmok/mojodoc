---
title: API generation tutorial
section: Start Here
order: 2
summary: Walk through the bundled `ember` stub Mojo library to see how docstrings, traits, structs, parameters, and re-exports turn into live API docs.
---

# API generation tutorial

This site builds its live API Reference from a small stub Mojo library bundled at [`examples/showcase/ember/`](https://github.com/ehsanmok/mojodoc/tree/main/examples/showcase/ember). You can use it as a reference when documenting your own Mojo package. To build a package of your own step by step, start with the [tutorial](tutorial/01-first-site.md).

> [!TIP]
> Each link below jumps directly to the generated API page for `ember` so you can compare the Mojo source against the rendered HTML.

## 1. Package layout

```text
examples/showcase/ember/
├── __init__.mojo   # Package overview + public API re-exports
├── palette.mojo    # Trait, comptime alias, structs with math & methods
├── metrics.mojo    # Structs, raising functions & compile-time parameters
└── errors.mojo     # Typed Writable error struct
```

Build the docs for this package and these guides with one command:

```bash
pixi run docs-build
# or with live reload:
pixi run docs
```

## 2. Package overview and public API (`__init__.mojo`)

The module docstring at the top of `__init__.mojo` renders as the [`ember` package overview](../../ember/index.html), including Markdown, callouts, and code examples.

Symbols re-exported with `from .<module> import ...` are collected into the Public API table on the package landing page:

```mojo
from .errors import EmberError
from .metrics import Counter, clamp_ms, summarize_latency
from .palette import Color, HexColor, Palette, Renderable
```

Inspect the rendered package page at [`ember`](../../ember/index.html).

## 3. Traits, aliases, structs, and math (`palette.mojo`)

`palette.mojo` exercises four common Mojo declarations in one file:

- Compile-time type alias (`comptime HexColor = String`): see [`HexColor`](../../ember/palette/index.html#hexcolor).
- Trait with required methods (`trait Renderable`): see [`Renderable`](../../ember/palette/index.html#renderable).
- Struct with fields, collapsible methods, and a KaTeX display equation (`$$L = 0.2126 R + 0.7152 G + 0.0722 B$$`): see [`Color`](../../ember/palette/index.html#color).
- Cross-linked struct types (`Palette` stores a `Color`, which links automatically in signatures and field tables): see [`Palette`](../../ember/palette/index.html#palette).

On [`ember.palette`](../../ember/palette/index.html), try clicking Collapse methods or Copy Markdown in the top-right header.

## 4. Raising functions and compile-time parameters (`metrics.mojo`)

`metrics.mojo` shows how `mojodoc` renders `Parameters:`, `Args:`, `Returns:`, `Raises:`, and `Example:` sections:

- Mutable methods and default arguments (`Counter.increment(mut self, delta: Int = 1)`): see [`Counter`](../../ember/metrics/index.html#counter).
- Raising function with a `Raises:` section: see [`summarize_latency`](../../ember/metrics/index.html#summarize-latency).
- Compile-time parameterized function (`clamp_ms[low: Int, high: Int](value: Int) -> Int`): see [`clamp_ms`](../../ember/metrics/index.html#clamp-ms).

## 5. Typed errors and trait conformance (`errors.mojo`)

`errors.mojo` defines a `Writable` error struct with a generic `write_to[W: Writer]` method. See the rendered module at [`ember.errors`](../../ember/errors/index.html) and [`EmberError`](../../ember/errors/index.html#embererror).

## 6. Try search on `ember`

Press `⌘K` (or `/`) and try these queries against the live stub package:

| Query | What it finds |
| --- | --- |
| `struct:Palette` | Structs matching `Palette` |
| `trait:Renderable` | Traits matching `Renderable` |
| `Int -> String` | Functions taking `Int` and returning `String` (`summarize_latency`) |
| `-> Float64` | Functions or methods returning `Float64` (`Color.luminance`) |
| `mod:metrics` | Modules matching `metrics` |
| `sumlat` | Subsequence match for `summarize_latency` |
