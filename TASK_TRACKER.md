# NEXUS Phase 1 MVP - Task Tracker

**Last Updated**: 2026-03-21  
**Status**: Planning Complete - Ready for Implementation

---

## Progress Overview

**Total Tasks**: 18  
**Completed**: 0  
**In Progress**: 0  
**Not Started**: 18  
**Overall Progress**: 0%

---

## Phase A: Foundation & Infrastructure

### ST-1: User Profile Management
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 4 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: None

**Checklist**:
- [ ] Backend: Add profile update endpoint (PATCH /api/users/:id)
- [ ] Backend: Add avatar upload endpoint (POST /api/users/:id/avatar)
- [ ] Backend: Add status field to User model
- [ ] Frontend: Create ProfileSettings component
- [ ] Frontend: Implement avatar upload with preview
- [ ] Shared: Add profile validation schemas
- [ ] Test: Unit tests for profile endpoints
- [ ] Test: Integration tests for avatar upload

**Acceptance Criteria**:
- [ ] Users can update username (with uniqueness check)
- [ ] Users can upload avatar images (max 5MB, jpg/png/gif)
- [ ] Users can set status (online/offline/away/dnd)
- [ ] Avatar URLs are properly stored and served
- [ ] Profile changes reflect immediately in UI

---

### ST-2: Design System Implementation
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 6 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: None

**Checklist**:
- [ ] Frontend: Create design tokens file (colors, spacing, typography)
- [ ] Frontend: Implement Dark-Purple color palette
- [ ] Frontend: Create Button component
- [ ] Frontend: Create Input component
- [ ] Frontend: Create Card component
- [ ] Frontend: Create Modal component
- [ ] Frontend: Create Avatar component
- [ ] Frontend: Create Badge component
- [ ] Frontend: Create Tooltip component
- [ ] Frontend: Update tailwind.config with design tokens
- [ ] Frontend: Create component library documentation

**Acceptance Criteria**:
- [ ] Consistent Dark-Purple theme across all pages
- [ ] Reusable component library with 10+ components
- [ ] All colors use CSS variables for easy theming
- [ ] Typography scale follows design system
- [ ] Components are accessible (ARIA labels, keyboard nav)

---

## Phase B: Server Management

### ST-3: Server CRUD Operations (Backend)
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 6 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: ST-1

**Checklist**:
- [ ] Backend: Create server module structure
- [ ] Backend: POST /api/servers - Create server
- [ ] Backend: GET /api/servers - List user's servers
- [ ] Backend: GET /api/servers/:id - Get server details
- [ ] Backend: PATCH /api/servers/:id - Update server
- [ ] Backend: DELETE /api/servers/:id - Delete server
- [ ] Backend: Create default "general" channel on server creation
- [ ] Backend: Auto-assign OWNER role to creator
- [ ] Test: Unit tests for server controllers
- [ ] Test: Integration tests for server CRUD

**Acceptance Criteria**:
- [ ] Server creation includes owner as first member
- [ ] Default "general" text channel is created automatically
- [ ] Only server owner can delete server
- [ ] Server list returns only servers user is member of
- [ ] Cascade deletes work properly

---

### ST-4: Server Membership Operations (Backend)
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 5 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: ST-3

**Checklist**:
- [ ] Backend: POST /api/servers/:id/members - Join server
- [ ] Backend: DELETE /api/servers/:id/members/:userId - Leave/kick
- [ ] Backend: GET /api/servers/:id/members - List members
- [ ] Backend: PATCH /api/servers/:id/members/:userId - Update role
- [ ] Backend: Implement invite code generation
- [ ] Backend: Implement invite code validation
- [ ] Test: Unit tests for membership operations
- [ ] Test: Integration tests for invite system

**Acceptance Criteria**:
- [ ] Users can join servers with valid invite codes
- [ ] Users can leave servers (except owner)
- [ ] Admins can kick members
- [ ] Owner can transfer ownership
- [ ] Member list shows roles and join dates

