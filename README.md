# CodeClan Leagues 🏆

> A full-stack competitive programming accountability platform — track your friend group's LeetCode progress through live leaderboards, private leagues, and a weighted scoring system.

---

## 🔗 Live Demo

<!-- Add your Vercel URL here after deployment -->
**Frontend:** `https://your-project.vercel.app`
**Backend:** `https://your-backend.onrender.com`

<!-- Add screenshot here -->
<!-- ![Dashboard Screenshot](./screenshot.png) -->

---

## 🧩 Problem Statement

Competitive programmers often practice in isolation. Without peer visibility, consistency drops and motivation fades. **CodeClan Leagues** solves this by giving friend groups a shared dashboard with live rankings, private invite-only leagues, a weighted scoring system, and a weekly progress tracker — turning solo grinding into a team sport.

---

## 🛠 Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Java | 17 (LTS) | Core language |
| Spring Boot | 3.2.4 | REST API framework |
| Spring Security | 6.x | JWT authentication |
| Spring Data JPA | Included | ORM / database layer |
| PostgreSQL | 15 | Production database |
| H2 | In-memory | Local dev fallback |
| Redis | 7 | LeetCode API response cache |
| JJWT | 0.12.3 | JWT token generation/validation |
| Lombok | Latest | Boilerplate reduction |
| Jackson | Included | JSON parsing (GraphQL responses) |
| Docker | Multi-stage | Containerised deployment |
| Maven | 3.9+ | Build tool |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 19.2.4 | UI framework |
| Vite | 8.0.4 | Build tool & dev server |
| React Router DOM | 7.14.1 | Client-side routing |
| Axios | 1.15.0 | HTTP client |
| Recharts | Latest | Progress charts |
| Lucide React | 1.8.0 | Icons |
| Vanilla CSS | — | Custom design system |

### Infrastructure
| Service | Purpose |
|---|---|
| Render | Backend Docker deployment |
| Vercel | Frontend static deployment |
| Supabase | Managed PostgreSQL |
| Upstash | Managed Redis |
| GitHub Actions | CI/CD pipeline |

---

## 🏗 Architecture Overview

The React SPA (Vite) communicates with a Spring Boot REST API over HTTPS. The backend authenticates requests using JWT tokens and caches LeetCode GraphQL API calls in Redis for 15 minutes to avoid rate-limiting. User stats and league data are persisted in PostgreSQL. A weekly cron job captures score snapshots for the progress chart feature.

```
Browser (React/Vite/Vercel)
      │  HTTPS + JWT
      ▼
Spring Boot API (Render/Docker)
      ├── Redis Cache (Upstash) ← LeetCode API responses cached 15 min
      ├── PostgreSQL (Supabase) ← persistent user/room/snapshot data
      └── LeetCode GraphQL API  ← live stats fetched on add/refresh
```

---

## ⚙️ Key Technical Decisions

### 1. Weighted Scoring (not raw count)
`score = (easy × 1) + (medium × 3) + (hard × 5)`
Raw problem count favours grinding Easy problems. The weighted formula rewards algorithm depth and accurately ranks competitive programmers.

### 2. Redis Caching for LeetCode API
Each "Add User" or "Refresh" makes 3 sequential HTTP calls to LeetCode (~3–6 seconds). Redis caches responses for 15 minutes, making subsequent calls for the same user instant. Manual Refresh evicts the cache via `@CacheEvict`.

### 3. LeetCode GraphQL (not REST)
LeetCode has no public documented REST API. The backend reverse-engineers their internal GraphQL endpoint at `https://leetcode.com/graphql`, sending raw query strings and parsing the nested response tree with Jackson's `JsonNode`.

### 4. Member ≠ User
`Member` (auth entity) and `User` (LeetCode stats entity) are separate tables. A Member logs in to the dashboard; a User is a tracked LeetCode account. This separation keeps auth concerns isolated from stats tracking.

---

## 🚀 Local Development Setup

### Prerequisites
- Java 17+, Maven 3.9+
- Node.js 18+, npm
- Docker Desktop

