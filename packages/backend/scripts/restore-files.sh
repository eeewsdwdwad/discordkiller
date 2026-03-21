#!/bin/bash
#
# File Storage Restore Script for NEXUS
# Restores files from backup
#

set -e

# Configuration
BACKUP_DIR="/backups/files"
UPLOAD_DIR="/root/discordkiller/uploads"
LOG_DIR="/backups/logs"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

LOG_FILE="$LOG_DIR/restore-files-$TIMESTAMP.log"

# Logging function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# Check arguments
if [ -z "$1" ]; then
    echo "Usage: $0 <backup_timestamp|latest> [target_directory]"
    echo ""
    echo "Examples:"
    echo "  $0 latest"
    echo "  $0 20260321_120000"
    echo "  $0 latest /tmp/restored_files"
    exit 1
fi

BACKUP_SOURCE="$1"
TARGET_DIR="${2:-$UPLOAD_DIR}"

log "Starting file restore"

# Resolve backup source
if [ "$BACKUP_SOURCE" = "latest" ]; then
    if [ -L "$BACKUP_DIR/latest" ]; then
        BACKUP_PATH=$(readlink -f "$BACKUP_DIR/latest")
    else
        log "ERROR: Latest backup symlink not found"
        exit 1
    fi
else
    BACKUP_PATH="$BACKUP_DIR/$BACKUP_SOURCE"
fi

log "Backup source: $BACKUP_PATH"
log "Target directory: $TARGET_DIR"

# Verify backup exists
if [ ! -d "$BACKUP_PATH" ]; then
    log "ERROR: Backup not found: $BACKUP_PATH"
    exit 1
fi

BACKUP_SIZE=$(du -sh "$BACKUP_PATH" | cut -f1)
log "Backup size: $BACKUP_SIZE"

# Warning for production directory
if [ "$TARGET_DIR" = "$UPLOAD_DIR" ]; then
    log "WARNING: You are about to restore to the production upload directory!"
    log "This will overwrite existing files."
    read -p "Are you sure you want to continue? (yes/no): " CONFIRM

    if [ "$CONFIRM" != "yes" ]; then
        log "Restore cancelled by user"
        exit 0
    fi
fi

# Create target directory if it doesn't exist
mkdir -p "$TARGET_DIR"

# Restore files
log "Restoring files from backup"
if rsync -av --delete "$BACKUP_PATH/" "$TARGET_DIR/" >> "$LOG_FILE" 2>&1; then
    RESTORED_SIZE=$(du -sh "$TARGET_DIR" | cut -f1)
    log "File restore completed successfully"
    log "Restored size: $RESTORED_SIZE"

    # Count restored files
    FILE_COUNT=$(find "$TARGET_DIR" -type f | wc -l)
    log "Restored $FILE_COUNT file(s)"

    log "Restore process completed successfully"
    exit 0
else
    log "ERROR: File restore failed"
    log "Check log file for details: $LOG_FILE"
    exit 1
fi
