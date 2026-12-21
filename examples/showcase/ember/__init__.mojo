"""Ember — compact showcase Mojo package rendered live by mojodoc.

This bundled example demonstrates how `mojodoc` documents a real Mojo package
with nested modules, traits, structs, generic functions, docstrings, math, and
re-exported public APIs alongside hand-written Markdown guides.

> [!TIP]
> Press `⌘K` (or `/`) and try searching `Color -> String` or `struct:Palette`
> to experience `mojodoc`'s type-signature and kind-filtered Spotlight search.

Example:

```mojo
from ember import Color, Palette, Counter

def main():
    var accent = Color(255, 107, 53)
    var palette = Palette("inferno", accent)
    print(palette.css_var())

    var hits = Counter("docs.views")
    hits.increment(3)
    print(hits.render())
```
"""

from .errors import EmberError
from .metrics import Counter, clamp_ms, summarize_latency
from .palette import Color, HexColor, Palette, Renderable
