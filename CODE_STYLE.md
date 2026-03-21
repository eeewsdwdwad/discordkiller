# NEXUS Code Style Guide

Coding standards and conventions for the NEXUS project.

---

## 📋 General Principles

1. **Write code for humans first, machines second**
2. **Consistency over personal preference**
3. **Explicit is better than implicit**
4. **Don't repeat yourself (DRY)**
5. **Keep it simple (KISS)**
6. **You aren't gonna need it (YAGNI)**

---

## 🎨 Code Formatting

### Automated Formatting

We use **Prettier** for consistent code formatting across the project.

```bash
# Format all files
pnpm format

# Format specific files
pnpm prettier --write "path/to/file.ts"
```

**Prettier Configuration** (`.prettierrc`):
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

### ESLint

We use **ESLint** for code quality and catching errors.

```bash
# Lint all files
pnpm lint

# Fix auto-fixable issues
pnpm lint --fix
```

---

## 📝 TypeScript Guidelines

### Type Annotations

**Always provide explicit types for:**
- Function parameters
- Function return types
- Exported constants
- Complex object shapes

```typescript
// ✅ Good
function getUserById(id: string): Promise<User | null> {
  return prisma.user.findUnique({ where: { id } });
}

// ❌ Bad
function getUserById(id) {
  return prisma.user.findUnique({ where: { id } });
}
```

### Avoid `any`

Use `unknown` or proper types instead of `any`.

```typescript
// ✅ Good
function parseJSON(json: string): unknown {
  return JSON.parse(json);
}

// ❌ Bad
function parseJSON(json: string): any {
  return JSON.parse(json);
}
```

### Use Type Guards

```typescript
// ✅ Good
function isUser(obj: unknown): obj is User {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'email' in obj
  );
}

if (isUser(data)) {
  console.log(data.email); // TypeScript knows data is User
}
```

### Interfaces vs Types

**Use interfaces for:**
- Object shapes
- Classes
- Extensible definitions

**Use types for:**
- Unions
- Intersections
- Mapped types
- Utility types

```typescript
// ✅ Good - Interface for object shape
interface User {
  id: string;
  email: string;
  username: string;
}

// ✅ Good - Type for union
type Status = 'online' | 'away' | 'dnd' | 'offline';

// ✅ Good - Type for intersection
type AuthenticatedUser = User & { token: string };
```

### Enums

Use string enums for better debugging:

```typescript
// ✅ Good
enum UserStatus {
  ONLINE = 'ONLINE',
  AWAY = 'AWAY',
  DND = 'DND',
  OFFLINE = 'OFFLINE',
}

// ❌ Bad - Numeric enums are less readable
enum UserStatus {
  ONLINE,
  AWAY,
  DND,
  OFFLINE,
}
```

Or use const objects with `as const`:

```typescript
// ✅ Also good
const UserStatus = {
  ONLINE: 'ONLINE',
  AWAY: 'AWAY',
  DND: 'DND',
  OFFLINE: 'OFFLINE',
} as const;

type UserStatus = typeof UserStatus[keyof typeof UserStatus];
```

---

## 🏗️ Project Structure

### File Naming

- **Components**: PascalCase (`UserProfile.tsx`)
- **Utilities**: camelCase (`formatDate.ts`)
- **Hooks**: camelCase with `use` prefix (`useAuth.ts`)
- **Types**: PascalCase (`User.ts`, `types.ts`)
- **Constants**: camelCase or UPPER_SNAKE_CASE file (`constants.ts`)
- **Tests**: Same as source with `.test.ts` suffix (`utils.test.ts`)

### Directory Structure

```
src/
├── components/       # Reusable UI components
├── features/         # Feature-specific code
├── hooks/           # Custom React hooks
├── lib/             # Third-party integrations
├── pages/           # Page components
├── stores/          # State management
├── types/           # TypeScript types
├── utils/           # Utility functions
└── __tests__/       # Test files
```

---

## ⚛️ React Guidelines

### Component Structure

