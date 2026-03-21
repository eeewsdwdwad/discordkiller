# End-to-End Encryption Implementation

## Overview

NEXUS now supports Signal Protocol-based end-to-end encryption (E2E) for secure messaging. This implementation provides:

- **Perfect Forward Secrecy**: Each message uses unique keys
- **Future Secrecy**: Compromised keys don't affect past messages
- **Device-to-device encryption**: Keys are stored locally on each device
- **Optional E2E**: Can be enabled per channel

## Architecture

### Backend Components

1. **Database Models** (`prisma/schema.prisma`)
   - `IdentityKey`: User's identity key pair per device
   - `PreKey`: One-time pre-keys for session establishment
   - `SignedPreKey`: Signed pre-keys for authentication
   - `Message`: Added `encrypted` and `senderKeyId` fields
   - `Channel`: Added `e2eEnabled` field

2. **Encryption Service** (`modules/encryption/encryption.service.ts`)
   - Stores and retrieves encryption keys
   - Manages key bundles for session establishment
   - Handles device management

3. **Encryption Controller** (`modules/encryption/encryption.controller.ts`)
   - `POST /api/encryption/keys` - Upload device keys
   - `GET /api/encryption/keys/:userId/:deviceId` - Get key bundle
   - `GET /api/encryption/devices/:userId` - List user devices
   - `DELETE /api/encryption/devices/:deviceId` - Remove device

### Frontend Components

1. **Encryption Library** (`lib/encryption/`)
   - `service.ts`: Key generation and initialization
   - `session.ts`: Session management and message encryption/decryption
   - `storage.ts`: IndexedDB storage for keys and sessions
   - `types.ts`: TypeScript interfaces

2. **UI Components** (`components/`)
   - `EncryptionBadge.tsx`: Shows E2E indicator on messages
   - `DeviceManagement.tsx`: Manage encryption devices
   - `ChannelEncryptionToggle.tsx`: Enable/disable E2E per channel

3. **Hooks** (`hooks/`)
   - `useEncryption.ts`: React hook for encryption initialization

## Usage

### Enabling E2E for a Channel

Admins can enable E2E encryption for any channel:

```typescript
// Frontend
await updateChannelE2E(channelId, true);
```

### Sending Encrypted Messages

When E2E is enabled for a channel, messages are automatically encrypted:

```typescript
// The MessageInput component handles this automatically
// Messages are encrypted before sending if channel.e2eEnabled is true
```

### Device Management

Users can view and manage their encryption devices:

```typescript
// Load devices
const devices = await encryptionService.getUserDevices(userId);

// Remove a device
await encryptionService.deleteDevice(userId, deviceId);
```

## Security Considerations

1. **Key Storage**
   - Private keys are stored in IndexedDB (client-side only)
   - Server only stores public keys and metadata
   - Keys are never transmitted unencrypted

2. **Session Management**
   - Sessions are established using the Signal Protocol
   - Each device has unique keys
   - Sessions are cached locally for performance

3. **Key Rotation**
   - Pre-keys are consumed on use
   - Signed pre-keys should be rotated periodically (not yet implemented)

## Limitations

1. **Current Implementation**
   - Simplified encryption for demonstration
   - Group encryption needs multi-recipient support
   - No key verification UI (safety numbers)
   - No automatic key rotation

2. **Future Enhancements**
   - Implement proper multi-device group encryption
   - Add key verification and safety numbers
   - Implement automatic key rotation
   - Add encrypted file attachments
   - Add encrypted voice/video calls

## Testing

### Backend Tests

```bash
cd packages/backend
pnpm test encryption
```

### Frontend Tests

```bash
cd packages/frontend
pnpm test encryption
```

## API Reference

### Upload Keys

```http
POST /api/encryption/keys
Authorization: Bearer <token>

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

```http
GET /api/encryption/keys/:userId/:deviceId
Authorization: Bearer <token>

Response:
{
  "identityKey": "base64...",
  "registrationId": 12345,
  "preKey": {
    "keyId": 1,
    "publicKey": "base64..."
  },
  "signedPreKey": {
    "keyId": 1,
    "publicKey": "base64...",
    "signature": "base64..."
  }
}
```

### List Devices

```http
GET /api/encryption/devices/:userId
Authorization: Bearer <token>

Response:
{
  "devices": [
    {
      "deviceId": "device-123",
      "registrationId": 12345
    }
  ]
}
```

### Delete Device

```http
DELETE /api/encryption/devices/:deviceId
Authorization: Bearer <token>

Response:
{
  "message": "Device deleted successfully"
}
```

## Migration

To apply the database changes:

```bash
cd packages/backend
npx prisma migrate deploy
```

## Dependencies

- Backend: `@privacyresearch/libsignal-protocol-typescript`
- Frontend: `@privacyresearch/libsignal-protocol-typescript`

## Notes

- E2E encryption is optional and disabled by default
- Users must be logged in to initialize encryption
- Each browser/device gets unique encryption keys
- Clearing browser data will remove encryption keys
