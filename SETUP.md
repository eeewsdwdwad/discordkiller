# NEXUS Setup Guide

This guide will help you set up the NEXUS development environment from scratch.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 20+ LTS or higher ([Download](https://nodejs.org/))
- **pnpm** 8.x or higher (`npm install -g pnpm`)
- **Docker** and **Docker Compose** ([Download](https://www.docker.com/))
- **Git** ([Download](https://git-scm.com/))

## Initial Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd discordkiller
```

### 2. Install Dependencies

```bash
pnpm install
```

This will install dependencies for all packages in the monorepo.

### 3. Environment Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration. For local development, the default values should work.

**Important**: Generate secure secrets for production:
```bash
# Generate JWT secrets
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 4. Start Docker Services

Start PostgreSQL and Redis:

```bash
docker-compose up -d
```

Verify services are running:
```bash
docker-compose ps
```

### 5. Database Setup

Generate Prisma client and run migrations:

```bash
cd packages/backend
pnpm prisma:generate
pnpm prisma:migrate
```

### 6. Start Development Servers

From the root directory:

```bash
pnpm dev
```

This will start both frontend and backend in development mode:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- Backend WebSocket: ws://localhost:3000

## Development Workflow

### Running Individual Packages

```bash
# Frontend only
pnpm --filter @nexus/frontend dev

# Backend only
pnpm --filter @nexus/backend dev
```

### Database Management

```bash
# Open Prisma Studio (database GUI)
cd packages/backend
pnpm prisma:studio

# Create a new migration
pnpm prisma:migrate

# Reset database (WARNING: deletes all data)
pnpm prisma migrate reset
```

### Code Quality

```bash
# Run linting
pnpm lint

# Format code
pnpm format

# Type checking
pnpm type-check
```

### Testing

```bash
# Run all tests
pnpm test

# Run tests for specific package
pnpm --filter @nexus/backend test
```

## Project Structure

```
nexus/
├── packages/
│   ├── frontend/          # React 19 + Vite
│   ├── backend/           # Express.js + Socket.IO
│   └── shared/            # Shared types and validators
├── docker-compose.yml     # Docker services
├── .env                   # Environment variables (not in git)
└── pnpm-workspace.yaml    # Workspace configuration
```

## Common Issues

### Port Already in Use

If ports 3000, 5173, 5432, or 6379 are already in use:

1. Stop the conflicting service
2. Or change the port in `.env` and `docker-compose.yml`

### Database Connection Error

1. Ensure Docker services are running: `docker-compose ps`
2. Check DATABASE_URL in `.env`
3. Restart services: `docker-compose restart`

### Prisma Client Not Generated

```bash
cd packages/backend
pnpm prisma:generate
```

### Module Not Found Errors

```bash
# Clean install
rm -rf node_modules packages/*/node_modules
pnpm install
```

## Next Steps

1. **Create your first user**: Visit http://localhost:5173/register
2. **Explore the API**: Check `packages/backend/src/modules/`
3. **Add features**: Follow the modular architecture pattern
4. **Read the docs**: See `ARCHITECTURE.md` for detailed information

## Useful Commands

```bash
# View logs
docker-compose logs -f postgres
docker-compose logs -f redis

# Stop services
docker-compose down

# Stop and remove volumes (deletes data)
docker-compose down -v

# Rebuild containers
docker-compose up -d --build
```

## Development Tips

1. **Hot Reload**: Both frontend and backend support hot reload
2. **Database Changes**: Always create migrations for schema changes
3. **Shared Package**: Changes in `@nexus/shared` are immediately available
4. **API Testing**: Use tools like Postman or Thunder Client
5. **WebSocket Testing**: Use Socket.IO client or browser DevTools

## Production Deployment

See `DEPLOYMENT.md` for production deployment instructions.

## Getting Help

- Check `ARCHITECTURE.md` for system design
- Review `CODEBASE_ANALYSIS.json` for project overview
- Open an issue on GitHub
- Contact the development team

## License

MIT
