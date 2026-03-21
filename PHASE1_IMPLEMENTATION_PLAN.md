# NEXUS Phase 1 MVP - Implementation Plan

**Project**: NEXUS Discord Competitor  
**Version**: 1.0  
**Date**: 2026-03-21  
**Status**: Planning Phase

---

## Executive Summary

This plan outlines the implementation of NEXUS Phase 1 MVP, building upon the existing foundation (authentication, database schema, and basic infrastructure). The project currently has:

**✅ Completed:**
- User authentication (register, login, JWT)
- Database schema (Prisma models for all entities)
- Basic Socket.IO setup
- Frontend routing and auth flow
- Redis and PostgreSQL connections

**🚧 To Implement:**
- User profile management (avatar, status)
- Server creation & management
- Channel operations
- Real-time messaging system
- Direct messages
- Roles & permissions
- Dark-Purple UI design system

**Estimated Timeline**: 8-12 development days  
**Risk Level**: Medium (real-time features, permission system complexity)

---

## Sub-Task Breakdown

### Phase A: Foundation & Infrastructure (Days 1-2)

#### ST-1: User Profile Management
**Priority**: High  
**Complexity**: Low  
**Estimated Effort**: 4 hours  
**Dependencies**: None (auth already complete)

**Tasks:**
- Backend: Add profile update endpoint (PATCH /api/users/:id)
- Backend: Add avatar upload endpoint (POST /api/users/:id/avatar)
- Backend: Add status field to User model (online/offline/away/dnd)
- Frontend: Create ProfileSettings component
- Frontend: Implement avatar upload with preview
- Shared: Add profile validation schemas

**Acceptance Criteria:**
- Users can update username (with uniqueness check)
- Users can upload avatar images (max 5MB, jpg/png/gif)
- Users can set status (online/offline/away/dnd)
- Avatar URLs are properly stored and served
- Profile changes reflect immediately in UI

**Security Considerations:**
- Validate file types and sizes server-side
- Sanitize filenames to prevent path traversal
- Use authenticated endpoints only
- Rate limit avatar uploads (max 5 per hour)

---

#### ST-2: Design System Implementation
**Priority**: High  
**Complexity**: Medium  
**Estimated Effort**: 6 hours  
**Dependencies**: None

**Tasks:**
- Frontend: Create design tokens file (colors, spacing, typography)
- Frontend: Implement Dark-Purple color palette
- Frontend: Create reusable UI components (Button, Input, Card, Modal)
- Frontend: Update tailwind.config to use design tokens
- Frontend: Create component library documentation

**Acceptance Criteria:**
- Consistent Dark-Purple theme across all pages
- Reusable component library with 10+ components
- All colors use CSS variables for easy theming
- Typography scale follows design system
- Components are accessible (ARIA labels, keyboard nav)

**Design Tokens:**
```
Primary: #7C3AED (Purple-600)
Secondary: #5B21B6 (Purple-800)
Background Primary: #1E1B2E
Background Secondary: #2D2A3E
Background Tertiary: #3A3650
Text Primary: #FFFFFF
Text Secondary: #B4B0C8
Text Muted: #6B6880
```

---

### Phase B: Server Management (Days 3-4)

#### ST-3: Server CRUD Operations (Backend)
**Priority**: High  
**Complexity**: Medium  
**Estimated Effort**: 6 hours  
**Dependencies**: ST-1 (user profiles)

**Tasks:**
- Backend: Create server module structure
- Backend: POST /api/servers - Create server
- Backend: GET /api/servers - List user's servers
- Backend: GET /api/servers/:id - Get server details
- Backend: PATCH /api/servers/:id - Update server
- Backend: DELETE /api/servers/:id - Delete server
- Backend: Create default "general" channel on server creation
- Backend: Auto-assign OWNER role to creator

**Acceptance Criteria:**
- Server creation includes owner as first member
- Default "general" text channel is created automatically
- Only server owner can delete server
- Server list returns only servers user is member of
- Cascade deletes work properly (server → channels → messages)

**Security Considerations:**
- Verify user is server member before showing details
- Only owner can delete server
- Rate limit server creation (max 10 per day per user)
- Validate server names (no profanity, max 100 chars)

