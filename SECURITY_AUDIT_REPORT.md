# NEXUS Phase 1 MVP - Security Audit Report

**Date:** 2026-03-21  
**Auditor:** Security Review  
**Scope:** Phase 1 MVP - Authentication, Servers, Channels, Messaging  
**Standards:** OWASP Top 10, CWE Top 25

---

## Executive Summary

This security audit identified **5 CRITICAL** and **4 HIGH** severity vulnerabilities that must be addressed before production deployment. The application has good foundational security practices (bcrypt password hashing, Prisma ORM for SQL injection prevention, Helmet middleware) but critical gaps exist in WebSocket authentication, rate limiting, and token refresh mechanisms.

**Risk Level:** 🔴 **HIGH - NOT PRODUCTION READY**

---

## Critical Findings (MUST FIX BEFORE DEPLOYMENT)

### 🔴 CRITICAL-01: WebSocket Authentication Not Implemented

**File:** `packages/backend/src/server.ts`, `packages/backend/src/config/socket.ts`

**Issue:**  
The `initializeSocketIO()` function with authentication middleware exists in `config/socket.ts` but is **never called**. The actual Socket.IO instance in `server.ts` has NO authentication, allowing anyone to connect and join rooms.

**Current Code (server.ts):**
```typescript
const io = new Server(httpServer, {
  cors: { origin: env.FRONTEND_URL, credentials: true }
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  // NO AUTHENTICATION CHECK
});
```

**Impact:**
- Unauthenticated users can connect to WebSocket
- Can join any channel/server room without authorization
- Can send typing indicators to any channel
- Can receive real-time messages from any channel

**CWE:** CWE-306 (Missing Authentication for Critical Function)  
**OWASP:** A01:2021 - Broken Access Control

**Recommendation:**
```typescript
// server.ts
import { initializeSocketIO } from './config/socket.js';

const httpServer = createServer(app);
const io = initializeSocketIO(httpServer); // Use the authenticated version
app.set('io', io); // Make available to controllers
```

---

### 🔴 CRITICAL-02: Missing Socket Type Import

**File:** `packages/backend/src/config/socket.ts:6`

**Issue:**  
References `Socket` type without importing it, causing TypeScript compilation errors.

**Current Code:**
```typescript
interface AuthenticatedSocket extends Socket {
  userId?: string;
  email?: string;
}
```

**Recommendation:**
```typescript
import { Server as SocketIOServer, Socket } from 'socket.io';
```

---

### 🔴 CRITICAL-03: No Refresh Token Endpoint

**File:** `packages/backend/src/modules/auth/auth.routes.ts`

**Issue:**  
Refresh tokens are generated and returned to clients, but there's no endpoint to use them. When access tokens expire (15 minutes), users must re-authenticate with username/password.

**Impact:**
- Poor user experience (forced re-login every 15 minutes)
- Increased attack surface (more password transmissions)
- Refresh tokens are useless

**CWE:** CWE-287 (Improper Authentication)

**Recommendation:**
Add refresh token endpoint:
```typescript
// auth.routes.ts
router.post('/refresh', refreshToken);

// auth.controller.ts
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

---

### 🔴 CRITICAL-04: Weak JWT Secrets in Environment Files

**File:** `.env`, `packages/backend/.env`

**Issue:**
```
JWT_SECRET="dev-secret-change-in-production-use-crypto-random-bytes"
JWT_REFRESH_SECRET="dev-refresh-secret-change-in-production-use-crypto-random-bytes"
```

**Impact:**
- Predictable secrets could be accidentally deployed to production
- If deployed, attackers can forge JWT tokens
- Complete authentication bypass possible

**CWE:** CWE-798 (Use of Hard-coded Credentials)  
**OWASP:** A02:2021 - Cryptographic Failures

**Recommendation:**
1. Generate strong secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

2. Add validation in `config/env.ts`:
```typescript
JWT_SECRET: z.string().min(32).refine(
  (val) => !val.includes('dev-secret') && !val.includes('change'),
  { message: 'JWT_SECRET must be changed from default value' }
),
```

3. Document in `.env.example` with placeholder

---

### 🔴 CRITICAL-05: No Rate Limiting on Any Endpoint

**File:** `packages/backend/src/app.ts`

**Issue:**  
`express-rate-limit` is installed but never configured. All endpoints are vulnerable to brute force attacks.

**Impact:**
- Login brute force attacks (credential stuffing)
- Registration spam (account creation flood)
- Message spam (DoS via message creation)
- Invite code enumeration

**CWE:** CWE-307 (Improper Restriction of Excessive Authentication Attempts)  
**OWASP:** A07:2021 - Identification and Authentication Failures

**Recommendation:**
```typescript
// middleware/rate-limit.ts
import rateLimit from 'express-rate-limit';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

