-- E2E Encryption Migration
-- Add encryption support to NEXUS

-- Add encryption fields to messages table
ALTER TABLE messages ADD COLUMN IF NOT EXISTS encrypted BOOLEAN DEFAULT false;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS sender_key_id TEXT;

-- Add E2E enabled flag to channels table
ALTER TABLE channels ADD COLUMN IF NOT EXISTS e2e_enabled BOOLEAN DEFAULT false;

-- Create identity_keys table
CREATE TABLE IF NOT EXISTS identity_keys (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  public_key TEXT NOT NULL,
  private_key TEXT NOT NULL,
  registration_id INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT fk_identity_keys_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT uq_identity_keys_user_device UNIQUE(user_id, device_id)
);

-- Create pre_keys table
CREATE TABLE IF NOT EXISTS pre_keys (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  key_id INTEGER NOT NULL,
  public_key TEXT NOT NULL,
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT fk_pre_keys_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT uq_pre_keys_user_device_key UNIQUE(user_id, device_id, key_id)
);

-- Create index for pre_keys
CREATE INDEX IF NOT EXISTS idx_pre_keys_user_used ON pre_keys(user_id, used);

-- Create signed_pre_keys table
CREATE TABLE IF NOT EXISTS signed_pre_keys (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  key_id INTEGER NOT NULL,
  public_key TEXT NOT NULL,
  signature TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT fk_signed_pre_keys_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT uq_signed_pre_keys_user_device_key UNIQUE(user_id, device_id, key_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_identity_keys_user ON identity_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_pre_keys_device ON pre_keys(device_id);
CREATE INDEX IF NOT EXISTS idx_signed_pre_keys_device ON signed_pre_keys(device_id);
