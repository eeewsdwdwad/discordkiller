# NEXUS Backup Scripts

This directory contains automated backup and disaster recovery scripts for the NEXUS platform.

## Scripts Overview

### Backup Scripts

- **backup-postgres.sh** - PostgreSQL database backup with compression
  - Runs daily at 2:00 AM (automated)
  - Creates compressed SQL dumps
  - 30-day retention policy
  - Automatic cleanup of old backups

- **backup-files.sh** - File storage incremental backup
  - Runs hourly (automated)
  - Uses rsync with hard links for space efficiency
  - 7-day retention policy
  - Incremental backups to save space

### Restore Scripts

- **restore-postgres.sh** - PostgreSQL database restoration
  - Interactive confirmation for production restores
  - Supports specific backup selection
  - Automatic connection termination
  - Post-restore verification

- **restore-files.sh** - File storage restoration
  - Interactive confirmation for production restores
  - Supports selective file restoration
  - Can restore to alternate location

### Verification & Monitoring

- **verify-backup.sh** - Backup integrity verification
  - Runs weekly on Sundays at 3:00 AM (automated)
  - Restores to test database
  - Verifies database structure
  - Automatic cleanup

- **monitor-backups.sh** - Backup health monitoring
  - Runs daily at 9:00 AM (automated)
  - Checks backup age and freshness
  - Monitors disk space usage
  - Scans logs for errors
  - Generates alerts

- **backup-status.sh** - Interactive status dashboard
  - Real-time backup system status
  - Color-coded health indicators
  - Recent activity summary
  - Run manually anytime

### Setup

- **setup-cron.sh** - Automated backup scheduling
  - Installs all cron jobs
  - Configures backup automation
  - Run once during initial setup

## Quick Start

### Initial Setup

```bash
# Install automated backups
/root/discordkiller/packages/backend/scripts/setup-cron.sh

# Verify installation
crontab -l
```

### Manual Operations

```bash
# Create manual backup
/root/discordkiller/packages/backend/scripts/backup-postgres.sh
/root/discordkiller/packages/backend/scripts/backup-files.sh

# Check system status
/root/discordkiller/packages/backend/scripts/backup-status.sh

# Verify backup integrity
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

# Restore to alternate location (for selective restore)
/root/discordkiller/packages/backend/scripts/restore-files.sh latest /tmp/restored_files
```

## Backup Locations

- **PostgreSQL backups**: `/backups/postgres/`
- **File backups**: `/backups/files/`
- **Backup logs**: `/backups/logs/`

## Automated Schedule

| Task | Frequency | Time |
|------|-----------|------|
| PostgreSQL Backup | Daily | 2:00 AM |
| File Backup | Hourly | On the hour |
| Backup Verification | Weekly | Sunday 3:00 AM |
| Backup Monitoring | Daily | 9:00 AM |

## Retention Policies

- **PostgreSQL**: 30 days
- **File Storage**: 7 days
- **Logs**: Indefinite

## Logging

All scripts generate detailed logs in `/backups/logs/`:
- `backup-postgres-YYYYMMDD_HHMMSS.log`
- `backup-files-YYYYMMDD_HHMMSS.log`
- `verify-backup-YYYYMMDD_HHMMSS.log`
- `monitor-backups-YYYYMMDD_HHMMSS.log`
- `restore-postgres-YYYYMMDD_HHMMSS.log`
- `restore-files-YYYYMMDD_HHMMSS.log`

## Monitoring

Check backup health:
```bash
# Interactive dashboard
/root/discordkiller/packages/backend/scripts/backup-status.sh

# View recent logs
tail -f /backups/logs/*.log

# Check disk space
df -h /backups

# List all backups
ls -lh /backups/postgres/
ls -ld /backups/files/*/
```

## Troubleshooting

### Backup fails
```bash
# Check logs
tail -f /backups/logs/backup-*.log

# Check disk space
df -h /backups

# Verify PostgreSQL connection
PGPASSWORD=nexus psql -h localhost -p 5544 -U nexus -d nexus -c "SELECT version();"
```

### Restore fails
```bash
# Check backup integrity
gunzip -t /backups/postgres/nexus_*.sql.gz

# Check PostgreSQL is running
docker ps | grep nexus-postgres

# View restore logs
tail -f /backups/logs/restore-*.log
```

### Cron jobs not running
```bash
# Check cron service
systemctl status cron

# View cron logs
grep CRON /var/log/syslog

# Reinstall cron jobs
/root/discordkiller/packages/backend/scripts/setup-cron.sh
```

## Security

- All scripts use secure password handling via environment variables
- Backup files should have restricted permissions (600)
- Production restores require interactive confirmation
- All operations are logged for audit trail

## Documentation

For comprehensive disaster recovery procedures, see:
- `/root/discordkiller/DISASTER_RECOVERY.md` - Full DR documentation
- `/root/discordkiller/BACKUP_QUICKREF.md` - Quick reference guide
- `/root/discordkiller/BACKUP_TEST_REPORT.md` - Test results

## Support

For issues or questions:
1. Check the logs in `/backups/logs/`
2. Review the disaster recovery documentation
3. Run the status dashboard for system health
4. Contact system administrator

## Script Permissions

All scripts should be executable:
```bash
chmod +x /root/discordkiller/packages/backend/scripts/*.sh
```

## Environment Requirements

- PostgreSQL client tools (pg_dump, psql, pg_isready)
- rsync for file backups
- Docker for Redis management
- Sufficient disk space in `/backups/`
- Cron service running

## Version

Version: 1.0
Last Updated: 2026-03-21
