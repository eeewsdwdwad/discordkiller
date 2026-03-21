# Changelog

All notable changes to NEXUS will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-03-21

### Phase 1 MVP - Initial Release

#### Added

**Communication Features**
- User authentication with JWT (access + refresh tokens)
- Server creation and management
- Text channels with real-time messaging
- Voice channels with WebRTC support
- Message editing and deletion
- Typing indicators
- User presence system (online/away/dnd/offline)
- Server invites with expiration and usage limits
- Role-based permissions (Owner/Admin/Member)

**Browser Profile Management**
- Multi-profile browser fingerprinting
- Canvas, WebGL, and audio fingerprint spoofing
- Geolocation and timezone customization
- Hardware fingerprint configuration
- Profile groups and organization
- Profile tagging system
- Cookie management per profile
- Extension management per profile
- Platform presets (Windows/Mac/Linux)

**Technical Features**
- Monorepo architecture with pnpm workspaces
- React 19 frontend with TypeScript
- Express.js backend with TypeScript
- PostgreSQL 16 database with Prisma ORM
- Redis 7.x for caching and sessions
- Socket.IO for real-time communication
- Docker and Docker Compose support
- Comprehensive test suite (unit + integration)
- Security hardening (bcrypt, rate limiting, CORS, Helmet)

**Documentation**
- Complete API documentation
- WebSocket events specification
- User guide
- Developer documentation
- Deployment guide
- Troubleshooting guide
- Code style guide
- Database schema documentation

#### Security
- Bcrypt password hashing (12 rounds)
- JWT token-based authentication
- Input validation with Zod
- SQL injection prevention (Prisma ORM)
- XSS protection
- CORS configuration
- Helmet.js security headers
- Rate limiting on all endpoints

#### Performance
- Database connection pooling
- Redis caching
- Efficient database queries with indexes
- Code splitting and lazy loading
- Optimized bundle sizes
- Virtual scrolling for long lists

---

## [Unreleased]

### Planned for Phase 2
- Direct messaging between users
- File uploads and attachments
- Rich media embeds (images, videos)
- User notifications system
- Advanced search functionality
- Message reactions
- Thread replies
- User blocking

### Planned for Phase 3
- Video calls
- Screen sharing
- Server discovery
- Mobile applications (iOS/Android)
- Advanced permission system
- Server templates
- Bots and webhooks
- Server analytics dashboard

---

## Version History

- **0.1.0** - Phase 1 MVP (2026-03-21)
  - Initial release with core communication and profile management features

---

[0.1.0]: https://github.com/your-repo/nexus/releases/tag/v0.1.0
