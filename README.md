# Meet One

Meet One is a full-stack companion discovery and booking platform. End users browse companions, book sessions, manage a wallet, exchange session-scoped messages, and track booking history. The product is delivered as a **React (Vite)** single-page application backed by a **Spring Boot** API secured with **JWT** authentication and a **PostgreSQL** database.

---

## Repository layout

| Path | Description |
|------|-------------|
| `frontend/` | React + TypeScript UI (Vite, Tailwind, shadcn-style components) |
| `backend/` | Spring Boot 3 REST API, JPA, Spring Security |
| `docker/` | Multi-stage Dockerfiles for backend and frontend |
| `.github/workflows/` | CI pipelines for backend and frontend |

---

## Architecture

```mermaid
flowchart LR
  subgraph client [Browser]
    SPA[React SPA]
  end
  subgraph api [Spring Boot API]
    REST[REST Controllers]
    SEC[JWT Security]
    SVC[Services]
    JPA[JPA / Hibernate]
  end
  subgraph data [Data]
    DB[(PostgreSQL)]
  end
  SPA -->|HTTPS JSON + Bearer token| REST
  REST --> SEC
  SEC --> SVC
  SVC --> JPA
  JPA --> DB
```

---

## Tech stack

**Frontend**

- React 18+, TypeScript, Vite  
- React Router, Axios (shared API client with interceptors)  
- Tailwind CSS, Radix UI primitives  

**Backend**

- Java 17, Spring Boot 3.2  
- Spring Security (stateless JWT)  
- Spring Data JPA, Hibernate  
- Springdoc OpenAPI (Swagger UI)  
- PostgreSQL (production); tests use H2 in-memory  

**Operations**

- Docker images built from `docker/Dockerfile.backend` and `docker/Dockerfile.frontend`  
- GitHub Actions: backend tests + Docker build/push; frontend lint, test, and production build  

---

## Core capabilities

- **Authentication:** Registration, login, JWT issuance with embedded user id; protected routes use `Authorization: Bearer <token>`.  
- **Roles:** `USER` and `COMPANION` (companions get an associated profile entity).  
- **Discovery:** List and search companions; public read access for catalog-style endpoints as configured.  
- **Bookings:** Create sessions (wallet debit), list sessions for the current user or companion, fetch session detail, update status with validated transitions.  
- **Wallet:** Balance, add funds, pay (server resolves the wallet from the authenticated user).  
- **Messaging:** REST APIs for sending and listing messages tied to a session.  

Authoritative route list and request/response schemas are available via **Swagger UI** when the API is running.

---

## Prerequisites

- **Backend:** JDK 17+, Maven 3.8+, PostgreSQL 13+ (local or managed)  
- **Frontend:** Node.js 20+ and npm  
- **Optional:** Docker  

---

## Local development

### 1. Database

Create a database and user your Spring configuration can use, for example:

```sql
CREATE DATABASE meetone;
```

Defaults in `backend/src/main/resources/application.yml` assume a local PostgreSQL URL; override with environment variables as needed (see below).

### 2. Backend API

```bash
cd backend
mvn spring-boot:run
```

By default the API listens on **port 8081** (see `server.port` in `application.yml`, overridable with `PORT` or `SERVER_PORT`).

**API docs (local):**

- Swagger UI: `http://localhost:8081/swagger-ui.html`  
- OpenAPI JSON: `http://localhost:8081/api-docs`  

### 3. Frontend SPA

In development, the Vite dev server proxies `/api` to the backend (default target `http://localhost:8081`). From the repository root:

```bash
cd frontend
npm ci
npm run dev
```

The app is served at `http://localhost:5173`.

To point the dev proxy at another backend host:

```bash
VITE_DEV_PROXY_TARGET=http://localhost:8081 npm run dev
```

### 4. Production-like frontend build

The client resolves the API base URL via `VITE_API_BASE_URL`. For a hosted backend whose routes live under `/api`, set the value to the **full API root including `/api`**, for example:

```bash
VITE_API_BASE_URL=https://your-api.example.com/api npm run build
```

If you pass only the origin (no `/api`), the client normalizes it by appending `/api` (see `frontend/src/lib/apiBaseUrl.ts`).

