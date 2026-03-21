# NEXUS

A modern, real-time communication platform built with React 19, TypeScript, Node.js, and PostgreSQL.

## Project Structure

```
nexus/
├── packages/
│   ├── frontend/     # React 19 + Vite frontend
│   ├── backend/      # Express.js + Socket.IO backend
│   └── shared/       # Shared types and utilities
├── docker/           # Docker configurations
└── docs/            # Documentation
```

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Zustand
- **Backend**: Node.js, Express.js, TypeScript, Socket.IO
- **Database**: PostgreSQL 16, Prisma ORM
- **Cache**: Redis 7.x
- **Real-time**: Socket.IO, WebRTC

## Getting Started

### Prerequisites

- Node.js 20.x or higher
- pnpm 8.x or higher
- Docker and Docker Compose

### Installation

```bash
# Install dependencies
pnpm install

# Start development environment
docker-compose up -d
pnpm dev
```

## Development

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- WebSocket: ws://localhost:3000

## Phase 1 MVP Features

- ✅ User authentication (register/login)
- ✅ Server creation and management
- ✅ Text channels
- ✅ Real-time messaging
- ✅ Voice channels with WebRTC
- ✅ Server invites

## License

MIT
