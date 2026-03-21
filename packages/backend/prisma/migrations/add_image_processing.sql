-- Add image processing fields to files table
ALTER TABLE files ADD COLUMN IF NOT EXISTS is_image BOOLEAN DEFAULT false;
ALTER TABLE files ADD COLUMN IF NOT EXISTS image_data JSONB;

-- Add index for image files
CREATE INDEX IF NOT EXISTS idx_files_is_image ON files(is_image) WHERE is_image = true;

-- Add comment
COMMENT ON COLUMN files.image_data IS 'Stores processed image metadata including sizes, WebP versions, and EXIF data';
