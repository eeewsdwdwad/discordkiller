# NEXUS Phase 1 MVP - Quick Reference Guide

**Version**: 1.0  
**Date**: 2026-03-21

---

## 🚀 Start Here

### First Time Setup
```bash
# Clone and install
cd /root/discordkiller
npm install

# Setup database
cd packages/backend
npx prisma migrate dev
npx prisma generate

# Start development
npm run dev
```

### Daily Development
```bash
# Start all services
npm run dev

# Run tests
npm test

# Check types
npm run type-check
```

---

## 📋 Task Checklist

### Phase A: Foundation ✅
- [ ] ST-1: User Profiles (4h)
- [ ] ST-2: Design System (6h)

### Phase B: Servers ✅
- [ ] ST-3: Server CRUD (6h)
- [ ] ST-4: Server Membership (5h)
- [ ] ST-5: Server UI (8h)

### Phase C: Channels ✅
- [ ] ST-6: Channel CRUD (4h)
- [ ] ST-7: Channel UI (5h)

### Phase D: Messaging ✅
- [ ] ST-8: Socket.IO (8h)
- [ ] ST-9: Message Storage (5h)
- [ ] ST-10: Message UI (10h)

### Phase E: Direct Messages ✅
- [ ] ST-11: DM Backend (6h)
- [ ] ST-12: DM UI (6h)

### Phase F: Permissions ✅
- [ ] ST-13: Permission System (8h)
- [ ] ST-14: Role UI (6h)

### Phase G: Polish ✅
- [ ] ST-15: Error Handling (4h)
- [ ] ST-16: Integration Tests (6h)
- [ ] ST-17: E2E Tests (6h)
- [ ] ST-18: Performance (5h)

---

## 🎨 Design Tokens

### Colors
```css
--primary: #7C3AED;
--bg-primary: #1E1B2E;
--bg-secondary: #2D2A3E;
--bg-tertiary: #3A3650;
--text-primary: #FFFFFF;
--text-secondary: #B4B0C8;
--text-muted: #6B6880;
```

### Spacing
```css
--space-1: 0.25rem;  /* 4px */
--space-2: 0.5rem;   /* 8px */
--space-4: 1rem;     /* 16px */
--space-6: 1.5rem;   /* 24px */
```

---

## 🔌 API Endpoints

### Auth
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
```

### Users
```
PATCH  /api/users/:id
POST   /api/users/:id/avatar
```

### Servers
```
POST   /api/servers
GET    /api/servers
GET    /api/servers/:id
PATCH  /api/servers/:id
DELETE /api/servers/:id
```

### Channels
```
GET    /api/servers/:serverId/channels
POST   /api/servers/:serverId/channels
PATCH  /api/channels/:id
DELETE /api/channels/:id
```

### Messages
```
GET    /api/channels/:id/messages
POST   /api/channels/:id/messages
PATCH  /api/messages/:id
DELETE /api/messages/:id
```

### Direct Messages
```
GET    /api/dm
POST   /api/dm
GET    /api/dm/:id/messages
POST   /api/dm/:id/messages
```

---

## 🔄 Socket.IO Events

### Connection
```javascript
// Client → Server
socket.emit('authenticate', { token })

// Server → Client
socket.on('authenticated', (data) => {})
```

### Channels
```javascript
// Join channel
socket.emit('channel:join', { channelId })

// Send message
socket.emit('message:send', { channelId, content, tempId })

// Receive message
socket.on('message:new', (message) => {})
```

### Typing
```javascript
// Start typing
socket.emit('typing:start', { channelId })

// User typing
socket.on('typing:user_typing', ({ userId, username }) => {})
```

---

## 🗄️ Database Models

### User
```prisma
id, email, username, passwordHash, avatar, status, createdAt, updatedAt
```

### Server
```prisma
id, name, icon, ownerId, createdAt, updatedAt
```

### Channel
```prisma
id, serverId, name, type, position, categoryId, createdAt, updatedAt
```

### Message
```prisma
id, channelId, userId, content, editedAt, createdAt
```

### Role
```prisma
id, serverId, name, permissions, color, position
```

---

## 🔐 Permissions

### Permission Flags
```javascript
MANAGE_SERVER    = 0x1   // 1
MANAGE_CHANNELS  = 0x2   // 2
MANAGE_ROLES     = 0x4   // 4
KICK_MEMBERS     = 0x8   // 8
BAN_MEMBERS      = 0x10  // 16
SEND_MESSAGES    = 0x20  // 32
MANAGE_MESSAGES  = 0x40  // 64
```

### Check Permission
```javascript
function hasPermission(userPerms, requiredPerm) {
  return (userPerms & requiredPerm) === requiredPerm;
}
```

---

## 🧪 Testing Commands

```bash
# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

