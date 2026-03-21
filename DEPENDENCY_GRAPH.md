# NEXUS Phase 1 MVP - Dependency Graph

**Version**: 1.0  
**Date**: 2026-03-21

---

## Visual Dependency Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         PHASE A: FOUNDATION                      │
│                                                                  │
│  ┌──────────────────┐              ┌──────────────────┐        │
│  │   ST-1: User     │              │   ST-2: Design   │        │
│  │    Profiles      │              │     System       │        │
│  │   (4 hours)      │              │   (6 hours)      │        │
│  └────────┬─────────┘              └────────┬─────────┘        │
│           │                                  │                   │
└───────────┼──────────────────────────────────┼──────────────────┘
            │                                  │
            ▼                                  │
┌─────────────────────────────────────────────┼──────────────────┐
│                    PHASE B: SERVER MANAGEMENT│                  │
│                                              │                  │
│  ┌──────────────────┐                       │                  │
│  │   ST-3: Server   │                       │                  │
│  │   CRUD Backend   │                       │                  │
│  │   (6 hours)      │                       │                  │
│  └────────┬─────────┘                       │                  │
│           │                                  │                  │
│           ▼                                  │                  │
│  ┌──────────────────┐                       │                  │
│  │   ST-4: Server   │                       │                  │
│  │   Membership     │                       │                  │
│  │   (5 hours)      │                       │                  │
│  └────────┬─────────┘                       │                  │
│           │                                  │                  │
│           └──────────────┬───────────────────┘                  │
│                          ▼                                      │
│                 ┌──────────────────┐                           │
│                 │   ST-5: Server   │                           │
│                 │   UI Components  │                           │
│                 │   (8 hours)      │                           │
│                 └──────────────────┘                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                   PHASE C: CHANNEL MANAGEMENT                    │
│                                                                  │
│  ┌──────────────────┐              ┌──────────────────┐        │
│  │   ST-6: Channel  │              │   ST-7: Channel  │        │
│  │   CRUD Backend   │─────────────▶│   UI Components  │        │
│  │   (4 hours)      │              │   (5 hours)      │        │
│  └────────┬─────────┘              └──────────────────┘        │
│           │                                                      │
└───────────┼──────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                  PHASE D: REAL-TIME MESSAGING                    │
│                                                                  │
│  ┌──────────────────┐                                           │
│  │   ST-8: Socket   │                                           │
│  │   IO Events      │                                           │
│  │   (8 hours)      │                                           │
│  └────────┬─────────┘                                           │
│           │                                                      │
│           ▼                                                      │
│  ┌──────────────────┐              ┌──────────────────┐        │
│  │   ST-9: Message  │              │  ST-10: Message  │        │
│  │   Storage        │─────────────▶│  UI Components   │        │
│  │   (5 hours)      │              │  (10 hours)      │        │
│  └────────┬─────────┘              └──────────────────┘        │
│           │                                                      │
└───────────┼──────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    PHASE E: DIRECT MESSAGES                      │
│                                                                  │
│  ┌──────────────────┐              ┌──────────────────┐        │
│  │   ST-11: DM      │              │   ST-12: DM      │        │
│  │   Backend        │─────────────▶│   UI Components  │        │
│  │   (6 hours)      │              │   (6 hours)      │        │
│  └──────────────────┘              └──────────────────┘        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                 PHASE F: ROLES & PERMISSIONS                     │
│                                                                  │
│  ┌──────────────────┐              ┌──────────────────┐        │
│  │   ST-13: Perm    │              │   ST-14: Role    │        │
│  │   System         │─────────────▶│   Management UI  │        │
│  │   (8 hours)      │              │   (6 hours)      │        │
│  └──────────────────┘              └──────────────────┘        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│                   PHASE G: POLISH & TESTING                      │
│                                                                  │
│  ┌──────────────────┐  ┌──────────────────┐                    │
│  │   ST-15: Error   │  │  ST-16: Integ    │                    │
│  │   Handling       │  │  Testing         │                    │
│  │   (4 hours)      │  │  (6 hours)       │                    │
│  └──────────────────┘  └──────────────────┘                    │
│                                                                  │
│  ┌──────────────────┐  ┌──────────────────┐                    │
│  │   ST-17: E2E     │  │  ST-18: Perf     │                    │
│  │   Testing        │  │  Optimization    │                    │
│  │   (6 hours)      │  │  (5 hours)       │                    │
│  └──────────────────┘  └──────────────────┘                    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Critical Path Analysis

The **critical path** is the longest sequence of dependent tasks that determines the minimum project duration.

