#!/bin/bash
#
# PostgreSQL Restore Script for NEXUS
# Restores database from backup file
#

set -e

# Configuration
DB_USER="nexus"
DB_HOST="localhost"
DB_PORT="5544"
DB_NAME="nexus"
LOG_DIR="/backups/logs"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

LOG_FILE="$LOG_DIR/restore-postgres-$TIMESTAMP.log"

# Logging function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# Check arguments
if [ -z "$1" ]; then
    echo "Usage: $0 <backup_file> [target_database]"
    echo ""
    echo "Examples:"
    echo "  $0 /backups/postgres/nexus_20260321_120000.sql.gz"
    echo "  $0 /backups/postgres/latest.sql.gz nexus_restored"
    exit 1
fi

BACKUP_FILE="$1"
TARGET_DB="${2:-$DB_NAME}"

log "Starting database restore"
log "Backup file: $BACKUP_FILE"
log "Target database: $TARGET_DB"

# Verify backup file exists
if [ ! -f "$BACKUP_FILE" ]; then
    log "ERROR: Backup file not found: $BACKUP_FILE"
    exit 1
fi

BACKUP_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
log "Backup size: $BACKUP_SIZE"

# Check if PostgreSQL is accessible
if ! PGPASSWORD=nexus pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" > /dev/null 2>&1; then
    log "ERROR: PostgreSQL is not accessible"
    exit 1
fi

# Warning for production database
if [ "$TARGET_DB" = "$DB_NAME" ]; then
    log "WARNING: You are about to restore to the production database!"
    log "This will overwrite all current data."
    read -p "Are you sure you want to continue? (yes/no): " CONFIRM

    if [ "$CONFIRM" != "yes" ]; then
        log "Restore cancelled by user"
        exit 0
    fi

    # Drop existing connections
    log "Terminating existing connections to database"
    PGPASSWORD=nexus psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c \
        "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '$TARGET_DB' AND pid <> pg_backend_pid();" \
        >> "$LOG_FILE" 2>&1 || true
fi

# Restore database
log "Restoring database from backup"
if gunzip -c "$BACKUP_FILE" | PGPASSWORD=nexus psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$TARGET_DB" >> "$LOG_FILE" 2>&1; then
    log "Database restore completed successfully"

    # Verify restore
    TABLE_COUNT=$(PGPASSWORD=nexus psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$TARGET_DB" -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null | xargs)
    log "Verified $TABLE_COUNT tables in restored database"

    log "Restore process completed successfully"
    exit 0
else
    log "ERROR: Database restore failed"
    log "Check log file for details: $LOG_FILE"
    exit 1
fi
