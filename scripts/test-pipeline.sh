#!/bin/bash

# CI/CD Pipeline Test Script
# Tests all components of the CI/CD pipeline locally

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   NEXUS CI/CD Pipeline Test Suite     ║${NC}"
echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo ""

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Test function
run_test() {
    local test_name=$1
    local command=$2

    echo -e "${YELLOW}▶ Testing: ${test_name}${NC}"

    if eval "$command" > /dev/null 2>&1; then
        echo -e "${GREEN}  ✓ ${test_name} passed${NC}"
        TESTS_PASSED=$((TESTS_PASSED + 1))
        return 0
    else
        echo -e "${RED}  ✗ ${test_name} failed${NC}"
        TESTS_FAILED=$((TESTS_FAILED + 1))
        return 1
    fi
}

echo -e "${BLUE}=== Checking Prerequisites ===${NC}"
run_test "Node.js installed" "command -v node"
run_test "pnpm installed" "command -v pnpm"
run_test "Docker installed" "command -v docker"
run_test "Docker Compose installed" "command -v docker-compose"

echo -e "\n${BLUE}=== Checking Project Structure ===${NC}"
run_test "package.json exists" "test -f package.json"
run_test "pnpm-workspace.yaml exists" "test -f pnpm-workspace.yaml"
run_test "Backend package exists" "test -d packages/backend"
run_test "Frontend package exists" "test -d packages/frontend"
run_test "Shared package exists" "test -d packages/shared"

echo -e "\n${BLUE}=== Checking CI/CD Files ===${NC}"
run_test "CI workflow exists" "test -f .github/workflows/ci.yml"
run_test "Docker workflow exists" "test -f .github/workflows/docker.yml"
run_test "Code quality workflow exists" "test -f .github/workflows/code-quality.yml"
run_test "Deploy staging workflow exists" "test -f .github/workflows/deploy-staging.yml"
run_test "Deploy production workflow exists" "test -f .github/workflows/deploy-production.yml"
run_test "Release workflow exists" "test -f .github/workflows/release.yml"

echo -e "\n${BLUE}=== Checking Docker Files ===${NC}"
run_test "Backend Dockerfile exists" "test -f packages/backend/Dockerfile"
run_test "Frontend Dockerfile exists" "test -f packages/frontend/Dockerfile"
run_test "Backend .dockerignore exists" "test -f packages/backend/.dockerignore"
run_test "Frontend .dockerignore exists" "test -f packages/frontend/.dockerignore"
run_test "nginx.conf exists" "test -f packages/frontend/nginx.conf"
run_test "docker-compose.prod.yml exists" "test -f docker-compose.prod.yml"

echo -e "\n${BLUE}=== Checking Deployment Scripts ===${NC}"
run_test "deploy.sh exists and executable" "test -x scripts/deploy.sh"
run_test "backup.sh exists and executable" "test -x scripts/backup.sh"
run_test "rollback.sh exists and executable" "test -x scripts/rollback.sh"
run_test "health-check.sh exists and executable" "test -x scripts/health-check.sh"
run_test "smoke-test.sh exists and executable" "test -x scripts/smoke-test.sh"

echo -e "\n${BLUE}=== Checking Configuration Files ===${NC}"
run_test ".env.staging.example exists" "test -f .env.staging.example"
run_test ".env.production.example exists" "test -f .env.production.example"
run_test "dependabot.yml exists" "test -f .github/dependabot.yml"

echo -e "\n${BLUE}=== Running Code Quality Checks ===${NC}"
if [ -d "node_modules" ]; then
    run_test "Linting passes" "pnpm lint"
    run_test "Type checking passes" "pnpm type-check"
else
    echo -e "${YELLOW}  ⚠ Skipping (dependencies not installed)${NC}"
fi

echo -e "\n${BLUE}=== Testing Docker Builds ===${NC}"
echo -e "${YELLOW}  Note: Docker builds may take several minutes...${NC}"

if run_test "Backend Docker build" "docker build -q -f packages/backend/Dockerfile -t nexus-backend-test . 2>&1 | tail -1"; then
    run_test "Backend image created" "docker images | grep -q nexus-backend-test"
fi

if run_test "Frontend Docker build" "docker build -q -f packages/frontend/Dockerfile -t nexus-frontend-test . 2>&1 | tail -1"; then
    run_test "Frontend image created" "docker images | grep -q nexus-frontend-test"
fi

# Cleanup test images
docker rmi nexus-backend-test nexus-frontend-test 2>/dev/null || true

echo -e "\n${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║           Test Summary                 ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo -e "Tests passed: ${GREEN}${TESTS_PASSED}${NC}"
echo -e "Tests failed: ${RED}${TESTS_FAILED}${NC}"

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "\n${GREEN}✓ All CI/CD pipeline tests passed!${NC}"
    echo -e "${GREEN}✓ Pipeline is ready for use${NC}"
    exit 0
else
    echo -e "\n${RED}✗ Some tests failed${NC}"
    echo -e "${YELLOW}Please review the failures above${NC}"
    exit 1
fi