### Critical Path Sequence

```
ST-1 → ST-3 → ST-6 → ST-8 → ST-9 → ST-10
```

**Total Critical Path Duration**: 37 hours (4.6 days minimum)

### Critical Path Details

| Task | Duration | Cumulative |
|------|----------|------------|
| ST-1: User Profiles | 4h | 4h |
| ST-3: Server CRUD | 6h | 10h |
| ST-6: Channel CRUD | 4h | 14h |
| ST-8: Socket.IO Events | 8h | 22h |
| ST-9: Message Storage | 5h | 27h |
| ST-10: Message UI | 10h | 37h |

---

## Parallel Execution Opportunities

### Group 1: Start Immediately (No Dependencies)
```
┌─────────────────┐     ┌─────────────────┐
│   ST-1: User    │     │  ST-2: Design   │
│   Profiles      │     │    System       │
│   (4 hours)     │     │   (6 hours)     │
└─────────────────┘     └─────────────────┘
```
**Can run in parallel**: Yes  
**Team size**: 2 developers optimal

---

### Group 2: After ST-1 Complete
```
┌─────────────────┐
│  ST-3: Server   │
│  CRUD Backend   │
│  (6 hours)      │
└─────────────────┘
```
**Depends on**: ST-1  
**Can run in parallel with**: ST-2 (if still in progress)

---

### Group 3: After ST-3 Complete
```
┌─────────────────┐     ┌─────────────────┐
│  ST-4: Server   │     │  ST-6: Channel  │
│  Membership     │     │  CRUD Backend   │
│  (5 hours)      │     │  (4 hours)      │
└─────────────────┘     └─────────────────┘
```
**Depends on**: ST-3  
**Can run in parallel**: Yes (independent tasks)

---

### Group 4: After ST-2, ST-3, ST-4 Complete
```
┌─────────────────┐     ┌─────────────────┐
│  ST-5: Server   │     │  ST-7: Channel  │
│  UI Components  │     │  UI Components  │
│  (8 hours)      │     │  (5 hours)      │
└─────────────────┘     └─────────────────┘
```
**Depends on**: ST-2 (design), ST-3 & ST-4 (backend)  
**Can run in parallel**: Yes (different components)

---

### Group 5: After ST-6 Complete
```
┌─────────────────┐     ┌─────────────────┐
│  ST-8: Socket   │     │  ST-13: Perm    │
│  IO Events      │     │  System         │
│  (8 hours)      │     │  (8 hours)      │
└─────────────────┘     └─────────────────┘
```
**Depends on**: ST-6 (channels exist)  
**Can run in parallel**: Yes (independent systems)

---

### Group 6: After ST-8 Complete
```
┌─────────────────┐     ┌─────────────────┐
│  ST-9: Message  │     │  ST-11: DM      │
│  Storage        │     │  Backend        │
│  (5 hours)      │     │  (6 hours)      │
└─────────────────┘     └─────────────────┘
```
**Depends on**: ST-8 (Socket.IO infrastructure)  
**Can run in parallel**: Partially (ST-11 also depends on ST-9)

---

### Group 7: After ST-2, ST-9 Complete
```
┌─────────────────┐
│  ST-10: Message │
│  UI Components  │
│  (10 hours)     │
└─────────────────┘
```
**Depends on**: ST-2 (design), ST-9 (backend)  
**Critical path**: Yes

---

### Group 8: After ST-10, ST-11 Complete
```
┌─────────────────┐
│  ST-12: DM UI   │
│  Components     │
│  (6 hours)      │
└─────────────────┘
```
**Depends on**: ST-10 (message UI), ST-11 (DM backend)

---

### Group 9: After ST-13 Complete
```
┌─────────────────┐
│  ST-14: Role    │
│  Management UI  │
│  (6 hours)      │
└─────────────────┘
```
**Depends on**: ST-13 (permission system)

---

### Group 10: Final Phase (All Features Complete)
```
┌─────────────────┐  ┌─────────────────┐
│  ST-15: Error   │  │  ST-16: Integ   │
│  Handling       │  │  Testing        │
│  (4 hours)      │  │  (6 hours)      │
└─────────────────┘  └─────────────────┘

┌─────────────────┐  ┌─────────────────┐
│  ST-17: E2E     │  │  ST-18: Perf    │
│  Testing        │  │  Optimization   │
│  (6 hours)      │  │  (5 hours)      │
└─────────────────┘  └─────────────────┘
```
**Depends on**: All previous tasks  
**Can run in parallel**: Yes (different types of work)

