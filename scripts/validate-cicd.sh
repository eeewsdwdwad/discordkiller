#!/bin/bash

# Quick validation script for CI/CD setup
# Run this to verify everything is configured correctly

set -e

echo "🔍 Validating CI/CD Setup..."
echo ""

ERRORS=0

# Check workflows
echo "✓ Checking GitHub Actions workflows..."
for workflow in ci.yml docker.yml code-quality.yml deploy-staging.yml deploy-production.yml release.yml; do
    if [ ! -f ".github/workflows/$workflow" ]; then
        echo "  ✗ Missing: .github/workflows/$workflow"
        ERRORS=$((ERRORS + 1))
    fi
done

# Check Dockerfiles
echo "✓ Checking Docker configuration..."
for file in packages/backend/Dockerfile packages/frontend/Dockerfile packages/frontend/nginx.conf; do
    if [ ! -f "$file" ]; then
        echo "  ✗ Missing: $file"
        ERRORS=$((ERRORS + 1))
    fi
done

# Check scripts
echo "✓ Checking deployment scripts..."
for script in deploy.sh backup.sh rollback.sh health-check.sh smoke-test.sh; do
    if [ ! -x "scripts/$script" ]; then
        echo "  ✗ Missing or not executable: scripts/$script"
        ERRORS=$((ERRORS + 1))
    fi
done

# Check config files
echo "✓ Checking configuration files..."
for file in docker-compose.prod.yml .env.staging.example .env.production.example; do
    if [ ! -f "$file" ]; then
        echo "  ✗ Missing: $file"
        ERRORS=$((ERRORS + 1))
    fi
done

# Check documentation
echo "✓ Checking documentation..."
for doc in CI_CD_GUIDE.md CICD_QUICKSTART.md; do
    if [ ! -f "$doc" ]; then
        echo "  ✗ Missing: $doc"
        ERRORS=$((ERRORS + 1))
    fi
done

echo ""
if [ $ERRORS -eq 0 ]; then
    echo "✅ All CI/CD components are in place!"
    echo ""
    echo "Next steps:"
    echo "1. Enable GitHub Actions in repository settings"
    echo "2. Configure staging and production environments"
    echo "3. Run: ./scripts/test-pipeline.sh"
    echo "4. Push to GitHub and watch the magic happen!"
    exit 0
else
    echo "❌ Found $ERRORS issues. Please fix them before proceeding."
    exit 1
fi
