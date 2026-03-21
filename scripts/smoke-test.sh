#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
API_URL=${API_URL:-http://localhost:3000}
FRONTEND_URL=${FRONTEND_URL:-http://localhost}

echo -e "${GREEN}Running smoke tests...${NC}"

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Function to run test
run_test() {
    local test_name=$1
    local command=$2

    echo -e "${YELLOW}Testing: ${test_name}${NC}"

    if eval "$command"; then
        echo -e "${GREEN}✓ ${test_name} passed${NC}"
        TESTS_PASSED=$((TESTS_PASSED + 1))
        return 0
    else
        echo -e "${RED}✗ ${test_name} failed${NC}"
        TESTS_FAILED=$((TESTS_FAILED + 1))
        return 1
    fi
}

# API Tests
echo -e "\n${YELLOW}=== API Tests ===${NC}"

run_test "API Health Check" \
    "curl -f -s ${API_URL}/health | grep -q 'ok'"

run_test "API CORS Headers" \
    "curl -s -I ${API_URL}/health | grep -q 'access-control-allow-origin'"

run_test "API Rate Limiting Headers" \
    "curl -s -I ${API_URL}/health | grep -q 'x-ratelimit'"

# Frontend Tests
echo -e "\n${YELLOW}=== Frontend Tests ===${NC}"

run_test "Frontend Health Check" \
    "curl -f -s ${FRONTEND_URL}/health | grep -q 'healthy'"

run_test "Frontend Loads" \
    "curl -f -s ${FRONTEND_URL} | grep -q 'html'"

run_test "Frontend Security Headers" \
    "curl -s -I ${FRONTEND_URL} | grep -q 'x-frame-options'"

# Database Tests
echo -e "\n${YELLOW}=== Database Tests ===${NC}"

run_test "Database Connection" \
    "docker-compose -f docker-compose.prod.yml exec -T postgres pg_isready -U nexus"

run_test "Database Tables Exist" \
    "docker-compose -f docker-compose.prod.yml exec -T postgres psql -U nexus -d nexus -c '\dt' | grep -q 'User'"

# Redis Tests
echo -e "\n${YELLOW}=== Redis Tests ===${NC}"

run_test "Redis Connection" \
    "docker-compose -f docker-compose.prod.yml exec -T redis redis-cli ping | grep -q 'PONG'"

run_test "Redis Write/Read" \
    "docker-compose -f docker-compose.prod.yml exec -T redis redis-cli SET smoke_test 'ok' && \
     docker-compose -f docker-compose.prod.yml exec -T redis redis-cli GET smoke_test | grep -q 'ok' && \
     docker-compose -f docker-compose.prod.yml exec -T redis redis-cli DEL smoke_test"

# Summary
echo -e "\n${YELLOW}=== Test Summary ===${NC}"
echo -e "Tests passed: ${GREEN}${TESTS_PASSED}${NC}"
echo -e "Tests failed: ${RED}${TESTS_FAILED}${NC}"

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "\n${GREEN}All smoke tests passed!${NC}"
    exit 0
else
    echo -e "\n${RED}Some smoke tests failed!${NC}"
    exit 1
fi
