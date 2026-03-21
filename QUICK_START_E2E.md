# Quick Start Guide - E2E Encryption

## Prerequisites
- PostgreSQL database running
- Node.js and pnpm installed
- NEXUS backend and frontend set up

## Setup Steps

### 1. Apply Database Migration

Run the SQL migration to add E2E encryption tables:

```bash
cd packages/backend
psql $DATABASE_URL -f prisma/migrations/manual_e2e_encryption.sql
```

Or apply manually via psql:
```bash
psql $DATABASE_URL < prisma/migrations/manual_e2e_encryption.sql
```

### 2. Generate Prisma Client

After applying the migration, regenerate the Prisma client:

```bash
cd packages/backend
npx prisma generate
```

### 3. Rebuild Packages

Rebuild the shared package and both frontend/backend:

```bash
# Rebuild shared package
cd packages/shared
pnpm run build

# Backend will use the updated Prisma client automatically
# Frontend may need a restart
cd ../frontend
pnpm run dev
```

### 4. Start the Application

```bash
# Terminal 1 - Backend
cd packages/backend
pnpm run dev

# Terminal 2 - Frontend
cd packages/frontend
pnpm run dev
```

## Using E2E Encryption

### For End Users

1. **Login/Register**
   - Encryption keys are automatically generated on first login
   - Keys are stored securely in IndexedDB
   - A device ID is created and stored in localStorage

2. **Sending Messages**
   - Join a channel with E2E encryption enabled
   - Type and send messages normally
   - Messages are automatically encrypted
   - Look for the green "E2E" badge on encrypted messages

3. **Managing Devices**
   - Go to Settings → Security → Device Management
   - View all devices with encryption keys
   - Remove old/unused devices

### For Server Admins

1. **Enable E2E for a Channel**
   - Open channel settings
   - Toggle "E2E Encryption" switch
   - Confirm the action
   - All future messages will be encrypted

2. **Disable E2E for a Channel**
   - Open channel settings
   - Toggle "E2E Encryption" switch off
   - Confirm the action
   - Future messages will not be encrypted

## Verification

### Check if E2E is Working

1. **Backend Check**
```bash
# Check if encryption tables exist
psql $DATABASE_URL -c "\dt" | grep -E "identity_keys|pre_keys|signed_pre_keys"
```

2. **Frontend Check**
- Open browser DevTools → Application → IndexedDB
- Look for "nexus-encryption" database
- Should contain: identityKeys, preKeys, signedPreKeys, sessions

3. **API Check**
```bash
# Get your auth token from localStorage
TOKEN="your-token-here"

# Check encryption endpoints
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/encryption/devices/YOUR_USER_ID
```

### Test E2E Encryption

1. Create a test channel
2. Enable E2E encryption for the channel
3. Send a message
4. Check the database - message content should be encrypted:
```bash
psql $DATABASE_URL -c "SELECT id, encrypted, LEFT(content, 50) FROM messages ORDER BY created_at DESC LIMIT 5;"
```

## Troubleshooting

### Keys Not Generating
- Check browser console for errors
- Verify IndexedDB is enabled in browser
- Clear browser data and try again

### Messages Not Encrypting
- Verify E2E is enabled for the channel
- Check that encryption keys exist in IndexedDB
- Verify the encryption service initialized (check console logs)

### Cannot Decrypt Messages
- Ensure you're using the same device that sent the message
- Check that your encryption keys are still in IndexedDB
- Verify the session was established correctly

### Database Errors
- Ensure migration was applied successfully
- Check that all encryption tables exist
- Verify foreign key constraints are in place

## Security Notes

⚠️ **Important Security Considerations:**

1. **Key Storage**: Private keys are stored in IndexedDB. Clearing browser data will delete keys permanently.

2. **Device Management**: Each browser/device has unique keys. You cannot decrypt messages sent from another device.

3. **Key Backup**: There is currently no key backup mechanism. Losing keys means losing access to encrypted messages.

4. **Server Access**: The server cannot decrypt messages. Only clients with the correct keys can decrypt.

5. **Group Encryption**: Current implementation is simplified. Production use requires proper multi-recipient encryption.

## API Endpoints

### Upload Keys
```bash
POST /api/encryption/keys
Authorization: Bearer <token>
Content-Type: application/json

{
  "deviceId": "device-123",
  "identityKey": {
    "publicKey": "base64...",
    "privateKey": "base64...",
    "registrationId": 12345
  },
  "preKeys": [
    { "keyId": 1, "publicKey": "base64..." }
  ],
  "signedPreKey": {
    "keyId": 1,
    "publicKey": "base64...",
    "signature": "base64..."
  }
}
```

### Get Key Bundle
```bash
GET /api/encryption/keys/:userId/:deviceId
Authorization: Bearer <token>
```

### List Devices
```bash
GET /api/encryption/devices/:userId
Authorization: Bearer <token>
```

### Delete Device
```bash
DELETE /api/encryption/devices/:deviceId
Authorization: Bearer <token>
```

## Next Steps

After basic setup:

1. **Test thoroughly** - Try encrypting/decrypting messages
2. **Monitor logs** - Check for any encryption errors
3. **User training** - Educate users about E2E encryption
4. **Key management** - Implement key backup/recovery (future enhancement)
5. **Multi-device** - Plan for cross-device key synchronization (future enhancement)

## Support

For issues or questions:
- Check the main documentation: `docs/E2E_ENCRYPTION.md`
- Review implementation details: `E2E_ENCRYPTION_FINAL_SUMMARY.md`
- Check backend logs for encryption errors
- Inspect browser console for frontend issues