```typescript
// ✅ Good component structure
import React from 'react';
import { ComponentProps } from './types';
import { useCustomHook } from './hooks';
import './styles.css';

interface UserCardProps {
  user: User;
  onEdit?: (user: User) => void;
}

export function UserCard({ user, onEdit }: UserCardProps) {
  const { isEditing, startEdit } = useCustomHook();

  const handleEdit = () => {
    if (onEdit) {
      onEdit(user);
    }
  };

  return (
    <div className="user-card">
      <h3>{user.username}</h3>
      {onEdit && (
        <button onClick={handleEdit}>Edit</button>
      )}
    </div>
  );
}
```

### Functional Components

Always use functional components with hooks:

```typescript
// ✅ Good
export function MyComponent() {
  const [state, setState] = useState(0);
  return <div>{state}</div>;
}

// ❌ Bad - Don't use class components
export class MyComponent extends React.Component {
  // ...
}
```

### Props

**Destructure props in function signature:**

```typescript
// ✅ Good
function Button({ label, onClick, disabled = false }: ButtonProps) {
  return <button onClick={onClick} disabled={disabled}>{label}</button>;
}

// ❌ Bad
function Button(props: ButtonProps) {
  return <button onClick={props.onClick}>{props.label}</button>;
}
```

**Use optional props with default values:**

```typescript
interface ButtonProps {
  label: string;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}

function Button({
  label,
  variant = 'primary',
  disabled = false
}: ButtonProps) {
  // ...
}
```

### Hooks

**Custom hooks must start with `use`:**

```typescript
// ✅ Good
function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  // ...
  return { user, login, logout };
}

// ❌ Bad
function getAuth() {
  // ...
}
```

**Hook dependencies:**

```typescript
// ✅ Good - All dependencies listed
useEffect(() => {
  fetchData(userId);
}, [userId]);

// ❌ Bad - Missing dependencies
useEffect(() => {
  fetchData(userId);
}, []);
```

### Event Handlers

**Prefix with `handle`:**

```typescript
// ✅ Good
function MyComponent() {
  const handleClick = () => {
    console.log('clicked');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // ...
  };

  return (
    <form onSubmit={handleSubmit}>
      <button onClick={handleClick}>Click</button>
    </form>
  );
}
```

### Conditional Rendering

```typescript
// ✅ Good - Clear and readable
function UserProfile({ user }: { user: User | null }) {
  if (!user) {
    return <div>Loading...</div>;
  }

  return <div>{user.username}</div>;
}

// ✅ Also good - Short conditions
function UserProfile({ user }: { user: User | null }) {
  return (
    <div>
      {user ? user.username : 'Loading...'}
    </div>
  );
}

// ❌ Bad - Nested ternaries
function UserProfile({ user }: { user: User | null }) {
  return (
    <div>
      {user ? user.verified ? user.username : 'Unverified' : 'Loading...'}
    </div>
  );
}
```

---

## 🎯 Backend Guidelines

### Controller Structure

```typescript
// ✅ Good controller structure
import { Request, Response } from 'express';
import { createUserSchema } from './validators';
import { UserService } from './user.service';

export class UserController {
  static async createUser(req: Request, res: Response) {
    try {
      // Validate input
      const data = createUserSchema.parse(req.body);

      // Business logic in service
      const user = await UserService.createUser(data);

      // Return response
      return res.status(201).json(user);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.message });
      }
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
}
```

### Service Layer

Keep controllers thin, move logic to services:

```typescript
// ✅ Good - Business logic in service
export class UserService {
  static async createUser(data: CreateUserInput): Promise<User> {
    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash,
      },
    });

    // Send welcome email
    await EmailService.sendWelcome(user.email);

    return user;
  }
}
```

### Error Handling

```typescript
// ✅ Good - Custom error classes
export class NotFoundError extends Error {
  constructor(resource: string) {
    super(`${resource} not found`);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Usage
if (!user) {
  throw new NotFoundError('User');
}
```

### Async/Await

Always use async/await, never callbacks:

