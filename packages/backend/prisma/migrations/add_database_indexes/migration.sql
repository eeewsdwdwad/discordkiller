-- Add indexes for query optimization

-- User indexes
CREATE INDEX IF NOT EXISTS "users_status_idx" ON "users"("status");
CREATE INDEX IF NOT EXISTS "users_email_idx" ON "users"("email");

-- Server indexes
CREATE INDEX IF NOT EXISTS "servers_owner_id_idx" ON "servers"("owner_id");

-- ServerMember indexes
CREATE INDEX IF NOT EXISTS "server_members_server_id_user_id_idx" ON "server_members"("server_id", "user_id");
CREATE INDEX IF NOT EXISTS "server_members_user_id_idx" ON "server_members"("user_id");

-- Channel indexes
CREATE INDEX IF NOT EXISTS "channels_server_id_idx" ON "channels"("server_id");
CREATE INDEX IF NOT EXISTS "channels_server_id_type_idx" ON "channels"("server_id", "type");

-- Message indexes
CREATE INDEX IF NOT EXISTS "messages_user_id_created_at_idx" ON "messages"("user_id", "created_at");

-- VoiceSession indexes
CREATE INDEX IF NOT EXISTS "voice_sessions_channel_id_left_at_idx" ON "voice_sessions"("channel_id", "left_at");
CREATE INDEX IF NOT EXISTS "voice_sessions_user_id_idx" ON "voice_sessions"("user_id");

-- Invite indexes
CREATE INDEX IF NOT EXISTS "invites_server_id_idx" ON "invites"("server_id");
CREATE INDEX IF NOT EXISTS "invites_code_idx" ON "invites"("code");
CREATE INDEX IF NOT EXISTS "invites_expires_at_idx" ON "invites"("expires_at");

-- Role indexes
CREATE INDEX IF NOT EXISTS "roles_server_id_idx" ON "roles"("server_id");
