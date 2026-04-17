# MeetOne — production deployment

This project is a **Spring Boot 3** API and a **Vite + React** SPA. The API is served under the `/api` path prefix (for example `https://your-api.onrender.com/api/auth/login`).

## Environment variables

### Backend (Render or any JVM host)

| Variable | Required | Description |
|----------|----------|-------------|
| `SPRING_DATASOURCE_URL` | Yes | JDBC URL, e.g. `jdbc:postgresql://host:5432/dbname?sslmode=require` |
| `SPRING_DATASOURCE_USERNAME` | Yes | Database user |
| `SPRING_DATASOURCE_PASSWORD` | Yes | Database password |
| `SPRING_DATASOURCE_DRIVER_CLASS_NAME` | Usually no | Defaults to `org.postgresql.Driver` in `application.yml` (set `com.mysql.cj.jdbc.Driver` if you use MySQL) |
| `SPRING_JPA_HIBERNATE_DDL_AUTO` | Recommended | Use `update` for first deploy; prefer `validate` once migrations exist |
| `JWT_SECRET` | **Yes in production** | Base64-encoded secret (decoded length ≥ 32 bytes for HS256). Example: `openssl rand -base64 48` |
| `JWT_EXPIRATION_MS` | No | Token lifetime in ms (default `86400000`) |
| `CORS_ALLOWED_ORIGINS` | Yes | Comma-separated list of frontend origins, e.g. `https://meetone.vercel.app,https://www.example.com` |
| `PORT` | Auto on Render | Render injects `PORT`; the app binds `${PORT:8081}` |

**Security:** never commit real `JWT_SECRET` or database passwords. Use the host’s secret store.

### Frontend (Vercel)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_BASE_URL` | Yes | Full URL to the API **including** `/api`, e.g. `https://meetone-api.onrender.com/api` |

For local development, `VITE_API_BASE_URL=/api` uses the Vite dev proxy (`vite.config.ts` → `VITE_DEV_PROXY_TARGET`, default `http://localhost:8081`).

## Render (backend)

1. Create a **Web Service** from this repo; root directory `backend`, build command `mvn clean package -DskipTests`, start command `java -jar target/meetone-backend-1.0.0.jar` (adjust JAR name if version changes).
2. Attach a **PostgreSQL** instance and set `SPRING_DATASOURCE_*` to the managed credentials.
3. Set `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, and `SPRING_JPA_HIBERNATE_DDL_AUTO` as needed.
4. Health check path: `/actuator/health`.

## Vercel (frontend)

1. Import the `frontend` directory (or monorepo with `frontend` as root).
2. Set `VITE_API_BASE_URL` to your Render API URL with `/api` suffix.
3. Build command: `npm run build`; output directory: `dist`.

## Docker Compose (local full stack)

From `docker/`:

```bash
docker compose up --build
```

Uses PostgreSQL by default. Set `JWT_SECRET` in the environment for anything beyond local demos.

## Smoke test after deploy

1. Open the Vercel URL → Register → Login.
2. Discovery loads companions (public `GET /api/companions/**`).
3. Wallet → add funds → book session → start session (status `ACTIVE`) → chat → complete session.

See repository `.env.example` for a consolidated list of variables.
