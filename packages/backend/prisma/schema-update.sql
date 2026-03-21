-- Add NSFW field to channels
ALTER TABLE channels ADD COLUMN nsfw BOOLEAN NOT NULL DEFAULT false;

-- Add age verification fields to users
ALTER TABLE users ADD COLUMN date_of_birth TIMESTAMP;
ALTER TABLE users ADD COLUMN age_verified BOOLEAN NOT NULL DEFAULT false;
