# NEXUS Database Migration Plan - Phase 1 MVP

**Version**: 1.0  
**Date**: 2026-03-21

---

## Current Schema Status

The Prisma schema already includes all necessary models for Phase 1 MVP:
- ✅ User
- ✅ Server
- ✅ ServerMember
- ✅ Channel
- ✅ Message
- ✅ VoiceSession
- ✅ Invite
- ✅ Role

---

## Required Schema Changes

### 1. Add User Status Field

**Migration**: `add_user_status`

**Changes:**
```prisma
model User {
  // ... existing fields
  status String @default("online") // online, offline, away, dnd
}
```

**SQL:**
```sql
ALTER TABLE users ADD COLUMN status VARCHAR(20) DEFAULT 'online';
CREATE INDEX idx_users_status ON users(status);
```

---

### 2. Add Direct Message Models

**Migration**: `add_direct_messages`

**New Models:**
```prisma
model DirectMessageChannel {
  id        String   @id @default(uuid())
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  participants DirectMessageParticipant[]
  messages     DirectMessage[]

  @@map("dm_channels")
}

model DirectMessageParticipant {
  id        String @id @default(uuid())
  channelId String @map("channel_id")
  userId    String @map("user_id")

  channel DirectMessageChannel @relation(fields: [channelId], references: [id], onDelete: Cascade)
  user    User                 @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([channelId, userId])
  @@map("dm_participants")
}

model DirectMessage {
  id        String    @id @default(uuid())
  channelId String    @map("channel_id")
  userId    String    @map("user_id")
  content   String    @db.Text
  editedAt  DateTime? @map("edited_at")
  createdAt DateTime  @default(now()) @map("created_at")

  channel DirectMessageChannel @relation(fields: [channelId], references: [id], onDelete: Cascade)
  user    User                 @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([channelId, createdAt])
  @@map("dm_messages")
}
```

**SQL:**
```sql
-- Create DM channels table
CREATE TABLE dm_channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create DM participants table
CREATE TABLE dm_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID NOT NULL REFERENCES dm_channels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(channel_id, user_id)
);

CREATE INDEX idx_dm_participants_user ON dm_participants(user_id);
CREATE INDEX idx_dm_participants_channel ON dm_participants(channel_id);

-- Create DM messages table
CREATE TABLE dm_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID NOT NULL REFERENCES dm_channels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  edited_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dm_messages_channel_created ON dm_messages(channel_id, created_at DESC);
CREATE INDEX idx_dm_messages_user ON dm_messages(user_id);
```

---

### 3. Update User Model Relations

**Migration**: `update_user_relations`

**Changes:**
```prisma
model User {
  // ... existing fields
  dmParticipants DirectMessageParticipant[]
  dmMessages     DirectMessage[]
}
```

---

### 4. Add Message Indexes for Performance

**Migration**: `add_message_indexes`

**SQL:**
```sql
-- Improve message query performance
CREATE INDEX idx_messages_user ON messages(user_id);
CREATE INDEX idx_messages_created ON messages(created_at DESC);

-- Improve channel query performance
CREATE INDEX idx_channels_server ON channels(server_id, position);

-- Improve server member queries
CREATE INDEX idx_server_members_user ON server_members(user_id);
```

---

### 5. Add Role-Member Association

**Migration**: `add_role_members`

**New Model:**
```prisma
model RoleMember {
  id       String @id @default(uuid())
  roleId   String @map("role_id")
  memberId String @map("member_id")

  role   Role         @relation(fields: [roleId], references: [id], onDelete: Cascade)
  member ServerMember @relation(fields: [memberId], references: [id], onDelete: Cascade)

  @@unique([roleId, memberId])
  @@map("role_members")
}
```

**Update existing models:**
```prisma
model Role {
  // ... existing fields
  members RoleMember[]
}

model ServerMember {
  // ... existing fields
  roles RoleMember[]
}
```

**SQL:**
```sql
CREATE TABLE role_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES server_members(id) ON DELETE CASCADE,
  UNIQUE(role_id, member_id)
);

CREATE INDEX idx_role_members_role ON role_members(role_id);
CREATE INDEX idx_role_members_member ON role_members(member_id);
```

---

## Migration Execution Plan

