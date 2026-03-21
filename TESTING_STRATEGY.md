# NEXUS Testing Strategy - Phase 1 MVP

**Version**: 1.0  
**Date**: 2026-03-21

---

## Testing Pyramid

```
        /\
       /  \
      / E2E \
     /--------\
    /Integration\
   /--------------\
  /      Unit      \
 /------------------\
```

**Target Distribution:**
- Unit Tests: 70%
- Integration Tests: 20%
- E2E Tests: 10%

---

## Unit Testing

### Backend Unit Tests

**Framework**: Jest  
**Coverage Target**: 80%+

**Test Categories:**

1. **Utility Functions**
   - Password hashing/comparison
   - JWT generation/verification
   - Input validation
   - Permission checking

2. **Controllers**
   - Request validation
   - Response formatting
   - Error handling
   - Business logic

3. **Services**
   - Data transformation
   - Business rules
   - External API calls (mocked)

**Example Test:**
```typescript
// utils/password.test.ts
import { hashPassword, comparePassword } from './password';

describe('Password Utils', () => {
  describe('hashPassword', () => {
    it('should hash password successfully', async () => {
      const password = 'testPassword123';
      const hash = await hashPassword(password);
      
      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(50);
    });

    it('should generate different hashes for same password', async () => {
      const password = 'testPassword123';
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);
      
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('comparePassword', () => {
    it('should return true for correct password', async () => {
      const password = 'testPassword123';
      const hash = await hashPassword(password);
      const isValid = await comparePassword(password, hash);
      
      expect(isValid).toBe(true);
    });

    it('should return false for incorrect password', async () => {
      const password = 'testPassword123';
      const hash = await hashPassword(password);
      const isValid = await comparePassword('wrongPassword', hash);
      
      expect(isValid).toBe(false);
    });
  });
});
```

---

### Frontend Unit Tests

**Framework**: Vitest + React Testing Library  
**Coverage Target**: 70%+

**Test Categories:**

1. **Components**
   - Rendering
   - User interactions
   - Props handling
   - State management

2. **Hooks**
   - State updates
   - Side effects
   - Return values

3. **Utilities**
   - Data formatting
   - Validation
   - Helpers

**Example Test:**
```typescript
// components/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('is disabled when disabled prop is true', () => {
    render(<Button disabled>Click me</Button>);
    const button = screen.getByText('Click me');
    
    expect(button).toBeDisabled();
  });

  it('applies variant classes correctly', () => {
    const { container } = render(<Button variant="primary">Click me</Button>);
    const button = container.querySelector('button');
    
    expect(button).toHaveClass('btn-primary');
  });
});
```

---

## Integration Testing

### Backend Integration Tests

**Framework**: Jest + Supertest  
**Database**: Test database with migrations

**Test Categories:**

1. **API Endpoints**
   - Request/response flow
   - Database operations
   - Authentication/authorization
   - Error handling

2. **Socket.IO Events**
   - Connection handling
   - Event broadcasting
   - Room management
   - Authentication

**Setup:**
```typescript
// tests/setup.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.TEST_DATABASE_URL,
    },
  },
});

beforeAll(async () => {
  // Run migrations
  await prisma.$executeRaw`DROP SCHEMA IF EXISTS public CASCADE`;
  await prisma.$executeRaw`CREATE SCHEMA public`;
  // Run migrations here
});

afterAll(async () => {
  await prisma.$disconnect();
});

beforeEach(async () => {
  // Clean database
  await prisma.message.deleteMany();
  await prisma.channel.deleteMany();
  await prisma.serverMember.deleteMany();
  await prisma.server.deleteMany();
  await prisma.user.deleteMany();
});
```

**Example Test:**
```typescript
// modules/auth/auth.integration.test.ts
import request from 'supertest';
import app from '../../app';
import prisma from '../../config/database';

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          username: 'testuser',
          password: 'password123',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user.email).toBe('test@example.com');
    });

    it('should reject duplicate email', async () => {
      await prisma.user.create({
        data: {
          email: 'test@example.com',
          username: 'existing',
          passwordHash: 'hash',
        },
      });

      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          username: 'newuser',
          password: 'password123',
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Email already registered');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          username: 'testuser',
          password: 'password123',
        });
    });

    it('should login with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('accessToken');
    });

    it('should reject incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword',
        });

      expect(response.status).toBe(401);
    });
  });
});
```

---

### Socket.IO Integration Tests

