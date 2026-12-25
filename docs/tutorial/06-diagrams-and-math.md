---
title: 6. Diagrams and math
section: Tutorial
order: 6
summary: Explain the variance with a formula, a Mermaid flowchart and a light and dark Excalidraw figure.
---

# 6. Diagrams and math

The variance guide from chapter 4 has one sentence of text. This chapter adds a formula and diagrams to it.

![Choosing between KaTeX, Mermaid and Excalidraw](../diagrams/tutorial-diagram-choice.excalidraw.svg)

Ask the question at the top of the diagram and follow the matching branch.

## A formula, checked by code

The sample variance divides by $N - 1$ instead of $N$:

$$s^2 = \frac{1}{N - 1} \sum_{i=1}^{N} (x_i - \mu)^2$$

Before writing a formula into your docs, it is worth running it:

```mojo
def main():
    var values = [2.0, 4.0, 4.0, 10.0]
    var n = Float64(len(values))
    var mean = 0.0
    for v in values:
        mean += v / n
    var squares = 0.0
    for v in values:
        squares += (v - mean) * (v - mean)
    print("population:", squares / n)
    print("sample:", squares / (n - 1))
```

<!-- output -->
```text
population: 9.0
sample: 12.0
```

In `docs/guides/variance.md`, write the formula between `$$` as above, or inline between single `$`. It is typeset at build time.

## Mermaid

Add a fenced block with the language `mermaid` to the same page:

````markdown
```mermaid
flowchart LR
    Values --> Mean --> Variance
```
````

The browser draws it, loading Mermaid from a CDN only on pages that need it, and redraws it when the reader changes theme.

## Excalidraw

For a figure you want to lay out and edit, describe it in `flow.json`:

```json
{
  "nodes": [
    { "id": "values", "label": "List of numbers" },
    { "id": "mean", "label": "mean()" },
    { "id": "summary", "label": "Summary" }
  ],
  "edges": [
    { "from": "values", "to": "mean" },
    { "from": "mean", "to": "summary" }
  ]
}
```

Then generate, check and render it. This needs Node and a locally installed Chrome, Chromium, Edge or Firefox:

```bash
mkdir -p docs/diagrams
npx @excalidraw/cli@latest diagram flow.json --style excalidraw --out docs/diagrams/flow.excalidraw
npx @excalidraw/cli@latest check docs/diagrams/flow.excalidraw --strict
npx @excalidraw/cli@latest render docs/diagrams/flow.excalidraw --theme light --padding 24 \
  --out docs/diagrams/flow.excalidraw.svg
npx @excalidraw/cli@latest render docs/diagrams/flow.excalidraw --theme dark --padding 24 \
  --out docs/diagrams/flow.dark.excalidraw.svg
```

Embed only the light file. From `docs/index.md`:

```markdown
![From numbers to a summary](diagrams/flow.excalidraw.svg)
```

`mojodoc` finds the `.dark.excalidraw.svg` sibling and shows whichever matches the theme.

## Common mistakes

- Embedding both files yourself. The pair is added for you.
- Rendering only the light file. It still works, with a dark-mode color filter in place of a real dark drawing.
- Getting the relative path wrong. From `docs/guides/variance.md` it is `../diagrams/flow.excalidraw.svg`.

More detail is in [Diagrams and math](../diagrams-and-math.md).

Next: [7. llms.txt and publishing](07-publishing.md).
