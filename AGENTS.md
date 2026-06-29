# CodeClan Leagues — Agent Rules

This file is read automatically by Antigravity, Cursor, Claude Code, and compatible AI coding tools at the start of each session.

## Project Summary

Full-stack competitive programming tracker. Spring Boot backend, React 19 frontend.
- **Backend:** `backend/` — Spring Boot 3.2.4, Java 17, Maven
- **Frontend:** `frontend/` — React 19, Vite 8, Recharts, React Router v7
- **Deployed:** Render (backend) + Vercel (frontend) + Supabase (DB) + Upstash (Redis)

## Architecture

```
Browser (React SPA, Vite)
  └── Axios + JWT interceptor → Spring Boot REST API (:8080)
        ├── Redis (Upstash)     ← LeetCode API cache (15 min TTL)
        ├── PostgreSQL (Supabase) ← users, rooms, members, snapshots
        └── LeetCode GraphQL    ← https://leetcode.com/graphql
```

## Key Entities

| Entity | Table | Purpose |
|---|---|---|
| `User` | `users` | LeetCode stats (easy/medium/hard/score/streak) |
| `Member` | `members` | Auth credentials (username, email, BCrypt hash) |
| `Room` | `rooms` | Private league with 6-char invite code |
| `UserSnapshot` | `user_snapshots` | Weekly score history for progress charts |
| `Submission` | `users_recent_submissions` | Embedded recent solved problems (title, slug, timestamp) |

## Scoring Formula — DO NOT CHANGE

```
score = (easySolved × 1) + (mediumSolved × 3) + (hardSolved × 5)
```

This formula is used in `UserService.saveOrUpdateUser()`. Do not modify it without updating all tests.

## Code Style Rules

### Java (Backend)
- Use Lombok annotations: `@Data`, `@Builder`, `@Slf4j`, `@RequiredArgsConstructor` instead of manual boilerplate
- All service methods that write to DB must have `@Transactional`
- Never expose JPA entity classes directly in REST responses — always map to DTOs
- Exception handling: use `GlobalExceptionHandler` for global errors; use `@ExceptionHandler` on individual controllers for controller-specific errors
- New services must be annotated with `@Service`; new repositories with `@Repository`

### React (Frontend)
- All API calls go through `src/services/api.js` — never call `fetch()` or `axios` directly in components
- All pages follow this pattern:
  ```jsx
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  ```
- Use `showToast(message, type)` from `src/components/Toast.jsx` for all user feedback — never use `alert()`
- Use `<SkeletonCard />` / `<SkeletonList />` from `src/components/SkeletonCard.jsx` for loading states
- CSS: use existing variables from `index.css` — never hardcode hex colors; use `var(--primary)`, `var(--hard)`, etc.

## Do NOT Modify

1. **LeetCode GraphQL queries** in `LeetCodeGraphQLService.java` — they were reverse-engineered and are fragile. The three query strings target undocumented LeetCode internals.
2. **Scoring formula** — `(easy × 1) + (medium × 3) + (hard × 5)` — referenced in tests.
3. **CSS variable names** in `index.css` — used across all components.
4. **JWT token key** in localStorage: `codeclan_token` — referenced in `ProtectedRoute.jsx` and `Sidebar.jsx`.
5. **Auth entity name** `Member` — separate from `User` entity intentionally.

## Test Commands

```bash
# Run all backend tests (requires docker-compose up for postgres+redis OR env vars set)
cd backend && ./mvnw test

# Run frontend dev server
cd frontend && npm run dev

# Start local services (postgres + redis)
docker-compose up -d

# Build backend Docker image
docker build -t codeclan-backend ./backend
```

## Adding a New API Endpoint

1. Add method to the appropriate `Service` class with `@Transactional` if writing
2. Add the endpoint to the appropriate `Controller` class
3. Add the corresponding function to `frontend/src/services/api.js`
4. If it's a protected endpoint (requires auth), add it to `SecurityConfig.java` under `.anyRequest().authenticated()` (it's already the default — just don't add it to the permit list)
5. If it's a public endpoint, explicitly permit it in `SecurityConfig.java`

## Environment Variables

See `.env.example` for all required variables and their descriptions. The backend reads them at startup via `application.properties` using `${VAR_NAME:default}` syntax.

## Deployment

- **Backend:** push to `main` → GitHub Actions runs `./mvnw test` → on success triggers Render deploy webhook
- **Frontend:** push to `main` → Vercel auto-deploys (no config needed after initial setup)
- **DB migrations:** Hibernate `ddl-auto=update` handles schema changes automatically — no migration files needed for additive changes

## Known Constraints

- LeetCode API calls take 3–6 seconds each. Redis cache reduces this to <100ms on cache hits.
- Render free tier spins down after 15 min inactivity — first request after spindown takes ~30s.
- `SeasonScheduler` cron runs every Sunday midnight — cannot be easily tested in unit tests; mock `UserSnapshotRepository` instead.
- The `recentAcSubmissionList` LeetCode query fetches at most 20 submissions. This is a LeetCode API limit.
