# Security Policy

## Security Status

DevToolkit is currently under active development.

Stable releases are published through GitHub Releases.
A formal long-term security support policy has not been established.

Security reports concerning the current development branch
are welcome.

## Reporting a Vulnerability

Please avoid publishing exploitable vulnerability details
in public GitHub issues.

If private vulnerability reporting is enabled, use:

https://github.com/TeodorVlad/devtoolkit/security

Select the private vulnerability reporting option when available.

If private reporting is unavailable, open an issue requesting
a private reporting channel without including exploit details.

## Information to Include

A useful vulnerability report may contain:

- A description of the vulnerability.
- The affected tool or component.
- Steps to reproduce the issue.
- Expected and actual behavior.
- Potential security impact.
- Browser and operating system information.
- Relevant code locations.
- Suggested remediation, if available.

Do not include real credentials, private tokens or personal data.

## Responsible Disclosure

Please allow reasonable time for investigation before publicly
disclosing sensitive technical details.

Do not access other users' information, disrupt services or
perform testing against systems without authorization.

## Security Considerations

DevToolkit is designed to process tool input locally.

However, browser extensions, hosting environments, external
resources and compromised devices may introduce additional risks.

### JWT Decoder

JWT decoding does not verify token signatures.

Decoded content must not be treated as authenticated information.

### Hash Generator

SHA-1 is included for legacy compatibility.

General-purpose hashing algorithms are not suitable for
password storage without an appropriate password hashing scheme.

### Regex Tester

Regular expressions may consume significant computational resources.

The application includes worker-based execution and a timeout
mechanism, but this does not establish complete protection
against all resource exhaustion scenarios.

### Dependencies

The repository includes Dependabot configuration for dependency
maintenance.

Dependency updates should be reviewed and tested.

## Security Response

Reports will be reviewed according to maintainer availability.

No guaranteed response or remediation timeframe is currently
established.

## Security Audits

The project has not undergone an independent security audit.