---

## Optimal Team Allocation

### Scenario 1: Single Developer
**Timeline**: 13.5 days (108 hours / 8 hours per day)  
**Approach**: Follow critical path, then fill in parallel tasks

### Scenario 2: Two Developers
**Timeline**: 7-8 days  
**Allocation**:
- **Dev 1**: Critical path (ST-1 → ST-3 → ST-6 → ST-8 → ST-9 → ST-10)
- **Dev 2**: Parallel tasks (ST-2 → ST-4 → ST-5 → ST-7 → ST-11 → ST-12)

### Scenario 3: Three Developers
**Timeline**: 5-6 days  
**Allocation**:
- **Dev 1**: Backend (ST-1 → ST-3 → ST-6 → ST-8 → ST-9 → ST-11 → ST-13)
- **Dev 2**: Frontend (ST-2 → ST-5 → ST-7 → ST-10 → ST-12 → ST-14)
- **Dev 3**: Support (ST-4 → Testing → Optimization)

---

## Dependency Matrix

| Task | Depends On | Blocks |
|------|------------|--------|
| ST-1 | None | ST-3 |
| ST-2 | None | ST-5, ST-7, ST-10, ST-12, ST-14 |
| ST-3 | ST-1 | ST-4, ST-5, ST-6 |
| ST-4 | ST-3 | ST-5, ST-13 |
| ST-5 | ST-2, ST-3, ST-4 | None |
| ST-6 | ST-3 | ST-7, ST-8 |
| ST-7 | ST-2, ST-6 | None |
| ST-8 | ST-6 | ST-9, ST-11 |
| ST-9 | ST-8 | ST-10, ST-11 |
| ST-10 | ST-2, ST-9 | ST-12 |
| ST-11 | ST-9 | ST-12 |
| ST-12 | ST-10, ST-11 | None |
| ST-13 | ST-4 | ST-14 |
| ST-14 | ST-13 | None |
| ST-15 | All frontend | None |
| ST-16 | All backend | None |
| ST-17 | All tasks | None |
| ST-18 | All tasks | None |

---

## Risk Impact on Timeline

### High-Risk Tasks
- **ST-8** (Socket.IO): +2-4 hours if issues arise
- **ST-13** (Permissions): +2-3 hours for security review
- **ST-10** (Message UI): +2-3 hours for performance optimization

**Worst Case Timeline**: 15-17 days (with all high-risk items delayed)

---

## Milestone Checkpoints

### Milestone 1: Foundation Complete (Day 2)
- ✅ ST-1: User Profiles
- ✅ ST-2: Design System
- **Deliverable**: Users can update profiles, UI components ready

### Milestone 2: Server Management Complete (Day 4)
- ✅ ST-3: Server CRUD
- ✅ ST-4: Server Membership
- ✅ ST-5: Server UI
- **Deliverable**: Users can create/join servers

### Milestone 3: Channels Complete (Day 5)
- ✅ ST-6: Channel CRUD
- ✅ ST-7: Channel UI
- **Deliverable**: Users can create channels

### Milestone 4: Messaging Complete (Day 7)
- ✅ ST-8: Socket.IO
- ✅ ST-9: Message Storage
- ✅ ST-10: Message UI
- **Deliverable**: Real-time messaging works

### Milestone 5: DMs Complete (Day 8)
- ✅ ST-11: DM Backend
- ✅ ST-12: DM UI
- **Deliverable**: Direct messaging works

### Milestone 6: Permissions Complete (Day 9)
- ✅ ST-13: Permission System
- ✅ ST-14: Role Management UI
- **Deliverable**: Role-based access control works

### Milestone 7: MVP Complete (Day 10)
- ✅ ST-15: Error Handling
- ✅ ST-16: Integration Testing
- ✅ ST-17: E2E Testing
- ✅ ST-18: Performance Optimization
- **Deliverable**: Production-ready MVP

---

## Quick Reference

### Start These First (No Dependencies)
1. ST-1: User Profiles (4h)
2. ST-2: Design System (6h)

### Critical Path (Must Complete in Order)
1. ST-1 (4h) → 2. ST-3 (6h) → 3. ST-6 (4h) → 4. ST-8 (8h) → 5. ST-9 (5h) → 6. ST-10 (10h)

### High-Value Parallel Work
- While doing ST-3, also do ST-2
- While doing ST-6, also do ST-4
- While doing ST-8, also do ST-13
- While doing ST-9, also do ST-11

---

**Document Version**: 1.0  
**Last Updated**: 2026-03-21
