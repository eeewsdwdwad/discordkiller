# NEXUS Disaster Recovery Plan

## Overview

This document outlines the backup and disaster recovery procedures for the NEXUS platform. It provides step-by-step instructions for backup operations, restoration procedures, and emergency recovery scenarios.

## Recovery Objectives

- **Recovery Time Objective (RTO)**: 4 hours
  - Maximum acceptable downtime for the system
- **Recovery Point Objective (RPO)**: 1 hour
  - Maximum acceptable data loss (based on hourly file backups)

## Backup Strategy

### 1. PostgreSQL Database Backups

**Schedule**: Daily at 2:00 AM
**Retention**: 30 days
**Location**: `/backups/postgres/`
**Format**: Compressed SQL dumps (`.sql.gz`)

**Manual Backup**:
```bash
/root/discordkiller/packages/backend/scripts/backup-postgres.sh
```

### 2. File Storage Backups

**Schedule**: Hourly
**Retention**: 7 days
**Location**: `/backups/files/`
**Method**: Incremental backups using rsync with hard links

**Manual Backup**:
```bash
/root/discordkiller/packages/backend/scripts/backup-files.sh
```

### 3. Redis Persistence

**Method**: AOF (Append-Only File) with `everysec` fsync policy
**Location**: Docker volume `redis_data`
**Automatic**: Enabled via docker-compose configuration

### 4. Backup Verification

**Schedule**: Weekly on Sundays at 3:00 AM
**Process**: Restores latest backup to test database and verifies integrity

**Manual Verification**:
```bash
/root/discordkiller/packages/backend/scripts/verify-backup.sh
```

### 5. Backup Monitoring

**Schedule**: Daily at 9:00 AM
**Checks**:
- Backup age and freshness
- Backup file sizes
- Disk space usage
- Error logs

**Manual Monitoring**:
```bash
/root/discordkiller/packages/backend/scripts/monitor-backups.sh
```

## Restoration Procedures

### PostgreSQL Database Restoration

#### Full Database Restore

1. **Stop the application** (to prevent new connections):
```bash
cd /root/discordkiller/packages/backend
pm2 stop nexus-backend
```

2. **List available backups**:
```bash
ls -lh /backups/postgres/
```

3. **Restore from backup**:
```bash
# Using latest backup
/root/discordkiller/packages/backend/scripts/restore-postgres.sh /backups/postgres/latest.sql.gz

# Using specific backup
/root/discordkiller/packages/backend/scripts/restore-postgres.sh /backups/postgres/nexus_20260321_020000.sql.gz
```

4. **Restart the application**:
```bash
pm2 start nexus-backend
```

5. **Verify application functionality**:
```bash
curl http://localhost:3000/health
```

#### Point-in-Time Recovery

For point-in-time recovery, restore the most recent backup before the desired recovery point:

1. Identify the backup closest to the desired recovery point
2. Follow the full database restore procedure above
3. Manually apply any necessary data corrections

### File Storage Restoration

#### Full File Restore

1. **Stop the application**:
```bash
pm2 stop nexus-backend
```

2. **List available backups**:
```bash
ls -ld /backups/files/*/
```

3. **Restore from backup**:
```bash
# Using latest backup
/root/discordkiller/packages/backend/scripts/restore-files.sh latest

# Using specific backup
/root/discordkiller/packages/backend/scripts/restore-files.sh 20260321_120000
```

4. **Restart the application**:
```bash
pm2 start nexus-backend
```

#### Selective File Restore

To restore specific files without overwriting everything:

```bash
# Restore to temporary location
/root/discordkiller/packages/backend/scripts/restore-files.sh latest /tmp/restored_files

# Copy specific files
cp /tmp/restored_files/path/to/file /root/discordkiller/uploads/path/to/file
```

### Redis Data Recovery

Redis data is automatically persisted via AOF. In case of Redis data corruption:

1. **Stop Redis container**:
```bash
docker-compose stop redis
```

2. **Check AOF file integrity**:
```bash
docker run --rm -v nexus_redis_data:/data redis:7-alpine redis-check-aof /data/appendonly.aof
```

3. **Repair AOF file if needed**:
```bash
docker run --rm -v nexus_redis_data:/data redis:7-alpine redis-check-aof --fix /data/appendonly.aof
```

4. **Restart Redis**:
```bash
docker-compose start redis
```

## Disaster Recovery Scenarios

### Scenario 1: Database Corruption

**Symptoms**: Application errors, database connection failures, data inconsistencies

**Recovery Steps**:
1. Identify the issue using logs: `tail -f /root/discordkiller/packages/backend/logs/error.log`
2. Stop the application
3. Restore database from the most recent verified backup
4. Restart the application
5. Verify functionality

**Estimated Recovery Time**: 30-60 minutes

### Scenario 2: Complete Server Failure

**Symptoms**: Server unresponsive, hardware failure

**Recovery Steps**:
1. Provision new server with same specifications
2. Install Docker and Docker Compose
3. Clone the NEXUS repository
4. Copy backup files to new server
5. Restore PostgreSQL database
6. Restore file storage
7. Start Docker containers
8. Start the application
9. Update DNS/load balancer to point to new server

