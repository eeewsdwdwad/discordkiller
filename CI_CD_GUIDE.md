# CI/CD Pipeline Documentation

## Overview

NEXUS uses a comprehensive CI/CD pipeline built with GitHub Actions to automate testing, building, and deployment processes.

## Pipeline Architecture

```
┌─────────────────┐
│  Pull Request   │
└────────┬────────┘
         │
         ├─► CI Workflow (lint, type-check, test, build)
         ├─► Code Quality (security, coverage, format)
         └─► Dependency Review
              │
              ▼
         ┌─────────┐
         │  Merge  │
         └────┬────┘
              │
    ┌─────────┴─────────┐
    │                   │
    ▼                   ▼
┌────────┐         ┌────────┐
│  Main  │         │Develop │
└───┬────┘         └───┬────┘
    │                  │
    ├─► Docker Build   ├─► Docker Build
    │                  └─► Deploy to Staging
    │
    ▼
┌─────────┐
│  Tag    │
└────┬────┘
     │
     ├─► Docker Build (versioned)
     ├─► Create Release
     └─► Deploy to Production (manual approval)
```

## Workflows

### 1. CI Workflow (`ci.yml`)

**Triggers:**
- Push to `main` or `develop`
- Pull requests to `main` or `develop`

**Jobs:**
1. **Lint** - ESLint checks for code style
2. **Type Check** - TypeScript compilation validation
3. **Test Backend** - Jest tests with PostgreSQL and Redis
4. **Test Frontend** - Vitest tests
5. **Build** - Build all packages

**Environment:**
- Node.js 20
- pnpm 8
- PostgreSQL 16
- Redis 7

### 2. Code Quality Workflow (`code-quality.yml`)

**Triggers:**
- Pull requests only

**Jobs:**
1. **Security Audit** - Check for vulnerable dependencies
2. **Dependency Review** - Review new dependencies in PRs
3. **Code Coverage** - Generate test coverage reports
4. **Format Check** - Ensure consistent code formatting

### 3. Docker Build Workflow (`docker.yml`)

**Triggers:**
- Push to `main`
- Version tags (`v*`)

**Jobs:**
1. **Build Backend** - Multi-stage Docker build
2. **Build Frontend** - Multi-stage Docker build with nginx

**Registry:** GitHub Container Registry (ghcr.io)

**Image Tags:**
- `main` - Latest from main branch
- `v1.2.3` - Semantic version
- `1.2` - Major.minor version
- `sha-abc123` - Git commit SHA

### 4. Deploy to Staging (`deploy-staging.yml`)

**Triggers:**
- Push to `develop` branch
- Manual dispatch

**Environment:** staging

**Steps:**
1. Pull latest Docker images
2. Run database migrations
3. Deploy services
4. Health checks
5. Notifications

### 5. Deploy to Production (`deploy-production.yml`)

**Triggers:**
- Release published
- Manual dispatch with version input

**Environment:** production (with protection rules)

**Steps:**
1. Verify version
2. Create backup
3. Deploy to production
4. Health checks
5. Rollback on failure
6. Notifications

### 6. Release Workflow (`release.yml`)

**Triggers:**
- Version tags (`v*`)

**Steps:**
1. Generate changelog from commits
2. Create GitHub release
3. Include Docker image references
4. Mark as prerelease if alpha/beta/rc

## Docker Images

### Backend Image

**Base:** node:20-alpine
**Build:** Multi-stage (builder + production)
**Size:** ~200MB (optimized)

**Features:**
- pnpm workspace support
- Prisma Client generation
- Production dependencies only
- Non-root user
- Health checks

### Frontend Image

**Base:** nginx:alpine
**Build:** Multi-stage (builder + nginx)
**Size:** ~50MB (optimized)

**Features:**
- Vite production build
- Nginx with SPA routing
- Security headers
- Gzip compression
- Static asset caching

## Deployment Scripts

### deploy.sh

Main deployment script for staging and production.

**Usage:**
```bash
./scripts/deploy.sh <environment> <version>
```

**Example:**
```bash
./scripts/deploy.sh staging latest
./scripts/deploy.sh production v1.0.0
```

**Process:**
1. Validate environment
2. Load environment variables
3. Create backup
4. Pull Docker images
5. Run migrations
6. Start services
7. Health checks
8. Rollback on failure

### backup.sh

Creates backups of database, uploads, and Redis data.

**Usage:**
```bash
./scripts/backup.sh
```

**Backup includes:**
- PostgreSQL database dump
- Uploads directory (tar.gz)
- Redis RDB file
- Backup manifest with metadata

**Retention:** 7 days (automatic cleanup)

### rollback.sh

Rolls back to the latest backup.

**Usage:**
```bash
./scripts/rollback.sh
```

**Process:**
1. Find latest backup
2. Stop services
3. Restore database
4. Restore uploads
5. Restore Redis data
6. Start services
7. Health checks

### health-check.sh

Checks health of all services.

**Usage:**
```bash
./scripts/health-check.sh
```

**Checks:**
- Backend API health endpoint
- Frontend health endpoint
- PostgreSQL connection
- Redis connection

**Retries:** 30 attempts with 2s interval

### smoke-test.sh

Runs smoke tests after deployment.

**Usage:**
```bash
./scripts/smoke-test.sh
```

**Tests:**
- API endpoints
- CORS headers
- Rate limiting
- Frontend loading
- Security headers
- Database tables
- Redis operations

## Setup Instructions

### 1. GitHub Repository Setup

**Enable GitHub Actions:**
1. Go to repository Settings → Actions → General
2. Enable "Allow all actions and reusable workflows"

**Configure Environments:**
1. Go to Settings → Environments
2. Create `staging` environment
3. Create `production` environment with protection rules:
   - Required reviewers
   - Wait timer (optional)
   - Deployment branches (main only)

