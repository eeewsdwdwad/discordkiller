# NEXUS Troubleshooting Guide

Common issues and solutions for NEXUS development and deployment.

---

## 🔍 Quick Diagnostics

### Health Check Commands

```bash
# Check if services are running
docker-compose ps

# Check backend health
curl http://localhost:3000/health

# Check database connection
docker-compose exec postgres pg_isready -U nexus

# Check Redis connection
docker-compose exec redis redis-cli ping

# View backend logs
docker-compose logs -f backend

# View all logs
docker-compose logs -f
```

---

## 🚨 Installation & Setup Issues

### Issue: `pnpm install` fails

**Symptoms:**
- Installation errors
- Missing dependencies
- Version conflicts

**Solutions:**

1. **Clear cache and reinstall:**
```bash
rm -rf node_modules packages/*/node_modules
rm pnpm-lock.yaml
pnpm install
```

2. **Check Node.js version:**
```bash
node --version  # Should be 20.x or higher
```

3. **Update pnpm:**
```bash
npm install -g pnpm@latest
```

4. **Check disk space:**
```bash
df -h
```

---

### Issue: Docker services won't start

**Symptoms:**
- `docker-compose up` fails
- Services exit immediately
- Port binding errors

**Solutions:**

1. **Check if ports are already in use:**
```bash
# Check port 5432 (PostgreSQL)
lsof -i :5432
# Check port 6379 (Redis)
lsof -i :6379
# Check port 3000 (Backend)
lsof -i :3000
# Check port 5173 (Frontend)
lsof -i :5173
```

2. **Kill processes using the ports:**
```bash
# Kill process on port 5432
kill -9 $(lsof -t -i:5432)
```

3. **Remove old containers and volumes:**
```bash
docker-compose down -v
docker-compose up -d
```

4. **Check Docker daemon:**
```bash
docker info
sudo systemctl status docker
```

5. **Rebuild containers:**
```bash
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

---

### Issue: Prisma Client not generated

**Symptoms:**
- `Cannot find module '@prisma/client'`
- TypeScript errors about Prisma types

**Solutions:**

```bash
cd packages/backend
pnpm prisma:generate

# If that doesn't work, try:
rm -rf node_modules/.prisma
pnpm prisma:generate
```

---

### Issue: Database migrations fail

**Symptoms:**
- Migration errors
- Schema out of sync
- Connection errors

**Solutions:**

1. **Check database connection:**
```bash
# Test connection
docker-compose exec postgres psql -U nexus -d nexus -c "SELECT 1;"
```

2. **Reset database (WARNING: deletes all data):**
```bash
cd packages/backend
pnpm prisma migrate reset
```

3. **Apply migrations manually:**
```bash
pnpm prisma migrate deploy
```

4. **Check migration status:**
```bash
pnpm prisma migrate status
```

5. **Resolve failed migrations:**
```bash
# Mark migration as rolled back
pnpm prisma migrate resolve --rolled-back <migration-name>

