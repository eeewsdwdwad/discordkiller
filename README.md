# NEXUS

A modern, real-time communication platform built with React 19, TypeScript, Node.js, and PostgreSQL. NEXUS provides Discord-like functionality with servers, channels, real-time messaging, voice chat, and advanced browser profile management.

## ✨ Features

### Phase 1 MVP (Complete)

**Communication**
- 🔐 User authentication (JWT-based with refresh tokens)
- 🏢 Server creation and management
- 💬 Text channels with real-time messaging
- 🎤 Voice channels with WebRTC support
- 📝 Message editing and deletion
- ⌨️ Typing indicators
- 👥 User presence (online/away/dnd/offline)
- 🔗 Server invites with expiration and usage limits
- 👑 Role-based permissions (Owner/Admin/Member)

**Browser Profile Management**
- 🌐 Multi-profile browser fingerprinting
- 🎭 Canvas, WebGL, and audio fingerprint spoofing
- 🌍 Geolocation and timezone customization
- 🔧 Hardware fingerprint configuration
- 📁 Profile groups and organization
- 🏷️ Profile tagging system
- 🍪 Cookie management per profile
- 🔌 Extension management per profile

## 🚀 Quick Start

Get NEXUS running in 5 minutes:

```bash
# Clone and install
git clone <repository-url>
cd discordkiller
pnpm install

# Start services
docker-compose up -d

# Setup database
cd packages/backend
pnpm prisma:generate
pnpm prisma:migrate
cd ../..

# Start development
pnpm dev
```

**Access the application:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- API Health: http://localhost:3000/health

See [QUICKSTART.md](QUICKSTART.md) for detailed instructions.

## 📚 Documentation

### Getting Started
- [Quick Start Guide](QUICKSTART.md) - Get running in 5 minutes
- [Setup Guide](SETUP.md) - Detailed installation instructions
- [User Guide](USER_GUIDE.md) - How to use NEXUS
- [Features](FEATURES.md) - Complete feature documentation

### Development
- [Architecture](ARCHITECTURE.md) - System design and architecture
- [API Specification](API_SPECIFICATION.md) - REST API documentation
- [WebSocket Events](SOCKETIO_EVENTS.md) - Real-time event documentation
- [Database Schema](DATABASE.md) - Database structure and migrations
- [Contributing](CONTRIBUTING.md) - How to contribute
- [Code Style](CODE_STYLE.md) - Coding standards and conventions

### Deployment
- [Deployment Guide](DEPLOYMENT.md) - Production deployment
- [Troubleshooting](TROUBLESHOOTING.md) - Common issues and solutions

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Real-time**: Socket.IO Client

### Backend
- **Runtime**: Node.js 20+ LTS
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL 16 with Prisma ORM
- **Cache**: Redis 7.x
- **Real-time**: Socket.IO
- **Authentication**: JWT with bcrypt
- **Validation**: Zod

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Package Manager**: pnpm workspaces
- **Testing**: Jest with Supertest

## 📁 Project Structure

```
nexus/
├── packages/
│   ├── frontend/          # React 19 application
│   │   ├── src/
│   │   │   ├── components/    # Reusable UI components
│   │   │   ├── features/      # Feature-specific components
│   │   │   ├── hooks/         # Custom React hooks
│   │   │   ├── lib/           # Third-party integrations
│   │   │   ├── pages/         # Page components
│   │   │   ├── stores/        # Zustand stores
│   │   │   └── utils/         # Utility functions
│   │   └── public/            # Static assets
│   │
│   ├── backend/           # Express.js API server
│   │   ├── src/
│   │   │   ├── modules/       # Feature modules
│   │   │   ├── middleware/    # Express middleware
│   │   │   ├── utils/         # Utility functions
│   │   │   ├── config/        # Configuration
│   │   │   └── __tests__/     # Test files
│   │   └── prisma/            # Database schema & migrations
│   │
│   └── shared/            # Shared code between packages
│       └── src/
│           ├── types/         # Shared TypeScript types
│           ├── validators/    # Zod validation schemas
│           └── constants/     # Shared constants
│
├── docker-compose.yml     # Docker services configuration
├── .env.example          # Environment variables template
└── pnpm-workspace.yaml   # Workspace configuration
```

## 🔧 Development

### Prerequisites
- Node.js 20+ LTS or higher
- pnpm 8.x or higher
- Docker and Docker Compose
- Git

### Available Commands

```bash
# Development
pnpm dev              # Start all packages in dev mode
pnpm build            # Build all packages
pnpm test             # Run all tests
pnpm lint             # Lint all packages
pnpm format           # Format code with Prettier
pnpm type-check       # TypeScript type checking

# Backend specific
cd packages/backend
pnpm prisma:generate  # Generate Prisma client
pnpm prisma:migrate   # Run database migrations
pnpm prisma:studio    # Open Prisma Studio (DB GUI)
pnpm test:unit        # Run unit tests
pnpm test:integration # Run integration tests
pnpm test:coverage    # Generate coverage report

# Frontend specific
cd packages/frontend
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm preview          # Preview production build
```

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run tests with coverage
pnpm --filter @nexus/backend test:coverage

# Run specific test suites
pnpm --filter @nexus/backend test:unit
pnpm --filter @nexus/backend test:integration
```

## 🔒 Security

- Passwords hashed with bcrypt (12 rounds)
- JWT access tokens (15 min expiry)
- JWT refresh tokens (7 day expiry)
- Input validation with Zod
- SQL injection prevention (Prisma)
- XSS protection
- CORS configuration
- Helmet.js security headers
- Rate limiting on all endpoints

See [SECURITY_AUDIT_REPORT.md](SECURITY_AUDIT_REPORT.md) for detailed security analysis.

## 🤝 Contributing

We welcome contributions! Please read our [Contributing Guide](CONTRIBUTING.md) to get started.

### Development Workflow
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests and linting
5. Commit your changes (`git commit -m 'feat: add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details

## 🗺️ Roadmap

### Phase 2 (Planned)
- Direct messaging between users
- File uploads and attachments
- Rich media embeds
- User notifications
- Advanced search functionality

### Phase 3 (Future)
- Video calls
- Screen sharing
- Server discovery
- Mobile applications
- Advanced permission system

## 📞 Support

- 📖 [Documentation](ARCHITECTURE.md)
- 🐛 [Issue Tracker](https://github.com/your-repo/issues)
- 💬 [Discussions](https://github.com/your-repo/discussions)

## 🙏 Acknowledgments

Built with modern web technologies and best practices. Special thanks to the open-source community for the amazing tools and libraries that made this project possible.

---

**Made with ❤️ by the NEXUS team**

## 🖥️ Desktop Client

NEXUS now includes a native desktop client built with Tauri 2.0!

### Features
- **System Tray Integration**: Minimize to tray, quick access menu
- **Global Hotkeys**: Push-to-Talk (Ctrl+Shift+T), Mute (Ctrl+Shift+M), Deafen (Ctrl+Shift+D)
- **Native Notifications**: System-level notifications
- **Auto-Updater**: Automatic updates with signature verification
- **Cross-Platform**: Linux, macOS, Windows

### Quick Start

```bash
cd packages/desktop
./setup.sh      # First time setup
./verify.sh     # Check prerequisites
pnpm dev        # Start development
```

See [packages/desktop/README.md](packages/desktop/README.md) for complete documentation.

