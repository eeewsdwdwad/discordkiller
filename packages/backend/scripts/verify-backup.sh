#!/bin/bash
#
# Backup Verification Script for NEXUS
# Tests PostgreSQL backup integrity by restoring to a test database
#

set -e

# Configuration
BACKUP_DIR="/backups/postgres"
LOG_DIR="/backups/logs"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_USER="nexus"
DB_HOST="localhost"
DB_PORT="5544"
TEST_DB="nexus_test_$TIMESTAMP"

LOG_FILE="$LOG_DIR/verify-backup-$TIMESTAMP.log"

# Logging function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "Starting backup verification"

# Find latest backup
LATEST_BACKUP=$(ls -t "$BACKUP_DIR"/nexus_*.sql.gz 2>/dev/null | head -1)

if [ -z "$LATEST_BACKUP" ]; then
    log "ERROR: No backup files found in $BACKUP_DIR"
    exit 1
fi

log "Verifying backup: $LATEST_BACKUP"
BACKUP_SIZE=$(du -h "$LATEST_BACKUP" | cut -f1)
log "Backup size: $BACKUP_SIZE"

# Check if PostgreSQL is accessible
if ! PGPASSWORD=nexus pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" > /dev/null 2>&1; then
    log "ERROR: PostgreSQL is not accessible"
    exit 1
fi

# Create test database
log "Creating test database: $TEST_DB"
if ! PGPASSWORD=nexus createdb -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$TEST_DB" 2>> "$LOG_FILE"; then
    log "ERROR: Failed to create test database"
    exit 1
fi

# Restore backup to test database
log "Restoring backup to test database"
if gunzip -c "$LATEST_BACKUP" | PGPASSWORD=nexus psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$TEST_DB" > /dev/null 2>> "$LOG_FILE"; then
    log "Backup restore successful"

    # Verify database structure
    TABLE_COUNT=$(PGPASSWORD=nexus psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$TEST_DB" -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null | xargs)
    log "Verified $TABLE_COUNT tables in restored database"

    # Clean up test database
    log "Cleaning up test database"
    PGPASSWORD=nexus dropdb -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$TEST_DB" 2>> "$LOG_FILE"

    log "Backup verification PASSED"
    exit 0
else
    log "ERROR: Backup restore failed"

    # Clean up test database
    PGPASSWORD=nexus dropdb -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$TEST_DB" 2>> "$LOG_FILE" || true

    log "Backup verification FAILED"
    exit 1
fi
