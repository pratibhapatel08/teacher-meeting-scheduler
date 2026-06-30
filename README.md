# Teacher Meeting Scheduler

Enterprise-grade full-stack application for scheduling teacher meetings, managing candidates, tracking attendance, and generating analytics — with Google OAuth, Calendar, Meet integration, and production-ready security.

---

## Project Overview

**Teacher Meeting Scheduler (TMS)** helps educational institutions and hiring teams coordinate interviews and review meetings between teachers and candidates. Teachers can create meetings, assign candidates, monitor attendance in real time, export reports, and receive in-app notifications and email alerts.

The platform supports two user roles:

| Role | Capabilities |
|------|----------------|
| **Teacher** | Create/manage meetings, view candidates, attendance reports, analytics, notifications |
| **Candidate** | Join/leave meetings, view personal attendance history |

Built as a modern monorepo with a **Next.js 15** frontend and **Express + MongoDB** API, TMS is designed for local development, Docker deployment, and cloud hosting on AWS or Azure.

---

## Features

### Authentication & Security
- Email/password registration and login (JWT)
- Google OAuth sign-in with profile image support
- Role-based access control (Teacher / Candidate)
- Rate limiting, Helmet, CORS, input sanitization
- Session expiration handling on the frontend

### Meeting Management
- Full meeting CRUD (create, read, update, delete)
- Meeting types: Interview, Review, Orientation, Feedback, Other
- Candidate assignment per meeting
- Automatic **Google Meet** link generation (when signed in with Google)
- **Google Calendar** sync (create, update, delete events)

### Candidate & Attendance
- Candidate registration and management UI
- Join/leave meeting attendance tracking
- Duration calculation and status (Present, Late, Left Early, Absent)
- Attendance summaries and per-candidate history

### Reports & Analytics
- Dashboard KPIs (meetings, candidates, attendance %)
- Meeting status and monthly trends
- Attendance reports with PDF and Excel export

### Notifications & Email
- In-app notification center with unread counts
- Email templates for meeting invitations, updates, cancellations, and attendance

### Developer Experience
- OpenAPI / Swagger documentation at `/api/docs`
- Docker Compose full-stack deployment
- TypeScript throughout frontend and backend

---

## Screenshots

> Add screenshots to `docs/screenshots/` and replace the placeholders below.

| Screen | Preview |
|--------|---------|
| Login | ![Login](docs/screenshots/login.png) |
| Dashboard | ![Dashboard](docs/screenshots/dashboard.png) |
| Meetings | ![Meetings](docs/screenshots/meetings.png) |
| Attendance | ![Attendance](docs/screenshots/attendance.png) |
| Reports | ![Reports](docs/screenshots/reports.png) |

---

## Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| Next.js 15 | App Router, SSR, production builds |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling and responsive UI |
| Redux Toolkit | Global state (auth, notifications, reports) |
| React Hook Form | Form validation |
| Axios | API client with auth interceptors |
| Framer Motion | UI animations |
| Recharts | Analytics charts |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js 20 | Runtime |
| Express 5 | REST API |
| TypeScript | Type safety |
| MongoDB + Mongoose | Data persistence |
| JWT + bcrypt | Authentication |
| Google APIs (`googleapis`) | OAuth, Calendar, Meet |
| Nodemailer | Transactional email |
| Swagger (swagger-jsdoc) | API documentation |
| PDFKit / ExcelJS | Report exports |

### Infrastructure
| Technology | Purpose |
|------------|---------|
| Docker & Compose | Containerization |
| MongoDB 7 | Database (persistent volume) |

---

## Folder Structure

```
teacher-meeting-scheduler/
├── backend/
│   ├── src/
│   │   ├── config/          # env, database, swagger
│   │   ├── controllers/     # Route handlers
│   │   ├── docs/swagger/    # OpenAPI JSDoc definitions
│   │   ├── middlewares/     # auth, rate limit, sanitize, errors
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # API route definitions
│   │   ├── services/        # Business logic
│   │   ├── types/           # Enums and shared types
│   │   └── utils/           # JWT, logger, helpers
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js pages (App Router)
│   │   ├── components/      # UI and layout components
│   │   ├── lib/             # API client, auth, utilities
│   │   └── store/           # Redux slices
│   ├── Dockerfile
│   └── .env.example
├── docs/
│   ├── docker.md            # Docker deployment guide
│   ├── google-oauth-setup.md
│   └── screenshots/         # Add UI screenshots here
├── docker-compose.yml
├── .env.docker.example
└── README.md
```

---

## Installation Steps

### Prerequisites

- **Node.js** 20+
- **npm** 9+
- **Docker** & **Docker Compose** v2 (recommended)

### 1. Clone the repository

```bash
git clone <repository-url>
cd teacher-meeting-scheduler
```

