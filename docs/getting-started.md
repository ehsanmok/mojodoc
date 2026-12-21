---
title: Getting started
section: Start Here
order: 1
summary: Install mojodoc from mojo-forge, build your first site, and write rich Mojo 1.3 docstrings.
---

# Getting started

`mojodoc` turns the docstrings in your Mojo package — and any optional Markdown guides — into a fast, zero-framework static site.

## 1. Install from `mojo-forge`

The recommended way to install `mojodoc` is via the [`mojo-forge`](https://prefix.dev/channels/mojo-forge) Pixi channel (no source build required):

```toml
# pixi.toml
[workspace]
channels = [
  "https://prefix.dev/mojo-forge",
  "https://conda.modular.com/max",
  "conda-forge",
]

[feature.dev.dependencies]
mojodoc = ">=0.3.0,<0.4"

[environments]
dev = { features = ["dev"] }
```

> [!NOTE]
> Want the bleeding-edge `main` branch instead of a release? You can still install directly from Git by adding `preview = ["pixi-build"]` and `mojodoc = { git = "https://github.com/ehsanmok/mojodoc.git", branch = "main" }`.

## 2. Build and preview with live reload

Run `mojodoc` against any directory containing `__init__.mojo`:

```bash
pixi run -e dev mojodoc ./mypackage --open
```

`mojodoc` runs a single `mojo doc` pass, writes the static site into `target/doc/`, starts a local HTTP server, and opens your browser. Editing any `.mojo` file, `.md` guide, or diagram asset triggers an incremental rebuild and automatic browser refresh.

For CI or one-shot builds:

```bash
pixi run -e dev mojodoc ./mypackage --out-dir target/doc
```

Building a hand-written docs site with no Mojo package? Pass `--pages-only` (or simply omit the path when `[pages] dir` is configured):

```bash
pixi run -e dev mojodoc --pages-only --open
```

## 3. Write clean Mojo docstrings

`mojodoc` parses Google-style docstrings with full Markdown, fenced code blocks, GitHub callout admonitions, and LaTeX math:

```mojo
def greet(name: String) raises -> String:
    """Return a friendly greeting for a caller.

    > [!TIP]
    > Call `greet` with a trimmed username to avoid extra whitespace.

    Args:
        name: Non-empty display name to greet.

    Returns:
        A formatted greeting string.

    Raises:
        Error: If `name` is empty.

    Example:

    ```mojo
    print(greet("Mojo"))
    ```
    """
    if len(name) == 0:
        raise Error("name cannot be empty")
    return String("Hello, ", name, "!")
```

### Public API re-exports

Add a module docstring at the top of `__init__.mojo` to introduce your package. Symbols re-exported in `__init__.mojo` are promoted into the **Public API** overview on the package landing page, grouped automatically by comment headers:

```mojo
"""My library overview."""

# Core types
from .palette import Color, Palette, Renderable

# Instrumentation
from .metrics import Counter, summarize_latency
```

## 4. CLI reference

```bash
mojodoc [path] [options]
```

| Flag | Description |
| --- | --- |
| `-o, --open` | Serve `target/doc` locally with live reload and open a browser |
| `-p, --port <port>` | Port for the local server (default `3000`, auto-increments if busy) |
| `--out-dir <path>` | Output directory (default `target/doc`) |
| `-b, --base-url <url>` | Base path or full origin (e.g. `/mylib/` or `https://you.github.io/mylib/`) |
| `-r, --repository <url>` | Repository URL for `[src]` links (auto-detected from `git remote`) |
| `-c, --config <path>` | Explicit path to `mojodoc.toml` |
| `--pages-only` | Build Markdown pages only without invoking `mojo doc` |
| `--from-json <file>` | Render from a pre-generated `mojo doc` JSON file |
| `--no-diagnose` | Silence missing-docstring diagnostics from `mojo doc` |
| `-v, --verbose` | Print warnings and stack traces |

## Next steps

- [Walk through the bundled `ember` stub library in the API generation tutorial](api-tutorial.md)
- [Add tutorials, admonitions, and pages-only sites](guides-and-pages.md)
- [Choose a theme preset and brand your site](customization.md)
- [Add dual-theme Excalidraw diagrams, Mermaid, and math](diagrams-and-math.md)