```typescript
// ✅ Good
async function getUser(id: string): Promise<User> {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new NotFoundError('User');
  }
  return user;
}

// ❌ Bad
function getUser(id: string, callback: (err: Error | null, user?: User) => void) {
  prisma.user.findUnique({ where: { id } })
    .then(user => callback(null, user))
    .catch(err => callback(err));
}
```

---

## 🔍 Naming Conventions

### Variables

```typescript
// ✅ Good - Descriptive camelCase
const userId = '123';
const isAuthenticated = true;
const userList = [];

// ❌ Bad
const uid = '123';
const auth = true;
const list = [];
```

### Functions

```typescript
// ✅ Good - Verb + noun, camelCase
function getUserById(id: string) { }
function createServer(name: string) { }
function validateEmail(email: string) { }

// ❌ Bad
function user(id: string) { }
function server(name: string) { }
function email(email: string) { }
```

### Constants

```typescript
// ✅ Good - UPPER_SNAKE_CASE for true constants
const MAX_FILE_SIZE = 10485760;
const API_BASE_URL = 'https://api.example.com';
const DEFAULT_TIMEOUT = 5000;

// ✅ Also good - camelCase for config objects
const config = {
  maxFileSize: 10485760,
  apiBaseUrl: 'https://api.example.com',
};
```

### Classes

```typescript
// ✅ Good - PascalCase, noun
class UserService { }
class AuthController { }
class DatabaseConnection { }

// ❌ Bad
class userService { }
class auth_controller { }
class DB { }
```

### Booleans

Prefix with `is`, `has`, `should`, `can`:

```typescript
// ✅ Good
const isLoading = true;
const hasPermission = false;
const shouldUpdate = true;
const canEdit = false;

// ❌ Bad
const loading = true;
const permission = false;
const update = true;
```

---

## 📝 Comments

### When to Comment

**Do comment:**
- Complex algorithms
- Non-obvious business logic
- Workarounds for bugs
- Public API documentation (JSDoc)

**Don't comment:**
- Obvious code
- What the code does (code should be self-documenting)
- Commented-out code (use git history)

### JSDoc for Public APIs

```typescript
/**
 * Creates a new user account.
 *
 * @param data - User registration data
 * @returns The created user object
 * @throws {ValidationError} If input data is invalid
 * @throws {ConflictError} If email already exists
 *
 * @example
 * ```typescript
 * const user = await createUser({
 *   email: 'user@example.com',
 *   username: 'johndoe',
 *   password: 'securepass123'
 * });
 * ```
 */
export async function createUser(data: CreateUserInput): Promise<User> {
  // Implementation
}
```

### Inline Comments

```typescript
// ✅ Good - Explains why, not what
// Use bcrypt with 12 rounds for security/performance balance
const passwordHash = await bcrypt.hash(password, 12);

// ❌ Bad - Explains what (obvious from code)
// Hash the password
const passwordHash = await bcrypt.hash(password, 12);
```

### TODO Comments

```typescript
// TODO: Implement caching for better performance
// FIXME: Race condition when multiple users join simultaneously
// HACK: Temporary workaround for upstream bug #123
```

---

## 🧪 Testing Guidelines

### Test File Structure

```typescript
import { describe, it, expect, beforeEach } from '@jest/globals';
import { UserService } from './user.service';

describe('UserService', () => {
  describe('createUser', () => {
    it('should create a user with valid data', async () => {
      const data = {
        email: 'test@example.com',
        username: 'testuser',
        password: 'password123',
      };

      const user = await UserService.createUser(data);

      expect(user.email).toBe(data.email);
      expect(user.username).toBe(data.username);
      expect(user.passwordHash).toBeDefined();
    });

    it('should throw ValidationError with invalid email', async () => {
      const data = {
        email: 'invalid-email',
        username: 'testuser',
        password: 'password123',
      };

      await expect(UserService.createUser(data))
        .rejects
        .toThrow(ValidationError);
    });
  });
});
```

### Test Naming