---

#### ST-4: Server Membership Operations (Backend)
**Priority**: High  
**Complexity**: Medium  
**Estimated Effort**: 5 hours  
**Dependencies**: ST-3

**Tasks:**
- Backend: POST /api/servers/:id/members - Join server (via invite)
- Backend: DELETE /api/servers/:id/members/:userId - Leave/kick member
- Backend: GET /api/servers/:id/members - List server members
- Backend: PATCH /api/servers/:id/members/:userId - Update member role
- Backend: Implement invite code generation and validation

**Acceptance Criteria:**
- Users can join servers with valid invite codes
- Users can leave servers (except owner)
- Admins can kick members
- Owner can transfer ownership
- Member list shows roles and join dates

**Security Considerations:**
- Validate invite codes and expiration
- Check permissions before role changes
- Prevent owner from leaving without transfer
- Rate limit join attempts (prevent spam)

---

#### ST-5: Server UI Components (Frontend)
**Priority**: High  
**Complexity**: Medium  
**Estimated Effort**: 8 hours  
**Dependencies**: ST-2, ST-3, ST-4

**Tasks:**
- Frontend: Create ServerList component (left sidebar)
- Frontend: Create CreateServerModal component
- Frontend: Create ServerSettings component
- Frontend: Create InviteModal component
- Frontend: Create MemberList component
- Frontend: Implement server switching logic
- Frontend: Add server icon upload

**Acceptance Criteria:**
- Server list displays all user's servers
- Clicking server switches active server
- Create server modal with name and icon upload
- Server settings accessible to admins/owner
- Invite modal generates and copies invite links
- Member list shows online status

---

### Phase C: Channel Management (Days 4-5)

#### ST-6: Channel CRUD Operations (Backend)
**Priority**: High  
**Complexity**: Low  
**Estimated Effort**: 4 hours  
**Dependencies**: ST-3

**Tasks:**
- Backend: POST /api/servers/:serverId/channels - Create channel
- Backend: GET /api/servers/:serverId/channels - List channels
- Backend: PATCH /api/channels/:id - Update channel
- Backend: DELETE /api/channels/:id - Delete channel
- Backend: Implement channel permissions check

**Acceptance Criteria:**
- Only admins/owner can create channels
- Channels are ordered by position field
- Channel names follow naming rules (lowercase, hyphens)
- Cannot delete last channel in server
- Channel types (TEXT/VOICE) are enforced

**Security Considerations:**
- Verify user has permission to create channels
- Validate channel names (no profanity)
- Rate limit channel creation (max 50 per server)
- Check server membership before channel access

---

#### ST-7: Channel UI Components (Frontend)
**Priority**: High  
**Complexity**: Low  
**Estimated Effort**: 5 hours  
**Dependencies**: ST-2, ST-6

**Tasks:**
- Frontend: Create ChannelList component
- Frontend: Create CreateChannelModal component
- Frontend: Create ChannelSettings component
- Frontend: Implement channel switching logic
- Frontend: Add channel categories support

**Acceptance Criteria:**
- Channel list grouped by categories
- Text channels show # prefix
- Voice channels show speaker icon
- Create channel modal with type selection
- Active channel is highlighted
- Channel settings accessible to admins

---

### Phase D: Real-Time Messaging (Days 5-7)

#### ST-8: Socket.IO Event System (Backend)
**Priority**: Critical  
**Complexity**: High  
**Estimated Effort**: 8 hours  
**Dependencies**: ST-6

**Tasks:**
- Backend: Implement Socket.IO authentication middleware
- Backend: Create socket event handlers module
- Backend: Implement room-based messaging (channel rooms)
- Backend: Add events: join_channel, leave_channel, send_message
- Backend: Add events: message_edit, message_delete
- Backend: Implement typing indicators
- Backend: Add online presence tracking (Redis)
- Backend: Broadcast events to channel members only

**Acceptance Criteria:**
- Users authenticate via JWT on socket connection
- Users auto-join rooms for their servers/channels
- Messages broadcast to all channel members in real-time
- Typing indicators show for 3 seconds
- Online status updates in real-time
- Disconnected users marked offline after 30s

