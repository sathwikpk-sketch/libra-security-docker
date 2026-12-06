# Libra — Library MERN (Final)

A full MERN library management app, built for Cybersecurity Sprint 1. Combines a hardened
Express/MongoDB backend with a polished "Libra" branded React frontend (cinematic landing page +
full catalogue/auth/loan management).

## Stack
- **Frontend:** React (Vite), React Router, Axios — storytelling landing page + sidebar app shell
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, express-validator
- **Security middleware:** Helmet (strict CSP), CORS allow-list, rate limiting, `express-mongo-sanitize`,
  bcrypt password hashing

## Features
- Public landing page (hero, scroll-reveal sections, book showcase) at `/`
- JWT auth: register/login, roles `member` / `admin`
- Book catalogue: full CRUD (Add, Edit, Delete, Search) — admin-only writes, members can browse/borrow
- Borrow/Return flow as a second resource (Loan model)
- Centralized validation and error handling (no internal detail leakage)

## Project structure
```
library-mern/
  backend/     Express + MongoDB API (hardened — see "Security hardening" below)
  frontend/    React (Vite) client — Libra-branded landing + app
  .github/workflows/security.yml   CI: Semgrep, TruffleHog, npm audit on push/PR
```

## Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env     # fill MONGO_URI and a JWT_SECRET of 32+ random chars
npm run dev                # http://localhost:5000
```

Create your first admin:
```bash
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=ChangeMe123! node scripts/seedAdmin.js
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev                # http://localhost:5173
```

## API overview
| Method | Route                   | Auth    | Description              |
|--------|--------------------------|---------|----------------------------|
| POST   | /api/auth/register        | public  | Create account (member)   |
| POST   | /api/auth/login           | public  | Get JWT                   |
| GET    | /api/auth/me                | token   | Current user               |
| GET    | /api/books                  | token   | List / search books        |
| GET    | /api/books/:id                | token   | Get one book                |
| POST   | /api/books                  | admin   | Create book                 |
| PUT    | /api/books/:id                | admin   | Update book                 |
| DELETE | /api/books/:id                | admin   | Delete book                 |
| GET    | /api/loans/mine                | token   | My borrow history            |
| POST   | /api/loans/borrow              | token   | Borrow a book                 |
| PUT    | /api/loans/:id/return            | token   | Return a book                  |

## Security hardening applied (for your risk-assessment / remediation report)
| Area | Before | After | Why it matters |
|---|---|---|---|
| NoSQL injection | User input went straight into Mongo queries | `express-mongo-sanitize` applied globally | Blocks `{ "$gt": "" }`-style operator injection |
| Regex search | Raw `search` string passed into `$regex` | Regex metacharacters escaped first | Prevents ReDoS / regex injection |
| JWT secret | No minimum length enforced | Server refuses to boot if `JWT_SECRET` < 32 chars | Stops a weak/guessable signing key |
| JWT claims | No issuer/audience check | Tokens signed & verified with `iss`/`aud` | Rejects tokens not meant for this API |
| Password policy | Min 8 chars only | 8+ chars, 1 uppercase, 1 number | Basic brute-force resistance |
| ISBN input | Any string up to 20 chars | Must match `^[0-9X-]{10,20}$` | Rejects malformed/malicious input |
| Error responses | Mongoose errors could leak internals | CastError/ValidationError/duplicate-key mapped to generic messages | No internal detail leakage |
| Response headers | Default Express headers | `X-Powered-By` disabled, strict CSP via Helmet | Less fingerprinting, no inline-script execution |
| Session handling | Expired token failed silently | Global 401 interceptor clears token & redirects to login | No stale/broken UI state |
| CRUD completeness | Edit was missing | Full Add/Edit/Delete/Search | Completes required CRUD scope |
| Login brute force | No limiter | `express-rate-limit`: 10 attempts / 15 min on `/auth/login` | Slows credential-stuffing attempts |
| CORS | — | Origin allow-list from `FRONTEND_ORIGIN` env var | Blocks arbitrary-origin API calls |

## Remaining steps — the 4 scan/evidence artifacts

**2. Semgrep (SAST)**
```bash
cd backend
npx semgrep --config=auto . --json > ../evidence/semgrep-report.json
npx semgrep --config=auto .          # for readable output / screenshots
```
Note any findings, explain what they mean, and fix or justify each one.

**3. OWASP ZAP (DAST)**
- Restart the backend (`npm run dev`) and build/serve the frontend production preview (`npm run build`, `npm run preview`).
- Create a new ZAP session and browse `http://localhost:5173` using Manual Explore.
- Keep scope to `http://localhost:5173` and `http://localhost:5000`; exclude external font/image providers.
- Inspect each alert's URL, risk and evidence. Do not treat informational SPA fingerprints as application vulnerabilities or hide alerts to force an empty panel.
- For this class practical, active-scan only `/api/health` with recursion disabled, if required by the instructor.

**4. TruffleHog (source filesystem scan)**

Run the included PowerShell wrapper from the project root:
```powershell
.\scan-trufflehog.ps1
```
It excludes installed `node_modules` (third-party package examples) and exact local-only `.env` deployment files. It does **not** exclude application source or `.env.test-secret` fixtures. Rotate any exposed credential before scanning; never paste credentials into reports or screenshots.