export const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  standardHeaders: true,
  legacyHeaders: false,
});

// app.ts
import { authLimiter, apiLimiter } from './middleware/rate-limit.js';

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/', apiLimiter);
```

---

## High Severity Findings

### 🟠 HIGH-01: No Request Body Size Limits

**File:** `packages/backend/src/app.ts:21`

**Issue:**
```typescript
app.use(express.json()); // No limit specified
```

**Impact:**
- Large payload DoS attacks
- Memory exhaustion
- Server crash

**CWE:** CWE-770 (Allocation of Resources Without Limits)

**Recommendation:**
```typescript
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
```

---

### 🟠 HIGH-02: Message Update Bypasses Validation

**File:** `packages/backend/src/modules/messages/messages.controller.ts:126-134`

**Issue:**
```typescript
const { content } = req.body;
if (!content || content.trim().length === 0) {
  return res.status(400).json({ error: 'Message content is required' });
}
```

Manual validation instead of using Zod schema. No max length check.

**Impact:**
- Inconsistent validation across endpoints
- Could allow messages > 2000 characters on update
- Database errors or truncation

**Recommendation:**
```typescript
import { updateMessageSchema } from '@nexus/shared';

const data = updateMessageSchema.parse(req.body);
// Then use data.content
```

---

### 🟠 HIGH-03: Pagination Limit Not Validated

**File:** `packages/backend/src/modules/messages/messages.controller.ts:68`

**Issue:**
```typescript
const limit = parseInt(req.query.limit as string) || 50;
```

No maximum limit validation. Attacker can request `?limit=999999999`.

**Impact:**
- Database overload
- Memory exhaustion
- DoS attack vector

**CWE:** CWE-770 (Allocation of Resources Without Limits)

**Recommendation:**
```typescript
const limit = Math.min(
  Math.max(parseInt(req.query.limit as string) || 50, 1),
  100 // Maximum 100 messages per request
);
```

---

### 🟠 HIGH-04: WebSocket Typing Events Not Authorized

**File:** `packages/backend/src/config/socket.ts:114-126`

**Issue:**
```typescript
socket.on('typing:start', (channelId: string) => {
  socket.to(`channel:${channelId}`).emit('typing:start', {
    userId: socket.userId,
    channelId,
  });
});
```

No validation that user has access to the channel before broadcasting.

**Impact:**
- Information disclosure (channel existence)
- Spam typing indicators to any channel
- Privacy violation

**Recommendation:**
```typescript
socket.on('typing:start', async (channelId: string) => {
  // Verify user has access to channel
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
});
```

---

## Medium Severity Findings

### 🟡 MEDIUM-01: No CSRF Protection

**Issue:**  
Application relies solely on CORS for cross-origin protection. No CSRF tokens implemented.

**Impact:**
- Vulnerable to CSRF attacks if user is logged in
- Attacker can perform actions on behalf of authenticated users

**CWE:** CWE-352 (Cross-Site Request Forgery)  
**OWASP:** A01:2021 - Broken Access Control

**Recommendation:**
- Implement CSRF tokens for state-changing operations
- Or use SameSite=Strict cookies with HttpOnly tokens
- Current token-in-body approach requires client-side storage (localStorage), which is XSS-vulnerable

---

### 🟡 MEDIUM-02: Tokens Not Stored in HttpOnly Cookies

**File:** `packages/backend/src/modules/auth/auth.controller.ts`

**Issue:**  
Tokens returned in JSON response body, requiring client-side storage (localStorage/sessionStorage).

**Impact:**
- Vulnerable to XSS token theft
- If XSS vulnerability exists, attacker can steal tokens

**CWE:** CWE-522 (Insufficiently Protected Credentials)

**Recommendation:**
```typescript
res.cookie('accessToken', accessToken, {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 15 * 60 * 1000 // 15 minutes
});

