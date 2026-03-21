# CI/CD Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Enable GitHub Actions

```bash
# Go to your repository on GitHub
# Settings → Actions → General
# ✓ Allow all actions and reusable workflows
# ✓ Read and write permissions
```

### 2. Configure Environments

```bash
# Settings → Environments → New environment
# Create: "staging" and "production"
# For production, add protection rules:
#   - Required reviewers
#   - Deployment branches: main only
```

### 3. Test Locally

```bash
# Run the pipeline test suite
./scripts/test-pipeline.sh

# This checks:
# ✓ All workflows exist
# ✓ Docker files are valid
# ✓ Scripts are executable
# ✓ Docker builds work
```

### 4. Push and Watch

```bash
# Create a feature branch
git checkout -b feature/test-cicd

# Make a small change
echo "# Test" >> TEST.md

# Commit and push
git add TEST.md
git commit -m "test: verify CI/CD pipeline"
git push origin feature/test-cicd

# Create PR on GitHub
# Watch the CI workflow run automatically!
```

## 📋 What Happens Automatically

### On Pull Request
- ✅ Linting
- ✅ Type checking
- ✅ Unit tests (backend + frontend)
- ✅ Security audit
- ✅ Code coverage
- ✅ Format check

### On Merge to Develop
- ✅ All CI checks
- ✅ Docker images built
- ✅ Deploy to staging
- ✅ Health checks

### On Merge to Main
- ✅ All CI checks
- ✅ Docker images built (tagged with 'main')

### On Version Tag (v1.0.0)
- ✅ Docker images built (tagged with version)
- ✅ GitHub release created
- ✅ Production deployment ready (manual approval)

## 🎯 Common Tasks

### Deploy to Staging
```bash
# Automatic on push to develop
git checkout develop
git merge feature/my-feature
git push origin develop
# → Staging deployment starts automatically
```

### Deploy to Production
```bash
# 1. Merge to main
git checkout main
git merge develop
git push origin main

# 2. Create version tag
git tag v1.0.0
git push origin v1.0.0

# 3. Approve deployment
# Go to Actions → Deploy to Production → Approve
```

### Rollback Production
```bash
# SSH to production server
ssh user@prod-server

# Run rollback script
cd /app
./scripts/rollback.sh
```

## 🔧 Server Setup

### Initial Setup
```bash
# On your server
git clone https://github.com/your-org/nexus.git
cd nexus

# Copy and configure environment
cp .env.production.example .env.production
nano .env.production

# Deploy
./scripts/deploy.sh production v1.0.0
```

### Environment Variables
Edit `.env.production` with your values:
- Database credentials
- Redis password
- JWT secrets (use long random strings)
- OAuth credentials (Google, GitHub, Discord)
- Stripe keys
- Domain URLs

## 📊 Monitoring

### View Workflow Status
```bash
# GitHub → Actions tab
# See all workflow runs and their status
```

### Check Deployment Health
```bash
# On server
./scripts/health-check.sh

# Or remotely
curl https://nexus.example.com/health
curl https://api.nexus.example.com/health
```

### View Logs
```bash
# On server
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend
```

## 🆘 Troubleshooting

### CI Failing?
```bash
# Run tests locally first
pnpm test
pnpm lint
pnpm type-check

# Check workflow logs on GitHub
# Actions → Failed workflow → View logs
```

### Docker Build Failing?
```bash
# Test build locally
docker build -f packages/backend/Dockerfile .
docker build -f packages/frontend/Dockerfile .

# Check for:
# - Missing files
# - Syntax errors
# - Network issues
```

### Deployment Failing?
```bash
# Check server connectivity
ssh user@server

# Check Docker images
docker images | grep nexus

# Check running containers
docker ps

# View logs
docker-compose logs
```

## 📚 Full Documentation

- **[CI_CD_GUIDE.md](./CI_CD_GUIDE.md)** - Complete CI/CD documentation
- **[.github/workflows/README.md](./.github/workflows/README.md)** - Workflow details
- **[DOCKER_BUILD.md](./DOCKER_BUILD.md)** - Docker build instructions
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Deployment procedures

## ✅ Checklist

Before going live:

- [ ] GitHub Actions enabled
- [ ] Environments configured (staging, production)
- [ ] Production protection rules set
- [ ] Server set up with Docker
- [ ] Environment variables configured
- [ ] Domain DNS configured
- [ ] SSL certificates installed
- [ ] Test deployment to staging
- [ ] Verify health checks pass
- [ ] Run smoke tests
- [ ] Test rollback procedure
- [ ] Set up monitoring/alerts
- [ ] Document runbook for team

## 🎉 You're Ready!

Your CI/CD pipeline is now set up and ready to use. Every push will be tested, every merge will be deployed, and you have automatic rollback if anything goes wrong.

Happy deploying! 🚀
