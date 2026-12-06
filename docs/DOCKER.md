# Docker (Cybersecurity Sprint 2)

Containerised Libra: React (nginx) + Express API + MongoDB replica set.

## Lab concepts applied
| Lab | Applied here |
|---|---|
| 6 Express API | `backend/Dockerfile` — `WORKDIR`, `npm ci`, `EXPOSE`, `.dockerignore` |
| 7 Env vars | secrets via `.env` + `env_file` at runtime; `.env*` in `.dockerignore`/`.gitignore` |
| 8 Volumes | `mongo-data` named volume keeps DB after `docker compose down` |
| 10 Networks | compose network; Mongo is not published to the host |
| 11/12 React + full stack | multi-stage `frontend/Dockerfile` (node build -> nginx) |
| 13 Compose | `compose.yaml` with healthchecks + `depends_on: service_healthy` |
| Hardening | non-root users, `read_only`, `cap_drop: ALL`, `no-new-privileges`, ports bound to 127.0.0.1 |

## Libra-specific notes
- Borrow/return use MongoDB transactions, so Mongo runs as a single-node replica set (`rs0`).
- `VITE_API_URL` is baked in at **build** time (compose build arg).
- `FRONTEND_ORIGIN` must exactly equal `http://localhost:8080` (CORS allow-list).
- CSP lives in `frontend/nginx.conf` (same policy as `vite.config.js`, `connect-src` -> port 5000).

## Run
```powershell
copy .env.example .env          # set JWT_SECRET (32+ chars) and ADMIN_PASSWORD
docker compose up -d --build
docker compose ps               # all services healthy
docker compose exec backend node scripts/seedAdmin.js
curl.exe -i http://localhost:5000/api/health
```
App: http://localhost:8080 · Stop: `docker compose down` (add `-v` to wipe the DB volume)

## Evidence to capture
`docker compose ps`, `docker compose logs backend`, health endpoint output,
`docker compose exec backend whoami` (expect `node`, not root), app login screenshot.

## Changes vs. the v2 (After Fix) source
- Added Docker files (see above) and `.github/workflows/docker.yml`.
- `frontend`: `react-router-dom` 6.26 -> 7.18.7 (exact) to clear high-severity advisories; `npm audit --omit=dev` now reports 0 vulnerabilities for frontend and backend. Same API used (`Routes`, `Route`, `Link`, `Navigate`, `useNavigate`, `useLocation`, `BrowserRouter`).
- Mongo container also gets `no-new-privileges`.