**Example Test:**
```typescript
// socket/socket.integration.test.ts
import { io as Client, Socket } from 'socket.io-client';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { setupSocketIO } from '../socket';

describe('Socket.IO Events', () => {
  let httpServer;
  let io: Server;
  let clientSocket: Socket;
  let token: string;

  beforeAll(async () => {
    // Create test user and get token
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'socket@test.com',
        username: 'socketuser',
        password: 'password123',
      });
    
    token = response.body.accessToken;

    // Setup server
    httpServer = createServer();
    io = new Server(httpServer);
    setupSocketIO(io);
    
    await new Promise((resolve) => {
      httpServer.listen(3001, resolve);
    });
  });

  afterAll(() => {
    io.close();
    httpServer.close();
  });

  beforeEach((done) => {
    clientSocket = Client('http://localhost:3001', {
      auth: { token },
    });
    clientSocket.on('connect', done);
  });

  afterEach(() => {
    clientSocket.close();
  });

  it('should authenticate successfully', (done) => {
    clientSocket.on('authenticated', (data) => {
      expect(data).toHaveProperty('userId');
      expect(data).toHaveProperty('username');
      done();
    });
  });

  it('should join channel successfully', (done) => {
    const channelId = 'test-channel-id';
    
    clientSocket.emit('channel:join', { channelId }, (response) => {
      expect(response.success).toBe(true);
      expect(response.channelId).toBe(channelId);
      done();
    });
  });

  it('should broadcast message to channel members', (done) => {
    const channelId = 'test-channel-id';
    const content = 'Test message';

    // Second client joins same channel
    const client2 = Client('http://localhost:3001', {
      auth: { token },
    });

    client2.on('connect', () => {
      client2.emit('channel:join', { channelId });
      
      client2.on('message:new', (message) => {
        expect(message.content).toBe(content);
        client2.close();
        done();
      });

      // First client sends message
      clientSocket.emit('channel:join', { channelId }, () => {
        clientSocket.emit('message:send', {
          channelId,
          content,
          tempId: 'temp-1',
        });
      });
    });
  });
});
```

---

## End-to-End Testing

**Framework**: Playwright  
**Coverage**: Critical user journeys

### Test Scenarios

1. **User Registration & Login Flow**
2. **Server Creation & Management**
3. **Channel Creation & Messaging**
4. **Direct Messaging**
5. **Role Management**

**Example Test:**
```typescript
// e2e/messaging.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Messaging Flow', () => {
  test('user can send and receive messages', async ({ page, context }) => {
    // Register and login
    await page.goto('http://localhost:5173/register');
    await page.fill('[name="email"]', 'user1@test.com');
    await page.fill('[name="username"]', 'user1');
    await page.fill('[name="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Wait for redirect to home
    await page.waitForURL('http://localhost:5173/');

    // Create server
    await page.click('[aria-label="Create Server"]');
    await page.fill('[name="serverName"]', 'Test Server');
    await page.click('button:has-text("Create")');

    // Wait for server to be created
    await expect(page.locator('text=Test Server')).toBeVisible();

    // Send message
    const messageInput = page.locator('[placeholder*="Message"]');
    await messageInput.fill('Hello, world!');
    await messageInput.press('Enter');

    // Verify message appears
    await expect(page.locator('text=Hello, world!')).toBeVisible();

    // Open second browser context (second user)
    const page2 = await context.newPage();
    await page2.goto('http://localhost:5173/register');
    await page2.fill('[name="email"]', 'user2@test.com');
    await page2.fill('[name="username"]', 'user2');
    await page2.fill('[name="password"]', 'password123');
    await page2.click('button[type="submit"]');

    // User 2 joins server via invite
    // ... invite flow ...

    // User 2 should see User 1's message
    await expect(page2.locator('text=Hello, world!')).toBeVisible();

    // User 2 sends reply
    await page2.locator('[placeholder*="Message"]').fill('Hi there!');
    await page2.locator('[placeholder*="Message"]').press('Enter');

    // User 1 should see User 2's message
    await expect(page.locator('text=Hi there!')).toBeVisible();
  });
});
```

---

## Performance Testing

### Load Testing

**Tool**: Artillery or k6

**Scenarios:**

1. **Concurrent Users**
   - Target: 100 concurrent users
   - Duration: 5 minutes
   - Ramp-up: 30 seconds

2. **Message Throughput**
   - Target: 1000 messages/second
   - Duration: 2 minutes

3. **WebSocket Connections**
   - Target: 1000 concurrent connections
   - Duration: 10 minutes

**Artillery Config:**
```yaml
# artillery.yml
config:
  target: "http://localhost:3000"
  phases:
    - duration: 30
      arrivalRate: 5
      name: "Warm up"
    - duration: 300
      arrivalRate: 20
      name: "Sustained load"
  processor: "./test-processor.js"

scenarios:
  - name: "Send messages"
    flow:
      - post:
          url: "/api/auth/login"
          json:
            email: "test@example.com"
            password: "password123"
          capture:
            - json: "$.accessToken"
              as: "token"
      - post:
          url: "/api/channels/{{ channelId }}/messages"
          headers:
            Authorization: "Bearer {{ token }}"
          json:
            content: "Load test message {{ $randomString() }}"
```

