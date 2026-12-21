"""Lightweight counters and latency formatting utilities."""

from .palette import Renderable


struct Counter(Copyable, Movable, Renderable):
    """Monotonic named integer counter for instrumentation and benchmarks.

    Example:

    ```mojo
    from ember import Counter

    var pages = Counter("site.pages")
    pages.increment(12)
    print(pages.render())
    ```
    """

    var name: String
    """Dot-delimited metric name (e.g. `"site.pages"`)."""
    var value: Int
    """Current accumulated count."""

    def __init__(out self, name: String, initial: Int = 0):
        """Create a counter with an optional starting value.

        Args:
            name: Metric identifier.
            initial: Starting integer value (default `0`).
        """
        self.name = name
        self.value = initial

    def increment(mut self, delta: Int = 1):
        """Add `delta` to the counter.

        Args:
            delta: Amount to add (default `1`).
        """
        self.value += delta

    def reset(mut self):
        """Reset the counter back to `0`."""
        self.value = 0

    def render(self) -> String:
        """Format the counter as `name=value`.

        Returns:
            Compact metric line suitable for logs.
        """
        return String(self.name, "=", self.value)


def summarize_latency(samples_ms: Int, count: Int) raises -> String:
    """Format an average build latency from total milliseconds and sample count.

    Args:
        samples_ms: Cumulative elapsed time in milliseconds.
        count: Number of recorded runs (must be positive).

    Returns:
        Formatted summary string such as `"42ms avg"`.

    Raises:
        Error: If `count <= 0`.
    """
    if count <= 0:
        raise Error("count must be positive")
    var avg = samples_ms // count
    return String(avg, "ms avg")


def clamp_ms[low: Int, high: Int](value: Int) -> Int:
    """Clamp a latency measurement to compile-time `[low, high]` bounds.

    Parameters:
        low: Inclusive lower bound in milliseconds.
        high: Inclusive upper bound in milliseconds.

    Args:
        value: Measured latency in milliseconds.

    Returns:
        `value` clamped to `[low, high]`.

    Example:

    ```mojo
    from ember import clamp_ms

    var bounded = clamp_ms[0, 1000](1450)  # 1000
    ```
    """
    if value < low:
        return low
    if value > high:
        return high
    return value
