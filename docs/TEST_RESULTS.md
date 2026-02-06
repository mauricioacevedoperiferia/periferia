# Test Results Report

> Last run: February 2026

---

## Summary

| Suite | Test Files | Tests | Status |
|-------|-----------|-------|--------|
| **Backend** (Jest) | 4 passed | 17 passed | **ALL PASS** |
| **Frontend** (Vitest) | 2 passed | 8 passed | **ALL PASS** |
| **Total** | **6 passed** | **25 passed** | **ALL PASS** |

---

## Backend Tests (NestJS — Jest)

**Command**: `cd backend && npm test`

### AuthService (`src/auth/auth.service.spec.ts`)

| # | Test | Status |
|---|------|--------|
| 1 | should be defined | PASS |
| 2 | login › should return access_token and user on valid credentials | PASS |
| 3 | login › should throw UnauthorizedException for invalid username | PASS |
| 4 | login › should throw UnauthorizedException for invalid password | PASS |
| 5 | validateUser › should return user when found | PASS |
| 6 | validateUser › should throw UnauthorizedException when user not found | PASS |

### UsersService (`src/users/users.service.spec.ts`)

| # | Test | Status |
|---|------|--------|
| 7 | should be defined | PASS |
| 8 | findById › should return user without password | PASS |
| 9 | findById › should throw NotFoundException when user not found | PASS |
| 10 | findAll › should return array of users without passwords | PASS |

### PublicationsService (`src/publications/publications.service.spec.ts`)

| # | Test | Status |
|---|------|--------|
| 11 | should be defined | PASS |
| 12 | create › should create a publication and return it with stats | PASS |
| 13 | findAll › should return publications with like stats | PASS |

### LikesService (`src/likes/likes.service.spec.ts`)

| # | Test | Status |
|---|------|--------|
| 14 | should be defined | PASS |
| 15 | toggleLike › should add a like using stored procedure | PASS |
| 16 | toggleLike › should remove a like using stored procedure | PASS |
| 17 | toggleLike › should throw NotFoundException when publication not found | PASS |

### Raw Output

```
 PASS  src/users/users.service.spec.ts
  UsersService
    ✓ should be defined (12 ms)
    findById
      ✓ should return user without password (3 ms)
      ✓ should throw NotFoundException when user not found (5 ms)
    findAll
      ✓ should return array of users without passwords (2 ms)

 PASS  src/likes/likes.service.spec.ts
  LikesService
    ✓ should be defined (10 ms)
    toggleLike
      ✓ should add a like using stored procedure (3 ms)
      ✓ should remove a like using stored procedure (2 ms)
      ✓ should throw NotFoundException when publication not found (5 ms)

 PASS  src/publications/publications.service.spec.ts
  PublicationsService
    ✓ should be defined (14 ms)
    create
      ✓ should create a publication and return it with stats (2 ms)
    findAll
      ✓ should return publications with like stats (2 ms)

 PASS  src/auth/auth.service.spec.ts
  AuthService
    ✓ should be defined (88 ms)
    login
      ✓ should return access_token and user on valid credentials (125 ms)
      ✓ should throw UnauthorizedException for invalid username (63 ms)
      ✓ should throw UnauthorizedException for invalid password (125 ms)
    validateUser
      ✓ should return user when found (69 ms)
      ✓ should throw UnauthorizedException when user not found (60 ms)

Test Suites: 4 passed, 4 total
Tests:       17 passed, 17 total
Snapshots:   0 total
Time:        3.062 s
```

---

## Frontend Tests (React — Vitest)

**Command**: `cd frontend && npm test`

### useAuthStore (`src/store/useAuthStore.spec.ts`)

| # | Test | Status |
|---|------|--------|
| 1 | should start with default state | PASS |
| 2 | should initialize from localStorage | PASS |
| 3 | should login successfully | PASS |
| 4 | should logout and clear state | PASS |

### usePublicationsStore (`src/store/usePublicationsStore.spec.ts`)

| # | Test | Status |
|---|------|--------|
| 5 | should start with empty publications | PASS |
| 6 | should fetch publications | PASS |
| 7 | should create a publication | PASS |
| 8 | should update like count | PASS |

### Raw Output

```
 RUN  v1.6.1

 ✓ src/store/useAuthStore.spec.ts (4)
   ✓ useAuthStore (4)
     ✓ should start with default state
     ✓ should initialize from localStorage
     ✓ should login successfully
     ✓ should logout and clear state
 ✓ src/store/usePublicationsStore.spec.ts (4)
   ✓ usePublicationsStore (4)
     ✓ should start with empty publications
     ✓ should fetch publications
     ✓ should create a publication
     ✓ should update like count

 Test Files  2 passed (2)
      Tests  8 passed (8)
   Duration  940ms
```

---

## What Is Tested

### Backend Coverage

| Module | What is tested |
|--------|---------------|
| **AuthService** | Login with valid/invalid credentials, JWT token generation, user validation |
| **UsersService** | Fetch user by ID (with password exclusion), list all users, not-found handling |
| **PublicationsService** | Create publication, list publications with like stats (PL/SQL function call) |
| **LikesService** | Toggle like add/remove via `toggle_like` PL/SQL procedure, not-found handling |

### Frontend Coverage

| Store | What is tested |
|-------|---------------|
| **useAuthStore** | Default state, localStorage hydration, login flow, logout + state cleanup |
| **usePublicationsStore** | Default state, fetch publications, create publication, real-time like count update |

---

## How to Run Tests

```bash
# Backend
cd backend
npm test              # run all tests
npm run test:watch    # watch mode
npm run test:cov      # with coverage report

# Frontend
cd frontend
npm test              # run all tests
npm run test:watch    # watch mode
```