### Step 1 — Start services
```bash
docker-compose up -d
# Starts postgres:15 on :5432 and redis:7 on :6379
```

### Step 2 — Copy environment file
```bash
cp .env.example .env
# Edit .env with your values (local defaults work out of the box)
```

### Step 3 — Run the backend
```bash
cd backend
./mvnw spring-boot:run
# Starts on http://localhost:8080
```

### Step 4 — Run the frontend
```bash
cd frontend
npm install
npm run dev
# Starts on http://localhost:5173
```

### Step 5 — Run tests
```bash
cd backend
./mvnw test
```

---

## 🔐 Environment Variables

| Variable | Required | Description | Example |
|---|---|---|---|
| `DATABASE_URL` | ✅ | JDBC connection URL | `jdbc:postgresql://localhost:5432/codeclan_db` |
| `DATABASE_USERNAME` | ✅ | DB username | `codeclan` |
| `DATABASE_PASSWORD` | ✅ | DB password | `codeclan_password` |
| `DATABASE_DRIVER` | ✅ | JDBC driver class | `org.postgresql.Driver` |
| `DATABASE_DIALECT` | ✅ | Hibernate dialect | `org.hibernate.dialect.PostgreSQLDialect` |
| `REDIS_HOST` | ✅ | Redis hostname | `localhost` |
| `REDIS_PORT` | ✅ | Redis port | `6379` |
| `REDIS_PASSWORD` | ⚪ | Redis auth (Upstash) | (blank for local) |
| `REDIS_SSL` | ⚪ | Enable TLS | `false` (local), `true` (Upstash) |
| `JWT_SECRET` | ✅ | HMAC signing secret (32+ chars) | random 64-char string |
| `FRONTEND_URL` | ✅ | CORS allowed origin | `http://localhost:5173` |
| `VITE_API_URL` | ✅ | Backend URL (frontend env) | `http://localhost:8080/api` |

---

## 📡 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register new account |
| POST | `/api/auth/login` | Public | Login, receive JWT |

### Users
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/leaderboard` | Public | Users sorted by score DESC |
| GET | `/api/users` | Public | All users |
| POST | `/api/users` | JWT | Add user by LeetCode username |
| POST | `/api/users/refresh/:username` | JWT | Re-fetch live LeetCode stats |
| DELETE | `/api/users/:username` | JWT | Remove user from dashboard |
| GET | `/api/users/:username/history` | Public | Weekly snapshot history |

### Rooms
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/rooms` | JWT | Create private room |
| POST | `/api/rooms/:code/join` | JWT | Join room by invite code |
| GET | `/api/rooms/:code` | Public | Room info |
| GET | `/api/rooms/:code/members` | Public | Room member list |
| GET | `/api/rooms/:code/activity` | Public | Room activity feed |

---

## 🚢 Deployment Guide

### 1. Supabase (PostgreSQL)
1. Create project at [supabase.com](https://supabase.com)
2. Copy URI from Settings → Database → Connection String
3. Set as `DATABASE_URL` in Render environment variables

### 2. Upstash (Redis)
1. Create database at [upstash.com](https://upstash.com)
2. Copy Host, Port, Password
3. Set `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_SSL=true`

### 3. Render (Backend)
1. New → Web Service → connect GitHub repo
2. Root Directory: `backend`, Environment: Docker
3. Add all environment variables listed above
4. Copy the Deploy Hook URL → add to GitHub Secrets as `RENDER_DEPLOY_HOOK_URL`

### 4. Vercel (Frontend)
1. New Project → import GitHub repo
2. Root Directory: `frontend`
3. Add `VITE_API_URL=https://your-backend.onrender.com/api`
4. Deploy and copy the production URL
5. Add the Vercel URL as `FRONTEND_URL` in your Render backend env vars and redeploy backend

### 5. GitHub Actions
Push to `main` → tests run automatically → on success, Render deploy webhook is triggered.
Add `RENDER_DEPLOY_HOOK_URL` to GitHub repo → Settings → Secrets → Actions.
