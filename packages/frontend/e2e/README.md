# E2E Testing with Playwright

This directory contains end-to-end tests for the NEXUS frontend application using Playwright.

## Setup

### Install Dependencies

```bash
pnpm install
```

### Install Playwright Browsers

```bash
cd packages/frontend
npx playwright install
```

Or install with system dependencies:

```bash
npx playwright install --with-deps
```

## Running Tests

### Run all E2E tests

```bash
pnpm test:e2e
```

### Run tests in UI mode (interactive)

```bash
pnpm test:e2e:ui
```

### Run tests in headed mode (see browser)

```bash
pnpm test:e2e:headed
```

### Run tests in debug mode

```bash
pnpm test:e2e:debug
```

### Run specific test file

```bash
npx playwright test auth.spec.ts
```

### Run tests in specific browser

```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

### View test report

```bash
pnpm test:e2e:report
```

## Test Structure

```
e2e/
├── helpers/
│   ├── auth.helpers.ts       # Authentication helper functions
│   ├── server.helpers.ts     # Server management helpers
│   ├── channel.helpers.ts    # Channel management helpers
│   ├── message.helpers.ts    # Messaging helpers
│   └── index.ts              # Export all helpers
├── auth.spec.ts              # Authentication flow tests
├── servers.spec.ts           # Server management tests
├── channels.spec.ts          # Channel management tests
├── messaging.spec.ts         # Messaging tests
├── voice.spec.ts             # Voice channel tests
├── settings.spec.ts          # User settings tests
├── visual.spec.ts            # Visual regression tests
└── integration.spec.ts       # End-to-end integration tests
```

## Test Coverage

### Authentication Tests (`auth.spec.ts`)
- User registration
- User login
- User logout
- Session persistence
- Error handling for invalid credentials
- Protected route access

### Server Management Tests (`servers.spec.ts`)
- Create server
- Select server
- Switch between servers
- Server settings
- Member list display

### Channel Management Tests (`channels.spec.ts`)
- Create text channels
- Create voice channels
- Switch between channels
- Channel type icons
- Channel isolation per server

### Messaging Tests (`messaging.spec.ts`)
- Send text messages
- Send multiple messages
- Message ordering
- Special characters and emojis
- Long messages

### Voice Channel Tests (`voice.spec.ts`)
- Voice channel display
- Voice channel controls
- Differentiation from text channels

### Settings Tests (`settings.spec.ts`)
- Access user settings
- Display profile information
- Theme consistency
- Responsive layout

### Visual Regression Tests (`visual.spec.ts`)
- Login page snapshots
- Register page snapshots
- Chat interface snapshots
- Responsive design testing
- Theme consistency

### Integration Tests (`integration.spec.ts`)
- Complete user journeys
- Multi-server workflows
- Session persistence
- Rapid message sending
- Error recovery

## Helper Functions

### Authentication Helpers
- `registerUser(page, email, username, password)` - Register a new user
- `loginUser(page, email, password)` - Login existing user
- `logoutUser(page)` - Logout current user
- `generateTestEmail()` - Generate unique test email
- `generateTestUsername()` - Generate unique test username

### Server Helpers
- `createServer(page, serverName)` - Create a new server
- `selectServer(page, serverName)` - Select a server
- `deleteServer(page, serverName)` - Delete a server
- `leaveServer(page, serverName)` - Leave a server
- `generateServerName()` - Generate unique server name

### Channel Helpers
- `createChannel(page, channelName, type)` - Create a channel
- `selectChannel(page, channelName)` - Select a channel
- `deleteChannel(page, channelName)` - Delete a channel
- `generateChannelName()` - Generate unique channel name

### Message Helpers
- `sendMessage(page, content)` - Send a message
- `editMessage(page, originalContent, newContent)` - Edit a message
- `deleteMessage(page, content)` - Delete a message
- `reactToMessage(page, content, emoji)` - React to a message
- `verifyMessageExists(page, content)` - Verify message exists
- `verifyMessageNotExists(page, content)` - Verify message doesn't exist

## Configuration

The Playwright configuration is in `playwright.config.ts`:

- **Base URL**: `http://localhost:5173`
- **Browsers**: Chromium, Firefox, WebKit
- **Retries**: 2 in CI, 0 locally
- **Screenshots**: On failure only
- **Videos**: Retained on failure
- **Traces**: On first retry

## CI/CD Integration

E2E tests run automatically on:
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop` branches

See `.github/workflows/e2e.yml` for the CI configuration.

### CI Artifacts

When tests run in CI, the following artifacts are uploaded:
- Playwright HTML report
- Test results
- Screenshots (on failure)
- Videos (on failure)

## Best Practices

1. **Use helper functions** - Reuse common operations via helpers
2. **Generate unique data** - Use generator functions for test data
3. **Wait for state** - Use `waitForLoadState` and `waitForTimeout` appropriately
4. **Isolate tests** - Each test should be independent
5. **Clean up** - Tests create their own data and don't rely on existing state
6. **Descriptive names** - Test names should clearly describe what they test
7. **Visual regression** - Update snapshots when UI intentionally changes

## Debugging Tests

### Debug a specific test

```bash
npx playwright test auth.spec.ts --debug
```

### Run with browser visible

```bash
npx playwright test --headed --slowmo=1000
```

### Generate test code

```bash
npx playwright codegen http://localhost:5173
```

### View trace

```bash
npx playwright show-trace trace.zip
```

## Updating Visual Snapshots

When UI changes are intentional, update snapshots:

```bash
npx playwright test --update-snapshots
```

Or for specific tests:

```bash
npx playwright test visual.spec.ts --update-snapshots
```

## Troubleshooting

### Tests fail with "Target closed"
- Ensure backend server is running
- Check if frontend dev server is accessible
- Verify database is properly configured

### Tests timeout
- Increase timeout in `playwright.config.ts`
- Check network connectivity
- Ensure services are running

### Visual regression failures
- Review screenshot diffs in the HTML report
- Update snapshots if changes are intentional
- Check for font rendering differences across platforms

## Requirements

- Node.js 20+ LTS
- pnpm 8+
- Backend server running on port 3000
- Frontend dev server running on port 5173
- PostgreSQL database (for backend)