res.cookie('refreshToken', refreshToken, {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
});

res.status(201).json({ user }); // Don't send tokens in body
```

---

### 🟡 MEDIUM-03: Error Handler Logs Stack Traces

**File:** `packages/backend/src/app.ts:42-46`

**Issue:**
```typescript
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack); // Logs full stack trace
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});
```

**Impact:**
- Information disclosure in logs
- Could expose file paths, dependencies, internal logic

**Recommendation:**
```typescript
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', {
    message: err.message,
    status: err.status,
    // Don't log stack in production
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

### 🟡 MEDIUM-04: Direct process.env Usage Bypasses Validation

**File:** `packages/backend/src/config/socket.ts:14`

**Issue:**
```typescript
origin: process.env.FRONTEND_URL || 'http://localhost:5173',
```

Bypasses Zod validation in `config/env.ts`.

**Recommendation:**
```typescript
import { env } from './env.js';
origin: env.FRONTEND_URL,
```

---

## Low Severity Findings

### 🟢 LOW-01: Helmet Using Default Configuration

**File:** `packages/backend/src/app.ts:14`

**Issue:**  
Using `helmet()` with defaults. Should configure CSP explicitly.

**Recommendation:**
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

### 🟢 LOW-02: No Explicit XSS Sanitization

**Issue:**  
Relying on client-side framework (React) to prevent XSS. No server-side sanitization.

**Recommendation:**
- Add DOMPurify or similar on client-side for rich text
- Consider sanitizing message content on server if HTML is allowed
- Current approach is acceptable if only plain text is stored

---

### 🟢 LOW-03: Duplicate Function Definitions

**File:** `packages/backend/src/modules/servers/servers.controller.ts`

**Issue:**  
`getServerById` and `updateServer` functions are defined twice (lines 104-156 and 253-305, 158-220 and 307-369).

**Impact:**
- Code quality issue
- Confusion and potential bugs
- Second definition overwrites first

**Recommendation:**  
Remove duplicate definitions.

---

### 🟢 LOW-04: Password Requirements Could Be Stronger

**File:** `packages/shared/src/validators/auth.ts:10-13`

**Issue:**
```typescript
password: z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters'),
```

No complexity requirements.

**Recommendation:**
```typescript
password: z.string()
  .min(12, 'Password must be at least 12 characters')
  .max(128, 'Password must be at most 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number'),
```

---

## Positive Security Findings ✅

1. **bcrypt Password Hashing** - Using 12 rounds (good balance of security and performance)
2. **Prisma ORM** - All database queries parameterized, preventing SQL injection
3. **Zod Validation** - Input validation on most endpoints
4. **JWT Expiration** - Short-lived access tokens (15 minutes)
5. **Helmet Middleware** - Basic security headers enabled
6. **CORS Configuration** - Properly configured for single origin
7. **Authorization Checks** - Most endpoints verify user membership/permissions
8. **Graceful Shutdown** - Proper cleanup of database and Redis connections
9. **Environment Validation** - Zod schema for environment variables
10. **No Raw SQL** - No `$queryRaw` or `$executeRaw` usage found

---

## Dependency Security

**Status:** ⚠️ Unable to run `npm audit` (no package-lock.json in backend)

**Installed Security Packages:**
- bcrypt@5.1.1
- helmet@7.2.0
- express-rate-limit@7.5.1 (installed but not used)
- jsonwebtoken@9.0.3

**Recommendation:**  
Run `npm audit` or `pnpm audit` to check for known vulnerabilities in dependencies.

---

## Summary of Required Fixes

