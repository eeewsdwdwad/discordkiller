# Contributing to NEXUS Desktop

Thank you for your interest in contributing to NEXUS Desktop!

## Getting Started

1. **Fork the repository**
2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/nexus.git
   cd nexus/packages/desktop
   ```
3. **Install dependencies**
   ```bash
   ./setup.sh
   ```
4. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Workflow

### Running in Development

```bash
pnpm dev
```

This starts both the frontend dev server and the Tauri app with hot-reload.

### Making Changes

#### Rust Backend (`src-tauri/src/`)

- Follow Rust best practices
- Add tests for new functionality
- Run `cargo fmt` before committing
- Run `cargo clippy` to check for issues

```bash
cd src-tauri
cargo fmt
cargo clippy
cargo test
```

#### TypeScript API (`src/`)

- Follow TypeScript best practices
- Add tests for new functionality
- Run type checking before committing

```bash
pnpm type-check
pnpm test
```

### Testing

#### Unit Tests

```bash
# Rust tests
cd src-tauri
cargo test

# TypeScript tests
pnpm test
```

#### Integration Tests

```bash
# Run the app and test manually
pnpm dev
```

### Code Style

#### Rust

- Use `rustfmt` for formatting
- Follow Rust API guidelines
- Use meaningful variable names
- Add documentation comments for public APIs

```rust
/// Toggles the mute state
///
/// # Returns
///
/// Returns the new mute state (true if muted, false if unmuted)
#[tauri::command]
fn toggle_mute(state: tauri::State<AppState>) -> Result<bool, String> {
    // Implementation
}
```

#### TypeScript

- Use TypeScript strict mode
- Export types for public APIs
- Use meaningful variable names
- Add JSDoc comments for complex functions

```typescript
/**
 * Toggles the microphone mute state
 * @returns Promise resolving to the new mute state
 */
async toggleMute(): Promise<boolean> {
  // Implementation
}
```

## Pull Request Process

1. **Update documentation** if you've changed APIs
2. **Add tests** for new functionality
3. **Run all tests** and ensure they pass
4. **Update CHANGELOG.md** with your changes
5. **Create a pull request** with a clear description

### PR Title Format

Use conventional commits format:

- `feat: Add new feature`
- `fix: Fix bug`
- `docs: Update documentation`
- `test: Add tests`
- `refactor: Refactor code`
- `chore: Update dependencies`

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How has this been tested?

## Checklist
- [ ] Tests pass
- [ ] Documentation updated
- [ ] CHANGELOG.md updated
- [ ] Code follows style guidelines
```

## Adding New Features

### New Tauri Command

1. Add command in `src-tauri/src/main.rs`:

```rust
#[tauri::command]
fn my_command(param: String) -> Result<String, String> {
    // Implementation
    Ok(format!("Result: {}", param))
}
```

2. Register in `invoke_handler`:

```rust
.invoke_handler(tauri::generate_handler![
    // ... existing commands
    my_command,
])
```

3. Add TypeScript wrapper in `src/tauri-api.ts`:

```typescript
async myCommand(param: string): Promise<string> {
  return await invoke<string>('my_command', { param });
}
```

4. Add tests for both Rust and TypeScript

### New Global Shortcut

1. Add in `setup_global_shortcuts` function:

```rust
let shortcut = "CommandOrControl+Shift+X".parse::<Shortcut>()?;
app.global_shortcut().on_shortcut(shortcut, {
    let app = app.clone();
    move |_app, _shortcut, _event| {
        let _ = app.emit("global-shortcut", "my-shortcut");
    }
})?;
```

2. Document in README.md

### New React Hook

1. Add in `src/tauri-hooks.ts`:

```typescript
export function useMyFeature() {
  const [state, setState] = useState(initialState);

  useEffect(() => {
    if (!isTauri()) return;
    // Setup
    return () => {
      // Cleanup
    };
  }, []);

  return { state, /* ... */ };
}
```

2. Export in `src/index.ts`
3. Add example in `examples/integration.tsx`
4. Add tests

## Platform-Specific Considerations

### Linux

- Test on both Debian and Fedora-based systems
- Verify system tray works with different desktop environments
- Check AppImage and .deb packages

### macOS

- Test on both Intel and Apple Silicon
- Verify code signing works
- Check .dmg and .app bundles

### Windows

- Test on Windows 10 and 11
- Verify .msi installer works
- Check for antivirus false positives

## Documentation

### When to Update Documentation

- Adding new features
- Changing existing APIs
- Fixing bugs that affect usage
- Adding new configuration options

### Documentation Files

- `README.md` - Main documentation
- `QUICKSTART.md` - Quick start guide
- `INTEGRATION.md` - Frontend integration
- `ICONS.md` - Icon requirements
- `SECURITY.md` - Security policy
- `CHANGELOG.md` - Version history

## Release Process

1. Update version in `Cargo.toml` and `package.json`
2. Update `CHANGELOG.md`
3. Create git tag: `git tag -a v0.1.0 -m "Release v0.1.0"`
4. Push tag: `git push origin v0.1.0`
5. GitHub Actions will build and create release

## Questions?

- Open an issue for bugs
- Start a discussion for questions
- Join our Discord for real-time chat

## Code of Conduct

Be respectful, inclusive, and professional. We're all here to build something great together.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