# Mark migration as applied
pnpm prisma migrate resolve --applied <migration-name>
```

---

## 🔌 Connection Issues

### Issue: Cannot connect to backend API

**Symptoms:**
- Frontend shows connection errors
- API requests fail
- CORS errors

**Solutions:**

1. **Check backend is running:**
```bash
curl http://localhost:3000/health
```

2. **Check CORS configuration:**
```bash
# In packages/backend/.env
FRONTEND_URL="http://localhost:5173"
```

3. **Check firewall:**
```bash
sudo ufw status
sudo ufw allow 3000/tcp
```

4. **Check backend logs:**
```bash
docker-compose logs backend
# Or if running locally:
cd packages/backend
pnpm dev
```

5. **Verify environment variables:**
```bash
cd packages/backend
cat .env
```

---

### Issue: WebSocket connection fails

**Symptoms:**
- Real-time features don't work
- "WebSocket connection failed" errors
- Messages don't appear in real-time

**Solutions:**

1. **Check Socket.IO connection:**
```javascript
// In browser console
socket.connected  // Should be true
```

2. **Check backend WebSocket endpoint:**
```bash
# Should respond with Socket.IO handshake
curl http://localhost:3000/socket.io/
```

3. **Check for proxy issues:**
- Ensure proxy/load balancer supports WebSocket
- Check for WebSocket upgrade headers

4. **Check authentication:**
```javascript
// Verify token is being sent
socket.io.opts.auth.token
```

5. **Check CORS for WebSocket:**
```typescript
// In backend socket config
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    credentials: true
  }
});
```

---

### Issue: Database connection pool exhausted

**Symptoms:**
- "Too many connections" errors
- Slow database queries
- Timeouts

**Solutions:**

1. **Check active connections:**
```sql
SELECT count(*) FROM pg_stat_activity;
```

2. **Increase connection limit:**
```bash
# In DATABASE_URL
postgresql://user:pass@host:5432/db?connection_limit=20
```

3. **Close idle connections:**
```sql
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE state = 'idle'
AND state_change < current_timestamp - INTERVAL '5 minutes';
```

4. **Restart application:**
```bash
docker-compose restart backend
```

---

## 🔐 Authentication Issues

### Issue: JWT token expired

**Symptoms:**
- "Token expired" errors
- Automatic logout
- 401 Unauthorized responses

**Solutions:**

1. **Refresh token automatically:**
- Frontend should handle token refresh
- Check refresh token implementation

2. **Check token expiration settings:**
```bash
# In .env
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
```

3. **Clear localStorage and login again:**
```javascript
// In browser console
localStorage.clear();
// Then login again
```

---

### Issue: Password hash verification fails

**Symptoms:**
- Cannot login with correct password
- "Invalid credentials" errors

**Solutions:**

1. **Check bcrypt rounds:**
```typescript
// Should be 12 rounds
const hash = await bcrypt.hash(password, 12);
```

2. **Reset password:**
```bash
# In Prisma Studio or database
# Update passwordHash with new bcrypt hash
```

3. **Check password validation:**
```typescript
// Ensure password is being validated correctly
const isValid = await bcrypt.compare(password, user.passwordHash);
```

---

## 💬 Messaging Issues

### Issue: Messages not appearing

**Symptoms:**
- Sent messages don't show up
- Messages appear for sender but not others
- Delayed message delivery

**Solutions:**

1. **Check WebSocket connection:**
```javascript
// In browser console
socket.connected  // Should be true
```

2. **Check channel membership:**
```javascript
// Verify user joined the channel
socket.emit('channel:join', { channelId: 'xxx' });
```

3. **Check message validation:**
- Ensure message content is not empty
- Check message length (max 2000 chars)

4. **Check database:**
```sql
SELECT * FROM messages WHERE channel_id = 'xxx' ORDER BY created_at DESC LIMIT 10;
```

5. **Check backend logs:**
```bash
docker-compose logs backend | grep message
```

---

### Issue: Typing indicators not working

**Symptoms:**
- Typing status not showing
- Delayed typing indicators

**Solutions:**

1. **Check throttling:**
- Typing events are throttled to prevent spam
- Wait 3 seconds between events

2. **Check WebSocket events:**
```javascript
// Emit typing event
socket.emit('typing:start', { channelId: 'xxx' });
```

3. **Check event listeners:**
```javascript
// Listen for typing events
socket.on('typing:user_typing', (data) => {
  console.log('User typing:', data);
});
```

---

## 🎤 Voice Channel Issues

### Issue: Cannot join voice channel

**Symptoms:**
- "Failed to join voice channel" error
- Microphone permission denied
- No audio

**Solutions:**

1. **Check browser permissions:**
```javascript
// Request microphone permission
navigator.mediaDevices.getUserMedia({ audio: true })
  .then(stream => console.log('Permission granted'))
  .catch(err => console.error('Permission denied:', err));
```

2. **Check HTTPS:**
- WebRTC requires HTTPS in production
- Use `localhost` for development

3. **Check WebRTC support:**
```javascript
// In browser console
!!navigator.mediaDevices  // Should be true
```

4. **Check firewall/NAT:**
- Ensure UDP ports are open
- Configure TURN server for NAT traversal

---

### Issue: No audio in voice channel

**Symptoms:**
- Connected but can't hear others
- Others can't hear you

**Solutions:**

1. **Check audio devices:**
```javascript
// List audio devices
navigator.mediaDevices.enumerateDevices()
  .then(devices => console.log(devices.filter(d => d.kind === 'audioinput')));
