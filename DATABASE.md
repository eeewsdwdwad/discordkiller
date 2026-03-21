# NEXUS Database Documentation

Complete guide to the NEXUS database schema, migrations, and management.

---

## 📊 Database Overview

**Database**: PostgreSQL 16
**ORM**: Prisma
**Connection Pooling**: Yes
**Migrations**: Prisma Migrate

---

## 🗄️ Database Schema

### Core Communication Models

#### User
Stores user account information and authentication data.

```prisma
model User {
  id           String     @id @default(uuid())
  email        String     @unique
  username     String     @unique
  passwordHash String
  avatar       String?
  bio          String?
  status       UserStatus @default(OFFLINE)
  customStatus String?
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
}
```

**Fields:**
- `id`: UUID primary key
- `email`: Unique email address for login
- `username`: Unique display name (3-32 chars)
- `passwordHash`: Bcrypt hashed password (12 rounds)
- `avatar`: URL to avatar image (nullable)
- `bio`: User biography/description (nullable)
- `status`: Online status (ONLINE, IDLE, DND, OFFLINE)
- `customStatus`: Custom status message (nullable)
- `createdAt`: Account creation timestamp
- `updatedAt`: Last update timestamp

**Relations:**
- `serverMembers`: ServerMember[] - Server memberships
- `ownedServers`: Server[] - Servers owned by user
- `messages`: Message[] - Messages sent by user
- `voiceSessions`: VoiceSession[] - Voice channel sessions

**Indexes:**
- Unique index on `email`
- Unique index on `username`

---

#### Server
Represents a communication server (like Discord servers).

