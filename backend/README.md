# Meet One — Backend

Spring Boot REST API for the Meet One platform: JWT authentication, companion discovery, session booking, wallet operations, and session-scoped messaging.

For the **full monorepo overview**, local setup, deployment, and environment variables, see the root [**README.md**](../README.md).

---

## Stack

- Java **17**, Spring Boot **3.2**
- Spring Security (JWT), Spring Data JPA, PostgreSQL
- Springdoc OpenAPI (Swagger UI)

---

## Run locally

**Prerequisites:** JDK 17+, Maven 3.8+, PostgreSQL.

```bash
cd backend
mvn spring-boot:run
```

Default HTTP port is **8081** (overridable via `PORT` or `SERVER_PORT`).

- Swagger UI: `http://localhost:8081/swagger-ui.html`
- OpenAPI: `http://localhost:8081/api-docs`

Configuration defaults and placeholders live in `src/main/resources/application.yml`. Override credentials and secrets with environment variables (see root README).

---

## Tests

```bash
mvn test
```

CI runs: `mvn -f backend/pom.xml test` (see `.github/workflows/backend-ci.yml`).

---

## Docker

The production-oriented image is built from the **repository root**:

```bash
docker build -f docker/Dockerfile.backend -t meetone-backend .
```

---

## Package layout

```
com.meetone
├── controller   # REST endpoints
├── service      # Business logic
├── repository   # Spring Data JPA
├── entity       # JPA entities
├── dto          # Request/response DTOs
├── security     # JWT filter, security config
├── exception    # Global exception handling
└── config       # Application configuration
```