### Before Production Deployment (CRITICAL):
1. ✅ Implement WebSocket authentication (use `initializeSocketIO`)
2. ✅ Fix Socket type import
3. ✅ Add refresh token endpoint
4. ✅ Generate strong JWT secrets and add validation
5. ✅ Implement rate limiting on all endpoints

### Before Production Deployment (HIGH):
6. ✅ Add request body size limits
7. ✅ Fix message update validation
8. ✅ Add pagination limit validation
9. ✅ Add authorization to typing events

### Recommended (MEDIUM):
10. Consider CSRF protection or HttpOnly cookies
11. Move tokens to HttpOnly cookies
12. Improve error handling (don't leak stack traces)
13. Fix direct process.env usage

### Nice to Have (LOW):
14. Configure Helmet CSP explicitly
15. Remove duplicate function definitions
16. Strengthen password requirements

---

## Testing Recommendations

1. **Penetration Testing** - Hire security firm for external audit
2. **Automated Scanning** - Use OWASP ZAP or Burp Suite
3. **Dependency Scanning** - Set up Snyk or Dependabot
4. **Code Analysis** - Use SonarQube or similar SAST tool
5. **Load Testing** - Test rate limiting and DoS protection

---

## Compliance Notes

- **GDPR**: Ensure user data deletion is implemented
- **CCPA**: Provide data export functionality
- **SOC 2**: Implement audit logging for security events
- **PCI DSS**: Not applicable (no payment processing)

---

**Report End**

---

## Dependency Vulnerabilities (Updated)

**Audit Date:** 2026-03-21  
**Tool:** pnpm audit

### Found Vulnerabilities

#### 🟠 MODERATE: esbuild CORS Vulnerability (Frontend Only)
- **Package:** esbuild@0.21.5 (via vite in frontend)
- **CVE:** None assigned
- **Advisory:** GHSA-67mh-4wv8-2f99
- **Impact:** Development server allows any website to read files via CORS misconfiguration
- **Severity:** Moderate (CVSS 5.3)
- **Affected:** Frontend development only
- **Fix:** Upgrade to esbuild >= 0.25.0
- **Risk Assessment:** LOW - Only affects local development, not production builds

#### 🟠 HIGH: node-tar Path Traversal Vulnerabilities (Backend Dependency)
- **Package:** tar@6.2.1 (via bcrypt > @mapbox/node-pre-gyp)
- **CVEs:** CVE-2026-24842, CVE-2026-23745
- **Advisories:** GHSA-34x7-hfp2-rc4v, GHSA-8qq5-rm4j-mr97
- **Impact:** 
  - Hardlink path traversal allowing arbitrary file creation/overwrite
  - Symlink poisoning via insufficient path sanitization
- **Severity:** High (CVSS 8.2)
- **Affected:** Backend (transitive dependency through bcrypt)
- **Fix:** Upgrade to tar >= 7.5.7
- **Risk Assessment:** MEDIUM - bcrypt uses tar only during installation, not at runtime

### Remediation Steps

```bash
# Update frontend dependencies
cd packages/frontend
pnpm update vite

# Update backend dependencies
cd packages/backend
pnpm update bcrypt

# Verify fixes
pnpm audit
```

### Additional Notes

1. **esbuild vulnerability** only affects the development server and does not impact production builds. The vulnerability allows malicious websites to read files from the local development server, but this is not exploitable in production.

2. **tar vulnerabilities** are in a transitive dependency used only during bcrypt's native module installation. The tar package is not used at runtime, significantly reducing the attack surface. However, it's still recommended to update to eliminate the vulnerability from the dependency tree.

3. **bcrypt native compilation:** The tar vulnerability exists in the build toolchain, not in the runtime code. Unless an attacker can compromise the build/installation process, this vulnerability cannot be exploited in a running application.

### Priority

- **esbuild:** Low priority (dev-only issue)
- **tar:** Medium priority (installation-time only, but should be fixed)

Both should be addressed but are not blocking for production deployment if the CRITICAL and HIGH application-level vulnerabilities are fixed first.