---

### ST-5: Server UI Components (Frontend)
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 8 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: ST-2, ST-3, ST-4

**Checklist**:
- [ ] Frontend: Create ServerList component
- [ ] Frontend: Create CreateServerModal component
- [ ] Frontend: Create ServerSettings component
- [ ] Frontend: Create InviteModal component
- [ ] Frontend: Create MemberList component
- [ ] Frontend: Implement server switching logic
- [ ] Frontend: Add server icon upload
- [ ] Test: Component tests for all server UI

**Acceptance Criteria**:
- [ ] Server list displays all user's servers
- [ ] Clicking server switches active server
- [ ] Create server modal with name and icon upload
- [ ] Server settings accessible to admins/owner
- [ ] Invite modal generates and copies invite links
- [ ] Member list shows online status

---

## Phase C: Channel Management

### ST-6: Channel CRUD Operations (Backend)
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 4 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: ST-3

**Checklist**:
- [ ] Backend: POST /api/servers/:serverId/channels - Create
- [ ] Backend: GET /api/servers/:serverId/channels - List
- [ ] Backend: PATCH /api/channels/:id - Update
- [ ] Backend: DELETE /api/channels/:id - Delete
- [ ] Backend: Implement channel permissions check
- [ ] Test: Unit tests for channel operations
- [ ] Test: Integration tests for channel CRUD

**Acceptance Criteria**:
- [ ] Only admins/owner can create channels
- [ ] Channels are ordered by position field
- [ ] Channel names follow naming rules
- [ ] Cannot delete last channel in server
- [ ] Channel types (TEXT/VOICE) are enforced

---

### ST-7: Channel UI Components (Frontend)
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 5 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: ST-2, ST-6

**Checklist**:
- [ ] Frontend: Create ChannelList component
- [ ] Frontend: Create CreateChannelModal component
- [ ] Frontend: Create ChannelSettings component
- [ ] Frontend: Implement channel switching logic
- [ ] Frontend: Add channel categories support
- [ ] Test: Component tests for channel UI

**Acceptance Criteria**:
- [ ] Channel list grouped by categories
- [ ] Text channels show # prefix
- [ ] Voice channels show speaker icon
- [ ] Create channel modal with type selection
- [ ] Active channel is highlighted
- [ ] Channel settings accessible to admins

---

## Phase D: Real-Time Messaging

### ST-8: Socket.IO Event System (Backend)
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 8 hours
- **Actual**: _TBD_
- **Priority**: Critical
- **Dependencies**: ST-6

**Checklist**:
- [ ] Backend: Implement Socket.IO authentication middleware
- [ ] Backend: Create socket event handlers module
- [ ] Backend: Implement room-based messaging
- [ ] Backend: Add events: join_channel, leave_channel
- [ ] Backend: Add events: send_message, message_edit, message_delete
- [ ] Backend: Implement typing indicators
- [ ] Backend: Add online presence tracking (Redis)
- [ ] Backend: Broadcast events to channel members only
- [ ] Test: Socket.IO integration tests

**Acceptance Criteria**:
- [ ] Users authenticate via JWT on socket connection
- [ ] Users auto-join rooms for their servers/channels
- [ ] Messages broadcast to all channel members in real-time
- [ ] Typing indicators show for 3 seconds
- [ ] Online status updates in real-time
- [ ] Disconnected users marked offline after 30s

---

### ST-9: Message Storage & Retrieval (Backend)
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 5 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: ST-8

**Checklist**:
- [ ] Backend: POST /api/channels/:id/messages - Send message
- [ ] Backend: GET /api/channels/:id/messages - Get history
- [ ] Backend: PATCH /api/messages/:id - Edit message
- [ ] Backend: DELETE /api/messages/:id - Delete message
- [ ] Backend: Implement pagination (50 messages per page)
- [ ] Backend: Add message search endpoint
- [ ] Test: Unit tests for message operations
- [ ] Test: Integration tests for message CRUD