**Security Considerations:**
- Validate JWT on socket connection
- Verify channel membership before joining room
- Rate limit message sending (5 per second)
- Sanitize message content (XSS prevention)
- Validate message length (max 2000 chars)

---

#### ST-9: Message Storage & Retrieval (Backend)
**Priority**: High  
**Complexity**: Medium  
**Estimated Effort**: 5 hours  
**Dependencies**: ST-8

**Tasks:**
- Backend: POST /api/channels/:id/messages - Send message (HTTP fallback)
- Backend: GET /api/channels/:id/messages - Get message history
- Backend: PATCH /api/messages/:id - Edit message
- Backend: DELETE /api/messages/:id - Delete message
- Backend: Implement pagination (50 messages per page)
- Backend: Add message search endpoint

**Acceptance Criteria:**
- Messages stored in database with timestamps
- Message history loads with pagination
- Users can edit own messages (within 15 min)
- Users can delete own messages
- Admins can delete any message
- Edited messages show "edited" indicator

**Security Considerations:**
- Verify channel membership before message access
- Only author can edit/delete (or admins)
- Sanitize message content server-side
- Log message deletions for moderation

---

#### ST-10: Message UI Components (Frontend)
**Priority**: High  
**Complexity**: High  
**Estimated Effort**: 10 hours  
**Dependencies**: ST-2, ST-8, ST-9

**Tasks:**
- Frontend: Create MessageList component with virtual scrolling
- Frontend: Create MessageInput component
- Frontend: Create MessageItem component
- Frontend: Implement Socket.IO client connection
- Frontend: Handle real-time message events
- Frontend: Implement typing indicators
- Frontend: Add message editing UI
- Frontend: Add infinite scroll for message history
- Frontend: Implement optimistic UI updates

**Acceptance Criteria:**
- Messages display in chronological order
- New messages appear instantly via WebSocket
- Message input supports Enter to send, Shift+Enter for newline
- Typing indicators show other users typing
- Infinite scroll loads older messages
- Optimistic updates for sent messages
- Edit mode activates on message click
- User avatars and usernames display correctly

---

### Phase E: Direct Messages (Days 7-8)

#### ST-11: Direct Message Schema & Backend
**Priority**: High  
**Complexity**: Medium  
**Estimated Effort**: 6 hours  
**Dependencies**: ST-9

**Tasks:**
- Backend: Add DirectMessage and DirectMessageParticipant models to Prisma
- Backend: Run migration to add DM tables
- Backend: POST /api/dm - Create/get DM channel
- Backend: GET /api/dm - List user's DM channels
- Backend: POST /api/dm/:id/messages - Send DM
- Backend: GET /api/dm/:id/messages - Get DM history
- Backend: Implement DM Socket.IO events

**Acceptance Criteria:**
- DM channels created between two users
- DM list shows recent conversations
- DMs work with same real-time system as channels
- DM notifications work properly
- Cannot DM users not in any shared server

**Security Considerations:**
- Verify users share at least one server
- Only participants can access DM
- Rate limit DM creation (prevent spam)
- Block functionality for harassment prevention

---

#### ST-12: Direct Message UI (Frontend)
**Priority**: High  
**Complexity**: Medium  
**Estimated Effort**: 6 hours  
**Dependencies**: ST-10, ST-11

**Tasks:**
- Frontend: Create DMList component
- Frontend: Create StartDMModal component
- Frontend: Update HomePage to support DM view
- Frontend: Add DM notification badges
- Frontend: Implement DM search/filter

**Acceptance Criteria:**
- DM list shows in left sidebar
- Click user to start DM
- DM conversations use same message UI
- Unread DM count shows in badge
- Can search DMs by username

---

### Phase F: Roles & Permissions (Days 8-9)

#### ST-13: Permission System (Backend)
**Priority**: High  
**Complexity**: High  
**Estimated Effort**: 8 hours  
**Dependencies**: ST-4

**Tasks:**
- Backend: Define permission bit flags (MANAGE_CHANNELS, MANAGE_ROLES, etc.)
- Backend: Create permission checking utilities
- Backend: POST /api/servers/:id/roles - Create role
- Backend: PATCH /api/roles/:id - Update role
- Backend: DELETE /api/roles/:id - Delete role
- Backend: Implement permission inheritance (owner > admin > member)
- Backend: Add permission checks to all protected endpoints
- Backend: Create middleware for permission validation

