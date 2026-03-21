# NEXUS Backup System - Quick Reference

## Overview

Automated backup and disaster recovery system for NEXUS platform with PostgreSQL, Redis, and file storage protection.

## Backup Schedule

| Component | Frequency | Retention | Location |
|-----------|-----------|-----------|----------|
| PostgreSQL | Daily (2 AM) | 30 days | `/backups/postgres/` |
| File Storage | Hourly | 7 days | `/backups/files/` |
| Redis | Real-time AOF | Persistent | Docker volume |
| Verification | Weekly (Sun 3 AM) | N/A | Logs only |
| Monitoring | Daily (9 AM) | N/A | Logs only |

## Quick Commands

### Manual Backups
```bash
# PostgreSQL backup
/root/discordkiller/packages/backend/scripts/backup-postgres.sh

# File storage backup
/root/discordkiller/packages/backend/scripts/backup-files.sh

# Verify latest backup
/root/discordkiller/packages/backend/scripts/verify-backup.sh

# Monitor backup health
/root/discordkiller/packages/backend/scripts/monitor-backups.sh
```

### Restore Operations
```bash
# Restore PostgreSQL (latest)
/root/discordkiller/packages/backend/scripts/restore-postgres.sh /backups/postgres/latest.sql.gz

# Restore PostgreSQL (specific backup)
/root/discordkiller/packages/backend/scripts/restore-postgres.sh /backups/postgres/nexus_20260321_120000.sql.gz

# Restore files (latest)
/root/discordkiller/packages/backend/scripts/restore-files.sh latest

# Restore files (specific backup)
/root/discordkiller/packages/backend/scripts/restore-files.sh 20260321_120000
```

### Setup Automation
```bash
# Install cron jobs for automated backups
/root/discordkiller/packages/backend/scripts/setup-cron.sh

# View installed cron jobs
crontab -l

# Edit cron jobs manually
crontab -e
```

### Monitoring
```bash
# List all backups
ls -lh /backups/postgres/
ls -ld /backups/files/*/

# Check backup logs
tail -f /backups/logs/backup-*.log

# Check disk space
df -h /backups

# View latest backup info
ls -lh /backups/postgres/latest.sql.gz
readlink -f /backups/files/latest
```

## Recovery Objectives

- **RTO (Recovery Time Objective)**: 4 hours
- **RPO (Recovery Point Objective)**: 1 hour

## Emergency Procedures

### Quick Database Restore
```bash
# 1. Stop application
pm2 stop nexus-backend

# 2. Restore database
/root/discordkiller/packages/backend/scripts/restore-postgres.sh /backups/postgres/latest.sql.gz

# 3. Restart application
pm2 start nexus-backend
```

### Quick File Restore
```bash
# 1. Stop application
pm2 stop nexus-backend

# 2. Restore files
/root/discordkiller/packages/backend/scripts/restore-files.sh latest

# 3. Restart application
pm2 start nexus-backend
```

## Backup Verification

All backups are automatically verified weekly. Manual verification:
```bash
/root/discordkiller/packages/backend/scripts/verify-backup.sh
```

## Redis Persistence

Redis uses AOF (Append-Only File) with `everysec` fsync policy:
- Automatic persistence enabled
- Data stored in Docker volume `redis_data`
- Check status: `docker exec nexus-redis redis-cli INFO persistence`

## Important Files

- **Scripts**: `/root/discordkiller/packages/backend/scripts/`
- **Backups**: `/backups/postgres/`, `/backups/files/`
- **Logs**: `/backups/logs/`
- **Documentation**: `/root/discordkiller/DISASTER_RECOVERY.md`

## Troubleshooting

### Backup fails
```bash
# Check logs
tail -f /backups/logs/backup-*.log

# Check disk space
df -h /backups

# Check PostgreSQL connection
PGPASSWORD=nexus psql -h localhost -p 5544 -U nexus -d nexus -c "SELECT version();"
```

### Restore fails
```bash
# Check backup file integrity
gunzip -t /backups/postgres/nexus_*.sql.gz

# Check PostgreSQL is running
docker ps | grep nexus-postgres

# Check logs
tail -f /backups/logs/restore-*.log
```

## Support

For detailed disaster recovery procedures, see: `/root/discordkiller/DISASTER_RECOVERY.md`
