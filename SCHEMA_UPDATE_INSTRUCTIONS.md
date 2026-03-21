# Prisma Schema Manual Update Instructions

## IMPORTANT: Manual Schema Update Required

The Prisma schema file at `packages/backend/prisma/schema.prisma` needs to be manually updated. Follow these steps carefully:

### Step 1: Fix ChannelType Enum (Lines 74-78)

**Find this (CORRUPTED):**
```prisma
enum ChannelType {
  metrics              ServerMetric[]
  TEXT
  VOICE
}
```

**Replace with:**
```prisma
enum ChannelType {
  TEXT
  VOICE
}
```

### Step 2: Add Relations to User Model (After line 32)

**Add this line after `voiceSessions VoiceSession[]`:**
```prisma
  pinnedMessages PinnedMessage[]
```

**The User model should look like:**
```prisma
model User {
  id           String     @id @default(uuid())
  email        String     @unique
  username     String     @unique
  passwordHash String     @map("password_hash")
  avatar       String?
  bio          String?    @db.Text
  status       UserStatus @default(OFFLINE)
  customStatus String?    @map("custom_status")
  createdAt    DateTime   @default(now()) @map("created_at")
  updatedAt    DateTime   @updatedAt @map("updated_at")

  serverMembers  ServerMember[]
  ownedServers   Server[]        @relation("ServerOwner")
  messages       Message[]
  voiceSessions  VoiceSession[]
  pinnedMessages PinnedMessage[]

  @@map("users")
}
```

### Step 3: Add Relations to Server Model (After line 49)

**Add this line after `roles Role[]`:**
```prisma
  serverMetrics ServerMetric[] @relation("ServerMetrics")
```

### Step 4: Update ServerMetric Model (Line 345)

**Find:**
```prisma
  server Server @relation(fields: [serverId], references: [id], onDelete: Cascade)
```

**Replace with:**
```prisma
  server Server @relation("ServerMetrics", fields: [serverId], references: [id], onDelete: Cascade)
```

### Step 5: Add Relations to Channel Model (After line 92)

**Add this line after `voiceSessions VoiceSession[]`:**
```prisma
  pinnedMessages PinnedMessage[]
```

**The Channel model should look like:**
```prisma
model Channel {
  id         String      @id @default(uuid())
  serverId   String      @map("server_id")
  name       String
  type       ChannelType @default(TEXT)
  position   Int         @default(0)
  categoryId String?     @map("category_id")
  createdAt  DateTime    @default(now()) @map("created_at")
  updatedAt  DateTime    @updatedAt @map("updated_at")

  server         Server          @relation(fields: [serverId], references: [id], onDelete: Cascade)
  messages       Message[]
  voiceSessions  VoiceSession[]
  pinnedMessages PinnedMessage[]

  @@map("channels")
}
```

### Step 6: Add Relations to Message Model (After line 106)

**Add this line after `user User @relation(...)`:**
```prisma
  pinnedMessage PinnedMessage?
```

**The Message model should look like:**
```prisma
model Message {
  id        String    @id @default(uuid())
  channelId String    @map("channel_id")
  userId    String    @map("user_id")
  content   String    @db.Text
  editedAt  DateTime? @map("edited_at")
  createdAt DateTime  @default(now()) @map("created_at")

  channel       Channel         @relation(fields: [channelId], references: [id], onDelete: Cascade)
  user          User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  pinnedMessage PinnedMessage?

  @@index([channelId, createdAt])
  @@map("messages")
}
```

### Step 7: Add PinnedMessage Model (After Role model, before "// Browser Profile Management")

**Insert this complete model after the Role model (around line 151):**

```prisma
model PinnedMessage {
  id        String   @id @default(uuid())
  messageId String   @unique @map("message_id")
  channelId String   @map("channel_id")
  pinnedBy  String   @map("pinned_by")
  pinnedAt  DateTime @default(now()) @map("pinned_at")

  message Message @relation(fields: [messageId], references: [id], onDelete: Cascade)
  channel Channel @relation(fields: [channelId], references: [id], onDelete: Cascade)
  user    User    @relation(fields: [pinnedBy], references: [id])

  @@index([channelId])
  @@map("pinned_messages")
}
```

### Step 8: Run Prisma Commands

After making all the above changes, run:

```bash
cd packages/backend

# Generate Prisma client with updated schema
npx prisma generate

# Create and apply migration
npx prisma migrate dev --name add_pinned_messages

# Or apply the SQL migration directly
psql $DATABASE_URL < prisma/migrations/add_pinned_messages.sql
```

### Verification

After updating, verify the schema is correct:

```bash
cd packages/backend
npx prisma validate
```

You should see: "The schema is valid ✔"

## Summary of Changes

- ✅ Fixed corrupted ChannelType enum
- ✅ Added PinnedMessage model
- ✅ Added pinnedMessages relation to User model
- ✅ Added pinnedMessages relation to Channel model
- ✅ Added pinnedMessage relation to Message model
- ✅ Added serverMetrics relation to Server model
- ✅ Updated ServerMetric model with named relation