**Estimated Recovery Time**: 2-4 hours

### Scenario 3: Accidental Data Deletion

**Symptoms**: Missing data, user reports of deleted content

**Recovery Steps**:
1. Identify the time of deletion
2. Find the most recent backup before deletion
3. Restore to a temporary database/directory
4. Extract the deleted data
5. Import the data back into production
6. Verify data integrity

**Estimated Recovery Time**: 1-2 hours

### Scenario 4: Ransomware/Security Breach

**Symptoms**: Encrypted files, unauthorized access, suspicious activity

**Recovery Steps**:
1. **Immediately isolate the system**: Disconnect from network
2. **Assess the damage**: Identify compromised systems and data
3. **Preserve evidence**: Take snapshots, save logs
4. **Notify stakeholders**: Security team, management, users
5. **Provision clean environment**: New server or cleaned system
6. **Restore from clean backup**: Use backup from before the breach
7. **Apply security patches**: Update all software
8. **Change all credentials**: Passwords, API keys, certificates
9. **Monitor for suspicious activity**: Enhanced logging and monitoring
10. **Conduct post-incident review**: Document lessons learned

**Estimated Recovery Time**: 4-8 hours (excluding investigation)

## Backup Automation Setup

To set up automated backups on a new system:

```bash
# Make scripts executable
chmod +x /root/discordkiller/packages/backend/scripts/*.sh

# Create backup directories
mkdir -p /backups/{postgres,files,logs}

# Install cron jobs
/root/discordkiller/packages/backend/scripts/setup-cron.sh

# Verify cron jobs
crontab -l

# Test backups manually
/root/discordkiller/packages/backend/scripts/backup-postgres.sh
/root/discordkiller/packages/backend/scripts/backup-files.sh
```

## Monitoring and Alerts

### Daily Checks

- Review backup monitoring reports
- Check disk space: `df -h /backups`
- Verify backup logs: `tail -f /backups/logs/*.log`

### Weekly Checks

- Review backup verification results
- Test restore procedure on non-production environment
- Update disaster recovery documentation if needed

### Monthly Checks

- Full disaster recovery drill
- Review and update retention policies
- Audit backup security and access controls

## Emergency Contacts

| Role | Name | Contact |
|------|------|---------|
| System Administrator | [Name] | [Email/Phone] |
| Database Administrator | [Name] | [Email/Phone] |
| Security Team | [Name] | [Email/Phone] |
| Management | [Name] | [Email/Phone] |

## Backup Security

### Access Control

- Backup files should only be accessible by authorized personnel
- Use appropriate file permissions: `chmod 600` for backup files
- Restrict SSH access to backup server

### Encryption

For sensitive data, consider encrypting backups:

```bash
# Encrypt backup
gpg --symmetric --cipher-algo AES256 backup_file.sql.gz

# Decrypt backup
gpg --decrypt backup_file.sql.gz.gpg > backup_file.sql.gz
```

### Off-Site Backups

Consider implementing off-site backup storage:

- Cloud storage (AWS S3, Google Cloud Storage, Azure Blob Storage)
- Remote backup server in different geographic location
- Automated sync using rsync or cloud sync tools

## Testing and Validation

### Monthly Disaster Recovery Drill

1. Schedule maintenance window
2. Perform full system restore on test environment
3. Verify all functionality
4. Document any issues or improvements
5. Update procedures as needed

### Backup Validation Checklist

- [ ] Backup files exist and are not empty
- [ ] Backup files are within expected size range
- [ ] Backup files are not corrupted
- [ ] Restore procedure completes successfully
- [ ] Restored data matches source data
- [ ] Application functions correctly with restored data

## Revision History

| Date | Version | Changes | Author |
|------|---------|---------|--------|
| 2026-03-21 | 1.0 | Initial disaster recovery plan | System |

## Appendix

### Useful Commands

```bash
# Check PostgreSQL backup size
du -sh /backups/postgres/*

# List all backups with timestamps
ls -lht /backups/postgres/

# Check disk space
df -h /backups

# View backup logs
tail -f /backups/logs/backup-*.log

# Test PostgreSQL connection
PGPASSWORD=nexus psql -h localhost -p 5544 -U nexus -d nexus -c "SELECT version();"

# Check Redis AOF status
docker exec nexus-redis redis-cli INFO persistence

# View cron jobs
crontab -l

# Check backup script permissions
ls -l /root/discordkiller/packages/backend/scripts/
```

### Backup File Naming Convention

- PostgreSQL: `nexus_YYYYMMDD_HHMMSS.sql.gz`
- Files: `YYYYMMDD_HHMMSS/` (directory)
- Logs: `backup-postgres-YYYYMMDD_HHMMSS.log`

### Support Resources

- PostgreSQL Documentation: https://www.postgresql.org/docs/
- Redis Persistence: https://redis.io/topics/persistence
- Docker Volumes: https://docs.docker.com/storage/volumes/
