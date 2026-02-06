---
title: "Periferia Social Network — Instalación y Explicación del Proyecto"
author: "Prueba Técnica FullStack — Periferia IT Group"
date: "Febrero 2026"
geometry: margin=2.5cm
fontsize: 11pt
---

# 1. Descripción General

**Periferia Social Network** es una aplicación full-stack de red social desarrollada como prueba técnica para Periferia IT Group. Permite a los usuarios autenticarse, crear publicaciones, dar likes en tiempo real mediante WebSocket, y consultar perfiles.

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Backend | NestJS (Node.js) + TypeScript |
| Frontend | React + TypeScript + Vite |
| Base de Datos | PostgreSQL 15 + TypeORM |
| Estado | Zustand |
| Estilos | TailwindCSS |
| Tiempo Real | WebSocket (Socket.IO) |
| Autenticación | JWT (JSON Web Tokens) |
| Documentación API | Swagger / OpenAPI |
| Contenedores | Docker + Docker Compose |

---

# 2. Requisitos Previos

- **Docker** >= 20.10 y **Docker Compose** >= 1.29
- (Opcional para desarrollo local) **Node.js** >= 20 y **PostgreSQL** >= 15

---

# 3. Instalación y Ejecución

## 3.1 Con Docker (Recomendado)

```bash
# Clonar el repositorio
git clone <url-del-repositorio>
cd periferia

# Levantar todos los servicios
docker-compose up --build
```

Esto inicia automáticamente:

- **PostgreSQL** en el puerto `5432`
- **Backend API** en el puerto `3000`
- **Frontend** en el puerto `5173`

El backend ejecuta automáticamente:

1. Creación de tablas (TypeORM synchronize)
2. Creación de procedimientos almacenados PL/SQL
3. Seed de 5 usuarios predefinidos con 1 publicación cada uno

## 3.2 Desarrollo Local (Sin Docker)

### Backend

```bash
cd backend
npm install

# Configurar variables de entorno en backend/.env:
# DB_HOST=localhost
# DB_PORT=5432
# DB_USERNAME=periferia
# DB_PASSWORD=periferia123
# DB_DATABASE=periferia_social
# JWT_SECRET=periferia-jwt-secret-2024

npm run start:dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

# 4. URLs de Acceso

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| Swagger Docs | http://localhost:3000/docs |

---

# 5. Cuentas de Prueba

Todos los usuarios tienen la contraseña: **password123**

| Usuario | Nombre | Alias | Fecha Nacimiento |
|---------|--------|-------|-----------------|
| `johndoe` | John Doe | jdoe | 1990-05-15 |
| `janedoe` | Jane Doe | jane | 1992-08-22 |
| `carlosm` | Carlos Martinez | charlie | 1988-03-10 |
| `mariag` | Maria Garcia | mari | 1995-11-30 |
| `devuser` | Dev User | dev | 1993-07-04 |

---

# 6. Endpoints de la API

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `POST` | `/auth/login` | Iniciar sesión | No |
| `GET` | `/users/profile` | Perfil del usuario autenticado | Sí |
| `GET` | `/publications` | Listar todas las publicaciones | Sí |
| `POST` | `/publications` | Crear una publicación | Sí |
| `POST` | `/likes/:publicationId` | Toggle de like en publicación | Sí |

### Ejemplo de Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "johndoe", "password": "password123"}'
```

Respuesta:

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "username": "johndoe",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

---

# 7. Base de Datos

## 7.1 Modelo de Datos

Se utilizan 3 tablas principales:

- **users**: Almacena los datos de los usuarios (username, password hash, nombre, alias, fecha nacimiento)
- **publications**: Publicaciones de los usuarios (message, userId, fecha)
- **likes**: Tabla pivote para los likes (userId, publicationId) con constraint UNIQUE

## 7.2 Procedimientos Almacenados (PL/SQL)

### `get_publication_stats(p_publication_id, p_user_id)`

Retorna el total de likes de una publicación y si el usuario actual le dio like.

```sql
SELECT * FROM get_publication_stats('<pub-id>', '<user-id>');
-- Retorna: total_likes (BIGINT), user_has_liked (BOOLEAN)
```

### `toggle_like(p_user_id, p_publication_id)`

Agrega o elimina un like de forma atómica. Si el like existe, lo elimina; si no existe, lo crea.

```sql
SELECT * FROM toggle_like('<user-id>', '<pub-id>');
-- Retorna: action ('added' | 'removed'), total_likes (BIGINT)
```

## 7.3 Script de Base de Datos

El archivo `docs/seed.sql` contiene el script completo para:

1. Crear las tablas (`users`, `publications`, `likes`)
2. Crear los procedimientos almacenados
3. Insertar los 5 usuarios predefinidos con sus publicaciones

Ejecución manual:

```bash
psql -U periferia -d periferia_social -f docs/seed.sql
```

---

# 8. Funcionalidades Implementadas

## 8.1 Autenticación JWT

- Login con username/password
- Passwords hasheados con bcryptjs (10 salt rounds)
- Token JWT con expiración de 24 horas
- Guard `JwtAuthGuard` para proteger endpoints

## 8.2 Publicaciones

- Crear publicación (texto)
- Listar todas las publicaciones con información del autor
- Conteo de likes por publicación usando PL/SQL

## 8.3 Likes en Tiempo Real (WebSocket)

- Toggle de like vía endpoint REST
- Actualización en tiempo real vía Socket.IO
- El backend emite `likeUpdate` a todos los clientes conectados
- El frontend actualiza el conteo de likes sin recargar la página

## 8.4 Perfil de Usuario

- Visualización de datos personales del usuario autenticado

---

# 9. Testing

## Resultados

| Suite | Archivos | Tests | Estado |
|-------|----------|-------|--------|
| Backend (Jest) | 4 | 17 | PASS |
| Frontend (Vitest) | 2 | 8 | PASS |
| **Total** | **6** | **25** | **PASS** |

### Ejecución

```bash
# Backend
cd backend && npm test

# Frontend
cd frontend && npm test
```

Ver `docs/TEST_RESULTS.md` para el reporte detallado.

---

# 10. Estructura del Proyecto

```
.
├── docker-compose.yml          # Orquestación de servicios
├── README.md                   # Documentación principal
├── docs/
│   ├── ARCHITECTURE.md         # Decisiones de diseño
│   ├── TEST_RESULTS.md         # Reporte de tests
│   ├── INSTALLATION_GUIDE.md   # Este documento (fuente)
│   ├── INSTALLATION_GUIDE.pdf  # PDF generado
│   └── seed.sql                # Script de base de datos
├── backend/
│   ├── Dockerfile
│   ├── src/
│   │   ├── main.ts             # Entry point + Swagger
│   │   ├── app.module.ts       # Módulo raíz + PL/SQL
│   │   ├── auth/               # Módulo de autenticación
│   │   ├── users/              # Módulo de usuarios
│   │   ├── publications/       # Módulo de publicaciones
│   │   ├── likes/              # Módulo de likes + WebSocket
│   │   └── database/           # Seeder + init SQL
│   └── package.json
└── frontend/
    ├── Dockerfile
    ├── src/
    │   ├── App.tsx             # Router + rutas protegidas
    │   ├── api/                # Clientes Axios
    │   ├── store/              # Zustand stores
    │   ├── hooks/              # WebSocket hook
    │   ├── pages/              # Login, Perfil, Publicaciones
    │   └── components/         # Layout, componentes compartidos
    └── package.json
```

---

# 11. Detener la Aplicación

```bash
docker-compose down

# Para eliminar también los datos de la base de datos:
docker-compose down -v
```
