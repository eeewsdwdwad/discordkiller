# NEXUS Deployment Guide

Complete guide for deploying NEXUS to production environments.

---

## 🚀 Deployment Overview

NEXUS can be deployed to various platforms:
- **Docker-based**: Any platform supporting Docker (AWS ECS, Google Cloud Run, etc.)
- **Traditional VPS**: Ubuntu/Debian servers with Node.js
- **Platform-as-a-Service**: Heroku, Railway, Render, etc.
- **Kubernetes**: For large-scale deployments

---

## 📋 Pre-Deployment Checklist

### Security
- [ ] Generate strong JWT secrets
- [ ] Configure CORS for production domain
- [ ] Set up SSL/TLS certificates
- [ ] Review and update security headers
- [ ] Enable rate limiting
- [ ] Set secure cookie flags
- [ ] Review environment variables

### Database
- [ ] Set up production PostgreSQL instance
- [ ] Configure connection pooling
- [ ] Set up automated backups
- [ ] Plan migration strategy
- [ ] Configure read replicas (if needed)

### Infrastructure
- [ ] Set up Redis instance
- [ ] Configure CDN for static assets
- [ ] Set up monitoring and logging
- [ ] Configure error tracking
- [ ] Set up health checks
- [ ] Plan scaling strategy

### Application
- [ ] Build and test production bundles
- [ ] Run all tests
- [ ] Review and optimize bundle sizes
- [ ] Configure environment variables
- [ ] Set up CI/CD pipeline

---

## 🔐 Environment Configuration

### Production Environment Variables

Create a `.env.production` file:

```bash
# Database
DATABASE_URL="postgresql://user:password@host:5432/nexus?sslmode=require"

# Redis
REDIS_URL="redis://user:password@host:6379"

# JWT Secrets (Generate with: openssl rand -hex 64)
JWT_SECRET="your-production-jwt-secret-min-64-chars"
JWT_REFRESH_SECRET="your-production-refresh-secret-min-64-chars"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Server
NODE_ENV="production"
PORT=3000
FRONTEND_URL="https://yourdomain.com"

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR="/var/app/uploads"

# CORS
CORS_ORIGIN="https://yourdomain.com"

# Security
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL="info"
```

### Generating Secrets

```bash
# Generate JWT secrets
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Or use OpenSSL
openssl rand -hex 64
```

---

## 🐳 Docker Deployment

### Production Dockerfile

Create `Dockerfile.production`:

```dockerfile
# Backend Dockerfile
FROM node:20-alpine AS base

# Install pnpm
RUN npm install -g pnpm

# Build stage
FROM base AS builder
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/backend/package.json ./packages/backend/
COPY packages/shared/package.json ./packages/shared/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY packages/backend ./packages/backend
COPY packages/shared ./packages/shared

# Generate Prisma client
WORKDIR /app/packages/backend
RUN pnpm prisma:generate

# Build application
RUN pnpm build

# Production stage
FROM node:20-alpine AS production
WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/backend/package.json ./packages/backend/
COPY packages/shared/package.json ./packages/shared/

# Install production dependencies only
RUN pnpm install --frozen-lockfile --prod

# Copy built application
COPY --from=builder /app/packages/backend/dist ./packages/backend/dist
COPY --from=builder /app/packages/backend/prisma ./packages/backend/prisma
COPY --from=builder /app/packages/backend/node_modules/.prisma ./packages/backend/node_modules/.prisma

# Set working directory
WORKDIR /app/packages/backend

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1))"

# Start application
CMD ["node", "dist/server.js"]
```

### Frontend Dockerfile

```dockerfile
# Frontend Dockerfile
FROM node:20-alpine AS base

# Install pnpm
RUN npm install -g pnpm

# Build stage
FROM base AS builder
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/frontend/package.json ./packages/frontend/
COPY packages/shared/package.json ./packages/shared/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY packages/frontend ./packages/frontend
COPY packages/shared ./packages/shared

# Build application
WORKDIR /app/packages/frontend
RUN pnpm build

# Production stage with nginx
FROM nginx:alpine AS production

# Copy built files
COPY --from=builder /app/packages/frontend/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose for Production

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    restart: always
    environment:
      POSTGRES_USER: nexus
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: nexus
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U nexus"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    restart: always
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5

  backend:
    build:
      context: .
      dockerfile: Dockerfile.backend
    restart: always
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://nexus:${POSTGRES_PASSWORD}@postgres:5432/nexus
      REDIS_URL: redis://:${REDIS_PASSWORD}@redis:6379
      JWT_SECRET: ${JWT_SECRET}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET}
      NODE_ENV: production
      FRONTEND_URL: ${FRONTEND_URL}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 3s
      retries: 3

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    restart: always
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend
    volumes:
      - ./ssl:/etc/nginx/ssl:ro

volumes:
  postgres_data:
  redis_data:
```

