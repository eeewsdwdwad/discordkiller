# Changelog

All notable changes to the NEXUS Desktop client will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial Tauri 2.0 desktop client implementation
- System tray integration with context menu
- Global hotkeys for Push-to-Talk, Mute, and Deafen
- Native notification support
- Auto-updater with signature verification
- Multi-window support
- TypeScript API wrapper with React hooks
- Comprehensive documentation and examples
- Setup and verification scripts
- GitHub Actions workflow for building
- Unit tests for Rust and TypeScript code

### Features
- **System Tray**: Minimize to tray, quick access menu
- **Global Shortcuts**:
  - Ctrl+Shift+T: Push-to-Talk
  - Ctrl+Shift+M: Toggle Mute
  - Ctrl+Shift+D: Toggle Deafen
- **Audio Controls**: Mute and deafen state management
- **Window Management**: Close to tray, show/hide
- **Notifications**: System-level notifications with fallback
- **Auto-Updates**: Automatic update checking and installation
- **Cross-Platform**: Linux, macOS, Windows support

### Security
- Content Security Policy (CSP) configured
- File system access restricted to app data
- Shell commands limited to safe operations
- IPC command validation
- Signature verification for updates

## [0.1.0] - 2026-03-21

### Added
- Initial release
- Complete Tauri 2.0 setup
- Core desktop features
- Documentation and examples
