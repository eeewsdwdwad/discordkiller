#!/bin/bash
#
# PostgreSQL Backup Script for NEXUS
# Performs full database backup with compression
#

set -e

# Configuration
BACKUP_DIR="/backups/postgres"
LOG_DIR="/backups/logs"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_NAME="nexus"
DB_USER="nexus"
DB_HOST="localhost"
DB_PORT="5544"
RETENTION_DAYS=30

# Ensure directories exist
mkdir -p "$BACKUP_DIR"
mkdir -p "$LOG_DIR"

LOG_FILE="$LOG_DIR/backup-postgres-$TIMESTAMP.log"

# Logging function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "Starting PostgreSQL backup for database: $DB_NAME"

# Check if PostgreSQL is accessible
if ! PGPASSWORD=nexus pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" > /dev/null 2>&1; then
    log "ERROR: PostgreSQL is not accessible"
    exit 1
fi

# Perform backup
BACKUP_FILE="$BACKUP_DIR/nexus_$TIMESTAMP.sql.gz"
log "Creating backup: $BACKUP_FILE"

if PGPASSWORD=nexus pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME" | gzip > "$BACKUP_FILE"; then
    BACKUP_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
    log "Backup completed successfully: $BACKUP_FILE (Size: $BACKUP_SIZE)"
else
    log "ERROR: Backup failed"
    exit 1
fi

# Verify backup file
if [ ! -s "$BACKUP_FILE" ]; then
    log "ERROR: Backup file is empty"
    exit 1
fi

# Clean up old backups
log "Cleaning up backups older than $RETENTION_DAYS days"
DELETED_COUNT=$(find "$BACKUP_DIR" -name "nexus_*.sql.gz" -mtime +$RETENTION_DAYS -delete -print | wc -l)
log "Deleted $DELETED_COUNT old backup(s)"

# Create latest symlink
ln -sf "$BACKUP_FILE" "$BACKUP_DIR/latest.sql.gz"

log "Backup process completed successfully"
exit 0
