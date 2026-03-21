#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
BACKEND_URL=${BACKEND_URL:-http://localhost:3000}
FRONTEND_URL=${FRONTEND_URL:-http://localhost}
MAX_RETRIES=30
RETRY_INTERVAL=2

echo -e "${YELLOW}Running health checks...${NC}"

# Function to check endpoint
check_endpoint() {
    local url=$1
    local name=$2
    local retries=0

    echo -e "${YELLOW}Checking ${name}...${NC}"

    while [ $retries -lt $MAX_RETRIES ]; do
        if curl -f -s -o /dev/null -w "%{http_code}" "${url}/health" | grep -q "200"; then
            echo -e "${GREEN}✓ ${name} is healthy${NC}"
            return 0
        fi

        retries=$((retries + 1))
        echo -e "${YELLOW}Attempt ${retries}/${MAX_RETRIES} - ${name} not ready yet...${NC}"
        sleep $RETRY_INTERVAL
    done

    echo -e "${RED}✗ ${name} health check failed${NC}"
    return 1
}

# Check backend
check_endpoint "$BACKEND_URL" "Backend"
BACKEND_STATUS=$?

# Check frontend
check_endpoint "$FRONTEND_URL" "Frontend"
FRONTEND_STATUS=$?

# Check database connection
echo -e "${YELLOW}Checking database connection...${NC}"
if docker-compose -f docker-compose.prod.yml exec -T postgres pg_isready > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Database is healthy${NC}"
    DB_STATUS=0
else
    echo -e "${RED}✗ Database health check failed${NC}"
    DB_STATUS=1
fi

# Check Redis connection
echo -e "${YELLOW}Checking Redis connection...${NC}"
if docker-compose -f docker-compose.prod.yml exec -T redis redis-cli ping > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Redis is healthy${NC}"
    REDIS_STATUS=0
else
    echo -e "${RED}✗ Redis health check failed${NC}"
    REDIS_STATUS=1
fi

# Overall status
if [ $BACKEND_STATUS -eq 0 ] && [ $FRONTEND_STATUS -eq 0 ] && [ $DB_STATUS -eq 0 ] && [ $REDIS_STATUS -eq 0 ]; then
    echo -e "${GREEN}All health checks passed!${NC}"
    exit 0
else
    echo -e "${RED}Some health checks failed!${NC}"
    exit 1
fi