**Acceptance Criteria**:
- [ ] Messages stored in database with timestamps
- [ ] Message history loads with pagination
- [ ] Users can edit own messages (within 15 min)
- [ ] Users can delete own messages
- [ ] Admins can delete any message
- [ ] Edited messages show "edited" indicator

---

### ST-10: Message UI Components (Frontend)
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 10 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: ST-2, ST-8, ST-9

**Checklist**:
- [ ] Frontend: Create MessageList component with virtual scrolling
- [ ] Frontend: Create MessageInput component
- [ ] Frontend: Create MessageItem component
- [ ] Frontend: Implement Socket.IO client connection
- [ ] Frontend: Handle real-time message events
- [ ] Frontend: Implement typing indicators
- [ ] Frontend: Add message editing UI
- [ ] Frontend: Add infinite scroll for message history
- [ ] Frontend: Implement optimistic UI updates
- [ ] Test: Component tests for message UI

**Acceptance Criteria**:
- [ ] Messages display in chronological order
- [ ] New messages appear instantly via WebSocket
- [ ] Message input supports Enter to send, Shift+Enter for newline
- [ ] Typing indicators show other users typing
- [ ] Infinite scroll loads older messages
- [ ] Optimistic updates for sent messages
- [ ] Edit mode activates on message click
- [ ] User avatars and usernames display correctly

---

## Phase E: Direct Messages

### ST-11: Direct Message Schema & Backend
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 6 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: ST-9

**Checklist**:
- [ ] Backend: Add DirectMessage models to Prisma
- [ ] Backend: Run migration to add DM tables
- [ ] Backend: POST /api/dm - Create/get DM channel
- [ ] Backend: GET /api/dm - List user's DM channels
- [ ] Backend: POST /api/dm/:id/messages - Send DM
- [ ] Backend: GET /api/dm/:id/messages - Get DM history
- [ ] Backend: Implement DM Socket.IO events
- [ ] Test: Integration tests for DM system

**Acceptance Criteria**:
- [ ] DM channels created between two users
- [ ] DM list shows recent conversations
- [ ] DMs work with same real-time system as channels
- [ ] DM notifications work properly
- [ ] Cannot DM users not in any shared server

---

### ST-12: Direct Message UI (Frontend)
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 6 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: ST-10, ST-11

**Checklist**:
- [ ] Frontend: Create DMList component
- [ ] Frontend: Create StartDMModal component
- [ ] Frontend: Update HomePage to support DM view
- [ ] Frontend: Add DM notification badges
- [ ] Frontend: Implement DM search/filter
- [ ] Test: Component tests for DM UI

**Acceptance Criteria**:
- [ ] DM list shows in left sidebar
- [ ] Click user to start DM
- [ ] DM conversations use same message UI
- [ ] Unread DM count shows in badge
- [ ] Can search DMs by username

---

## Phase F: Roles & Permissions

### ST-13: Permission System (Backend)
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 8 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: ST-4

**Checklist**:
- [ ] Backend: Define permission bit flags
- [ ] Backend: Create permission checking utilities
- [ ] Backend: POST /api/servers/:id/roles - Create role
- [ ] Backend: PATCH /api/roles/:id - Update role
- [ ] Backend: DELETE /api/roles/:id - Delete role
- [ ] Backend: Implement permission inheritance
- [ ] Backend: Add permission checks to all endpoints
- [ ] Backend: Create middleware for permission validation
- [ ] Test: Comprehensive permission tests
- [ ] Test: Security audit for privilege escalation

**Acceptance Criteria**:
- [ ] Roles have customizable permissions
- [ ] Permission checks work on all endpoints
- [ ] Owner has all permissions by default
- [ ] Default member role created on server creation
- [ ] Cannot delete default roles
- [ ] Role hierarchy enforced