```

2. **Check mute status:**
- Ensure microphone is not muted
- Check system audio settings

3. **Check audio output:**
- Verify correct output device selected
- Check volume levels

4. **Test microphone:**
```javascript
// Test audio input
const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
const audioContext = new AudioContext();
const source = audioContext.createMediaStreamSource(stream);
const analyser = audioContext.createAnalyser();
source.connect(analyser);
// Check if audio levels are changing
```

---

## 🌐 Browser Profile Issues

### Issue: Profile fingerprint not applying

**Symptoms:**
- Fingerprint detection shows real values
- Canvas fingerprint not working
- WebGL not spoofed

**Solutions:**

1. **Check browser compatibility:**
- Some fingerprint features require specific browsers
- Chrome/Chromium recommended

2. **Verify fingerprint settings:**
```typescript
// Check fingerprint configuration
const profile = await prisma.profile.findUnique({
  where: { id: profileId },
  include: { fingerprint: true }
});
console.log(profile.fingerprint);
```

3. **Test fingerprint:**
```javascript
// In browser console
console.log({
  userAgent: navigator.userAgent,
  platform: navigator.platform,
  hardwareConcurrency: navigator.hardwareConcurrency,
  deviceMemory: navigator.deviceMemory
});
```

4. **Check browser extensions:**
- Disable conflicting extensions
- Ensure fingerprint extension is loaded

---

### Issue: Cookies not persisting

**Symptoms:**
- Cookies lost after profile restart
- Login state not saved

**Solutions:**

1. **Check cookie storage:**
```sql
SELECT * FROM cookies WHERE profile_id = 'xxx';
```

2. **Verify cookie import:**
```typescript
// Check cookie format
const cookies = await prisma.cookie.findMany({
  where: { profileId: 'xxx' }
});
console.log(cookies);
```

3. **Check cookie domain:**
- Ensure domain matches website
- Check for leading dot (`.example.com`)

---

## 🔧 Performance Issues

### Issue: Slow database queries

**Symptoms:**
- API responses are slow
- Database timeouts
- High CPU usage

**Solutions:**

1. **Check query performance:**
```sql
-- Enable query logging
ALTER DATABASE nexus SET log_statement = 'all';

-- View slow queries
SELECT query, calls, total_time, mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

2. **Add missing indexes:**
```sql
-- Check missing indexes
SELECT schemaname, tablename, attname
FROM pg_stats
WHERE schemaname = 'public'
AND n_distinct > 100
AND correlation < 0.1;
```

3. **Optimize Prisma queries:**
```typescript
// Use select to limit fields
const users = await prisma.user.findMany({
  select: { id: true, username: true, avatar: true }
});

// Use pagination
const messages = await prisma.message.findMany({
  take: 50,
  skip: page * 50
});
```

4. **Enable connection pooling:**
```bash
# In DATABASE_URL
postgresql://user:pass@host:5432/db?connection_limit=10&pool_timeout=20
```

---

### Issue: High memory usage

**Symptoms:**
- Application crashes
- Out of memory errors
- Slow performance

**Solutions:**

1. **Check memory usage:**
```bash
# Docker containers
docker stats

# Node.js process
node --max-old-space-size=4096 dist/server.js
```

2. **Check for memory leaks:**
```javascript
// Monitor heap usage
setInterval(() => {
  const used = process.memoryUsage();
  console.log('Memory:', Math.round(used.heapUsed / 1024 / 1024), 'MB');
}, 5000);
```

3. **Optimize WebSocket connections:**
- Implement connection limits
- Clean up disconnected sockets
- Use Redis adapter for scaling

4. **Implement caching:**
```typescript
// Cache frequently accessed data
const cached = await redis.get(`user:${userId}`);
if (cached) return JSON.parse(cached);
```

---

### Issue: Frontend bundle too large

**Symptoms:**
- Slow initial load
- Large JavaScript files
- Poor Lighthouse scores

**Solutions:**

1. **Analyze bundle:**
```bash
cd packages/frontend
pnpm build
pnpm vite-bundle-visualizer
```

2. **Implement code splitting:**
```typescript
// Lazy load routes
const Dashboard = lazy(() => import('./pages/Dashboard'));
```

3. **Optimize images:**
- Use WebP format
- Implement lazy loading
- Use appropriate sizes

4. **Remove unused dependencies:**
```bash
pnpm dlx depcheck
```

---

## 🐛 Development Issues

### Issue: Hot reload not working

**Symptoms:**
- Changes don't reflect in browser
- Need to manually refresh
- Vite HMR errors

**Solutions:**

1. **Check Vite configuration:**
```typescript
// vite.config.ts
export default defineConfig({
  server: {
    watch: {
      usePolling: true  // For Docker/WSL
    }
  }
});
```

2. **Restart dev server:**
```bash
# Kill and restart
pkill -f "vite"
pnpm dev
```

3. **Clear browser cache:**
- Hard refresh: Ctrl+Shift+R (Windows/Linux) or Cmd+Shift+R (Mac)

---

### Issue: TypeScript errors

**Symptoms:**
- Type errors in IDE
- Build fails with type errors

**Solutions:**

1. **Regenerate types:**
```bash
# Regenerate Prisma types
cd packages/backend
pnpm prisma:generate

# Check TypeScript
pnpm type-check
```