### Deploy with Docker Compose

```bash
# Build images
docker-compose -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Run migrations
docker-compose -f docker-compose.prod.yml exec backend pnpm prisma migrate deploy

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop services
docker-compose -f docker-compose.prod.yml down
```

---

## ☁️ Cloud Platform Deployments

### AWS Deployment

#### Using AWS ECS (Elastic Container Service)

1. **Push Docker images to ECR**:
```bash
# Authenticate Docker to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Build and tag images
docker build -t nexus-backend -f Dockerfile.backend .
docker tag nexus-backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/nexus-backend:latest

# Push to ECR
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/nexus-backend:latest
```

2. **Set up RDS PostgreSQL**:
   - Create RDS PostgreSQL instance
   - Configure security groups
   - Note connection string

3. **Set up ElastiCache Redis**:
   - Create Redis cluster
   - Configure security groups
   - Note connection string

4. **Create ECS Task Definition**:
   - Define container configurations
   - Set environment variables
   - Configure health checks
   - Set resource limits

5. **Create ECS Service**:
   - Configure load balancer
   - Set auto-scaling policies
   - Deploy task definition

#### Using AWS Elastic Beanstalk

```bash
# Install EB CLI
pip install awsebcli

# Initialize Elastic Beanstalk
eb init -p docker nexus

# Create environment
eb create nexus-prod

# Set environment variables
eb setenv DATABASE_URL="..." REDIS_URL="..." JWT_SECRET="..."

# Deploy
eb deploy

# Open application
eb open
```

### Google Cloud Platform

#### Using Google Cloud Run

```bash
# Build and push to Container Registry
gcloud builds submit --tag gcr.io/PROJECT_ID/nexus-backend

# Deploy to Cloud Run
gcloud run deploy nexus-backend \
  --image gcr.io/PROJECT_ID/nexus-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars DATABASE_URL="...",REDIS_URL="...",JWT_SECRET="..."

# Set up Cloud SQL (PostgreSQL)
gcloud sql instances create nexus-db \
  --database-version=POSTGRES_16 \
  --tier=db-f1-micro \
  --region=us-central1

# Set up Memorystore (Redis)
gcloud redis instances create nexus-redis \
  --size=1 \
  --region=us-central1
```

### Heroku Deployment

```bash
# Login to Heroku
heroku login

# Create application
heroku create nexus-app

# Add PostgreSQL
heroku addons:create heroku-postgresql:mini

# Add Redis
heroku addons:create heroku-redis:mini

# Set environment variables
heroku config:set JWT_SECRET="..." JWT_REFRESH_SECRET="..."

# Deploy
git push heroku main

# Run migrations
heroku run pnpm --filter @nexus/backend prisma migrate deploy

# Open application
heroku open
```

### Railway Deployment

1. Connect GitHub repository
2. Add PostgreSQL and Redis services
3. Configure environment variables
4. Deploy automatically on push

### DigitalOcean App Platform

1. Connect GitHub repository
2. Configure build settings
3. Add managed PostgreSQL database
4. Add managed Redis database
5. Set environment variables
6. Deploy

---

## 🖥️ VPS Deployment (Ubuntu/Debian)

### Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install pnpm
npm install -g pnpm

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Redis
sudo apt install -y redis-server

# Install Nginx
sudo apt install -y nginx

# Install PM2 (process manager)
npm install -g pm2
```

### Application Setup

```bash
# Create application user
sudo useradd -m -s /bin/bash nexus

# Clone repository
sudo -u nexus git clone <repo-url> /home/nexus/app
cd /home/nexus/app

# Install dependencies
sudo -u nexus pnpm install

# Build application
sudo -u nexus pnpm build

# Set up environment variables
sudo -u nexus cp .env.example .env
sudo -u nexus nano .env  # Edit with production values

# Run migrations
cd packages/backend
sudo -u nexus pnpm prisma migrate deploy
cd ../..
```

### PM2 Configuration

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [
    {
      name: 'nexus-backend',
      cwd: '/home/nexus/app/packages/backend',
      script: 'dist/server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
      },
      error_file: '/var/log/nexus/backend-error.log',
      out_file: '/var/log/nexus/backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
  ],
};
```

