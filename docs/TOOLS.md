# Tool Reference

## JSON Formatter

Formats, minifies and validates JSON input.

### Capabilities

- Configurable indentation.
- JSON syntax validation.
- Formatted and minified output.
- Input and output statistics.
- Clipboard and download actions.

### Limitations

Uses JavaScript JSON parsing and serialization.
Large integers and duplicate object keys may not be preserved.

## JWT Decoder

Inspects JSON Web Token contents.

### Capabilities

- Header and payload decoding.
- Base64URL decoding.
- Algorithm inspection.
- Expiration and not-before information.
- Signature segment display.

### Limitations

Decoding is not signature verification.
Encrypted JWE tokens are not supported.

## Base64 Converter

Converts UTF-8 text to and from Base64.

### Capabilities

- Standard Base64.
- URL-safe Base64.
- Unicode text support.
- Input validation.
- Byte size information.

### Limitations

Arbitrary binary file conversion is not supported.

## Regex Tester

Tests JavaScript regular expressions against text.

### Capabilities

- Global and case-insensitive matching.
- Multiline, Unicode, dotAll and sticky flags.
- Capture groups.
- Named capture groups.
- Match positions.
- Web Worker execution.
- Execution timeout.

### Limitations

Results are limited to 1000 matches.
Expression behavior follows the JavaScript RegExp implementation.

## Hash Generator

Generates cryptographic message digests.

### Supported Algorithms

- SHA-1.
- SHA-256.
- SHA-384.
- SHA-512.

### Capabilities

- Text and file input.
- Hexadecimal and Base64 output.
- Digest comparison.
- Multiple algorithm generation.

### Limitations

SHA-1 is provided for legacy compatibility.
General-purpose digests are not suitable for password storage.

## UUID Generator

Generates and validates universally unique identifiers.

### Capabilities

- UUID v4.
- UUID v7.
- Batch generation.
- Uppercase and compact formatting.
- Braced formatting.
- UUID validation.
- TXT, JSON and CSV exports.

### Limitations

Batch generation is limited to 1000 identifiers.
UUID v7 generation is not strictly monotonic within a millisecond.

## Timestamp Converter

Converts Unix timestamps and calendar dates.

### Supported Units

- Seconds.
- Milliseconds.
- Microseconds.
- Nanoseconds.

### Capabilities

- BigInt-based timestamp calculations.
- UTC and local date conversion.
- ISO timestamp output.
- Relative time information.
- Negative timestamps.
- Nanosecond precision for numeric conversions.

### Limitations

Calendar operations depend on JavaScript Date.
Local dates may be ambiguous around daylight saving transitions.

## Color Converter

Converts colors between common representations.

### Supported Formats

- HEX.
- RGB.
- HSL.
- HSV.
- CMYK.

### Capabilities

- Color preview.
- Palette generation.
- Shade generation.
- Contrast ratio calculations.
- CSS palette export.

### Limitations

Alpha channels and ICC color profiles are not supported.
CMYK values are mathematical approximations.

## Text Diff

Compares two text inputs.

### Capabilities

- Line-based differences.
- Added and removed line detection.
- Unified and side-by-side views.
- Case and whitespace comparison options.
- Similarity statistics.
- Text and JSON exports.

### Limitations

Input size and comparison complexity are limited.
The text export is not a standard Git patch.

## URL Encoder

Encodes, decodes and inspects URLs.

### Capabilities

- URI component encoding.
- Full URI encoding.
- Form encoding.
- URL inspection.
- Query parameter parsing.
- Query parameter generation.
- Duplicate parameter support.

### Limitations

URL inspection supports absolute HTTP and HTTPS URLs.
Inspection does not send requests to the destination.