2. **Clear TypeScript cache:**
```bash
rm -rf node_modules/.cache
rm -rf packages/*/node_modules/.cache
```

3. **Update TypeScript:**
```bash
pnpm add -D typescript@latest
```

---

### Issue: Tests failing

**Symptoms:**
- Jest tests fail
- Timeout errors
- Module not found errors

**Solutions:**

1. **Check test environment:**
```bash
# Run tests with verbose output
pnpm test --verbose

# Run specific test
pnpm test path/to/test.test.ts
```

2. **Clear Jest cache:**
```bash
pnpm jest --clearCache
```

3. **Check test database:**
```bash
# Use separate test database
DATABASE_URL="postgresql://nexus:nexus@localhost:5432/nexus_test"
```

4. **Mock external dependencies:**
```typescript
jest.mock('./external-service');
```

---

## 🚀 Production Issues

### Issue: Application crashes in production

**Symptoms:**
- Server stops responding
- 502 Bad Gateway errors
- PM2 shows crashed status

**Solutions:**

1. **Check logs:**
```bash
pm2 logs nexus-backend --lines 100
```

2. **Check error tracking:**
- Review Sentry/error tracking service
- Look for uncaught exceptions

3. **Increase memory limit:**
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'nexus-backend',
    script: 'dist/server.js',
    node_args: '--max-old-space-size=4096'
  }]
};
```

4. **Restart application:**
```bash
pm2 restart nexus-backend
```

---

### Issue: SSL certificate errors

**Symptoms:**
- "Certificate expired" errors
- "Not secure" warning in browser
- HTTPS not working

**Solutions:**

1. **Check certificate expiration:**
```bash
sudo certbot certificates
```

2. **Renew certificate:**
```bash
sudo certbot renew
sudo systemctl reload nginx
```

3. **Test auto-renewal:**
```bash
sudo certbot renew --dry-run
```

4. **Check Nginx configuration:**
```bash
sudo nginx -t
```

---

### Issue: Database backup fails

**Symptoms:**
- Backup script errors
- Incomplete backups
- Disk space issues

**Solutions:**

1. **Check disk space:**
```bash
df -h
```

2. **Manual backup:**
```bash
pg_dump -U nexus -d nexus -F c -f backup-$(date +%Y%m%d).dump
```

3. **Verify backup:**
```bash
pg_restore --list backup-20260321.dump
```

4. **Set up automated backups:**
```bash
# Add to crontab
0 2 * * * /usr/local/bin/backup-nexus.sh
```

---

## 📞 Getting Help

### Before Asking for Help

1. **Check logs:**
   - Backend: `docker-compose logs backend`
   - Frontend: Browser console (F12)
   - Database: `docker-compose logs postgres`

2. **Search existing issues:**
   - GitHub Issues
   - Documentation
   - Stack Overflow

3. **Gather information:**
   - Error messages
   - Steps to reproduce
   - Environment details (OS, Node version, etc.)
   - Relevant configuration

### Where to Get Help

- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: Questions and community support
- **Documentation**: Check all docs in the repository
- **Stack Overflow**: Tag with `nexus` and relevant technologies

### Creating a Good Bug Report

Include:
1. **Description**: Clear description of the issue
2. **Steps to reproduce**: Exact steps to trigger the bug
3. **Expected behavior**: What should happen
4. **Actual behavior**: What actually happens
5. **Environment**:
   - OS and version
   - Node.js version
   - pnpm version
   - Browser (if frontend issue)
6. **Logs**: Relevant error messages and logs
7. **Screenshots**: If applicable

---

## 🔍 Diagnostic Commands Reference

```bash
# System
node --version
pnpm --version
docker --version
docker-compose --version

# Services
docker-compose ps
docker-compose logs -f
docker stats

# Database
docker-compose exec postgres psql -U nexus -d nexus
docker-compose exec postgres pg_isready

# Redis
docker-compose exec redis redis-cli ping
docker-compose exec redis redis-cli info

# Application
curl http://localhost:3000/health
curl http://localhost:5173

# Ports
lsof -i :3000
lsof -i :5173
lsof -i :5432
lsof -i :6379
netstat -tulpn | grep LISTEN

# Processes
ps aux | grep node
pm2 status
pm2 logs

# Disk space
df -h
du -sh /var/lib/docker

# Memory
free -h
docker stats --no-stream
```

---

For more help, see:
- [Setup Guide](SETUP.md)
- [Architecture](ARCHITECTURE.md)
- [Deployment Guide](DEPLOYMENT.md)
- [Contributing Guide](CONTRIBUTING.md)
