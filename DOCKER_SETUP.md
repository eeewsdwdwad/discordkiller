# Docker Production Setup

## Overview

NEXUS uses multi-stage Docker builds optimized for production deployment with security best practices, minimal image sizes, and health checks.

## Dockerfiles

### Backend (`packages/backend/Dockerfile`)
- **Base Image**: `node:20-alpine`
- **Build Strategy**: 3-stage build (builder, deps, production)
- **Security**: Runs as non-root user `nodejs` (UID 1001)
- **Health Check**: HTTP check on `/health` endpoint every 30s
- **Image Size**: Optimized with production dependencies only

### Frontend (`packages/frontend/Dockerfile`)
- **Base Image**: `node:20-alpine` (builder), `nginx:alpine` (production)
- **Build Strategy**: 2-stage build
- **Security**: Runs as non-root `nginx` user
- **Health Check**: HTTP check on `/health` endpoint every 30s
- **Features**: Gzip compression, security headers, SPA routing, API proxy

## Building Images

### Build Backend
```bash
docker build -f packages/backend/Dockerfile -t nexus-backend:latest .
```

### Build Frontend
```bash
docker build -f packages/frontend/Dockerfile -t nexus-frontend:latest .
```

### Build All with Docker Compose
```bash
docker-compose -f docker-compose.prod.yml build
```

## Running in Production

### Using Docker Compose
```bash
# Start all services
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop services
docker-compose -f docker-compose.prod.yml down
```

### Environment Variables

Create a `.env.production` file with:
```env
NODE_ENV=production
DATABASE_URL=postgresql://user:password@postgres:5432/nexus
REDIS_URL=redis://redis:6379
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
FRONTEND_URL=https://your-domain.com
```

## Security Features

1. **Non-root Users**: Both containers run as non-root users
2. **Minimal Base Images**: Alpine Linux for smaller attack surface
3. **Production Dependencies Only**: Dev dependencies excluded from final images
4. **Health Checks**: Automatic container health monitoring
5. **Security Headers**: Nginx configured with security headers
6. **Read-only Filesystem**: Can be enabled with `--read-only` flag

## Image Optimization

- Multi-stage builds separate build and runtime dependencies
- Production dependencies installed separately from dev dependencies
- Layer caching optimized for faster rebuilds
- `.dockerignore` files exclude unnecessary files

## Health Checks

Both services include health checks:
- **Interval**: 30 seconds
- **Timeout**: 3 seconds
- **Start Period**: 5-10 seconds
- **Retries**: 3

## Nginx Configuration

The frontend nginx configuration includes:
- SPA routing (fallback to index.html)
- API proxy to backend service
- WebSocket support for Socket.IO
- Gzip compression
- Static asset caching (1 year)
- Security headers (X-Frame-Options, CSP, etc.)

## Troubleshooting

### Build Failures
- Ensure you're building from the project root directory
- Check that all dependencies are in `pnpm-lock.yaml`
- Verify Prisma schema is valid

### Container Won't Start
- Check logs: `docker logs <container-id>`
- Verify environment variables are set
- Ensure database is accessible
- Check health check endpoint

### Permission Issues
- Containers run as non-root users
- Ensure mounted volumes have correct permissions
- Use `chown` to fix ownership if needed

## Production Checklist

- [ ] Set strong JWT secrets
- [ ] Configure SSL/TLS termination (use reverse proxy)
- [ ] Set up database backups
- [ ] Configure log aggregation
- [ ] Set resource limits (CPU, memory)
- [ ] Enable monitoring and alerting
- [ ] Review security headers
- [ ] Test health checks
- [ ] Configure auto-restart policies
- [ ] Set up CI/CD pipeline
