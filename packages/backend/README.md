# Backend - Structured Logging

This backend uses Winston for structured logging with the following features:

## Features

- **Multiple log levels**: error, warn, info, debug
- **Request correlation IDs**: Track requests across the system
- **Contextual metadata**: All logs include relevant context
- **File rotation**: Daily log files with automatic cleanup
- **Environment-based configuration**: Different log levels per environment

## Log Levels

Set via `LOG_LEVEL` environment variable (default: `info`):
- `error`: Only errors
- `warn`: Warnings and errors
- `info`: General information (default)
- `debug`: Detailed debugging information

## Log Files

Logs are written to the `logs/` directory:
- `app-YYYY-MM-DD.log`: All logs (retained for 14 days)
- `error-YYYY-MM-DD.log`: Error logs only (retained for 30 days)

## Usage

```typescript
import { logger } from './utils/logger.js';

// Simple log
logger.info('Server started');

// Log with metadata
logger.error('Failed to process request', {
  error,
  correlationId: req.correlationId,
  userId: req.user?.userId,
});
```

## Correlation IDs

Every HTTP request automatically gets a correlation ID that can be used to track the request through the system. Access it via `req.correlationId`.
