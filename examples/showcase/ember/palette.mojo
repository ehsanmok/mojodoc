"""Color tokens, palettes, and the `Renderable` trait.

Demonstrates traits, structs with methods, aliases, and LaTeX math inside
standard Mojo docstrings.
"""

comptime HexColor = String
"""Six-digit CSS hex color string prefixed with `#` (for example `"#ff6b35"`)."""


trait Renderable:
    """Types that can produce a compact single-line text representation."""

    def render(self) -> String:
        """Return a human-readable string representation.

        Returns:
            Formatted single-line summary.
        """
        ...


struct Color(Copyable, Movable, Renderable):
    """An 8-bit sRGB color with luminance and CSS helpers.

    Relative luminance follows the ITU-R BT.709 formula:

    $$L = 0.2126 R + 0.7152 G + 0.0722 B$$

    Example:

    ```mojo
    from ember import Color

    var c = Color(255, 107, 53)
    print(c.render())
    ```
    """

    var r: Int
    """Red channel in `[0, 255]`."""
    var g: Int
    """Green channel in `[0, 255]`."""
    var b: Int
    """Blue channel in `[0, 255]`."""

    def __init__(out self, r: Int, g: Int, b: Int):
        """Create an sRGB color from 8-bit channel values.

        Args:
            r: Red channel (`0..255`).
            g: Green channel (`0..255`).
            b: Blue channel (`0..255`).
        """
        self.r = r
        self.g = g
        self.b = b

    def luminance(self) -> Float64:
        """Compute normalized ITU-R BT.709 relative luminance in `[0.0, 1.0]`.

        Returns:
            Normalized luminance where `0.0` is black and `1.0` is white.
        """
        return (
            0.2126 * Float64(self.r)
            + 0.7152 * Float64(self.g)
            + 0.0722 * Float64(self.b)
        ) / 255.0

    def is_dark(self) -> Bool:
        """Return `True` when this color pairs best with light foreground text.

        Returns:
            `True` if `luminance() < 0.5`, else `False`.
        """
        return self.luminance() < 0.5

    def render(self) -> String:
        """Format the color as an `rgb(r, g, b)` CSS value.

        Returns:
            CSS `rgb(...)` string.
        """
        return String("rgb(", self.r, ", ", self.g, ", ", self.b, ")")


struct Palette(Copyable, Movable, Renderable):
    """Named documentation theme palette pairing an accent color with metadata.

    Example:

    ```mojo
    from ember import Color, Palette

    var p = Palette("inferno", Color(255, 107, 53))
    print(p.css_var())
    ```
    """

    var name: String
    """Preset identifier such as `"inferno"` or `"nord"`."""
    var accent: Color
    """Primary brand accent color."""

    def __init__(out self, name: String, accent: Color):
        """Initialize a named theme palette.

        Args:
            name: Short preset name.
            accent: Primary accent `Color`.
        """
        self.name = name
        self.accent = accent.copy()

    def css_var(self) -> String:
        """Emit a CSS custom property declaration for the accent token.

        Returns:
            A `--ember: rgb(...);` declaration ready for a stylesheet.
        """
        return String("--ember: ", self.accent.render(), ";")

    def render(self) -> String:
        """Render the palette summary as `name (rgb(...))`.

        Returns:
            Human-readable palette label.
        """
        return String(self.name, " (", self.accent.render(), ")")
