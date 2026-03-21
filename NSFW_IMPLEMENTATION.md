# NSFW Channel System Implementation

## Overview
Implemented NSFW (Not Safe For Work) channel system with age verification for NEXUS.

## Database Changes Required

Run these SQL commands to add the required columns:

```sql
-- Add NSFW support to channels
ALTER TABLE "channels" ADD COLUMN IF NOT EXISTS "nsfw" BOOLEAN NOT NULL DEFAULT false;

-- Add age verification to users
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "date_of_birth" TIMESTAMP;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "age_verified" BOOLEAN NOT NULL DEFAULT false;
```

## Backend Changes

### 1. Age Verification Controller
**File**: `packages/backend/src/modules/auth/age-verification.controller.ts`
- Validates user's date of birth
- Checks if user is 18 or older
- Updates user record with age verification status

### 2. Auth Routes Updated
**File**: `packages/backend/src/modules/auth/auth.routes.ts`
- Added `POST /api/auth/verify-age` endpoint

### 3. Auth Controller Updated
**File**: `packages/backend/src/modules/auth/auth.controller.ts`
- Updated `getMe` to return `dateOfBirth` and `ageVerified` fields

### 4. Channels Controller Updated
**File**: `packages/backend/src/modules/channels/channels.controller.ts`
- Added `nsfw` field support in `createChannel`
- Added `nsfw` field support in `updateChannel`

### 5. Shared Validators Updated
**File**: `packages/shared/src/validators/channel.ts`
- Added `nsfw` field to `createChannelSchema`
- Added `nsfw` field to `updateChannelSchema`

## Frontend Changes

### 1. NSFW Warning Modal
**File**: `packages/frontend/src/components/NSFWWarningModal.tsx`
- Displays content warning before entering NSFW channel
- Requires user confirmation

### 2. Age Verification Modal
**File**: `packages/frontend/src/components/AgeVerificationModal.tsx`
- Prompts user for date of birth
- Validates age (18+)
- Calls age verification API

### 3. Create Channel Modal Updated
**File**: `packages/frontend/src/components/CreateChannelModal.tsx`
- Added NSFW checkbox toggle
- Includes NSFW flag when creating channels

### 4. Channel List Updated
**File**: `packages/frontend/src/components/ChannelList.tsx`
- Shows 🔞 indicator on NSFW channels
- Blurs NSFW channel names for non-verified users
- Triggers age verification flow when accessing NSFW channels
- Shows NSFW warning after age verification

### 5. Channel Store Updated
**File**: `packages/frontend/src/stores/channelStore.ts`
- Added `nsfw` field to Channel interface
- Updated create/update methods to support NSFW flag

## Features Implemented

✅ **NSFW Channel Flag**: Channels can be marked as NSFW during creation or via settings
✅ **Age Verification Gate**: Users must verify they are 18+ to access NSFW channels
✅ **NSFW Content Warning**: Warning modal displayed before entering NSFW channels
✅ **NSFW Channel Indicators**: Visual 🔞 indicator on NSFW channels
✅ **Privacy Protection**: NSFW channel names are blurred for non-verified users
✅ **Backend Validation**: Age verification enforced server-side
✅ **Persistent Verification**: Age verification status stored in user profile

## Usage

### Creating an NSFW Channel
1. Click "+" to create a new channel
2. Check the "Mark as NSFW (Age-restricted)" checkbox
3. Create the channel

### Accessing an NSFW Channel
1. Click on an NSFW channel (marked with 🔞)
2. If not age-verified, enter date of birth
3. System validates age (must be 18+)
4. Accept content warning
5. Access granted to NSFW channel

## API Endpoints

- `POST /api/auth/verify-age` - Verify user's age
- `POST /api/servers/:serverId/channels` - Create channel (with nsfw field)
- `PATCH /api/channels/:id` - Update channel (with nsfw field)
- `GET /api/auth/me` - Get current user (includes ageVerified status)

## Security Considerations

- Age verification is stored permanently after first verification
- Server-side validation ensures users cannot bypass age checks
- NSFW status is immutable once set (requires admin to change)
- Date of birth is optional and only required for NSFW access

## Testing

To test the implementation:

1. **Create NSFW Channel**: Create a channel with NSFW flag enabled
2. **Age Verification**: Access NSFW channel as non-verified user
3. **Content Warning**: Verify warning modal appears after age verification
4. **Visual Indicators**: Check that 🔞 icon appears on NSFW channels
5. **Privacy**: Verify channel names are blurred for non-verified users
