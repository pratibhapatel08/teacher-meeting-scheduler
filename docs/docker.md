# Docker Deployment

Run the full stack (MongoDB, backend API, Next.js frontend) with Docker Compose.

## Prerequisites

- Docker Engine 24+
- Docker Compose v2

## 1. Configure environment

From the project root:

```bash
cp .env.docker.example .env.docker
```

Edit `.env.docker` and set at minimum:

- `MONGO_INITDB_ROOT_PASSWORD` — strong MongoDB password
- `JWT_SECRET` — at least 32 characters (required in production)
- `NEXT_PUBLIC_API_URL` — browser URL to the API (default `http://localhost:5000/api`)
- `NEXT_PUBLIC_APP_URL` — browser URL to the app (default `http://localhost:3000`)
- `CORS_ORIGIN` — must match the frontend origin (default `http://localhost:3000`)

Optional: Google OAuth and SMTP variables (see `backend/.env.example`).

## 2. Build images

```bash
docker compose --env-file .env.docker build
```

Build a single service:

```bash
docker compose --env-file .env.docker build backend
docker compose --env-file .env.docker build frontend
```

## 3. Start production stack

```bash
docker compose --env-file .env.docker up -d
```

View logs:

```bash
docker compose --env-file .env.docker logs -f
docker compose --env-file .env.docker logs -f backend
```

## 4. Access the application

| Service   | URL                          |
| --------- | ---------------------------- |
| Frontend  | http://localhost:3000        |
| Backend   | http://localhost:5000/api    |
| Health    | http://localhost:5000/api/health |
| Swagger   | http://localhost:5000/api/docs (if `SWAGGER_ENABLED=true`) |

## 5. Useful commands

Stop services (keep data):

```bash
docker compose --env-file .env.docker down
```

Stop and remove volumes (deletes MongoDB data):

```bash
docker compose --env-file .env.docker down -v
```

Restart a service:

```bash
docker compose --env-file .env.docker restart backend
```

Check health status:

```bash
docker compose --env-file .env.docker ps
```

Rebuild after code changes:

```bash
docker compose --env-file .env.docker up -d --build
```

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  frontend   │────▶│   backend   │────▶│   mongodb   │
│  :3000      │     │   :5000     │     │   :27017    │
└─────────────┘     └─────────────┘     └─────────────┘
        │                   │                   │
        └───────────────────┴───────────────────┘
                    tms-network (bridge)
```

- **Network:** `tms-network` — internal bridge; services resolve each other by name (`mongodb`, `backend`, `frontend`).
- **Volume:** `tms-mongodb-data` — persistent MongoDB storage.
- **Health checks:** MongoDB → backend → frontend startup order via `depends_on` conditions.
- **Restart policy:** `unless-stopped` on all services.

## MongoDB only (local development)

To run only MongoDB while developing apps on the host:

```bash
docker compose --env-file .env.docker up -d mongodb
```

Use `MONGODB_URI=mongodb://admin:<password>@localhost:27017/teacher_meeting_scheduler?authSource=admin` in `backend/.env`.

## Production notes

- Set `SWAGGER_ENABLED=false` in `.env.docker` for public deployments.
- Set `TRUST_PROXY=true` when serving behind a reverse proxy (already set in compose for backend).
- Rebuild the **frontend** image whenever `NEXT_PUBLIC_*` URLs change (they are baked in at build time).
- For HTTPS deployments, update `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`, `CORS_ORIGIN`, and Google OAuth redirect URIs to your public domains.
