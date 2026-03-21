# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability in NEXUS Desktop, please report it by emailing security@nexus.app (or your security contact).

**Please do not report security vulnerabilities through public GitHub issues.**

### What to Include

- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### Response Timeline

- **Initial Response**: Within 48 hours
- **Status Update**: Within 7 days
- **Fix Timeline**: Depends on severity
  - Critical: 1-7 days
  - High: 7-14 days
  - Medium: 14-30 days
  - Low: 30-90 days

## Security Best Practices

### For Users

1. **Keep Updated**: Always use the latest version
2. **Verify Downloads**: Check signatures on downloaded installers
3. **Review Permissions**: Understand what permissions the app requests
4. **Report Issues**: Report suspicious behavior immediately

### For Developers

1. **Code Review**: All code changes require review
2. **Dependency Audits**: Regular security audits of dependencies
3. **Signed Releases**: All releases must be signed
4. **Secure Defaults**: Security features enabled by default
5. **Input Validation**: Validate all IPC commands
6. **CSP**: Content Security Policy properly configured
7. **File Access**: Restrict file system access to necessary directories

## Security Features

### Content Security Policy (CSP)

The app uses a strict CSP to prevent XSS attacks:

```
default-src 'self';
connect-src 'self' ws://localhost:* http://localhost:* https://api.nexus.app;
img-src 'self' data: https:;
style-src 'self' 'unsafe-inline';
font-src 'self' data:;
script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'
```

### File System Access

File system access is restricted to:
- `$APPDATA/*` - Application data directory only

### IPC Command Validation

All IPC commands are validated before execution:
- Type checking
- Permission verification
- Input sanitization

### Auto-Updater Security

- All updates are signed with Ed25519 signatures
- Signature verification before installation
- HTTPS-only update endpoints
- Version verification

### Network Security

- TLS/SSL for all network communications
- Certificate pinning for API endpoints
- WebSocket security (WSS)

## Known Security Considerations

### Global Shortcuts

Global shortcuts can be intercepted by other applications. Users should:
- Use unique key combinations
- Be aware of potential conflicts
- Disable if not needed

### System Tray

System tray functionality requires elevated permissions on some platforms. This is necessary for proper integration.

### Auto-Updates

Auto-updates require network access and write permissions. Updates are:
- Signed and verified
- Downloaded over HTTPS
- Validated before installation

## Disclosure Policy

We follow responsible disclosure:

1. Security researcher reports vulnerability privately
2. We acknowledge and investigate
3. We develop and test a fix
4. We release the fix
5. We publicly disclose after users have had time to update (typically 30 days)

## Security Updates

Security updates are released as soon as possible after a vulnerability is confirmed. Users are notified through:

- In-app notifications
- GitHub releases
- Security advisories
- Email (if subscribed)

## Contact

For security concerns, contact: security@nexus.app

For general issues, use GitHub Issues.