**Acceptance Criteria:**
- Roles have customizable permissions
- Permission checks work on all endpoints
- Owner has all permissions by default
- Default member role created on server creation
- Cannot delete default roles
- Role hierarchy enforced (can't edit higher roles)

**Permission Flags:**
- MANAGE_SERVER (0x1)
- MANAGE_CHANNELS (0x2)
- MANAGE_ROLES (0x4)
- KICK_MEMBERS (0x8)
- BAN_MEMBERS (0x10)
- SEND_MESSAGES (0x20)
- MANAGE_MESSAGES (0x40)

**Security Considerations:**
- Validate permission bits are valid
- Prevent privilege escalation
- Owner permissions cannot be revoked
- Audit log for permission changes

---

#### ST-14: Role Management UI (Frontend)
**Priority**: Medium  
**Complexity**: Medium  
**Estimated Effort**: 6 hours  
**Dependencies**: ST-13

**Tasks:**
- Frontend: Create RoleList component
- Frontend: Create RoleEditor component
- Frontend: Create PermissionCheckbox component
- Frontend: Add role color picker
- Frontend: Implement role assignment UI

**Acceptance Criteria:**
- Role list shows all server roles
- Can create/edit/delete roles
- Permission checkboxes update role permissions
- Role colors display in member list
- Drag-and-drop role reordering

---

### Phase G: Polish & Testing (Days 9-10)

#### ST-15: Error Handling & Loading States
**Priority**: High  
**Complexity**: Low  
**Estimated Effort**: 4 hours  
**Dependencies**: All frontend tasks

**Tasks:**
- Frontend: Add error boundaries
- Frontend: Implement toast notifications
- Frontend: Add loading skeletons
- Frontend: Handle network errors gracefully
- Frontend: Add retry logic for failed requests

**Acceptance Criteria:**
- All API errors show user-friendly messages
- Loading states prevent UI jank
- Network errors trigger retry prompts
- Error boundaries catch React errors
- Toast notifications for success/error actions

---

#### ST-16: Integration Testing
**Priority**: High  
**Complexity**: Medium  
**Estimated Effort**: 6 hours  
**Dependencies**: All backend tasks

**Tasks:**
- Backend: Write integration tests for auth flow
- Backend: Write tests for server operations
- Backend: Write tests for channel operations
- Backend: Write tests for message operations
- Backend: Write tests for permission system
- Backend: Test Socket.IO events

**Acceptance Criteria:**
- 80%+ code coverage on backend
- All critical paths tested
- Socket.IO events tested
- Permission checks tested
- Database transactions tested

---

#### ST-17: End-to-End Testing
**Priority**: Medium  
**Complexity**: Medium  
**Estimated Effort**: 6 hours  
**Dependencies**: All tasks

**Tasks:**
- Setup Playwright or Cypress
- Write E2E tests for user registration/login
- Write E2E tests for server creation
- Write E2E tests for messaging flow
- Write E2E tests for DM flow

**Acceptance Criteria:**
- E2E tests cover main user journeys
- Tests run in CI/CD pipeline
- Tests use test database
- Tests clean up after themselves

---

#### ST-18: Performance Optimization
**Priority**: Medium  
**Complexity**: Medium  
**Estimated Effort**: 5 hours  
**Dependencies**: All tasks

**Tasks:**
- Backend: Add database query optimization
- Backend: Implement Redis caching for frequently accessed data
- Backend: Add database indexes
- Frontend: Implement code splitting
- Frontend: Optimize bundle size
- Frontend: Add service worker for offline support

**Acceptance Criteria:**
- Message loading < 200ms
- Server switching < 100ms
- Bundle size < 500KB (gzipped)
- Lighthouse score > 90
- Database queries optimized with indexes

---

## Dependency Graph

```
ST-1 (User Profiles)
  └─> ST-3 (Server CRUD)
        ├─> ST-4 (Server Membership)
        │     └─> ST-5 (Server UI)
        │           └─> ST-14 (Role UI)
        │
        ├─> ST-6 (Channel CRUD)
        │     ├─> ST-7 (Channel UI)
        │     └─> ST-8 (Socket.IO)
        │           └─> ST-9 (Message Storage)
        │                 ├─> ST-10 (Message UI)
        │                 │     └─> ST-12 (DM UI)
        │                 └─> ST-11 (DM Backend)
        │                       └─> ST-12 (DM UI)
        │
        └─> ST-13 (Permissions)
              └─> ST-14 (Role UI)

ST-2 (Design System)
  ├─> ST-5 (Server UI)
  ├─> ST-7 (Channel UI)
  ├─> ST-10 (Message UI)
  ├─> ST-12 (DM UI)
  └─> ST-14 (Role UI)

ST-15 (Error Handling) ─> All Frontend Tasks
ST-16 (Integration Tests) ─> All Backend Tasks
ST-17 (E2E Tests) ─> All Tasks
ST-18 (Performance) ─> All Tasks
```

---

## Parallel Execution Groups

### Group 1 (Can Start Immediately)
- ST-1: User Profile Management
- ST-2: Design System Implementation

### Group 2 (After Group 1)
- ST-3: Server CRUD Operations
- ST-6: Channel CRUD Operations (after ST-3)

### Group 3 (After ST-3)
- ST-4: Server Membership Operations
- ST-6: Channel CRUD Operations

### Group 4 (After ST-2 + ST-3 + ST-4)
- ST-5: Server UI Components
- ST-7: Channel UI Components

### Group 5 (After ST-6)
- ST-8: Socket.IO Event System
- ST-13: Permission System

### Group 6 (After ST-8)
- ST-9: Message Storage & Retrieval
- ST-11: Direct Message Backend

### Group 7 (After ST-2 + ST-9)
- ST-10: Message UI Components

### Group 8 (After ST-10 + ST-11)
- ST-12: Direct Message UI

### Group 9 (After ST-13)
- ST-14: Role Management UI

### Group 10 (Final Phase)
- ST-15: Error Handling & Loading States
- ST-16: Integration Testing
- ST-17: End-to-End Testing
- ST-18: Performance Optimization

---

## Risk Assessment

### High Risk Items

**ST-8: Socket.IO Event System**
- **Risk**: Complex real-time synchronization, race conditions
- **Mitigation**: Thorough testing, use Redis for state management, implement event acknowledgments
- **Contingency**: Fall back to HTTP polling if WebSocket issues arise

**ST-13: Permission System**
- **Risk**: Security vulnerabilities, privilege escalation
- **Mitigation**: Comprehensive permission tests, security audit, use bit flags for efficiency
- **Contingency**: Start with simple role system, add granular permissions later

**ST-10: Message UI Components**
- **Risk**: Performance issues with large message lists
- **Mitigation**: Virtual scrolling, pagination, optimize re-renders
- **Contingency**: Limit message history to last 100 messages initially

### Medium Risk Items

**ST-11: Direct Message Schema**
- **Risk**: Schema changes require migration, potential data loss
- **Mitigation**: Test migrations thoroughly, backup database before migration
- **Contingency**: Keep DM feature optional for MVP

**ST-18: Performance Optimization**
- **Risk**: Time-consuming, may reveal architectural issues
- **Mitigation**: Profile early, identify bottlenecks, prioritize critical paths
- **Contingency**: Ship MVP with acceptable performance, optimize post-launch

### Low Risk Items

**ST-1, ST-2, ST-5, ST-7, ST-12, ST-14, ST-15**
- Standard CRUD operations and UI components
- Well-understood patterns
- Low complexity

---

## Testing Strategy

### Unit Testing
- **Backend**: Jest for all controllers, services, utilities
- **Frontend**: Vitest + React Testing Library for components
- **Target Coverage**: 80%+ for critical paths

### Integration Testing
- **Backend**: Supertest for API endpoints
- **Database**: Test database with seed data
- **Socket.IO**: Socket.IO client for event testing

### End-to-End Testing
- **Tool**: Playwright or Cypress
- **Scenarios**:
  - User registration → login → create server → send message
  - Join server via invite → send message
  - Create DM → send message
  - Admin creates channel → user sends message

### Performance Testing
- **Load Testing**: Artillery or k6 for API endpoints
- **WebSocket Testing**: Test concurrent connections (target: 1000+)
- **Database**: Test query performance with large datasets

### Security Testing
- **Authentication**: Test JWT expiration, refresh tokens
- **Authorization**: Test permission checks on all endpoints
- **Input Validation**: Test XSS, SQL injection, path traversal
- **Rate Limiting**: Test rate limit enforcement

---

## Security Considerations

### Authentication & Authorization
- ✅ JWT with short expiration (15 min access, 7 day refresh)
- ✅ Secure password hashing (bcrypt with salt)
- ⚠️ Implement refresh token rotation
- ⚠️ Add rate limiting on auth endpoints
- ⚠️ Implement account lockout after failed attempts

### Data Protection
- ⚠️ Sanitize all user inputs (XSS prevention)
- ⚠️ Use parameterized queries (SQL injection prevention)
- ⚠️ Validate file uploads (type, size, content)
- ⚠️ Implement CSRF protection
- ⚠️ Use HTTPS in production

### Real-Time Security
- ⚠️ Authenticate Socket.IO connections
- ⚠️ Validate room membership before broadcasting
- ⚠️ Rate limit socket events
- ⚠️ Sanitize message content

### Permission System
- ⚠️ Validate permissions on every action
- ⚠️ Prevent privilege escalation
- ⚠️ Audit log for sensitive actions
- ⚠️ Implement role hierarchy

### Infrastructure
- ✅ Environment variables for secrets
- ⚠️ Implement request logging
- ⚠️ Add security headers (helmet.js)
- ⚠️ Set up CORS properly
- ⚠️ Implement rate limiting globally

---

## Effort Estimation

### By Phase
- **Phase A (Foundation)**: 10 hours (1.25 days)
- **Phase B (Servers)**: 19 hours (2.4 days)
- **Phase C (Channels)**: 9 hours (1.1 days)
- **Phase D (Messaging)**: 23 hours (2.9 days)
- **Phase E (Direct Messages)**: 12 hours (1.5 days)
- **Phase F (Roles & Permissions)**: 14 hours (1.75 days)
- **Phase G (Polish & Testing)**: 21 hours (2.6 days)

**Total Estimated Effort**: 108 hours (~13.5 development days)

### By Complexity
- **Low Complexity**: 28 hours (26%)
- **Medium Complexity**: 52 hours (48%)
- **High Complexity**: 28 hours (26%)

### Critical Path
ST-1 → ST-3 → ST-6 → ST-8 → ST-9 → ST-10 (Total: 37 hours)

---

## Success Criteria

### Functional Requirements
- ✅ Users can register and login
- ⚠️ Users can create and join servers
- ⚠️ Users can create text channels
- ⚠️ Users can send and receive messages in real-time
- ⚠️ Users can send direct messages
- ⚠️ Admins can manage roles and permissions
- ⚠️ Users can upload avatars

### Non-Functional Requirements
- ⚠️ Message latency < 200ms
- ⚠️ Support 100+ concurrent users
- ⚠️ 99% uptime
- ⚠️ Mobile-responsive UI
- ⚠️ Accessible (WCAG 2.1 AA)

### User Experience
- ⚠️ Dark-Purple theme consistently applied
- ⚠️ Intuitive navigation
- ⚠️ Clear error messages
- ⚠️ Smooth animations and transitions
- ⚠️ Fast load times

---

## Next Steps

1. **Review and Approve Plan**: Stakeholder sign-off
2. **Setup Development Environment**: Ensure all developers have access
3. **Create Project Board**: Track sub-tasks in GitHub Projects or Jira
4. **Begin Phase A**: Start with ST-1 and ST-2 in parallel
5. **Daily Standups**: Track progress and blockers
6. **Weekly Reviews**: Demo completed features

---

## Notes

- This plan assumes a single full-time developer
- Estimates include development, testing, and documentation time
- Buffer time (20%) should be added for unexpected issues
- Voice chat features are explicitly excluded from Phase 1 MVP
- File attachments in messages are excluded from Phase 1 MVP
- User presence (online/offline) is included via Redis

---

**Document Version**: 1.0  
**Last Updated**: 2026-03-21  
**Author**: NEXUS Development Team
