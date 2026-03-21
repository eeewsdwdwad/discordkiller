# NEXUS Quick Start Guide

Get NEXUS running in 5 minutes!

## Prerequisites Check

```bash
node --version    # Should be 20.x or higher
pnpm --version    # Should be 8.x or higher
docker --version  # Should be installed
```

If any are missing, install them first (see SETUP.md).

## Quick Start

### 1. Install Dependencies (2 min)

```bash
cd /root/discordkiller
pnpm install
```

### 2. Start Services (1 min)

```bash
# Start PostgreSQL and Redis
docker-compose up -d

# Verify services are running
docker-compose ps
```

### 3. Setup Database (1 min)

```bash
cd packages/backend
pnpm prisma:generate
pnpm prisma:migrate
cd ../..
```

### 4. Start Development (1 min)

```bash
# Start both frontend and backend
pnpm dev
```

## Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

## First Steps

1. Open http://localhost:5173/register
2. Create your account
3. Start exploring!

## Troubleshooting

### Ports Already in Use?

```bash
# Check what's using the ports
lsof -i :3000  # Backend
lsof -i :5173  # Frontend
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis
```

### Database Connection Issues?

```bash
# Restart Docker services
docker-compose restart

# Check logs
docker-compose logs postgres
```

### Module Not Found?

```bash
# Clean reinstall
rm -rf node_modules packages/*/node_modules
pnpm install
```

## Development Commands

```bash
# Start development servers
pnpm dev

# Run type checking
pnpm type-check

# Run linting
pnpm lint

# Format code
pnpm format

# Open database GUI
cd packages/backend && pnpm prisma:studio
```

## Project Structure

```
nexus/
├── packages/
│   ├── frontend/     # React app (localhost:5173)
│   ├── backend/      # API server (localhost:3000)
│   └── shared/       # Shared code
├── docker-compose.yml
└── .env              # Configuration
```

## What's Next?

- Read [ARCHITECTURE.md](ARCHITECTURE.md) to understand the system
- Check [PROJECT_STATUS.md](PROJECT_STATUS.md) for current progress
- See [CONTRIBUTING.md](CONTRIBUTING.md) to start developing

## Need Help?

- Check [SETUP.md](SETUP.md) for detailed setup instructions
- Review [CODEBASE_ANALYSIS.json](CODEBASE_ANALYSIS.json) for project overview
- Open an issue on GitHub

Happy coding! 🚀
