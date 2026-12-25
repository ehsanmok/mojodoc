---
title: 2. Writing docstrings
section: Tutorial
order: 2
summary: Document a trait, a struct and a parameterized function, and find what is still undocumented.
---

# 2. Writing docstrings

`Args:` alone does not document a struct, a trait or a compile-time parameter. This chapter covers each, and shows where the parts of a docstring end up on the page.

![Each part of a docstring becomes a part of the page](../diagrams/tutorial-docstring.excalidraw.svg)

The left column is what you write. The first line is reused in the most places, so make it a sentence that makes sense in a list on its own.

## A struct with math and a note

Run this program as it is. The docstrings are what you will move into the package.

```mojo
struct Summary(Copyable, Movable):
    r"""Count, mean and variance of a sample.

    The variance is the population variance:

    $$\sigma^2 = \frac{1}{N} \sum_{i=1}^{N} (x_i - \mu)^2$$

    > [!NOTE]
    > Divide by $N - 1$ instead if you need the sample variance.
    """

    var count: Int
    """Number of values."""
    var mean: Float64
    """Arithmetic mean."""
    var variance: Float64
    """Population variance."""

    def __init__(out self, values: List[Float64]) raises:
        """Summarize a list of numbers.

        Args:
            values: Sample to summarize.

        Raises:
            Error: If `values` is empty.
        """
        if len(values) == 0:
            raise Error("summary of an empty list")
        self.count = len(values)
        var total = 0.0
        for v in values:
            total += v
        self.mean = total / Float64(self.count)
        var squares = 0.0
        for v in values:
            squares += (v - self.mean) * (v - self.mean)
        self.variance = squares / Float64(self.count)


def main() raises:
    var s = Summary([2.0, 4.0, 4.0, 10.0])
    print(s.count, s.mean, s.variance)
```

<!-- output -->
```text
4 5.0 9.0
```

The struct docstring is raw (`r"""`), so Mojo leaves backslashes such as `\frac` alone. `$...$` and `$$...$$` become typeset math. A `> [!NOTE]` quote becomes a callout box; `TIP`, `IMPORTANT`, `WARNING` and `CAUTION` work the same way.

## Add it to the package

Create `tinystats/summary.mojo` with a trait, the struct and a function with compile-time parameters. `Summary` now implements `Describe` and reuses `mean`:

```mojo
"""A summary of a sample and the trait it implements."""

from .basic import mean


trait Describe:
    """Types that can describe themselves in one line."""

    def describe(self) -> String:
        """Return a one-line description.

        Returns:
            Human-readable text.
        """
        ...


struct Summary(Copyable, Describe, Movable):
    r"""Count, mean and variance of a sample.

    The variance is the population variance:

    $$\sigma^2 = \frac{1}{N} \sum_{i=1}^{N} (x_i - \mu)^2$$

    > [!NOTE]
    > Divide by $N - 1$ instead if you need the sample variance.
    """

    var count: Int
    """Number of values."""
    var mean: Float64
    """Arithmetic mean."""
    var variance: Float64
    """Population variance."""

    def __init__(out self, values: List[Float64]) raises:
        """Summarize a list of numbers.

        Args:
            values: Sample to summarize.

        Raises:
            Error: If `values` is empty.
        """
        self.count = len(values)
        self.mean = mean(values)
        var total = 0.0
        for v in values:
            total += (v - self.mean) * (v - self.mean)
        self.variance = total / Float64(self.count)

    def describe(self) -> String:
        """Format the summary.

        Returns:
            Text such as `n=4 mean=5.0 variance=9.0`.
        """
        return String(
            "n=", self.count, " mean=", self.mean, " variance=", self.variance
        )


def clamp[low: Int, high: Int](value: Int) -> Int:
    """Clamp a value to bounds fixed at compile time.

    Parameters:
        low: Inclusive lower bound.
        high: Inclusive upper bound.

    Args:
        value: Number to clamp.

    Returns:
        `value` limited to the range from `low` to `high`.

    Example:

    ```mojo
    from tinystats import clamp

    print(clamp[0, 100](250))
    ```
    """
    if value < low:
        return low
    if value > high:
        return high
    return value
```

`Parameters:` documents what goes in square brackets and `Args:` what goes in parentheses. The signature shown on the page comes from `mojo doc` and does not include `raises`, so write a `Raises:` section for every function that can raise.

## Find what you missed

Add `-v` to print a warning for each public symbol without a docstring:

```bash
pixi run -e dev mojodoc ./tinystats -v
```

If you add an undocumented `median` to `basic.mojo`, the output includes a line ending in:

```text
warning: public symbol 'median' is missing a doc string
```

Without `-v` the build succeeds quietly.

## Common mistakes

- A formula with backslashes in a plain `"""` docstring. `mojo doc` stops with `invalid escape sequence`. Use `r"""`.
- Describing an argument that no longer exists. `mojodoc` renders what you wrote, so keep the `Args:` names matching the signature.

Next: [3. The public API](03-public-api.md).
