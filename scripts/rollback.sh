#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
BACKUP_DIR=${BACKUP_DIR:-./backups}

echo -e "${RED}Starting rollback process...${NC}"

# Find latest backup
LATEST_BACKUP=$(ls -t "${BACKUP_DIR}"/nexus_backup_*_manifest.txt 2>/dev/null | head -1)

if [ -z "$LATEST_BACKUP" ]; then
    echo -e "${RED}Error: No backup found!${NC}"
    exit 1
fi

BACKUP_NAME=$(basename "$LATEST_BACKUP" _manifest.txt)
echo -e "${YELLOW}Rolling back to: ${BACKUP_NAME}${NC}"

# Stop services
echo -e "${YELLOW}Stopping services...${NC}"
docker-compose -f docker-compose.prod.yml down

# Restore database
echo -e "${YELLOW}Restoring database...${NC}"
docker-compose -f docker-compose.prod.yml up -d postgres
sleep 5
cat "${BACKUP_DIR}/${BACKUP_NAME}_db.sql" | docker-compose -f docker-compose.prod.yml exec -T postgres psql -U nexus nexus

# Restore uploads
echo -e "${YELLOW}Restoring uploads...${NC}"
if [ -f "${BACKUP_DIR}/${BACKUP_NAME}_uploads.tar.gz" ]; then
    rm -rf ./uploads
    tar -xzf "${BACKUP_DIR}/${BACKUP_NAME}_uploads.tar.gz"
fi

# Restore Redis
echo -e "${YELLOW}Restoring Redis data...${NC}"
docker-compose -f docker-compose.prod.yml up -d redis
sleep 5
docker cp "${BACKUP_DIR}/${BACKUP_NAME}_redis.rdb" nexus-redis:/data/dump.rdb
docker-compose -f docker-compose.prod.yml restart redis

# Start all services
echo -e "${YELLOW}Starting all services...${NC}"
docker-compose -f docker-compose.prod.yml up -d

# Wait and check health
sleep 10
./scripts/health-check.sh

if [ $? -eq 0 ]; then
    echo -e "${GREEN}Rollback completed successfully!${NC}"
else
    echo -e "${RED}Rollback completed but health checks failed. Manual intervention required.${NC}"
    exit 1
fi