### 2. Configure environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Edit both files — see [Environment Variables](#environment-variables).

### 3. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4. Start MongoDB

```bash
# From project root
docker compose --env-file .env.docker up -d mongodb
```

Or run the full stack with Docker (see [Running with Docker](#running-with-docker)).

---

## Environment Variables

### Backend (`backend/.env`)

Copy from `backend/.env.example`:

| Variable | Required | Description |
|----------|----------|-------------|
| `NODE_ENV` | Yes | `development`, `production`, or `test` |
| `PORT` | No | API port (default `5000`) |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `CORS_ORIGIN` | No | Allowed frontend origin(s), comma-separated |
| `JWT_SECRET` | Yes | Secret for signing JWTs (32+ chars in production) |
| `JWT_EXPIRES_IN` | No | Token expiry (default `7d`) |
| `SMTP_*` / `MAIL_FROM` | No | Email delivery (optional) |
| `GOOGLE_CLIENT_ID` | No* | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | No* | Google OAuth client secret |
| `GOOGLE_REDIRECT_URI` | No* | OAuth callback URL |
| `GOOGLE_FRONTEND_URL` | No* | Frontend URL for post-OAuth redirect |
| `SWAGGER_ENABLED` | No | Enable `/api/docs` (default `true` in dev) |
| `TRUST_PROXY` | No | Set `true` behind reverse proxy |
| `RATE_LIMIT_*` | No | API and auth rate limit tuning |

\* Required together for Google OAuth, Calendar, and Meet.

### Frontend (`frontend/.env.local`)

Copy from `frontend/.env.example`:

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL (e.g. `http://localhost:5000/api`) |
| `NEXT_PUBLIC_APP_URL` | No | Public app URL for metadata (e.g. `http://localhost:3000`) |

### Docker (`.env.docker`)

For full-stack Docker deployment, copy `.env.docker.example` to `.env.docker`. See [docs/docker.md](docs/docker.md).

---

## Running Locally

### Terminal 1 — Backend

```bash
cd backend
npm run dev
```

API: http://localhost:5000  
Health: http://localhost:5000/api/health

### Terminal 2 — Frontend

```bash
cd frontend
npm run dev
```

App: http://localhost:3000

### Available Scripts

**Frontend**

| Script | Description |
|--------|-------------|
| `npm run dev` | Development server (Turbopack) |
| `npm run build` | Production build |
| `npm run build:docker` | Production build for Docker (standalone) |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

**Backend**

| Script | Description |
|--------|-------------|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Run compiled production build |

---

## Running with Docker

Run MongoDB, backend, and frontend as containerized services:

```bash
cp .env.docker.example .env.docker
# Edit .env.docker — JWT_SECRET, MongoDB password, etc.

docker compose --env-file .env.docker up -d --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000/api |
| MongoDB | `localhost:27017` (optional host access) |

**Useful commands**

```bash
docker compose --env-file .env.docker logs -f
docker compose --env-file .env.docker ps
docker compose --env-file .env.docker down
docker compose --env-file .env.docker down -v   # removes MongoDB volume
```

Full details: **[docs/docker.md](docs/docker.md)**

---

## API Documentation

Interactive Swagger UI is available when the backend is running and `SWAGGER_ENABLED=true`:

```
http://localhost:5000/api/docs
```

1. Register or log in via `POST /api/auth/login`
2. Copy the JWT from the response
3. Click **Authorize** in Swagger and enter: `Bearer <your-token>`

OpenAPI definitions live in `backend/src/docs/swagger/`.

**Main API groups**

| Tag | Base path |
|-----|-----------|
| Authentication | `/api/auth` |
| Meetings | `/api/meetings` |
| Attendance | `/api/attendance` |
| Reports | `/api/reports` |
| Notifications | `/api/notifications` |

---

## Google OAuth Setup

Google sign-in lets teachers authenticate with their Google account and stores a refresh token for Calendar API access.

### Quick steps

1. Create a project in [Google Cloud Console](https://console.cloud.google.com/)
2. Configure the **OAuth consent screen** (add test users if in Testing mode)
3. Create **OAuth 2.0 Web client** credentials
4. Add authorized origins: `http://localhost:3000`, `http://localhost:5000`
5. Add redirect URI: `http://localhost:5000/api/auth/google/callback`
6. Set backend env vars:

```env
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback
GOOGLE_FRONTEND_URL=http://localhost:3000
```

7. Restart the backend and click **Continue with Google** on the login page

Full guide: **[docs/google-oauth-setup.md](docs/google-oauth-setup.md)**

---

## Google Calendar Setup

Calendar and Meet integration uses the same Google OAuth credentials. Teachers must sign in with Google so the app can store a refresh token.

### Additional steps

1. Enable **Google Calendar API** in Google Cloud Console → APIs & Services → Library
2. Ensure OAuth scopes include `calendar.events` (configured automatically by the app)
3. Teachers sign in with Google, then create a meeting — a Calendar event and Meet link are generated automatically

### Behavior

| Action | Calendar effect |
|--------|-----------------|
| Create meeting | Creates event + Google Meet link |
| Update meeting | Updates event details |
| Cancel / delete meeting | Removes calendar event |

If a teacher uses email/password only (no Google sign-in), meetings are created without automatic Meet links.

---

## Deployment on AWS / Azure

### AWS (recommended pattern)

| Component | Service |
|-----------|---------|
| Frontend | **Amplify**, **ECS/Fargate**, or **S3 + CloudFront** (static export N/A — use Node standalone) |
| Backend | **ECS/Fargate**, **Elastic Beanstalk**, or **EC2** |
| Database | **MongoDB Atlas** or **DocumentDB** (Atlas recommended) |
| Secrets | **AWS Secrets Manager** or **SSM Parameter Store** |
| Email | **Amazon SES** (configure SMTP vars) |
| Load balancer | **ALB** with HTTPS; set `TRUST_PROXY=true` |

**Example flow (ECS + Atlas)**

1. Push images to **ECR** (`docker build` + `docker push`)
2. Create ECS task definitions for `backend` and `frontend`
3. Point `MONGODB_URI` to MongoDB Atlas connection string
4. Store `JWT_SECRET`, `GOOGLE_CLIENT_SECRET` in Secrets Manager
5. Configure ALB, ACM certificate, and Route 53 DNS
6. Set `CORS_ORIGIN`, `GOOGLE_REDIRECT_URI`, `GOOGLE_FRONTEND_URL` to production URLs
7. Rebuild frontend with production `NEXT_PUBLIC_*` build args

### Azure (recommended pattern)

| Component | Service |
|-----------|---------|
| Frontend | **Azure Container Apps** or **App Service** |
| Backend | **Azure Container Apps** or **App Service** |
| Database | **MongoDB Atlas** (or Azure Cosmos DB with MongoDB API) |
| Secrets | **Azure Key Vault** |
| Email | **SendGrid** or SMTP relay |
| Load balancer | **Application Gateway** with TLS |

**Example flow (Container Apps + Atlas)**

1. Push images to **Azure Container Registry**
2. Deploy backend and frontend as separate Container Apps
3. Inject env vars from Key Vault references
4. Configure custom domains and managed certificates
5. Update Google OAuth redirect URIs for production domains

### Production checklist

- [ ] Use strong `JWT_SECRET` (32+ characters)
- [ ] Set `NODE_ENV=production`
- [ ] Set `SWAGGER_ENABLED=false` in production
- [ ] Enable HTTPS everywhere
- [ ] Use managed MongoDB with backups
- [ ] Configure SMTP for email notifications
- [ ] Update Google OAuth origins and redirect URIs
- [ ] Set `TRUST_PROXY=true` behind load balancers
- [ ] Rebuild frontend image when `NEXT_PUBLIC_*` URLs change

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `MongoDB connection failed` | Ensure MongoDB is running; verify `MONGODB_URI` credentials and `authSource=admin` |
| `JWT_SECRET must be at least 32 characters` | Use a longer secret in production (`backend/.env`) |
| `redirect_uri_mismatch` (Google) | Match `GOOGLE_REDIRECT_URI` exactly in Google Cloud Console |
| No Google Meet link on meetings | Teacher must sign in with Google; enable Calendar API |
| `CORS` errors in browser | Set `CORS_ORIGIN` to your frontend URL in `backend/.env` |
| Frontend can't reach API | Confirm `NEXT_PUBLIC_API_URL` includes `/api` suffix |
| Docker backend won't start | Check `docker compose logs backend`; wait for MongoDB health check |
| Swagger not loading | Set `SWAGGER_ENABLED=true`; access `/api/docs` |
| Session expired redirect loop | Clear cookies/localStorage; log in again |
| Rate limit errors (`429`) | Wait or adjust `RATE_LIMIT_*` / `AUTH_RATE_LIMIT_*` in `.env` |

---

## Future Improvements

- [ ] Admin panel for user and role management
- [ ] Real-time attendance via WebSockets
- [ ] Calendar view with drag-and-drop rescheduling
- [ ] Microsoft Teams / Zoom integration
- [ ] Multi-tenant organization support
- [ ] Automated meeting reminders (cron + push notifications)
- [ ] CI/CD pipeline (GitHub Actions) with automated tests
- [ ] Kubernetes Helm charts for large-scale deployment
- [ ] Mobile-responsive PWA with offline support
- [ ] Audit log UI (model exists, UI pending)

---

## License

ISC