```prisma
model Server {
  id        String   @id @default(uuid())
  name      String
  icon      String?
  ownerId   String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

**Fields:**
- `id`: UUID primary key
- `name`: Server name
- `icon`: URL to server icon (nullable)
- `ownerId`: Foreign key to User (owner)
- `createdAt`: Server creation timestamp
- `updatedAt`: Last update timestamp

**Relations:**
- `owner`: User - Server owner
- `members`: ServerMember[] - Server members
- `channels`: Channel[] - Server channels
- `invites`: Invite[] - Server invites
- `roles`: Role[] - Server roles

**Cascade Deletes:**
- Deleting a server deletes all members, channels, invites, and roles

---

#### ServerMember
Junction table for user-server membership with roles.

```prisma
model ServerMember {
  id       String     @id @default(uuid())
  serverId String
  userId   String
  role     ServerRole @default(MEMBER)
  joinedAt DateTime   @default(now())
}
```

**Fields:**
- `id`: UUID primary key
- `serverId`: Foreign key to Server
- `userId`: Foreign key to User
- `role`: Member role (OWNER, ADMIN, MEMBER)
- `joinedAt`: Membership start timestamp

**Relations:**
- `server`: Server
- `user`: User

**Constraints:**
- Unique constraint on `(serverId, userId)` - prevents duplicate memberships

**Cascade Deletes:**
- Deleting server or user deletes membership

---

#### Channel
Text or voice channels within servers.

```prisma
model Channel {
  id         String      @id @default(uuid())
  serverId   String
  name       String
  type       ChannelType @default(TEXT)
  position   Int         @default(0)
  categoryId String?
  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt
}
```

**Fields:**
- `id`: UUID primary key
- `serverId`: Foreign key to Server
- `name`: Channel name
- `type`: Channel type (TEXT, VOICE)
- `position`: Display order (0-based)
- `categoryId`: Parent category ID (nullable)
- `createdAt`: Channel creation timestamp
- `updatedAt`: Last update timestamp

**Relations:**
- `server`: Server
- `messages`: Message[] - Channel messages
- `voiceSessions`: VoiceSession[] - Voice sessions

**Cascade Deletes:**
- Deleting server deletes all channels
- Deleting channel deletes all messages and voice sessions

---

#### Message
Chat messages in text channels.

```prisma
model Message {
  id        String    @id @default(uuid())
  channelId String
  userId    String
  content   String    @db.Text
  editedAt  DateTime?
  createdAt DateTime  @default(now())
}
```

**Fields:**
- `id`: UUID primary key
- `channelId`: Foreign key to Channel
- `userId`: Foreign key to User (author)
- `content`: Message text (max 2000 chars)
- `editedAt`: Last edit timestamp (nullable)
- `createdAt`: Message creation timestamp

**Relations:**
- `channel`: Channel
- `user`: User

**Indexes:**
- Composite index on `(channelId, createdAt)` - optimizes message history queries

**Cascade Deletes:**
- Deleting channel or user deletes messages

---

#### VoiceSession
Tracks user participation in voice channels.

```prisma
model VoiceSession {
  id        String    @id @default(uuid())
  channelId String
  userId    String
  joinedAt  DateTime  @default(now())
  leftAt    DateTime?
}
```

**Fields:**
- `id`: UUID primary key
- `channelId`: Foreign key to Channel
- `userId`: Foreign key to User
- `joinedAt`: Session start timestamp
- `leftAt`: Session end timestamp (nullable, null = active)

**Relations:**
- `channel`: Channel
- `user`: User

**Cascade Deletes:**
- Deleting channel or user deletes sessions

---

#### Invite
Server invite codes with expiration and usage limits.

```prisma
model Invite {
  id        String    @id @default(uuid())
  serverId  String
  code      String    @unique
  creatorId String
  expiresAt DateTime?
  maxUses   Int?
  uses      Int       @default(0)
  createdAt DateTime  @default(now())
}
```

**Fields:**
- `id`: UUID primary key
- `serverId`: Foreign key to Server
- `code`: Unique invite code (8 chars)
- `creatorId`: User who created invite
- `expiresAt`: Expiration timestamp (nullable, null = never)
- `maxUses`: Maximum usage count (nullable, null = unlimited)
- `uses`: Current usage count
- `createdAt`: Invite creation timestamp

**Relations:**
- `server`: Server

**Indexes:**
- Unique index on `code`

**Cascade Deletes:**
- Deleting server deletes all invites

---

#### Role
Server roles with permissions (future enhancement).

```prisma
model Role {
  id          String @id @default(uuid())
  serverId    String
  name        String
  permissions Int    @default(0)
  color       String @default("#99AAB5")
  position    Int    @default(0)
}
```

**Fields:**
- `id`: UUID primary key
- `serverId`: Foreign key to Server
- `name`: Role name
- `permissions`: Bitfield of permissions
- `color`: Hex color code
- `position`: Role hierarchy position

**Relations:**
- `server`: Server

**Cascade Deletes:**
- Deleting server deletes all roles

---

### Browser Profile Management Models

#### ProfileGroup
Organizes profiles into groups.

```prisma
model ProfileGroup {
  id        String   @id @default(uuid())
  name      String
  color     String   @default("#3B82F6")
  userId    String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

**Fields:**
- `id`: UUID primary key
- `name`: Group name
- `color`: Hex color code
- `userId`: Owner user ID
- `createdAt`: Group creation timestamp
- `updatedAt`: Last update timestamp

**Relations:**
- `profiles`: Profile[] - Profiles in group

---

#### Profile
Browser profiles with fingerprint configurations.

```prisma
model Profile {
  id             String        @id @default(uuid())
  name           String
  notes          String?
  status         ProfileStatus @default(ACTIVE)
  groupId        String?
  userId         String
  platformPreset String?
  proxyId        String?
  startupUrls    String[]      @default([])
  lastUsed       DateTime?
  useCount       Int           @default(0)
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt
}
```

**Fields:**
- `id`: UUID primary key
- `name`: Profile name
- `notes`: Profile notes (nullable)
- `status`: Profile status (ACTIVE, INACTIVE, ARCHIVED)
- `groupId`: Foreign key to ProfileGroup (nullable)
- `userId`: Owner user ID
- `platformPreset`: Preset name (nullable)
- `proxyId`: Proxy configuration ID (nullable)
- `startupUrls`: Array of URLs to open on start
- `lastUsed`: Last usage timestamp (nullable)
- `useCount`: Total usage count
- `createdAt`: Profile creation timestamp
- `updatedAt`: Last update timestamp

**Relations:**
- `group`: ProfileGroup (nullable)
- `fingerprint`: Fingerprint (one-to-one)
- `tags`: ProfileTag[]
- `cookies`: Cookie[]
- `extensions`: Extension[]

**Indexes:**
- Composite index on `(userId, status)`
- Index on `groupId`

**Cascade Deletes:**
- Deleting profile deletes fingerprint, tags, cookies, extensions

---

#### Fingerprint
Detailed browser fingerprint configuration.

```prisma
model Fingerprint {
  id                  String          @id @default(uuid())
  profileId           String          @unique

  // Navigator properties
  userAgent           String
  platform            String
  language            String
  languages           String[]
  hardwareConcurrency Int
  deviceMemory        Int
  maxTouchPoints      Int             @default(0)
  vendor              String          @default("Google Inc.")

  // Screen properties
  screenWidth         Int
  screenHeight        Int
  availWidth          Int
  availHeight         Int
  colorDepth          Int
  pixelDepth          Int
  pixelRatio          Float

  // WebGL
  webglVendor         String
  webglRenderer       String
  webglUnmasked       Boolean         @default(true)

  // Canvas
  canvasNoise         CanvasNoiseMode @default(MEDIUM)

  // Audio
  audioNoise          Boolean         @default(true)

  // Fonts
  fonts               String[]        @default([])

  // Timezone & Geolocation
  timezone            String
  timezoneOffset      Int
  geolocationLat      Float?
  geolocationLon      Float?
  geolocationAccuracy Float?          @default(100)

  // Media devices
  mediaDevices        Json            @default("{}")

  // WebRTC
  webrtcEnabled       Boolean         @default(true)
  webrtcPublicIp      String?
  webrtcLocalIps      String[]        @default([])

  // Battery
  batteryEnabled      Boolean         @default(true)
  batteryLevel        Float?          @default(0.95)
  batteryCharging     Boolean         @default(true)

  // Connection
  connectionType      String          @default("4g")
  connectionDownlink  Float           @default(10)
  connectionRtt       Int             @default(50)

  // Plugins
  plugins             Json            @default("[]")

  // Do Not Track
  doNotTrack          String?         @default("1")

  // Client rects
  clientRectsNoise    Boolean         @default(true)

  createdAt           DateTime        @default(now())
  updatedAt           DateTime        @updatedAt
}
```

**Relations:**
- `profile`: Profile (one-to-one)

**Cascade Deletes:**
- Deleting profile deletes fingerprint

---

#### ProfileTag
Tags for organizing profiles.

```prisma
model ProfileTag {
  id        String   @id @default(uuid())
  profileId String
  name      String
  color     String   @default("#6B7280")
  createdAt DateTime @default(now())
}
```

**Constraints:**
- Unique constraint on `(profileId, name)`

---

#### Cookie
Cookies stored per profile.

```prisma
model Cookie {
  id        String    @id @default(uuid())
  profileId String
  name      String
  value     String    @db.Text
  domain    String
  path      String    @default("/")
  expires   DateTime?
  httpOnly  Boolean   @default(false)
  secure    Boolean   @default(false)
  sameSite  String?
  createdAt DateTime  @default(now())
}
```

**Indexes:**
- Index on `profileId`

---

#### Extension
Browser extensions per profile.

```prisma
model Extension {
  id        String   @id @default(uuid())
  profileId String
  name      String
  path      String
  enabled   Boolean  @default(true)
  createdAt DateTime @default(now())
}
```

**Indexes:**
- Index on `profileId`

---

## 🔄 Database Migrations

### Creating Migrations

```bash
cd packages/backend

# Create a new migration
pnpm prisma migrate dev --name migration_name

# Example: Add new field
pnpm prisma migrate dev --name add_user_bio
```

### Applying Migrations

```bash
# Development
pnpm prisma migrate dev

# Production
pnpm prisma migrate deploy
```

### Migration Best Practices

1. **Always test locally first**
2. **Use descriptive migration names**
3. **Review generated SQL**
4. **Backup database before production migrations**
5. **Consider data migrations separately**

### Migration History

Migrations are stored in `packages/backend/prisma/migrations/`

---

## 🔍 Common Queries

### User Queries

```typescript
// Find user by email
const user = await prisma.user.findUnique({
  where: { email: 'user@example.com' }
});

// Get user with servers
const userWithServers = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    serverMembers: {
      include: { server: true }
    }
  }
});

// Update user status
await prisma.user.update({
  where: { id: userId },
  data: { status: 'ONLINE' }
});
```

### Server Queries

```typescript
// Get server with channels and members
const server = await prisma.server.findUnique({
  where: { id: serverId },
  include: {
    channels: { orderBy: { position: 'asc' } },
    members: {
      include: { user: true },
      orderBy: { joinedAt: 'asc' }
    }
  }
});

// Get user's servers
const servers = await prisma.server.findMany({
  where: {
    members: {
      some: { userId: userId }
    }
  }
});
```

### Message Queries

```typescript
// Get channel messages with pagination
const messages = await prisma.message.findMany({
  where: { channelId: channelId },
  include: {
    user: {
      select: {
        id: true,
        username: true,
        avatar: true
      }
    }
  },
  orderBy: { createdAt: 'desc' },
  take: 50,
  skip: offset
});

// Get messages before a specific message
const olderMessages = await prisma.message.findMany({
  where: {
    channelId: channelId,
    createdAt: { lt: beforeDate }
  },
  orderBy: { createdAt: 'desc' },
  take: 50
});
```

### Profile Queries

```typescript
// Get profile with fingerprint
const profile = await prisma.profile.findUnique({
  where: { id: profileId },
  include: {
    fingerprint: true,
    tags: true,
    group: true
  }
});

// Get user's active profiles
const profiles = await prisma.profile.findMany({
  where: {
    userId: userId,
    status: 'ACTIVE'
  },
  include: {
    group: true,
    tags: true
  },
  orderBy: { lastUsed: 'desc' }
});
```

---

## 🎯 Performance Optimization

### Indexes

Current indexes optimize:
- User lookups by email/username
- Message history queries (channelId + createdAt)
- Profile filtering (userId + status)
- Cookie/extension lookups (profileId)

### Query Optimization Tips

1. **Use select to limit fields**
```typescript
const user = await prisma.user.findUnique({
  where: { id: userId },
  select: { id: true, username: true, avatar: true }
});
```

2. **Paginate large result sets**
```typescript
const messages = await prisma.message.findMany({
  take: 50,
  skip: page * 50
});
```

3. **Use cursor-based pagination for better performance**
```typescript
const messages = await prisma.message.findMany({
  take: 50,
  cursor: { id: lastMessageId },
  skip: 1
});
```

4. **Batch operations with transactions**
```typescript
await prisma.$transaction([
  prisma.message.create({ data: message1 }),
  prisma.message.create({ data: message2 })
]);
```

---

## 🔧 Database Management

### Prisma Studio

Visual database browser:

```bash
cd packages/backend
pnpm prisma:studio
```

Access at: http://localhost:5555

### Database Backup

```bash
# Backup
pg_dump -U nexus -d nexus > backup.sql

# Restore
psql -U nexus -d nexus < backup.sql
```

### Reset Database

```bash
# WARNING: Deletes all data
cd packages/backend
pnpm prisma migrate reset
```

### Seed Database

Create `packages/backend/prisma/seed.ts`:

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create test users, servers, etc.
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

Run seed:
```bash
pnpm prisma db seed
```

---

## 🔐 Security Considerations

### Password Storage
- Never store plain text passwords
- Use bcrypt with 12 rounds
- Hash on application layer, not database

### SQL Injection Prevention
- Prisma automatically parameterizes queries
- Never use raw SQL with user input
- Use Prisma's type-safe query builder

### Data Validation
- Validate all inputs before database operations
- Use Zod schemas for validation
- Enforce constraints at database level

---

## 📊 Database Statistics

### Connection Pooling

Default Prisma connection pool:
- Min connections: 2
- Max connections: 10

Configure in DATABASE_URL:
```
postgresql://user:pass@host:5432/db?connection_limit=10
```

### Storage Estimates

Approximate storage per record:
- User: ~500 bytes
- Server: ~300 bytes
- Message: ~200 bytes + content length
- Profile: ~1KB
- Fingerprint: ~2KB

---

## 🚀 Scaling Considerations

### Read Replicas

For high read loads:
1. Set up PostgreSQL read replicas
2. Configure Prisma with replica URLs
3. Route read queries to replicas

### Partitioning

For large message tables:
- Partition by date (monthly/yearly)
- Archive old messages
- Implement retention policies

### Caching

Use Redis for:
- Frequently accessed data
- Session storage
- Real-time presence data
- Rate limiting counters

---

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Database Design Best Practices](https://www.postgresql.org/docs/current/ddl.html)

---

For API usage, see [API_SPECIFICATION.md](API_SPECIFICATION.md).

For architecture details, see [ARCHITECTURE.md](ARCHITECTURE.md).
