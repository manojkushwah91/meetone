# MeetOne Backend

A production-ready Spring Boot backend for the MeetOne companion discovery and booking platform.

## Tech Stack

- **Java 17**
- **Spring Boot 3.2.0**
- **Spring Security** with JWT authentication
- **PostgreSQL** database
- **Spring Data JPA** for ORM
- **Swagger/OpenAPI** for API documentation
- **Docker** for containerization
- **GitHub Actions** for CI/CD

## Features

### Authentication System
- User registration and login with JWT
- Role-based access control (USER, COMPANION)
- Password encryption with BCrypt

### Companion Discovery
- List all available companions
- Search companions by name or tags
- Filter by availability

### Session Management
- Book sessions with companions
- Track session status (BOOKED, ACTIVE, COMPLETED)
- Session history for users and companions

### Chat System
- Real-time messaging during sessions
- Message history
- REST-based API (no WebSockets for simplicity)

### Wallet System
- Add balance to wallet
- Automatic deduction on session booking
- Transaction tracking

## API Endpoints

### Authentication
```
POST /api/auth/register    - Register new user
POST /api/auth/login       - User login
```

### Companions
```
GET  /api/companions           - Get all companions
GET  /api/companions/search    - Search companions
GET  /api/companions/{id}      - Get companion by ID
```

### Sessions
```
POST /api/sessions                 - Book new session
GET  /api/sessions/user           - Get user sessions
GET  /api/sessions/companion       - Get companion sessions
GET  /api/sessions/{id}           - Get session by ID
PUT  /api/sessions/{id}/status     - Update session status
```

### Messages
```
POST /api/messages                 - Send message
GET  /api/messages/session/{id}   - Get session messages
```

### Wallet
```
GET  /api/wallet          - Get wallet balance
POST /api/wallet/add       - Add balance
POST /api/wallet/pay       - Pay amount
```

## Database Schema

### Users Table
- id, full_name, email, password, role, phone_number, created_at, updated_at

### Companions Table
- id, user_id, bio, age, rating, sessions, rate, tags, avatar_gradient, initials, is_available

### Sessions Table
- id, user_id, companion_id, start_time, end_time, status, total_cost, venue_name, venue_address, created_at, updated_at

### Messages Table
- id, session_id, sender_id, content, timestamp, created_at

### Wallets Table
- id, user_id, balance, created_at, updated_at

## Setup Instructions

### Prerequisites
- Java 17+
- Maven 3.6+
- PostgreSQL 13+
- Docker (optional)

### Local Development

1. **Clone the repository**
```bash
git clone <repository-url>
cd meetone/backend
```

2. **Setup Database**
```sql
CREATE DATABASE meetone;
CREATE USER postgres WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE meetone TO postgres;
```

3. **Configure Application**
Update `src/main/resources/application.yml` with your database credentials.

4. **Run the Application**
```bash
mvn spring-boot:run
```

The application will be available at `http://localhost:8080`

### Docker Setup

1. **Build Docker Image**
```bash
docker build -t meetone-backend .
```

2. **Run with Docker**
```bash
docker run -p 8080:8080 \
  -e SPRING_DATASOURCE_URL=jdbc:postgresql://host.docker.internal:5432/meetone \
  -e SPRING_DATASOURCE_USERNAME=postgres \
  -e SPRING_DATASOURCE_PASSWORD=password \
  meetone-backend
```

## API Documentation

Once the application is running, visit:
- **Swagger UI**: `http://localhost:8080/swagger-ui.html`
- **OpenAPI Docs**: `http://localhost:8080/api-docs`

## Frontend Integration

### CORS Configuration
The backend is configured to accept requests from `http://localhost:5173` (Vite dev server).

### Authentication Flow
1. Frontend sends login request to `/api/auth/login`
2. Backend returns JWT token
3. Frontend includes token in `Authorization: Bearer <token>` header
4. Backend validates token for protected endpoints

### Example API Calls

**Login:**
```javascript
const response = await fetch('http://localhost:8080/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password'
  })
});
```

**Get Companions:**
```javascript
const response = await fetch('http://localhost:8080/api/companions', {
  headers: { 
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json' 
  }
});
```

## Testing

### Run Tests
```bash
mvn test
```

### Run with Coverage
```bash
mvn clean test jacoco:report
```

## Deployment

### Environment Variables
- `SPRING_DATASOURCE_URL` - Database URL
- `SPRING_DATASOURCE_USERNAME` - Database username
- `SPRING_DATASOURCE_PASSWORD` - Database password
- `SPRING_SECURITY_JWT_SECRET` - JWT secret key

### Render Deployment
1. Connect your GitHub repository to Render
2. Set environment variables
3. Render will automatically build and deploy using the Dockerfile

## CI/CD

The GitHub Actions workflow:
- Runs tests on every push/PR
- Builds Docker image
- Pushes to Docker registry (on main branch)

### Required Secrets
- `DOCKER_USERNAME` - Docker Hub username
- `DOCKER_PASSWORD` - Docker Hub password

## Project Structure

```
com.meetone
├── controller          # REST API endpoints
├── service             # Business logic
├── repository          # Data access layer
├── entity             # JPA entities
├── dto                # Data transfer objects
├── security           # JWT and security config
├── config             # Configuration classes
└── exception          # Exception handling
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License.
