# Contributing to NEXUS

Thank you for your interest in contributing to NEXUS! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what is best for the community
- Show empathy towards other community members

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone <your-fork-url>`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Follow the setup guide in `SETUP.md`

## Development Workflow

### 1. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

Branch naming conventions:
- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Test additions or updates

### 2. Make Your Changes

- Write clean, readable code
- Follow the existing code style
- Add comments for complex logic
- Update documentation as needed

### 3. Test Your Changes

```bash
# Run type checking
pnpm type-check

# Run linting
pnpm lint

# Run tests
pnpm test

# Test manually in browser
pnpm dev
```

### 4. Commit Your Changes

Follow conventional commit format:

```bash
git commit -m "feat: add user profile page"
git commit -m "fix: resolve authentication token expiry issue"
git commit -m "docs: update API documentation"
```

Commit types:
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Code style (formatting, semicolons, etc.)
- `refactor` - Code refactoring
- `test` - Adding tests
- `chore` - Maintenance tasks

### 5. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## Code Style Guidelines

### TypeScript

- Use TypeScript strict mode
- Define types for all function parameters and return values
- Avoid `any` type when possible
- Use interfaces for object shapes
- Use enums for fixed sets of values

### React

- Use functional components with hooks
- Keep components small and focused
- Extract reusable logic into custom hooks
- Use proper prop types
- Avoid inline styles (use Tailwind classes)

### Backend

- Follow modular architecture
- Keep controllers thin, move logic to services
- Validate all inputs with Zod
- Handle errors properly
- Use async/await instead of callbacks

### Naming Conventions

- **Files**: kebab-case (`user-profile.tsx`)
- **Components**: PascalCase (`UserProfile`)
- **Functions**: camelCase (`getUserById`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_FILE_SIZE`)
- **Interfaces**: PascalCase with 'I' prefix optional (`User` or `IUser`)

## Project Structure

### Adding a New Feature

1. **Backend Module**:
   ```
   packages/backend/src/modules/feature-name/
   ├── feature.controller.ts
   ├── feature.service.ts
   ├── feature.routes.ts
   └── feature.types.ts
   ```

2. **Frontend Feature**:
   ```
   packages/frontend/src/features/feature-name/
   ├── components/
   ├── hooks/
   ├── types.ts
   └── index.ts
   ```

3. **Shared Types**:
   ```
   packages/shared/src/
   ├── types/feature.ts
   └── validators/feature.ts
   ```

## Database Changes

### Creating Migrations

1. Update `packages/backend/prisma/schema.prisma`
2. Run migration:
   ```bash
   cd packages/backend
   pnpm prisma:migrate
   ```
3. Commit both schema and migration files

### Migration Guidelines

- Always test migrations locally first
- Write reversible migrations when possible
- Document breaking changes
- Consider data migration scripts for existing data

## Testing

### Unit Tests

- Test utility functions
- Test validation schemas
- Test business logic
- Aim for >80% coverage

### Integration Tests

- Test API endpoints
- Test database operations
- Test authentication flows

### E2E Tests

- Test critical user flows
- Test cross-browser compatibility

## Pull Request Guidelines

### Before Submitting

- [ ] Code follows style guidelines
- [ ] All tests pass
- [ ] No linting errors
- [ ] Documentation updated
- [ ] Commit messages follow convention
- [ ] Branch is up to date with main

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
How to test these changes

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

## Review Process

1. Automated checks must pass
2. At least one approval required
3. Address review comments
4. Squash commits before merge (if requested)

## Security

- Never commit secrets or API keys
- Use environment variables for sensitive data
- Report security vulnerabilities privately
- Follow OWASP security guidelines

## Performance

- Optimize database queries
- Minimize bundle size
- Use lazy loading for routes
- Implement proper caching
- Profile before optimizing

## Documentation

- Update README.md for user-facing changes
- Update ARCHITECTURE.md for architectural changes
- Add JSDoc comments for complex functions
- Update API documentation

## Questions?

- Open a discussion on GitHub
- Ask in the development chat
- Review existing issues and PRs

Thank you for contributing to NEXUS! 🚀