**Package Permissions:**
1. Go to Settings → Actions → General
2. Workflow permissions: "Read and write permissions"
3. Enable "Allow GitHub Actions to create and approve pull requests"

### 2. Secrets Configuration

No additional secrets required for basic CI/CD. The workflows use `GITHUB_TOKEN` automatically.

**Optional secrets for deployment:**
- `STAGING_SSH_KEY` - SSH key for staging server
- `PRODUCTION_SSH_KEY` - SSH key for production server
- `SLACK_WEBHOOK` - Slack notifications
- `DISCORD_WEBHOOK` - Discord notifications

### 3. Server Setup

**Requirements:**
- Docker and Docker Compose installed
- SSH access configured
- Firewall rules for ports 80, 443, 3000

**Initial setup:**
```bash
# Clone repository
git clone https://github.com/your-org/nexus.git
cd nexus

# Copy environment file
cp .env.production.example .env.production

# Edit environment variables
nano .env.production

# Make scripts executable
chmod +x scripts/*.sh

# Initial deployment
./scripts/deploy.sh production v1.0.0
```

### 4. Domain Configuration

**DNS Records:**
```
A     nexus.example.com          → server-ip
A     api.nexus.example.com      → server-ip
A     staging.nexus.example.com  → staging-ip
A     api-staging.nexus.example.com → staging-ip
```

**SSL Certificates:**
Use Let's Encrypt with certbot:
```bash
certbot --nginx -d nexus.example.com -d api.nexus.example.com
```

## Usage Guide

### Development Workflow

1. **Create feature branch:**
```bash
git checkout -b feature/new-feature
```

2. **Make changes and commit:**
```bash
git add .
git commit -m "Add new feature"
```

3. **Push and create PR:**
```bash
git push origin feature/new-feature
```

4. **CI runs automatically:**
   - Linting
   - Type checking
   - Tests
   - Code quality checks

5. **Review and merge:**
   - Address any CI failures
   - Get code review approval
   - Merge to develop

6. **Automatic staging deployment:**
   - Docker images built
   - Deployed to staging
   - Test on staging environment

### Release Workflow

1. **Create release branch:**
```bash
git checkout -b release/v1.0.0 develop
```

2. **Update version and changelog:**
```bash
# Update package.json versions
# Update CHANGELOG.md
git commit -am "Prepare v1.0.0 release"
```

3. **Merge to main:**
```bash
git checkout main
git merge release/v1.0.0
```

4. **Create version tag:**
```bash
git tag v1.0.0
git push origin main --tags
```

5. **Automatic processes:**
   - Docker images built with version tags
   - GitHub release created
   - Production deployment ready (manual approval)

6. **Deploy to production:**
   - Go to Actions → Deploy to Production
   - Click "Run workflow"
   - Select version tag
   - Approve deployment

### Hotfix Workflow

1. **Create hotfix branch from main:**
```bash
git checkout -b hotfix/critical-bug main
```

2. **Fix and commit:**
```bash
git commit -am "Fix critical bug"
```

3. **Merge to main and develop:**
```bash
git checkout main
git merge hotfix/critical-bug
git tag v1.0.1
git push origin main --tags

git checkout develop
git merge hotfix/critical-bug
git push origin develop
```

4. **Deploy hotfix:**
```bash
# Automatic Docker build
# Manual production deployment approval
```

## Monitoring and Troubleshooting

### View Workflow Runs

1. Go to repository → Actions tab
2. Select workflow from left sidebar
3. Click on specific run to view details
4. View logs for each job

### Common Issues

**Tests failing in CI:**
- Check service health (PostgreSQL, Redis)
- Verify environment variables
- Review test logs
- Run tests locally with same environment

**Docker build failing:**
- Check Dockerfile syntax
- Verify all files are included (check .dockerignore)
- Review build logs
- Test build locally

**Deployment failing:**
- Check server connectivity
- Verify Docker images are accessible
- Review deployment logs
- Check disk space and resources

**Health checks failing:**
- Verify services are running
- Check service logs
- Test endpoints manually
- Review network configuration

### Rollback Procedure

**Automatic rollback:**
- Deployment script automatically rolls back on health check failure

**Manual rollback:**
```bash
# SSH to server
ssh user@server

# Run rollback script
cd /app
./scripts/rollback.sh
```

**Emergency rollback:**
```bash
# Stop services
docker-compose -f docker-compose.prod.yml down

# Restore from backup
./scripts/rollback.sh

# Or manually restore specific version
export VERSION=v1.0.0
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml up -d
```

## Best Practices

### Code Quality
- Always run tests locally before pushing
- Keep test coverage above 80%
- Fix linting errors before committing
- Use conventional commit messages

### Security
- Never commit secrets or credentials
- Use environment variables for configuration
- Keep dependencies updated (Dependabot)
- Review security audit reports

### Deployment
- Always deploy to staging first
- Run smoke tests after deployment
- Monitor logs after deployment
- Have rollback plan ready

### Versioning
- Follow semantic versioning (MAJOR.MINOR.PATCH)
- Tag releases properly
- Maintain changelog
- Document breaking changes

## Maintenance

### Weekly Tasks
- Review Dependabot PRs
- Check CI/CD success rates
- Review deployment logs
- Monitor resource usage

### Monthly Tasks
- Update base Docker images
- Review and optimize workflows
- Clean up old Docker images
- Audit security configurations

### Quarterly Tasks
- Review and update documentation
- Evaluate CI/CD performance
- Plan infrastructure improvements
- Conduct disaster recovery drills

## Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Semantic Versioning](https://semver.org/)
- [Conventional Commits](https://www.conventionalcommits.org/)
