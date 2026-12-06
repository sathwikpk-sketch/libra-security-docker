# WSL security testing commands

Run these only against your own local project and authorized lab target.

## 1. Start application
Configure `backend/.env` from `.env.example`. For transaction support, use MongoDB Atlas or a local replica set. Start backend and frontend in separate WSL terminals.

```bash
cd backend
npm install
npm test
npm run dev
```

```bash
cd frontend
npm install
npm run build
npm run dev
```

## 2. Semgrep
From the repository root:

```bash
mkdir -p evidence/before evidence/after
semgrep --version
semgrep scan --config p/owasp-top-ten --config p/javascript --config semgrep-rules \
  --json --output evidence/after/semgrep.json .
semgrep scan --config p/owasp-top-ten --config p/javascript --config semgrep-rules .
```

For a genuine baseline, run and save the scan against the initial commit before applying remediation. Do not label a post-fix scan as a baseline.

## 3. OWASP ZAP
Start your local application first. Use ZAP's Automated Scan or Baseline Scan against your own local frontend (for example `http://localhost:5173`) and separately assess the API (`http://localhost:5000`). For authenticated functionality, configure a ZAP authentication context and test account; an unauthenticated baseline does not assess protected routes.

Save HTML/JSON reports to `evidence/before/` and `evidence/after/`. Manually validate alerts and document false positives.

## 4. TruffleHog
Scan the repository and history:

```bash
trufflehog filesystem . --json > evidence/after/trufflehog-filesystem.json
trufflehog git file://. --json > evidence/after/trufflehog-git-history.json
```

For a synthetic test, use a clearly fake placeholder credential in a disposable test branch/repository only. Never use a real provider key. Confirm the scanner detects the dummy pattern, remove it from the test branch/history as instructed by your lab, and retain sanitized evidence. If any real credential was committed, revoke/rotate it immediately; deleting it from the latest tree is not sufficient.

## 5. GitHub Actions
Push the updated branch to GitHub and open Actions. Save screenshots and download artifacts from the actual run. Review all findings; do not suppress failing checks just to obtain a green badge.
