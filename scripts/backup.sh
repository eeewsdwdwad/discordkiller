#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
BACKUP_DIR=${BACKUP_DIR:-./backups}
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="nexus_backup_${TIMESTAMP}"

echo -e "${GREEN}Creating backup: ${BACKUP_NAME}${NC}"

# Create backup directory
mkdir -p "${BACKUP_DIR}"

# Backup database
echo -e "${YELLOW}Backing up database...${NC}"
docker-compose -f docker-compose.prod.yml exec -T postgres pg_dump -U nexus nexus > "${BACKUP_DIR}/${BACKUP_NAME}_db.sql"

# Backup uploads
echo -e "${YELLOW}Backing up uploads...${NC}"
if [ -d "./uploads" ]; then
    tar -czf "${BACKUP_DIR}/${BACKUP_NAME}_uploads.tar.gz" ./uploads
fi

# Backup Redis data
echo -e "${YELLOW}Backing up Redis data...${NC}"
docker-compose -f docker-compose.prod.yml exec -T redis redis-cli SAVE
docker cp nexus-redis:/data/dump.rdb "${BACKUP_DIR}/${BACKUP_NAME}_redis.rdb"

# Create backup manifest
cat > "${BACKUP_DIR}/${BACKUP_NAME}_manifest.txt" << EOF
Backup created: $(date)
Database: ${BACKUP_NAME}_db.sql
Uploads: ${BACKUP_NAME}_uploads.tar.gz
Redis: ${BACKUP_NAME}_redis.rdb
Git commit: $(git rev-parse HEAD)
EOF

echo -e "${GREEN}Backup completed: ${BACKUP_DIR}/${BACKUP_NAME}${NC}"

# Clean up old backups (keep last 7 days)
echo -e "${YELLOW}Cleaning up old backups...${NC}"
find "${BACKUP_DIR}" -name "nexus_backup_*" -mtime +7 -delete

echo -e "${GREEN}Backup process completed!${NC}"