---

## 🐛 Common Issues

### Database Connection Failed
```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Restart PostgreSQL
docker restart nexus-postgres
```

### Redis Connection Failed
```bash
# Check Redis is running
docker ps | grep redis

# Restart Redis
docker restart nexus-redis
```

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Prisma Client Out of Sync
```bash
# Regenerate Prisma Client
cd packages/backend
npx prisma generate
```

---

## 📦 Project Structure

```
/root/discordkiller/
├── packages/
│   ├── backend/          # Express API
│   │   ├── src/
│   │   │   ├── modules/  # Feature modules
│   │   │   ├── config/   # Configuration
│   │   │   ├── middleware/
│   │   │   └── utils/
│   │   └── prisma/       # Database schema
│   ├── frontend/         # React app
│   │   └── src/
│   │       ├── components/
│   │       ├── pages/
│   │       ├── stores/
│   │       └── lib/
│   └── shared/           # Shared types
│       └── src/
│           ├── types/
│           └── validators/
└── docs/                 # Documentation
```

---

## 🔧 Environment Variables

### Backend (.env)
```bash
DATABASE_URL=postgresql://nexus:nexus@localhost:5544/nexus
REDIS_URL=redis://localhost:6390
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your-refresh-secret
REFRESH_TOKEN_EXPIRES_IN=7d
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```bash
VITE_API_URL=http://localhost:3000
VITE_WS_URL=ws://localhost:3000
```

---

## 📝 Git Workflow

### Branch Naming
```
feature/ST-1-user-profiles
fix/ST-8-socket-reconnection
refactor/ST-10-message-performance
```

### Commit Messages
```
feat(auth): implement user profile updates (ST-1)
fix(socket): handle reconnection properly (ST-8)
test(messages): add integration tests (ST-16)
```

### Before Committing
```bash
# Run linter
npm run lint

# Run tests
npm test

# Check types
npm run type-check
```

---

## 🎯 Critical Path

```
ST-1 (4h) → ST-3 (6h) → ST-6 (4h) → ST-8 (8h) → ST-9 (5h) → ST-10 (10h)
Total: 37 hours minimum
```

---

## 📚 Documentation Index

| Document | Purpose | Size |
|----------|---------|------|
| IMPLEMENTATION_SUMMARY.md | Executive overview | 11K |
| PHASE1_IMPLEMENTATION_PLAN.md | Detailed plan | 24K |
| TASK_TRACKER.md | Progress tracking | 16K |
| API_SPECIFICATION.md | API docs | 12K |
| SOCKETIO_EVENTS.md | WebSocket events | 15K |
| DATABASE_MIGRATION_PLAN.md | DB changes | 9K |
| DESIGN_SYSTEM.md | UI guidelines | 13K |
| TESTING_STRATEGY.md | Test approach | 19K |
| DEPENDENCY_GRAPH.md | Task dependencies | 12K |

---

## 🚨 Before Merging PR

- [ ] All tests pass
- [ ] Code coverage meets threshold
- [ ] No linting errors
- [ ] Types check successfully
- [ ] Documentation updated
- [ ] Manual testing completed
- [ ] Security review (if applicable)

---

## 💡 Pro Tips

1. **Start with ST-1 and ST-2** - They have no dependencies
2. **Use the task tracker** - Check off items as you complete them
3. **Follow the design system** - Consistency is key
4. **Write tests as you go** - Don't leave testing for the end
5. **Commit frequently** - Small, focused commits are better
6. **Ask for help** - Check documentation or create an issue

---

## 🎉 Success Metrics

- [ ] All 18 sub-tasks completed
- [ ] 80%+ backend test coverage
- [ ] 70%+ frontend test coverage
- [ ] Message latency < 200ms
- [ ] Support 100+ concurrent users
- [ ] Lighthouse score > 90

---

**Ready to build? Start with Phase A!** 🚀
