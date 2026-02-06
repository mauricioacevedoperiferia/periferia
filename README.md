# Periferia Social Network

A full-stack social network application built as a technical test for Periferia IT Group.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | NestJS (Node.js) + TypeScript |
| **Frontend** | React + TypeScript + Vite |
| **Database** | PostgreSQL 15 + TypeORM |
| **State Management** | Zustand |
| **Styling** | TailwindCSS |
| **Real-time** | WebSocket (Socket.IO) |
| **Auth** | JWT (JSON Web Tokens) |
| **API Docs** | Swagger / OpenAPI |
| **Containers** | Docker + Docker Compose |

## Features

- **Authentication** — JWT-based login with bcryptjs password hashing
- **User Profiles** — View authenticated user profile (name, alias, birth date)
- **Publications** — Create and list publications from all users
- **Likes** — Toggle likes with real-time updates via WebSocket
- **PL/SQL Procedures** — 2 PostgreSQL stored functions (`get_publication_stats`, `toggle_like`)
- **Seeder** — Auto-seeds 5 test users with 1 publication each on first startup
- **Swagger Docs** — Available at `http://localhost:3000/docs`

## Quick Start (Docker)

### Prerequisites

- Docker & Docker Compose installed

### Run the entire stack

```bash
docker-compose up --build
```

This starts:
- **PostgreSQL** on port `5432`
- **Backend API** on port `3000`
- **Frontend** on port `5173`

### Access the app

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| Swagger Docs | http://localhost:3000/docs |

### Test Accounts

All seeded users have the password: `password123`

| Username | Name |
|----------|------|
| `johndoe` | John Doe |
| `janedoe` | Jane Doe |
| `carlosm` | Carlos Martinez |
| `mariag` | Maria Garcia |
| `devuser` | Dev User |

## Local Development (without Docker)

### Prerequisites

- Node.js 20+
- PostgreSQL 15+

### Backend

```bash
cd backend
npm install
# Configure .env (see backend/.env)
npm run start:dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Running Tests

### Backend tests

```bash
cd backend
npm test
```

### Frontend tests

```bash
cd frontend
npm test
```

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/auth/login` | User login | No |
| `GET` | `/users/profile` | Get current user profile | Yes |
| `GET` | `/publications` | List all publications | Yes |
| `POST` | `/publications` | Create a publication | Yes |
| `POST` | `/likes/:publicationId` | Toggle like on publication | Yes |

## Project Structure

```
.
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── src/
│   │   ├── main.ts                    # Entry point + Swagger setup
│   │   ├── app.module.ts              # Root module + PL/SQL procedures
│   │   ├── auth/                      # Auth module (JWT login)
│   │   ├── users/                     # Users module (profile)
│   │   ├── publications/              # Publications module (CRUD)
│   │   ├── likes/                     # Likes module (toggle + WebSocket)
│   │   └── database/                  # Seeder + init SQL
│   └── package.json
├── frontend/
│   ├── Dockerfile
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx                    # Router + protected routes
│   │   ├── api/                       # Axios API clients
│   │   ├── store/                     # Zustand stores
│   │   ├── hooks/                     # WebSocket hook
│   │   ├── pages/                     # Login, Profile, Publications
│   │   └── components/                # Layout, shared components
│   └── package.json
├── README.md
└── docs/
    ├── ARCHITECTURE.md          # Design decisions & patterns
    ├── TEST_RESULTS.md           # Test execution report
    ├── INSTALLATION_GUIDE.pdf    # PDF instalación y explicación
    ├── INSTALLATION_GUIDE.md     # Fuente del PDF
    └── seed.sql                  # Script SQL con usuarios predefinidos
```

## Documentation

- [Installation & Project Guide (PDF)](docs/INSTALLATION_GUIDE.pdf) — PDF con la instalación y explicación del proyecto
- [Installation & Project Guide (Markdown)](docs/INSTALLATION_GUIDE.md) — Fuente del PDF
- [Architecture & Design Decisions](docs/ARCHITECTURE.md)
- [Test Results Report](docs/TEST_RESULTS.md)
- [Database Seed Script](docs/seed.sql) — Script SQL con usuarios predefinidos, tablas y procedimientos almacenados

## Stopping the Application

```bash
docker-compose down
# To also remove volumes (database data):
docker-compose down -v
```