### Step 1: Backup Database
```bash
# Create backup before migrations
pg_dump -h localhost -p 5544 -U nexus -d nexus > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Step 2: Run Prisma Migrations
```bash
cd /root/discordkiller/packages/backend

# Generate migration for user status
npx prisma migrate dev --name add_user_status

# Generate migration for DM models
npx prisma migrate dev --name add_direct_messages

# Generate migration for indexes
npx prisma migrate dev --name add_message_indexes

# Generate migration for role members
npx prisma migrate dev --name add_role_members

# Generate Prisma Client
npx prisma generate
```

### Step 3: Verify Migrations
```bash
# Check migration status
npx prisma migrate status

# Verify database schema
npx prisma db pull
```

### Step 4: Seed Default Data
```bash
# Run seed script (if exists)
npx prisma db seed
```

---

## Rollback Plan

### Rollback Migration
```bash
# Rollback last migration
npx prisma migrate resolve --rolled-back <migration_name>

# Restore from backup
psql -h localhost -p 5544 -U nexus -d nexus < backup_YYYYMMDD_HHMMSS.sql
```

---

## Data Migration Scripts

### Migrate Existing Users to Default Status
```sql
-- Set all existing users to 'online' status
UPDATE users SET status = 'online' WHERE status IS NULL;
```

### Create Default Roles for Existing Servers
```sql
-- Create default member role for each server
INSERT INTO roles (id, server_id, name, permissions, color, position)
SELECT 
  gen_random_uuid(),
  id,
  'Member',
  32, -- SEND_MESSAGES permission
  '#99AAB5',
  0
FROM servers
WHERE NOT EXISTS (
  SELECT 1 FROM roles WHERE roles.server_id = servers.id AND roles.name = 'Member'
);
```

---

## Testing Migrations

### Test Plan

1. **Test on Development Database**
   - Run migrations on local dev database
   - Verify all tables created
   - Check indexes exist
   - Test foreign key constraints

2. **Test Data Integrity**
   - Insert test data
   - Verify cascade deletes work
   - Test unique constraints
   - Verify indexes improve query performance

3. **Test Rollback**
   - Rollback migrations
   - Verify database returns to previous state
   - Re-run migrations
   - Verify success

4. **Performance Testing**
   - Insert 10,000 messages
   - Test query performance with indexes
   - Verify pagination works efficiently

---

## Migration Checklist

- [ ] Backup production database
- [ ] Test migrations on development database
- [ ] Verify all foreign keys and constraints
- [ ] Test cascade deletes
- [ ] Verify indexes created
- [ ] Run data migration scripts
- [ ] Test application with new schema
- [ ] Verify Prisma Client generated correctly
- [ ] Update API endpoints to use new models
- [ ] Test rollback procedure
- [ ] Document any schema changes
- [ ] Update API documentation

---

## Post-Migration Tasks

1. **Update Prisma Client**
   ```bash
   npx prisma generate
   ```

2. **Update TypeScript Types**
   - Regenerate types from Prisma schema
   - Update API response types
   - Update frontend types

3. **Update API Endpoints**
   - Implement DM endpoints
   - Update user profile endpoints
   - Add role management endpoints

4. **Update Frontend**
   - Update API client with new endpoints
   - Add DM UI components
   - Update user profile components

---

## Monitoring

### Post-Migration Monitoring

1. **Database Performance**
   - Monitor query execution times
   - Check index usage
   - Monitor connection pool

2. **Application Errors**
   - Monitor for Prisma errors
   - Check for constraint violations
   - Monitor API error rates

3. **Data Integrity**
   - Verify no orphaned records
   - Check cascade deletes working
   - Verify unique constraints enforced

---

## Schema Diagram

```
User
├── ServerMember (1:N)
│   ├── Server (N:1)
│   └── RoleMember (1:N)
│       └── Role (N:1)
├── Message (1:N)
│   └── Channel (N:1)
│       └── Server (N:1)
├── DirectMessageParticipant (1:N)
│   └── DirectMessageChannel (N:1)
│       └── DirectMessage (1:N)
└── VoiceSession (1:N)
    └── Channel (N:1)

Server
├── Channel (1:N)
├── ServerMember (1:N)
├── Role (1:N)
└── Invite (1:N)
```

---

**Document Version**: 1.0  
**Last Updated**: 2026-03-21