---

### ST-14: Role Management UI (Frontend)
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 6 hours
- **Actual**: _TBD_
- **Priority**: Medium
- **Dependencies**: ST-13

**Checklist**:
- [ ] Frontend: Create RoleList component
- [ ] Frontend: Create RoleEditor component
- [ ] Frontend: Create PermissionCheckbox component
- [ ] Frontend: Add role color picker
- [ ] Frontend: Implement role assignment UI
- [ ] Test: Component tests for role UI

**Acceptance Criteria**:
- [ ] Role list shows all server roles
- [ ] Can create/edit/delete roles
- [ ] Permission checkboxes update role permissions
- [ ] Role colors display in member list
- [ ] Drag-and-drop role reordering

---

## Phase G: Polish & Testing

### ST-15: Error Handling & Loading States
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 4 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: All frontend tasks

**Checklist**:
- [ ] Frontend: Add error boundaries
- [ ] Frontend: Implement toast notifications
- [ ] Frontend: Add loading skeletons
- [ ] Frontend: Handle network errors gracefully
- [ ] Frontend: Add retry logic for failed requests
- [ ] Test: Error handling tests

**Acceptance Criteria**:
- [ ] All API errors show user-friendly messages
- [ ] Loading states prevent UI jank
- [ ] Network errors trigger retry prompts
- [ ] Error boundaries catch React errors
- [ ] Toast notifications for success/error actions

---

### ST-16: Integration Testing
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 6 hours
- **Actual**: _TBD_
- **Priority**: High
- **Dependencies**: All backend tasks

**Checklist**:
- [ ] Backend: Write integration tests for auth flow
- [ ] Backend: Write tests for server operations
- [ ] Backend: Write tests for channel operations
- [ ] Backend: Write tests for message operations
- [ ] Backend: Write tests for permission system
- [ ] Backend: Test Socket.IO events
- [ ] Verify 80%+ code coverage

**Acceptance Criteria**:
- [ ] 80%+ code coverage on backend
- [ ] All critical paths tested
- [ ] Socket.IO events tested
- [ ] Permission checks tested
- [ ] Database transactions tested

---

### ST-17: End-to-End Testing
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 6 hours
- **Actual**: _TBD_
- **Priority**: Medium
- **Dependencies**: All tasks

**Checklist**:
- [ ] Setup Playwright
- [ ] Write E2E tests for user registration/login
- [ ] Write E2E tests for server creation
- [ ] Write E2E tests for messaging flow
- [ ] Write E2E tests for DM flow
- [ ] Configure CI/CD pipeline

**Acceptance Criteria**:
- [ ] E2E tests cover main user journeys
- [ ] Tests run in CI/CD pipeline
- [ ] Tests use test database
- [ ] Tests clean up after themselves

---

### ST-18: Performance Optimization
- **Status**: ⬜ Not Started
- **Assignee**: _Unassigned_
- **Estimated**: 5 hours
- **Actual**: _TBD_
- **Priority**: Medium
- **Dependencies**: All tasks

**Checklist**:
- [ ] Backend: Add database query optimization
- [ ] Backend: Implement Redis caching
- [ ] Backend: Add database indexes
- [ ] Frontend: Implement code splitting
- [ ] Frontend: Optimize bundle size
- [ ] Frontend: Add service worker
- [ ] Run performance tests

**Acceptance Criteria**:
- [ ] Message loading < 200ms
- [ ] Server switching < 100ms
- [ ] Bundle size < 500KB (gzipped)
- [ ] Lighthouse score > 90
- [ ] Database queries optimized with indexes

---

## Legend

- ⬜ Not Started
- 🔄 In Progress
- ✅ Completed
- ⚠️ Blocked
- ❌ Cancelled

---

## Notes

Update this tracker as you complete tasks. Mark items as complete when all checklist items and acceptance criteria are met.
