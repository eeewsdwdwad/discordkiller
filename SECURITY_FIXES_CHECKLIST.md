# NEXUS Security Fixes - Action Checklist

**Priority:** Address CRITICAL and HIGH issues before any production deployment.

---

## 🔴 CRITICAL FIXES (DO FIRST)

### [ ] 1. Fix WebSocket Authentication
**File:** `packages/backend/src/server.ts`

Replace the current Socket.IO initialization with:

```typescript
import { initializeSocketIO } from './config/socket.js';

const httpServer = createServer(app);
const io = initializeSocketIO(httpServer); // Use authenticated version
app.set('io', io); // Make available to controllers
```

**Test:** Try connecting without a token - should be rejected.

---

### [ ] 2. Fix Socket Type Import
**File:** `packages/backend/src/config/socket.ts`

Change line 1 to:
```typescript
import { Server as SocketIOServer, Socket } from 'socket.io';
```

**Test:** TypeScript compilation should succeed.

---

### [ ] 3. Add Refresh Token Endpoint
**Files:** 
- `packages/backend/src/modules/auth/auth.routes.ts`
- `packages/backend/src/modules/auth/auth.controller.ts`

Add to routes:
```typescript
router.post('/refresh', refreshToken);
```

Add to controller:
```typescript
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token required' });
    }
    
    const payload = verifyRefreshToken(refreshToken);
    const accessToken = generateAccessToken({ 
      userId: payload.userId, 
      email: payload.email 
    });
    
    res.json({ accessToken });
  } catch (error) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
};
```

**Test:** 
1. Login to get refresh token
2. Wait for access token to expire
3. Call `/api/auth/refresh` with refresh token
4. Should receive new access token

---

### [ ] 4. Generate Strong JWT Secrets
**Files:** `.env`, `packages/backend/.env`

Generate new secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Update both `.env` files with generated values.

Add validation to `packages/backend/src/config/env.ts`:
```typescript
JWT_SECRET: z.string().min(32).refine(
  (val) => !val.includes('dev-secret') && !val.includes('change'),
  { message: 'JWT_SECRET must be changed from default value' }
),
JWT_REFRESH_SECRET: z.string().min(32).refine(
  (val) => !val.includes('dev-secret') && !val.includes('change'),
  { message: 'JWT_REFRESH_SECRET must be changed from default value' }
),
```

**Test:** Server should fail to start with default secrets.

---

### [ ] 5. Implement Rate Limiting
**Files:**
- Create `packages/backend/src/middleware/rate-limit.ts`
- Update `packages/backend/src/app.ts`

Create rate-limit.ts:
```typescript
import rateLimit from 'express-rate-limit';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: 'Too many attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

export const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
```

Update app.ts (before route definitions):
```typescript
import { authLimiter, apiLimiter } from './middleware/rate-limit.js';

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/', apiLimiter);
```

**Test:** 
1. Make 6 login attempts in 15 minutes - 6th should be blocked
2. Make 101 API requests in 1 minute - 101st should be blocked

---

## 🟠 HIGH PRIORITY FIXES

### [ ] 6. Add Request Body Size Limits
**File:** `packages/backend/src/app.ts`

Change:
```typescript
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
```

**Test:** Send request with body > 10MB - should be rejected.

---

### [ ] 7. Fix Message Update Validation
**File:** `packages/backend/src/modules/messages/messages.controller.ts`

Replace manual validation (lines 132-134) with:
```typescript
import { updateMessageSchema } from '@nexus/shared';

const data = updateMessageSchema.parse(req.body);
// Use data.content instead of req.body.content
```

**Test:** Try updating message with 2001+ characters - should be rejected.

---

### [ ] 8. Add Pagination Limit Validation
**File:** `packages/backend/src/modules/messages/messages.controller.ts`

Change line 68:
```typescript
const limit = Math.min(
  Math.max(parseInt(req.query.limit as string) || 50, 1),
  100
);
```

**Test:** Request `?limit=999999` - should return max 100 messages.

---

### [ ] 9. Add Authorization to Typing Events
**File:** `packages/backend/src/config/socket.ts`

