#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-staging}
VERSION=${2:-latest}

echo -e "${GREEN}Starting deployment to ${ENVIRONMENT}...${NC}"

# Validate environment
if [[ "$ENVIRONMENT" != "staging" && "$ENVIRONMENT" != "production" ]]; then
    echo -e "${RED}Error: Environment must be 'staging' or 'production'${NC}"
    exit 1
fi

# Load environment variables
if [ -f ".env.${ENVIRONMENT}" ]; then
    echo -e "${YELLOW}Loading environment variables from .env.${ENVIRONMENT}${NC}"
    export $(cat .env.${ENVIRONMENT} | grep -v '^#' | xargs)
else
    echo -e "${RED}Error: .env.${ENVIRONMENT} file not found${NC}"
    exit 1
fi

# Create backup
echo -e "${YELLOW}Creating backup...${NC}"
./scripts/backup.sh

# Pull latest images
echo -e "${YELLOW}Pulling Docker images (version: ${VERSION})...${NC}"
export VERSION=${VERSION}
docker-compose -f docker-compose.prod.yml pull

# Run database migrations
echo -e "${YELLOW}Running database migrations...${NC}"
docker-compose -f docker-compose.prod.yml run --rm backend npm run prisma:migrate

# Start services
echo -e "${YELLOW}Starting services...${NC}"
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to be healthy
echo -e "${YELLOW}Waiting for services to be healthy...${NC}"
sleep 10

# Run health checks
echo -e "${YELLOW}Running health checks...${NC}"
./scripts/health-check.sh

if [ $? -eq 0 ]; then
    echo -e "${GREEN}Deployment to ${ENVIRONMENT} completed successfully!${NC}"
else
    echo -e "${RED}Health checks failed! Rolling back...${NC}"
    ./scripts/rollback.sh
    exit 1
fi
