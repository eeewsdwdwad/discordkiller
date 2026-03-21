#!/bin/bash
#
# Backup Status Dashboard for NEXUS
# Displays comprehensive backup system status
#

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BACKUP_DIR="/backups"
POSTGRES_BACKUP_DIR="$BACKUP_DIR/postgres"
FILES_BACKUP_DIR="$BACKUP_DIR/files"
LOG_DIR="$BACKUP_DIR/logs"

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║           NEXUS Backup System Status Dashboard                ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
echo "Generated: $(date '+%Y-%m-%d %H:%M:%S')"
echo ""

# PostgreSQL Backup Status
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 PostgreSQL Backup Status"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ -d "$POSTGRES_BACKUP_DIR" ]; then
    LATEST_PG_BACKUP=$(ls -t "$POSTGRES_BACKUP_DIR"/nexus_*.sql.gz 2>/dev/null | head -1)

    if [ -n "$LATEST_PG_BACKUP" ]; then
        BACKUP_AGE_HOURS=$(( ($(date +%s) - $(stat -c %Y "$LATEST_PG_BACKUP")) / 3600 ))
        BACKUP_SIZE=$(du -h "$LATEST_PG_BACKUP" | cut -f1)
        BACKUP_COUNT=$(ls "$POSTGRES_BACKUP_DIR"/nexus_*.sql.gz 2>/dev/null | wc -l)

        echo "  Latest Backup: $(basename "$LATEST_PG_BACKUP")"
        echo "  Age: $BACKUP_AGE_HOURS hours ago"
        echo "  Size: $BACKUP_SIZE"
        echo "  Total Backups: $BACKUP_COUNT"

        if [ $BACKUP_AGE_HOURS -lt 26 ]; then
            echo -e "  Status: ${GREEN}✓ HEALTHY${NC}"
        else
            echo -e "  Status: ${RED}✗ STALE${NC}"
        fi
    else
        echo -e "  Status: ${RED}✗ NO BACKUPS FOUND${NC}"
    fi
else
    echo -e "  Status: ${RED}✗ BACKUP DIRECTORY NOT FOUND${NC}"
fi

echo ""

# File Storage Backup Status
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📁 File Storage Backup Status"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ -d "$FILES_BACKUP_DIR" ]; then
    LATEST_FILE_BACKUP=$(ls -td "$FILES_BACKUP_DIR"/[0-9]* 2>/dev/null | head -1)

    if [ -n "$LATEST_FILE_BACKUP" ]; then
        BACKUP_AGE_HOURS=$(( ($(date +%s) - $(stat -c %Y "$LATEST_FILE_BACKUP")) / 3600 ))
        BACKUP_SIZE=$(du -sh "$LATEST_FILE_BACKUP" 2>/dev/null | cut -f1)
        BACKUP_COUNT=$(ls -d "$FILES_BACKUP_DIR"/[0-9]* 2>/dev/null | wc -l)

        echo "  Latest Backup: $(basename "$LATEST_FILE_BACKUP")"
        echo "  Age: $BACKUP_AGE_HOURS hours ago"
        echo "  Size: $BACKUP_SIZE"
        echo "  Total Backups: $BACKUP_COUNT"

        if [ $BACKUP_AGE_HOURS -lt 2 ]; then
            echo -e "  Status: ${GREEN}✓ HEALTHY${NC}"
        else
            echo -e "  Status: ${YELLOW}⚠ DELAYED${NC}"
        fi
    else
        echo -e "  Status: ${RED}✗ NO BACKUPS FOUND${NC}"
    fi
else
    echo -e "  Status: ${RED}✗ BACKUP DIRECTORY NOT FOUND${NC}"
fi

echo ""

# Redis Persistence Status
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "💾 Redis Persistence Status"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if docker ps | grep -q nexus-redis; then
    AOF_ENABLED=$(docker exec nexus-redis redis-cli CONFIG GET appendonly 2>/dev/null | tail -1)
    AOF_SIZE=$(docker exec nexus-redis redis-cli INFO persistence 2>/dev/null | grep aof_current_size | cut -d: -f2 | tr -d '\r')

    echo "  AOF Enabled: $AOF_ENABLED"
    echo "  AOF Size: $AOF_SIZE bytes"

    if [ "$AOF_ENABLED" = "yes" ]; then
        echo -e "  Status: ${GREEN}✓ ENABLED${NC}"
    else
        echo -e "  Status: ${RED}✗ DISABLED${NC}"
    fi
else
    echo -e "  Status: ${RED}✗ REDIS NOT RUNNING${NC}"
fi

echo ""

# Disk Space Status
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "💿 Disk Space Status"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

DISK_USAGE=$(df -h "$BACKUP_DIR" | tail -1 | awk '{print $5}' | sed 's/%//')
DISK_AVAIL=$(df -h "$BACKUP_DIR" | tail -1 | awk '{print $4}')
DISK_USED=$(df -h "$BACKUP_DIR" | tail -1 | awk '{print $3}')

echo "  Used: $DISK_USED"
echo "  Available: $DISK_AVAIL"
echo "  Usage: $DISK_USAGE%"

if [ $DISK_USAGE -lt 80 ]; then
    echo -e "  Status: ${GREEN}✓ HEALTHY${NC}"
elif [ $DISK_USAGE -lt 90 ]; then
    echo -e "  Status: ${YELLOW}⚠ WARNING${NC}"
else
    echo -e "  Status: ${RED}✗ CRITICAL${NC}"
fi

echo ""

# Cron Jobs Status
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⏰ Scheduled Backup Jobs"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

CRON_COUNT=$(crontab -l 2>/dev/null | grep -E "backup|verify|monitor" | grep -v "^#" | wc -l)

if [ $CRON_COUNT -gt 0 ]; then
    echo "  PostgreSQL Backup: Daily at 2:00 AM"
    echo "  File Backup: Hourly"
    echo "  Verification: Weekly (Sunday 3:00 AM)"
    echo "  Monitoring: Daily at 9:00 AM"
    echo -e "  Status: ${GREEN}✓ ACTIVE ($CRON_COUNT jobs)${NC}"
else
    echo -e "  Status: ${RED}✗ NO CRON JOBS FOUND${NC}"
fi

echo ""

# Recent Backup Activity
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 Recent Backup Activity"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ -d "$LOG_DIR" ]; then
    RECENT_LOGS=$(ls -t "$LOG_DIR"/*.log 2>/dev/null | head -5)

    if [ -n "$RECENT_LOGS" ]; then
        for log in $RECENT_LOGS; do
            LOG_NAME=$(basename "$log")
            LOG_TIME=$(stat -c %y "$log" | cut -d. -f1)

            if grep -q "completed successfully" "$log" 2>/dev/null; then
                echo -e "  ${GREEN}✓${NC} $LOG_NAME ($LOG_TIME)"
            elif grep -q "ERROR\|FAILED" "$log" 2>/dev/null; then
                echo -e "  ${RED}✗${NC} $LOG_NAME ($LOG_TIME)"
            else
                echo -e "  ${YELLOW}⚠${NC} $LOG_NAME ($LOG_TIME)"
            fi
        done
    else
        echo "  No recent activity"
    fi
else
    echo "  Log directory not found"
fi

echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║  For detailed information, see: DISASTER_RECOVERY.md           ║"
echo "╚════════════════════════════════════════════════════════════════╝"
