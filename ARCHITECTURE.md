# NEXUS Architecture

## Overview

NEXUS is a modern real-time communication platform built with a monorepo architecture using pnpm workspaces. The project is divided into three main packages: frontend, backend, and shared.

## Technology Stack

### Frontend
- **Framework**: React 19
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Real-time**: Socket.IO Client

### Backend
- **Runtime**: Node.js 20.x
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL 16 with Prisma ORM
- **Cache**: Redis 7.x
- **Real-time**: Socket.IO
- **Authentication**: JWT with refresh tokens
- **Password Hashing**: bcrypt

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Package Manager**: pnpm with workspaces

## Project Structure

```
nexus/
├── packages/
│   ├── frontend/          # React application
│   │   ├── src/
│   │   │   ├── components/    # Reusable UI components
│   │   │   ├── features/      # Feature-specific components
│   │   │   ├── hooks/         # Custom React hooks
│   │   │   ├── lib/           # Third-party integrations
│   │   │   ├── pages/         # Page components
│   │   │   ├── stores/        # Zustand stores
│   │   │   ├── types/         # TypeScript types
│   │   │   └── utils/         # Utility functions
│   │   └── public/            # Static assets
│   │
│   ├── backend/           # Express.js API
│   │   ├── src/
│   │   │   ├── modules/       # Feature modules
│   │   │   │   ├── auth/
│   │   │   │   ├── servers/
│   │   │   │   ├── channels/
│   │   │   │   └── messages/
│   │   │   ├── middleware/    # Express middleware
│   │   │   ├── utils/         # Utility functions
│   │   │   ├── config/        # Configuration
│   │   │   └── types/         # TypeScript types
│   │   └── prisma/            # Database schema & migrations
│   │
│   └── shared/            # Shared code
│       └── src/
│           ├── types/         # Shared TypeScript types
│           ├── validators/    # Zod validation schemas
│           └── constants/     # Shared constants
│
├── docker/                # Docker configurations
└── docs/                  # Documentation
```

## Architecture Patterns

### Monorepo Structure
- Uses pnpm workspaces for efficient dependency management
- Shared package contains common types and validators
- Frontend and backend can import from shared package

### Backend Architecture
- **Modular Design**: Features organized into self-contained modules
- **Layered Architecture**:
  - Routes: Define API endpoints
  - Controllers: Handle request/response logic
  - Services: Business logic
  - Database: Prisma ORM for data access

### Frontend Architecture
- **Component-Based**: Reusable React components
- **Feature-Based Organization**: Related components grouped by feature
- **State Management**: Zustand for global state
- **API Layer**: Centralized Axios instance with interceptors

## Data Flow

### Authentication Flow
1. User submits credentials
2. Backend validates and generates JWT tokens
3. Tokens stored in localStorage
4. Access token sent with each API request
5. Refresh token used to obtain new access token

### Real-time Communication
1. Client connects to Socket.IO server
2. User joins rooms (servers/channels)
3. Messages broadcast to room members
4. Client updates UI in real-time

## Database Schema

### Core Models
- **User**: User accounts and profiles
- **Server**: Communication servers
- **ServerMember**: User membership in servers
- **Channel**: Text and voice channels
- **Message**: Chat messages
- **VoiceSession**: Voice channel sessions
- **Invite**: Server invite codes
- **Role**: Permission roles

### Relationships
- User → ServerMember (one-to-many)
- Server → Channel (one-to-many)
- Channel → Message (one-to-many)
- User → Message (one-to-many)

## Security

### Authentication
- Passwords hashed with bcrypt (12 rounds)
- JWT access tokens (15 min expiry)
- JWT refresh tokens (7 day expiry)
- HTTP-only cookies for token storage (production)

### Authorization
- Role-based access control (RBAC)
- Server-level permissions
- Channel-level permissions

### Data Protection
- Input validation with Zod
- SQL injection prevention (Prisma)
- XSS protection
- CORS configuration
- Helmet.js security headers
- Rate limiting

## API Design

### REST Endpoints
- `/api/auth/*` - Authentication
- `/api/servers/*` - Server management
- `/api/channels/*` - Channel management
- `/api/messages/*` - Message operations

### WebSocket Events
- `message:new` - New message
- `message:update` - Message edited
- `message:delete` - Message deleted
- `user:typing` - Typing indicator
- `voice:join` - User joined voice
- `voice:leave` - User left voice

## Development Workflow

### Local Development
1. Start Docker services: `docker-compose up -d`
2. Install dependencies: `pnpm install`
3. Run migrations: `pnpm --filter @nexus/backend prisma:migrate`
4. Start dev servers: `pnpm dev`

### Environment Variables
- Database connection strings
- JWT secrets
- Redis URL
- Frontend URL for CORS

## Performance Considerations

### Frontend
- Code splitting with React.lazy
- Optimized bundle size
- Efficient re-renders with React 19
- Virtual scrolling for long lists

### Backend
- Database connection pooling
- Redis caching for frequently accessed data
- Efficient database queries with Prisma
- Rate limiting to prevent abuse

### Real-time
- Socket.IO rooms for efficient broadcasting
- Redis adapter for horizontal scaling
- Connection management

## Scalability

### Horizontal Scaling
- Stateless backend servers
- Redis for session storage
- Socket.IO Redis adapter for multi-server

### Database
- Proper indexing
- Query optimization
- Connection pooling
- Read replicas (future)

## Testing Strategy

### Unit Tests
- Utility functions
- Validation schemas
- Business logic
- React hooks

### Integration Tests
- API endpoints
- Database operations
- WebSocket events

### E2E Tests
- User flows
- Critical paths
- Cross-browser testing

## Deployment

### Production Considerations
- Environment-specific configurations
- Database migrations
- SSL/TLS certificates
- CDN for static assets
- Monitoring and logging
- Backup strategy

## Future Enhancements

### Phase 2
- Direct messaging
- File uploads
- Rich media embeds
- User presence
- Notifications

### Phase 3
- Video calls
- Screen sharing
- Server discovery
- Mobile apps
- Advanced permissions
