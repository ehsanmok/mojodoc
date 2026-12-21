"""Typed error values for the Ember showcase package."""


struct EmberError(Copyable, Movable, Writable):
    """Structured error returned when parsing or validating Ember inputs.

    Example:

    ```mojo
    from ember import EmberError

    var err = EmberError("invalid_hex", "expected #RRGGBB")
    print(err)
    ```
    """

    var code: String
    """Short machine-readable error code."""
    var message: String
    """Human-readable explanation of what went wrong."""

    def __init__(out self, code: String, message: String):
        """Construct a new `EmberError`.

        Args:
            code: Machine-readable identifier (e.g. `"invalid_hex"`).
            message: Descriptive message for developers.
        """
        self.code = code
        self.message = message

    def write_to[W: Writer](self, mut writer: W):
        """Format the error as `code: message`.

        Args:
            writer: Destination writer.
        """
        writer.write(self.code, ": ", self.message)
