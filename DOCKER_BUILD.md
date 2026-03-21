# Docker Build Instructions

## Building Images Locally

### Backend Image

From the project root:

```bash
docker build -t nexus-backend -f packages/backend/Dockerfile .
```

Note: The build context is the project root (`.`) to include workspace files.

### Frontend Image

From the project root:

```bash
docker build -t nexus-frontend -f packages/frontend/Dockerfile .
```

### Testing Images

```bash
# Test backend
docker run -p 3000:3000 --env-file .env nexus-backend

# Test frontend
docker run -p 80:80 nexus-frontend
```

## Building with Docker Compose

```bash
# Build all services
docker-compose -f docker-compose.prod.yml build

# Build specific service
docker-compose -f docker-compose.prod.yml build backend
```

## Troubleshooting

### pnpm lockfile issues

If you get lockfile compatibility errors:

```bash
# Update lockfile
pnpm install

# Or rebuild without cache
docker build --no-cache -t nexus-backend -f packages/backend/Dockerfile .
```

### Build context issues

Always build from project root, not from package directories:

```bash
# ✓ Correct
docker build -f packages/backend/Dockerfile .

# ✗ Wrong
cd packages/backend && docker build -f Dockerfile .
```

### Missing files

Check `.dockerignore` files to ensure required files aren't excluded.