---

## Security Testing

### Test Categories

1. **Authentication**
   - JWT expiration
   - Token refresh
   - Invalid tokens
   - Brute force protection

2. **Authorization**
   - Permission checks
   - Role hierarchy
   - Resource ownership

3. **Input Validation**
   - XSS attempts
   - SQL injection
   - Path traversal
   - File upload validation

4. **Rate Limiting**
   - API rate limits
   - Socket event rate limits
   - Login attempt limits

**Example Security Test:**
```typescript
describe('Security Tests', () => {
  describe('XSS Prevention', () => {
    it('should sanitize message content', async () => {
      const xssPayload = '<script>alert("XSS")</script>';
      
      const response = await request(app)
        .post('/api/channels/channel-id/messages')
        .set('Authorization', `Bearer ${token}`)
        .send({ content: xssPayload });

      expect(response.body.content).not.toContain('<script>');
    });
  });

  describe('SQL Injection Prevention', () => {
    it('should prevent SQL injection in login', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: "admin' OR '1'='1",
          password: "password",
        });

      expect(response.status).toBe(401);
    });
  });

  describe('Rate Limiting', () => {
    it('should rate limit login attempts', async () => {
      const requests = Array(10).fill(null).map(() =>
        request(app)
          .post('/api/auth/login')
          .send({
            email: 'test@example.com',
            password: 'wrongpassword',
          })
      );

      const responses = await Promise.all(requests);
      const rateLimited = responses.filter(r => r.status === 429);

      expect(rateLimited.length).toBeGreaterThan(0);
    });
  });
});
```

---

## Test Data Management

### Fixtures

```typescript
// tests/fixtures/users.ts
export const testUsers = {
  admin: {
    email: 'admin@test.com',
    username: 'admin',
    password: 'admin123',
  },
  user1: {
    email: 'user1@test.com',
    username: 'user1',
    password: 'password123',
  },
  user2: {
    email: 'user2@test.com',
    username: 'user2',
    password: 'password123',
  },
};

export const testServers = {
  server1: {
    name: 'Test Server 1',
    icon: null,
  },
};
```

### Factory Functions

```typescript
// tests/factories/user.factory.ts
import { faker } from '@faker-js/faker';
import prisma from '../../config/database';
import { hashPassword } from '../../utils/password';

export async function createUser(overrides = {}) {
  const password = faker.internet.password();
  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email: faker.internet.email(),
      username: faker.internet.userName(),
      passwordHash,
      ...overrides,
    },
  });

  return { ...user, password };
}

export async function createServer(ownerId: string, overrides = {}) {
  return prisma.server.create({
    data: {
      name: faker.company.name(),
      ownerId,
      ...overrides,
    },
  });
}
```

---

## CI/CD Integration

### GitHub Actions Workflow

```yaml
# .github/workflows/test.yml
name: Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

      redis:
        image: redis:7
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 6379:6379

    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run migrations
        run: npx prisma migrate deploy
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test
      
      - name: Run unit tests
        run: npm run test:unit
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test
          REDIS_URL: redis://localhost:6379
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3

  integration-tests:
    runs-on: ubuntu-latest
    needs: unit-tests
    
    # ... similar setup ...
    
    steps:
      # ... similar steps ...
      - name: Run integration tests
        run: npm run test:integration

  e2e-tests:
    runs-on: ubuntu-latest
    needs: integration-tests
    
    steps:
      # ... setup steps ...
      - name: Install Playwright
        run: npx playwright install --with-deps
      
      - name: Start services
        run: |
          npm run build
          npm run start:test &
          npx wait-on http://localhost:3000
      
      - name: Run E2E tests
        run: npm run test:e2e
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

---

## Test Commands

```json
{
  "scripts": {
    "test": "npm run test:unit && npm run test:integration",
    "test:unit": "jest --testPathPattern=\\.test\\.ts$",
    "test:integration": "jest --testPathPattern=\\.integration\\.test\\.ts$",
    "test:e2e": "playwright test",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:load": "artillery run artillery.yml"
  }
}
```

---

## Coverage Requirements

### Minimum Coverage Thresholds

```javascript
// jest.config.js
module.exports = {
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 75,
      lines: 80,
      statements: 80,
    },
    './src/modules/auth/': {
      branches: 90,
      functions: 90,
      lines: 95,
      statements: 95,
    },
  },
};
```

---

## Testing Checklist

### Before Merging PR

- [ ] All unit tests pass
- [ ] All integration tests pass
- [ ] E2E tests pass for affected features
- [ ] Code coverage meets thresholds
- [ ] No security vulnerabilities
- [ ] Performance tests pass (if applicable)
- [ ] Manual testing completed
- [ ] Test data cleaned up

---

**Document Version**: 1.0  
**Last Updated**: 2026-03-21