Start with PM2:

```bash
# Start application
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Set up PM2 to start on boot
pm2 startup systemd
```

### Nginx Configuration

Create `/etc/nginx/sites-available/nexus`:

```nginx
# Backend API
upstream backend {
    server localhost:3000;
}

# Frontend
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Frontend
    root /home/nexus/app/packages/frontend/dist;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # API proxy
    location /api {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket proxy
    location /socket.io {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Frontend routes
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/nexus /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal is set up automatically
# Test renewal
sudo certbot renew --dry-run
```

---

## 📊 Monitoring & Logging

### Application Monitoring

**PM2 Monitoring**:
```bash
# View status
pm2 status

# View logs
pm2 logs

# Monitor resources
pm2 monit
```

**Health Checks**:
```bash
# Backend health
curl https://yourdomain.com/api/health

# Expected response
{"status":"ok","timestamp":"2026-03-21T10:00:00.000Z"}
```

### Log Management

**Centralized Logging**:
- Use services like Papertrail, Loggly, or ELK stack
- Configure log rotation
- Set up log alerts

**Log Rotation**:

Create `/etc/logrotate.d/nexus`:

```
/var/log/nexus/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 nexus nexus
    sharedscripts
    postrotate
        pm2 reloadLogs
    endscript
}
```

### Error Tracking

Integrate Sentry or similar:

```typescript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
        with:
          version: 8
      - uses: actions/setup-node@v3
        with:
          node-version: 20
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm test
      - run: pnpm lint
      - run: pnpm type-check

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /home/nexus/app
            git pull origin main
            pnpm install
            pnpm build
            cd packages/backend
            pnpm prisma migrate deploy
            cd ../..
            pm2 reload ecosystem.config.js
```

---

## 🔧 Database Migrations

### Production Migration Strategy

```bash
# 1. Backup database
pg_dump -U nexus -d nexus > backup-$(date +%Y%m%d).sql

# 2. Test migration on staging
pnpm prisma migrate deploy --preview-feature

# 3. Apply to production
pnpm prisma migrate deploy

# 4. Verify migration
pnpm prisma migrate status
```

### Rollback Strategy

```bash
# Restore from backup
psql -U nexus -d nexus < backup-20260321.sql

# Or use Prisma migration rollback (if available)
pnpm prisma migrate resolve --rolled-back <migration-name>
```

---

## 📈 Scaling Strategies

### Horizontal Scaling

**Load Balancing**:
- Use Nginx, HAProxy, or cloud load balancers
- Distribute traffic across multiple backend instances
- Configure session affinity for WebSocket connections

**Redis Adapter for Socket.IO**:
```typescript
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();

await Promise.all([pubClient.connect(), subClient.connect()]);

io.adapter(createAdapter(pubClient, subClient));
```

### Vertical Scaling

- Increase server resources (CPU, RAM)
- Optimize database queries
- Implement caching strategies
- Use CDN for static assets

### Database Scaling

- Set up read replicas
- Implement connection pooling
- Optimize indexes
- Archive old data

---

## 🔒 Security Hardening

### Server Security

```bash
# Configure firewall
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# Disable root login
sudo nano /etc/ssh/sshd_config
# Set: PermitRootLogin no

# Set up fail2ban
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
```

### Application Security

- Enable HTTPS only
- Set secure headers (Helmet.js)
- Implement rate limiting
- Use environment variables for secrets
- Regular security audits
- Keep dependencies updated

---

## 📝 Post-Deployment Checklist

- [ ] Verify all services are running
- [ ] Test authentication flow
- [ ] Test WebSocket connections
- [ ] Verify database migrations
- [ ] Check SSL certificate
- [ ] Test health endpoints
- [ ] Verify monitoring and logging
- [ ] Test backup and restore procedures
- [ ] Document deployment process
- [ ] Set up alerts and notifications

---

## 🆘 Troubleshooting

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common deployment issues and solutions.

---

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [PM2 Documentation](https://pm2.keymetrics.io/docs/)
- [Let's Encrypt Documentation](https://letsencrypt.org/docs/)
- [AWS Documentation](https://docs.aws.amazon.com/)
- [Google Cloud Documentation](https://cloud.google.com/docs)

---

For development setup, see [SETUP.md](SETUP.md).

For architecture details, see [ARCHITECTURE.md](ARCHITECTURE.md).