```typescript
// ✅ Good - Descriptive test names
it('should return 401 when token is missing', () => { });
it('should create server with default channel', () => { });
it('should not allow duplicate usernames', () => { });

// ❌ Bad
it('works', () => { });
it('test 1', () => { });
it('should work correctly', () => { });
```

### Arrange-Act-Assert Pattern

```typescript
it('should update user status', async () => {
  // Arrange
  const user = await createTestUser();
  const newStatus = 'AWAY';

  // Act
  const updated = await UserService.updateStatus(user.id, newStatus);

  // Assert
  expect(updated.status).toBe(newStatus);
});
```

---

## 🔒 Security Best Practices

### Input Validation

Always validate user input:

```typescript
// ✅ Good - Validate with Zod
import { z } from 'zod';

const createUserSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(32),
  password: z.string().min(8),
});

const data = createUserSchema.parse(req.body);
```

### SQL Injection Prevention

Use Prisma's query builder, never raw SQL with user input:

```typescript
// ✅ Good - Prisma parameterizes automatically
const user = await prisma.user.findUnique({
  where: { email: userEmail }
});

// ❌ Bad - SQL injection vulnerability
const user = await prisma.$queryRaw`
  SELECT * FROM users WHERE email = '${userEmail}'
`;
```

### XSS Prevention

Sanitize user-generated content:

```typescript
// ✅ Good - React escapes by default
<div>{user.bio}</div>

// ⚠️ Dangerous - Only use with trusted content
<div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
```

### Secrets Management

Never commit secrets:

```typescript
// ✅ Good - Use environment variables
const jwtSecret = process.env.JWT_SECRET;

// ❌ Bad - Hardcoded secret
const jwtSecret = 'my-secret-key-123';
```

---

## 🎨 CSS/Styling Guidelines

### Tailwind CSS

Use Tailwind utility classes:

```tsx
// ✅ Good
<button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
  Click me
</button>

// ❌ Bad - Inline styles
<button style={{ padding: '8px 16px', backgroundColor: 'blue' }}>
  Click me
</button>
```

### Class Naming (when needed)

Use BEM methodology for custom CSS:

```css
/* ✅ Good - BEM naming */
.user-card { }
.user-card__header { }
.user-card__title { }
.user-card--featured { }

/* ❌ Bad */
.userCard { }
.header { }
.title { }
```

---

## 📦 Import Organization

Order imports logically:

```typescript
// 1. External libraries
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// 2. Internal modules
import { Button } from '@/components/Button';
import { useAuth } from '@/hooks/useAuth';

// 3. Types
import type { User } from '@/types';

// 4. Styles
import './styles.css';
```

---

## 🚫 Anti-Patterns to Avoid

### Magic Numbers

```typescript
// ❌ Bad
if (user.age > 18) { }

// ✅ Good
const MINIMUM_AGE = 18;
if (user.age > MINIMUM_AGE) { }
```

### Deep Nesting

```typescript
// ❌ Bad
if (user) {
  if (user.isActive) {
    if (user.hasPermission) {
      // Do something
    }
  }
}

// ✅ Good - Early returns
if (!user) return;
if (!user.isActive) return;
if (!user.hasPermission) return;
// Do something
```

### Large Functions

```typescript
// ❌ Bad - 200 line function
function processUser(user: User) {
  // ... 200 lines of code
}

// ✅ Good - Break into smaller functions
function processUser(user: User) {
  validateUser(user);
  enrichUserData(user);
  saveUser(user);
  notifyUser(user);
}
```

---

## 🔄 Git Commit Messages

Follow conventional commits:

```bash
# Format: <type>(<scope>): <subject>

feat(auth): add password reset functionality
fix(messages): resolve race condition in message sending
docs(api): update authentication documentation
refactor(users): simplify user creation logic
test(channels): add integration tests for channel creation
chore(deps): update dependencies
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance

---

## 📚 Additional Resources

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React Documentation](https://react.dev/)
- [Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript)
- [Clean Code JavaScript](https://github.com/ryanmcdermott/clean-code-javascript)

---

**Remember**: These are guidelines, not strict rules. Use your judgment, and prioritize code readability and maintainability.
