# PrimeTrade Task Manager (Backend Developer Intern Assignment)

Scalable REST API with JWT authentication, role-based access control, and a React frontend to test APIs.

## What This Project Covers

This repository is aligned to the assignment requirements:

- User registration and login with `bcrypt` password hashing and JWT auth
- Role-based access control (`user` vs `admin`)
- CRUD APIs for a secondary entity (`tasks`)
- API versioning (`/api/v1`), validation, and centralized error handling
- API documentation (Swagger + Postman collection)
- Database schema with PostgreSQL + Sequelize models
- Basic frontend UI for auth, dashboard, and task CRUD
- Security middleware and scalable project structure
- Dockerized deployment for local reproducibility

## Tech Stack

- Backend: Node.js 20, Express 4, Sequelize, PostgreSQL 16
- Frontend: React 18, React Router v6, Axios
- Auth: JWT access + refresh tokens, bcryptjs
- Validation: express-validator
- Docs: Swagger UI + Postman
- Security: helmet, cors, rate limiting, input sanitization
- Logging: winston
- Testing: Jest + Supertest
- DevOps: Docker + Docker Compose + Nginx

## Project Structure

```text
project/
  backend/
    src/
      app.js
      config/
      controllers/
      middleware/
      models/
      routes/
      utils/
      validators/
      __tests__/
    Dockerfile
    package.json
    .env.example
  frontend/
    src/
      pages/
      components/
      hooks/
      utils/
    Dockerfile
    package.json
  docs/
    PrimeTrade_API.postman_collection.json
    SCALABILITY.md
    SUBMISSION_CHECKLIST.md
  docker-compose.yml
```

## Quick Start (Recommended)

### 1. Start services

```bash
docker compose up -d --build
```

### 2. Open application

- Frontend: `http://localhost:3000`
- Backend health: `http://localhost:5000/health`
- Swagger docs: `http://localhost:5000/api-docs`
- API base URL: `http://localhost:5000/api/v1`

### 3. Stop services

```bash
docker compose down
```

## Environment Variables

### Backend (`backend/.env`)

Use [backend/.env.example](/D:/Computer%20Science/New%20Folder/project/backend/.env.example) as template.

Important variables:

- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET`, `JWT_REFRESH_SECRET`
- `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`
- `CORS_ORIGIN`
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (optional seeded admin)

### Docker Compose defaults

Compose injects admin defaults for evaluator convenience:

- `ADMIN_EMAIL=admin@example.com`
- `ADMIN_PASSWORD=Admin123`

Override them by setting environment variables before running Compose.

## Authentication and Roles

### Public Auth Endpoints

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`

### Protected Auth Endpoint

- `GET /api/v1/auth/me`

### Role Rules

- Public registration always creates `role=user`
- Admin endpoints require authenticated `role=admin`
- Optional seeded admin can be created on startup through environment variables

## API Endpoints Summary

### Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `POST /api/v1/auth/refresh`

### Tasks

- `GET /api/v1/tasks` (pagination + filters)
- `GET /api/v1/tasks/summary`
- `GET /api/v1/tasks/:id`
- `POST /api/v1/tasks`
- `PUT /api/v1/tasks/:id`
- `DELETE /api/v1/tasks/:id`

### Admin (admin only)

- `GET /api/v1/admin/users`
- `PATCH /api/v1/admin/users/:id/toggle`
- `GET /api/v1/admin/stats`

## Frontend Features

- Register and login
- Protected dashboard
- Task CRUD with filters, pagination, and feedback toasts
- Admin pages for user management and platform stats
- JWT attach + refresh flow via Axios interceptors

## Security Practices Implemented

- Password hashing via `bcryptjs` (salt rounds = 12)
- JWT access + refresh token strategy
- Route-level auth and role authorization middleware
- Input validation and sanitization with express-validator
- Rate limiting (`/api` global + stricter auth limit)
- Helmet security headers
- CORS allow-list by environment variable
- Centralized error handling with safe production responses

## Database Schema

Tables:

- `users`: identity, role, status, auth-related fields
- `tasks`: task payload + `user_id` foreign key

Relations:

- One user has many tasks
- Task belongs to one user

Indexes:

- Task user index and status index

## API Documentation

- Swagger UI: `http://localhost:5000/api-docs`
- Postman collection: [PrimeTrade_API.postman_collection.json](/D:/Computer%20Science/New%20Folder/project/docs/PrimeTrade_API.postman_collection.json)

## Tests

Run backend tests:

```bash
cd backend
npm test -- --runInBand
```

## Logs

Backend logs are written to:

- `backend/logs/combined.log`
- `backend/logs/error.log`

To capture container logs for submission:

```bash
docker compose logs --no-color > submission-docker.log
docker compose logs backend --no-color > submission-backend.log
docker compose logs frontend --no-color > submission-frontend.log
```

## Scalability Note

See [SCALABILITY.md](/D:/Computer%20Science/New%20Folder/project/docs/SCALABILITY.md) for scaling strategy:

- Horizontal API scaling behind a load balancer
- Read replicas and caching
- Queue-based async processing
- Observability and CI/CD

## Submission Checklist

See [SUBMISSION_CHECKLIST.md](/D:/Computer%20Science/New%20Folder/project/docs/SUBMISSION_CHECKLIST.md).

