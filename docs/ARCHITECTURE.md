# Architecture & Design Decisions

## Overview

This document explains the key architectural decisions and important code patterns used in the Periferia Social Network application.

---

## 1. Backend Architecture

### Framework: NestJS

**Why NestJS over Express?**
- Built-in dependency injection, modularity, and decorators
- First-class TypeScript support
- Integrated Swagger/OpenAPI generation
- Built-in WebSocket gateway support
- Structured module system ideal for microservice-like architecture

### Module Structure

Each domain concern is isolated in its own NestJS module:

```
auth/       → JWT authentication (login, token validation)
users/      → User profile management
publications/ → CRUD for publications
likes/      → Like toggle + WebSocket real-time gateway
database/   → Seeder service
```

**Key pattern**: Each module exposes a **Controller** (HTTP layer), a **Service** (business logic), and **Entity** (TypeORM model). This enforces separation of concerns.

### Authentication Flow

1. User sends `POST /auth/login` with `{ username, password }`
2. `AuthService` finds user in DB, compares bcrypt hash
3. On success, returns a signed JWT token (`{ sub: userId, username }`)
4. All protected endpoints use `JwtAuthGuard` which validates the Bearer token
5. `JwtStrategy` extracts user from DB using the token payload

**File**: `backend/src/auth/jwt.strategy.ts`

### Password Security

- Passwords are hashed with **bcryptjs** (pure JavaScript, 10 salt rounds) before storage
- `bcryptjs` was chosen over native `bcrypt` to avoid Python/node-gyp compilation issues in Alpine Docker images
- Raw passwords are **never** returned in API responses (destructured out in every service)

---

## 2. Database Design

### PostgreSQL + TypeORM

**Why TypeORM?**
- Decorators-based entity definitions align with NestJS patterns
- Supports migrations and `synchronize` mode for development
- Easy relation definitions (`@ManyToOne`, `@OneToMany`)

### Entities

```
┌──────────────┐     ┌──────────────────┐     ┌──────────────┐
│    users     │     │   publications   │     │    likes     │
├──────────────┤     ├──────────────────┤     ├──────────────┤
│ id (UUID PK) │◄────│ userId (FK)      │     │ id (UUID PK) │
│ username     │     │ id (UUID PK)     │◄────│ publicationId│
│ password     │     │ message          │     │ userId (FK)  │
│ firstName    │     │ publicationDate  │     │ createdAt    │
│ lastName     │     └──────────────────┘     └──────────────┘
│ alias        │
│ birthDate    │
│ createdAt    │
└──────────────┘
```

**Constraint**: `likes` has a **unique constraint** on `(userId, publicationId)` to prevent duplicate likes.

### PL/SQL Stored Procedures

Two PostgreSQL functions are created on application startup in `app.module.ts`:

#### `get_publication_stats(p_publication_id, p_user_id)`
- Returns `total_likes` count and `user_has_liked` boolean
- Used when listing publications to show like state per user
- **Why a procedure?** Encapsulates the aggregation + existence check in a single DB round-trip

#### `toggle_like(p_user_id, p_publication_id)`
- Atomically checks if a like exists → removes it, or creates a new one
- Returns the `action` ('added' or 'removed') and updated `total_likes`
- **Why a procedure?** Ensures atomicity — no race condition between check and insert/delete

**File**: `backend/src/app.module.ts` → `createStoredProcedures()`

---

## 3. Real-Time Likes (WebSocket)

### Socket.IO Gateway

**File**: `backend/src/likes/likes.gateway.ts`

- Uses NestJS `@WebSocketGateway` with Socket.IO
- When a user toggles a like via `POST /likes/:id`, the controller calls `LikesGateway.emitLikeUpdate()`
- All connected clients receive a `likeUpdate` event with `{ publicationId, totalLikes, action, userId }`

### Frontend Socket Hook

**File**: `frontend/src/hooks/useSocket.ts`

- `useSocket()` hook connects to the backend WebSocket on mount
- Listens for `likeUpdate` events and calls `updateLikeCount()` in the Zustand store
- This updates like counts in real-time for ALL connected users without page refresh

---

## 4. Frontend Architecture

### State Management: Zustand

**Why Zustand over React Context?**
- Simpler API, no provider wrapper needed
- Built-in selectors prevent unnecessary re-renders
- Easy to test (direct `getState()` / `setState()`)

Two stores:
- **`useAuthStore`** — user, token, login/logout, profile fetch
- **`usePublicationsStore`** — publications list, create, toggle like, real-time updates

### API Layer

**File**: `frontend/src/api/client.ts`

- Centralized Axios instance with base URL from env var `VITE_API_URL`
- Request interceptor auto-attaches JWT Bearer token
- Response interceptor handles 401 → auto-logout and redirect to `/login`

### Routing & Guards

**File**: `frontend/src/App.tsx`

- `ProtectedRoute` component wraps authenticated pages
- Unauthenticated users are redirected to `/login`
- Already authenticated users visiting `/login` are redirected to `/publications`

### UI Design

- **TailwindCSS** for utility-first styling
- **Lucide React** for consistent icons
- Responsive layout with max-width container
- Color scheme uses Tailwind's blue palette as primary

---

## 5. Docker Architecture

```
docker-compose.yml
├── postgres (PostgreSQL 15 Alpine)
│   └── healthcheck ensures DB is ready before backend starts
├── backend (NestJS, multi-stage build)
│   └── depends_on postgres with health condition
└── frontend (Vite build → Nginx)
    └── depends_on backend
```

### Multi-Stage Builds

Both `backend/Dockerfile` and `frontend/Dockerfile` use multi-stage builds:
1. **Builder stage**: Install deps + build
2. **Production stage**: Copy only built artifacts → smaller image

### Frontend Serving

The frontend is built by Vite and served by **Nginx** with:
- SPA fallback (`try_files $uri $uri/ /index.html`)
- Static asset caching (1 year for immutable assets)

---

## 6. Seeder

**File**: `backend/src/database/seeder.service.ts`

- Runs on application startup via `OnModuleInit` lifecycle hook
- Checks if users exist → skips if already seeded (idempotent)
- Creates 5 users with hashed passwords + 1 publication each
- All test accounts use password: `password123`

---

## 7. Testing Strategy

### Backend (Jest)
- **Unit tests** for each service: `AuthService`, `UsersService`, `PublicationsService`, `LikesService`
- Uses mocked repositories and data sources
- Tests cover: valid login, invalid credentials, user not found, CRUD operations, stored procedure calls

### Frontend (Vitest)
- **Unit tests** for Zustand stores: `useAuthStore`, `usePublicationsStore`
- Tests cover: default state, login/logout, data fetching, like updates
- Uses mocked API modules

---

## 8. Error Handling

- **Backend**: NestJS built-in exception filters (`UnauthorizedException`, `NotFoundException`)
- **ValidationPipe** with `whitelist: true` rejects unknown fields
- **Frontend**: Axios interceptor catches 401s globally; store errors surface in UI
- **Logging**: NestJS `Logger` used in every service for audit trail

---

## 9. Security Considerations

- JWT tokens expire after 24 hours
- Passwords hashed with bcryptjs (10 rounds, pure JS — no native deps)
- CORS enabled (configure for production)
- `ValidationPipe` with `forbidNonWhitelisted: true` prevents injection of extra fields
- User passwords are never exposed in API responses