Also confirm `.env` itself was never committed — `git log --all --full-history -- backend/.env` should return nothing. If a real secret was committed, `.gitignore` alone does not remove it from Git history.

**7. GitHub Actions**
`.github/workflows/security.yml` already runs Semgrep + TruffleHog + npm audit on every push/PR.
Push this repo to GitHub and screenshot a green workflow run as evidence.

## Final documentation structure (artifact 8)
Follow the required flow exactly:
**Individual MERN Application → Security Testing → Vulnerability Analysis → Risk Assessment →
Remediation → Verification → Automation → Documentation**

Use the hardening table above for the Risk Assessment / Remediation sections, and attach your
Semgrep/ZAP/TruffleHog before-and-after screenshots alongside it.


---

# Sprint 1 completion and verification notes

## Important deployment requirement: MongoDB transactions

Borrowing, returning, changing inventory and deleting books now use MongoDB transactions to keep related records consistent. MongoDB transactions require a replica set (including a single-node replica set for local development) or a sharded cluster. A standalone local `mongod` will not support these transactions.

For a local single-node replica set:
1. Start MongoDB with `mongod --replSet rs0 --bind_ip localhost`.
2. In `mongosh`, run `rs.initiate()`.
3. Use `MONGO_URI=mongodb://127.0.0.1:27017/library_db?replicaSet=rs0`.
4. Restart the backend and verify `/api/health`.

If you use MongoDB Atlas, use a supported Atlas cluster connection string.

## Backend checks added
- Borrowing uses an atomic availability decrement inside a transaction.
- A partial unique index prevents a user from having two active loans for the same book.
- Returning atomically marks the loan returned and increments inventory in one transaction.
- Members can return only their own loans; admins can return any loan.
- Book deletion is blocked while active loans exist.
- Total copies cannot be reduced below the number of active loans.
- Search regex input is escaped in a dedicated utility with Node's built-in tests.

Run:
```bash
cd backend
npm install
npm test
```

The included automated tests cover the search escaping helper. They are not a substitute for full integration tests against a replica-set MongoDB. The API workflows still require manual/integration verification.

## Security tools and evidence

- Custom Semgrep rules: `semgrep-rules/library-security.yml`
- Evidence folder instructions: `evidence/README.md`
- Risk assessment CSV template: `reports/RISK_ASSESSMENT_TEMPLATE.csv`
- GitHub Actions workflow: `.github/workflows/security.yml`

The workflow runs a frontend build, backend unit tests, Semgrep, TruffleHog, a ZAP baseline scans of the frontend production preview and local API, and npm dependency audits. Reports are uploaded as workflow artifacts where configured.

**No scan results are pre-populated.** Run the workflow and inspect its artifacts. Validate each alert, record false positives with reasons, and save genuine before/after reports in `evidence/`. The ZAP CI baseline targets the API health surface and is not a replacement for an authenticated scan of the full React application.

## Required manual verification before submission

Use your own WSL/lab environment and capture genuine evidence for:
1. Register, login, logout, and invalid login.
2. Unauthenticated request receives 401.
3. Member cannot create/update/delete books (403).
4. Admin can create, view, update and delete books.
5. Member cannot return another member's loan (403).
6. Borrowing an unavailable book is rejected.
7. Duplicate active loan is rejected.
8. Returning the same loan twice is rejected.
9. Book deletion is rejected while active loans exist.
10. Inventory cannot be reduced below active loans.
11. Frontend and backend continue working after remediation.

## Environment and secret safety
- Copy `.env.example` to `.env` and use your own local values.
- Never commit `.env`, real credentials, tokens or production data.
- If a real secret was ever committed, rotate/revoke it; deleting the file in a later commit does not make the old credential safe.
- The TruffleHog CI job scans repository history. Review results privately and sanitize any report before sharing it.

## Evidence status
This archive contains code, rules, workflow configuration and evidence templates. It does not contain fabricated scan reports, screenshots, successful GitHub run claims, or a completed professor evaluation. These must be generated by running the application and tools in your authorized environment.


## Final security verification
See `FINAL_SECURITY_VERIFICATION.md`, `AUDIT_RECHECK_2026-11-25.md`, and `ZAP_RESCAN_STEPS.md` for scanner commands, strict CSP/CORS checks, environment-secret handling, and residual-alert interpretation.


## Security verification status
This release includes hardening changes and scripts for Semgrep, TruffleHog and OWASP ZAP. It does not contain fabricated scan reports or claim that live scans returned zero findings. Follow `FINAL_SECURITY_VERIFICATION.md` and `ZAP_RESCAN_STEPS.md` to run fresh scans. The previous local frontend install reported 4 npm audit vulnerabilities (3 moderate, 1 high); inspect and resolve those advisories before claiming the dependency audit is clean. The exposed Atlas credential must be rotated before use.


## Docker (Sprint 2)

See [`docs/DOCKER.md`](docs/DOCKER.md). Quick start: `copy .env.example .env`, set `JWT_SECRET` and `ADMIN_PASSWORD`, then `docker compose up -d --build` and open http://localhost:8080.
