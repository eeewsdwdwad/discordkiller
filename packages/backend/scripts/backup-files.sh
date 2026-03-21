#!/bin/bash
#
# File Storage Backup Script for NEXUS
# Performs incremental backups using rsync with hard links
#

set -e

# Configuration
BACKUP_DIR="/backups/files"
LOG_DIR="/backups/logs"
UPLOAD_DIR="/root/discordkiller/uploads"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=7

# Ensure directories exist
mkdir -p "$BACKUP_DIR"
mkdir -p "$LOG_DIR"
mkdir -p "$UPLOAD_DIR"

LOG_FILE="$LOG_DIR/backup-files-$TIMESTAMP.log"

# Logging function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "Starting file storage backup"

# Check if source directory exists
if [ ! -d "$UPLOAD_DIR" ]; then
    log "WARNING: Upload directory does not exist: $UPLOAD_DIR"
    log "Creating upload directory"
    mkdir -p "$UPLOAD_DIR"
fi

# Perform incremental backup
BACKUP_TARGET="$BACKUP_DIR/$TIMESTAMP"
log "Creating backup: $BACKUP_TARGET"

# Use rsync with hard links for space-efficient incremental backups
RSYNC_OPTS="-av --delete --stats"
if [ -d "$BACKUP_DIR/latest" ]; then
    RSYNC_OPTS="$RSYNC_OPTS --link-dest=$BACKUP_DIR/latest"
    log "Using incremental backup with link-dest"
fi

if rsync $RSYNC_OPTS "$UPLOAD_DIR/" "$BACKUP_TARGET/" >> "$LOG_FILE" 2>&1; then
    BACKUP_SIZE=$(du -sh "$BACKUP_TARGET" | cut -f1)
    log "Backup completed successfully: $BACKUP_TARGET (Size: $BACKUP_SIZE)"
else
    log "ERROR: Backup failed"
    exit 1
fi

# Update latest symlink
rm -f "$BACKUP_DIR/latest"
ln -s "$BACKUP_TARGET" "$BACKUP_DIR/latest"

# Clean up old backups
log "Cleaning up backups older than $RETENTION_DAYS days"
DELETED_COUNT=0
for dir in "$BACKUP_DIR"/[0-9]*; do
    if [ -d "$dir" ] && [ $(find "$dir" -maxdepth 0 -mtime +$RETENTION_DAYS | wc -l) -gt 0 ]; then
        log "Deleting old backup: $dir"
        rm -rf "$dir"
        ((DELETED_COUNT++))
    fi
done
log "Deleted $DELETED_COUNT old backup(s)"

log "File backup process completed successfully"
exit 0
