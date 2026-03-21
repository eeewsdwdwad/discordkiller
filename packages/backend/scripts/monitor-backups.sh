#!/bin/bash
#
# Backup Monitoring Script for NEXUS
# Checks backup health and sends alerts if issues detected
#

set -e

# Configuration
BACKUP_DIR="/backups"
LOG_DIR="/backups/logs"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
MAX_BACKUP_AGE_HOURS=26  # Alert if no backup in 26 hours (daily backup + buffer)
MIN_BACKUP_SIZE_KB=100   # Alert if backup is suspiciously small

LOG_FILE="$LOG_DIR/monitor-backups-$TIMESTAMP.log"

# Logging function
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# Alert function (can be extended to send emails/notifications)
alert() {
    log "ALERT: $1"
    # TODO: Add email/Slack/webhook notification here
}

log "Starting backup monitoring"

# Check PostgreSQL backups
log "Checking PostgreSQL backups..."
POSTGRES_BACKUP_DIR="$BACKUP_DIR/postgres"

if [ ! -d "$POSTGRES_BACKUP_DIR" ]; then
    alert "PostgreSQL backup directory does not exist: $POSTGRES_BACKUP_DIR"
else
    LATEST_PG_BACKUP=$(ls -t "$POSTGRES_BACKUP_DIR"/nexus_*.sql.gz 2>/dev/null | head -1)

    if [ -z "$LATEST_PG_BACKUP" ]; then
        alert "No PostgreSQL backups found"
    else
        # Check backup age
        BACKUP_AGE_HOURS=$(( ($(date +%s) - $(stat -c %Y "$LATEST_PG_BACKUP")) / 3600 ))
        BACKUP_SIZE_KB=$(du -k "$LATEST_PG_BACKUP" | cut -f1)

        log "Latest PostgreSQL backup: $(basename "$LATEST_PG_BACKUP")"
        log "Backup age: $BACKUP_AGE_HOURS hours"
        log "Backup size: $BACKUP_SIZE_KB KB"

        if [ $BACKUP_AGE_HOURS -gt $MAX_BACKUP_AGE_HOURS ]; then
            alert "PostgreSQL backup is too old: $BACKUP_AGE_HOURS hours"
        fi

        if [ $BACKUP_SIZE_KB -lt $MIN_BACKUP_SIZE_KB ]; then
            alert "PostgreSQL backup is suspiciously small: $BACKUP_SIZE_KB KB"
        fi
    fi
fi

# Check file backups
log "Checking file backups..."
FILES_BACKUP_DIR="$BACKUP_DIR/files"

if [ ! -d "$FILES_BACKUP_DIR" ]; then
    alert "Files backup directory does not exist: $FILES_BACKUP_DIR"
else
    LATEST_FILE_BACKUP=$(ls -td "$FILES_BACKUP_DIR"/[0-9]* 2>/dev/null | head -1)

    if [ -z "$LATEST_FILE_BACKUP" ]; then
        alert "No file backups found"
    else
        # Check backup age (hourly, so max 2 hours)
        BACKUP_AGE_HOURS=$(( ($(date +%s) - $(stat -c %Y "$LATEST_FILE_BACKUP")) / 3600 ))

        log "Latest file backup: $(basename "$LATEST_FILE_BACKUP")"
        log "Backup age: $BACKUP_AGE_HOURS hours"

        if [ $BACKUP_AGE_HOURS -gt 2 ]; then
            alert "File backup is too old: $BACKUP_AGE_HOURS hours"
        fi
    fi
fi

# Check disk space
log "Checking disk space..."
BACKUP_DISK_USAGE=$(df -h "$BACKUP_DIR" | tail -1 | awk '{print $5}' | sed 's/%//')

log "Backup disk usage: $BACKUP_DISK_USAGE%"

if [ $BACKUP_DISK_USAGE -gt 90 ]; then
    alert "Backup disk usage is critical: $BACKUP_DISK_USAGE%"
elif [ $BACKUP_DISK_USAGE -gt 80 ]; then
    log "WARNING: Backup disk usage is high: $BACKUP_DISK_USAGE%"
fi

# Check backup logs for errors
log "Checking recent backup logs for errors..."
ERROR_COUNT=$(grep -i "error" "$LOG_DIR"/backup-*.log 2>/dev/null | wc -l || echo 0)

if [ $ERROR_COUNT -gt 0 ]; then
    alert "Found $ERROR_COUNT error(s) in recent backup logs"
fi

log "Backup monitoring completed"
exit 0