---

## Environment variables

Variables below are the ones most commonly set for **production** or **Docker**. Local defaults are defined in `backend/src/main/resources/application.yml`.

### Backend

| Variable | Purpose |
|----------|---------|
| `PORT` / `SERVER_PORT` | HTTP port (Render typically sets `PORT`) |
| `SPRING_DATASOURCE_URL` | JDBC URL (e.g. `jdbc:postgresql://host:5432/meetone`) |
| `SPRING_DATASOURCE_USERNAME` | Database user |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `SPRING_DATASOURCE_DRIVER_CLASS_NAME` | Driver class if not PostgreSQL |
| `JWT_SECRET` | Base64-encoded secret for HS256 (must be strong in production) |
| `JWT_EXPIRATION_MS` | Token lifetime in milliseconds |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed origins or patterns (e.g. `https://yourapp.com,https://*.vercel.app`) |
| `SPRING_JPA_HIBERNATE_DDL_AUTO` | Hibernate DDL mode (e.g. `validate` or `update`; choose deliberately per environment) |

### Frontend (build-time)

| Variable | Purpose |
|----------|---------|
| `VITE_API_BASE_URL` | API root used by Axios (include `/api` or rely on normalization) |
| `VITE_DEV_PROXY_TARGET` | Backend URL for Vite proxy during `npm run dev` |

---

## API overview

Base path: **`/api`**.

| Area | Examples |
|------|----------|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Companions | `GET /api/companions`, `GET /api/companions/search`, `GET /api/companions/{id}` |
| Sessions | `POST /api/sessions`, `GET /api/sessions/user`, `GET /api/sessions/companion`, `GET /api/sessions/{id}`, `PUT /api/sessions/{id}/status` |
| Messages | `POST /api/messages`, `GET /api/messages/session/{sessionId}` |
| Wallet | `GET /api/wallet`, `POST /api/wallet/add`, `POST /api/wallet/pay` |

Session and wallet list endpoints resolve the current user from the JWT; clients should not pass a separate user id query parameter for those operations.

---

## Docker

Build from the **repository root** so build contexts match the Dockerfiles.

**Backend**

```bash
docker build -f docker/Dockerfile.backend -t meetone-backend .
docker run -p 8081:8081 \
  -e PORT=8081 \
  -e SPRING_DATASOURCE_URL=jdbc:postgresql://host.docker.internal:5432/meetone \
  -e SPRING_DATASOURCE_USERNAME=meetone \
  -e SPRING_DATASOURCE_PASSWORD=meetone \
  -e JWT_SECRET=<base64-secret> \
  meetone-backend
```

**Frontend** (see `docker/Dockerfile.frontend` for build args and runtime configuration)

```bash
docker build -f docker/Dockerfile.frontend -t meetone-frontend .
```

---

## Continuous integration

- **Backend** (`.github/workflows/backend-ci.yml`): runs `mvn -f backend/pom.xml test` on pushes and PRs; on non-PR pushes to configured branches, builds the JAR and Docker image. Pushing to Docker Hub requires `DOCKER_USERNAME` and `DOCKER_PASSWORD` secrets.  
- **Frontend** (`.github/workflows/frontend-ci.yml`): `npm ci`, `npm run lint`, `npm run test`, and `npm run build` under `frontend/`.  

---

## Testing

**Backend**

```bash
mvn -f backend/pom.xml test
```

**Frontend**

```bash
cd frontend && npm run test
```

---

## Security notes

- Store **long, random** `JWT_SECRET` values in production; rotate if compromised.  
- Restrict **CORS** origins to known front-end hosts.  
- Prefer **HTTPS** everywhere for the API and the SPA.  
- Run PostgreSQL with least-privilege DB users and regular backups.  

---

## Contributing

1. Create a branch from `main` (or the project’s default branch).  
2. Make focused changes with tests where practical.  
3. Open a pull request; ensure CI passes.  

---

## Documentation pointers

- **Backend module:** `backend/README.md`  
- **Frontend module:** `frontend/README.md`  

For interactive exploration of endpoints, use **Swagger UI** on a running API instance.
