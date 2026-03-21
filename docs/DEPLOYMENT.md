# Deployment Guide

## Production Deployment

### Prerequisites

- Node.js 18+ LTS
- PostgreSQL 14+
- Redis 6+
- Nginx or Apache (for reverse proxy)
- SSL certificate (Let's Encrypt recommended)
- Domain name

### 1. Server Setup

#### Update system packages
```bash
sudo apt update && sudo apt upgrade -y
```

#### Install Node.js
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

#### Install PostgreSQL
```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

#### Install Redis
```bash
sudo apt install -y redis-server
sudo systemctl start redis
sudo systemctl enable redis
```

### 2. Database Setup

```bash
sudo -u postgres psql

CREATE DATABASE nexus;
CREATE USER nexus_user WITH ENCRYPTED PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE nexus TO nexus_user;
\q
```

### 3. Application Setup

#### Clone repository
```bash
cd /var/www
git clone <repository-url> nexus
cd nexus
```

#### Install dependencies
```bash
npm install --production
```

#### Configure environment variables
```bash
cp .env.example .env
nano .env
```

**Production .env:**
```env
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://yourdomain.com

DATABASE_URL=postgresql://nexus_user:secure_password@localhost:5432/nexus
REDIS_URL=redis://localhost:6379

JWT_SECRET=<generate-strong-secret>
JWT_REFRESH_SECRET=<generate-strong-secret>

MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_API_KEY=<your-key>

ADMIN_EMAILS=admin@yourdomain.com
```

#### Run database migrations
```bash
cd packages/backend
npx prisma migrate deploy
npx prisma generate
```

#### Build applications
```bash
cd /var/www/nexus
npm run build
```

### 4. Process Manager (PM2)

#### Install PM2
```bash
sudo npm install -g pm2
```

#### Create PM2 ecosystem file
```bash
nano ecosystem.config.js
```

```javascript
module.exports = {
  apps: [{
    name: 'nexus-backend',
    cwd: '/var/www/nexus/packages/backend',
    script: 'dist/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '/var/log/nexus/backend-error.log',
    out_file: '/var/log/nexus/backend-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true
  }]
};
```

#### Start application
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### 5. Nginx Configuration

#### Install Nginx
```bash
sudo apt install -y nginx
```

#### Create Nginx configuration
```bash
sudo nano /etc/nginx/sites-available/nexus
```

```nginx
# HTTP - Redirect to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS - Main configuration
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Frontend
    location / {
        root /var/www/nexus/packages/frontend/dist;
        try_files $uri $uri/ /index.html;

        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # WebSocket
    location /socket.io {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket timeouts
        proxy_connect_timeout 7d;
        proxy_send_timeout 7d;
        proxy_read_timeout 7d;
    }

    # File uploads
    location /uploads {
        alias /var/www/nexus/packages/backend/uploads;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Max upload size
    client_max_body_size 10M;
}
```

#### Enable site and restart Nginx
```bash
sudo ln -s /etc/nginx/sites-available/nexus /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 6. SSL Certificate (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### 7. Firewall Configuration

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 8. Monitoring and Logging

#### View logs
```bash
pm2 logs nexus-backend
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

#### Monitor processes
```bash
pm2 monit
pm2 status
```

### 9. Backup Strategy

#### Database backup script
```bash
#!/bin/bash
BACKUP_DIR="/var/backups/nexus"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup database
pg_dump -U nexus_user nexus | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup uploads
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /var/www/nexus/packages/backend/uploads

# Keep only last 7 days
find $BACKUP_DIR -name "*.gz" -mtime +7 -delete
```

#### Add to crontab
```bash
crontab -e
# Add: 0 2 * * * /path/to/backup.sh
```

### 10. Performance Optimization

#### Enable Gzip compression in Nginx
```nginx
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;
```

#### PostgreSQL tuning
```bash
sudo nano /etc/postgresql/14/main/postgresql.conf
```

```conf
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
work_mem = 4MB
min_wal_size = 1GB
max_wal_size = 4GB
```

#### Redis tuning
```bash
sudo nano /etc/redis/redis.conf
```

```conf
maxmemory 256mb
maxmemory-policy allkeys-lru
```

### 11. Security Hardening

#### Disable root SSH login
```bash
sudo nano /etc/ssh/sshd_config
# Set: PermitRootLogin no
sudo systemctl restart sshd
```

#### Install fail2ban
```bash
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

#### Regular updates
```bash
sudo apt update && sudo apt upgrade -y
```

### 12. Health Checks

Create a monitoring script:
```bash
#!/bin/bash
if ! curl -f http://localhost:3000/health > /dev/null 2>&1; then
    pm2 restart nexus-backend
    echo "Backend restarted at $(date)" >> /var/log/nexus/restart.log
fi
```

Add to crontab:
```bash
*/5 * * * * /path/to/health-check.sh
```

## Docker Deployment

### Docker Compose

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: nexus
      POSTGRES_USER: nexus_user
      POSTGRES_PASSWORD: secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:6-alpine
    ports:
      - "6379:6379"

  backend:
    build: ./packages/backend
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://nexus_user:secure_password@postgres:5432/nexus
      REDIS_URL: redis://redis:6379
    ports:
      - "3000:3000"
    depends_on:
      - postgres
      - redis

  frontend:
    build: ./packages/frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

Run with:
```bash
docker-compose up -d
```

## Troubleshooting

### Backend won't start
- Check logs: `pm2 logs nexus-backend`
- Verify database connection
- Check environment variables
- Ensure migrations are run

### WebSocket connection fails
- Check Nginx WebSocket configuration
- Verify firewall rules
- Check CORS settings

### High memory usage
- Adjust PM2 instances
- Tune PostgreSQL settings
- Check for memory leaks in logs

### Slow performance
- Enable Redis caching
- Optimize database queries
- Add database indexes
- Enable Nginx caching