Replace typing event handlers (lines 114-126) with:
```typescript
socket.on('typing:start', async (channelId: string) => {
  try {
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        server: {
          include: {
            members: { where: { userId: socket.userId } }
          }
        }
      }
    });
    
    if (channel && channel.server.members.length > 0) {
      socket.to(`channel:${channelId}`).emit('typing:start', {
        userId: socket.userId,
        channelId,
      });
    }
  } catch (error) {
    console.error('Typing start error:', error);
  }
});

socket.on('typing:stop', async (channelId: string) => {
  try {
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        server: {
          include: {
            members: { where: { userId: socket.userId } }
          }
        }
      }
    });
    
    if (channel && channel.server.members.length > 0) {
      socket.to(`channel:${channelId}`).emit('typing:stop', {
        userId: socket.userId,
        channelId,
      });
    }
  } catch (error) {
    console.error('Typing stop error:', error);
  }
});
```

**Test:** Try sending typing event to channel you're not a member of - should be ignored.

---

## 🟡 MEDIUM PRIORITY FIXES

### [ ] 10. Improve Error Handling
**File:** `packages/backend/src/app.ts`

Replace error handler (lines 42-46):
```typescript
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', {
    message: err.message,
    status: err.status,
    ...(env.NODE_ENV === 'development' && { stack: err.stack })
  });
  
  res.status(err.status || 500).json({
    error: env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message
  });
});
```

---

### [ ] 11. Fix Direct process.env Usage
**File:** `packages/backend/src/config/socket.ts`

Change line 14:
```typescript
import { env } from './env.js';
// ...
origin: env.FRONTEND_URL,
```

---

### [ ] 12. Consider HttpOnly Cookies for Tokens
**File:** `packages/backend/src/modules/auth/auth.controller.ts`

This is a larger architectural change. Consider for Phase 2.

---

## 🟢 LOW PRIORITY FIXES

### [ ] 13. Configure Helmet CSP
**File:** `packages/backend/src/app.ts`

Replace `app.use(helmet());` with:
```typescript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

---

### [ ] 14. Remove Duplicate Functions
**File:** `packages/backend/src/modules/servers/servers.controller.ts`

Delete duplicate definitions of `getServerById` and `updateServer` (lines 253-400).

---

### [ ] 15. Strengthen Password Requirements
**File:** `packages/shared/src/validators/auth.ts`

Update password validation:
```typescript
password: z.string()
  .min(12, 'Password must be at least 12 characters')
  .max(128, 'Password must be at most 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number'),
```

---

## Testing Checklist

After implementing fixes, test:

- [ ] Authentication flow (register, login, refresh)
- [ ] WebSocket connection with/without token
- [ ] Rate limiting on login endpoint
- [ ] Rate limiting on API endpoints
- [ ] Message creation with 2000+ characters
- [ ] Message update with 2000+ characters
- [ ] Pagination with large limit values
- [ ] Typing indicators in unauthorized channels
- [ ] Large request body (>10MB)
- [ ] Server startup with default JWT secrets (should fail)

---

## Deployment Checklist

Before deploying to production:

- [ ] All CRITICAL fixes implemented
- [ ] All HIGH priority fixes implemented
- [ ] Strong JWT secrets generated and set
- [ ] Environment variables validated
- [ ] Rate limiting tested
- [ ] WebSocket authentication tested
- [ ] Run `pnpm audit` and fix vulnerabilities
- [ ] Enable HTTPS/TLS
- [ ] Configure firewall rules
- [ ] Set up monitoring and alerting
- [ ] Review logs for sensitive data
- [ ] Backup database
- [ ] Document incident response plan

---

## Estimated Time

- **CRITICAL fixes:** 4-6 hours
- **HIGH priority fixes:** 2-3 hours
- **MEDIUM priority fixes:** 1-2 hours
- **LOW priority fixes:** 1-2 hours
- **Testing:** 2-4 hours

**Total:** 10-17 hours

---

## Questions?

Refer to the full security audit report: `SECURITY_AUDIT_REPORT.md`
