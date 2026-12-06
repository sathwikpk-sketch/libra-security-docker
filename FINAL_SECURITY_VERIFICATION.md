# LIBRA — Final security verification runbook

This is the reviewed post-remediation project. Run the scans locally and preserve their real outputs.
No Semgrep, TruffleHog or ZAP results are pre-populated in this ZIP. This is a remediation candidate, not a certificate of zero scanner findings. The risk register records outstanding operational and verification work.

## Important security design decisions
- JWTs are held in JavaScript memory only and sent in an explicit `Authorization: Bearer` header.
- A page reload clears the in-memory token; the member/admin signs in again.
- The API does not authenticate from cookies. For this reason the Semgrep Express CSRF audit finding is a documented false positive for this Bearer-only architecture; the matching `nosemgrep` suppression is on the Express app declaration with the rationale beside it. If authentication is ever migrated to cookies, add a CSRF token defence.
- CORS grants permission only to the exact `FRONTEND_ORIGIN`; requests without an Origin header do not receive wildcard CORS permission.
- Helmet runs before CORS, including on preflight responses.
- Backend and frontend responses use `Cache-Control: no-cache, no-store, must-revalidate, private`, plus `Pragma: no-cache` and `Expires: 0`.
- JWTs omit the optional `iat` Unix timestamp; expiration (`exp`) remains enabled and verified.
- The frontend production preview uses a restrictive CSP with no wildcard source and no `unsafe-inline`.
- The Vite preview is the target for final ZAP frontend testing. The Vite dev server is not a valid final DAST target because it injects development/HMR code.
- HSTS is emitted in the local preview response to help the header check, but browsers enforce HSTS only when received over HTTPS. Verify HTTPS/HSTS on a real HTTPS deployment.

## 1. Protect the local environment file
Never include `backend/.env` in ZIPs or Git. If it was ever committed, remove it from the index and rotate the MongoDB password and JWT secret:
```powershell
git rm --cached backend/.env
git add .gitignore .semgrepignore
git commit -m "Stop tracking local environment secrets"
```
A `.gitignore` rule does not erase secrets from Git history. Rotate any credential that was exposed, then follow your instructor's repository-history cleanup instructions if a real secret was committed.

## 2. Start backend
Copy `backend/.env.example` to `backend/.env`, fill in your private MongoDB URI and a fresh random JWT secret (at least 32 random characters). Do not share the `.env` file. The MongoDB credential shown in your TruffleHog output must be revoked/rotated in Atlas before you use this project again.
```powershell
cd backend
npm install
npm run dev
```
Expected: MongoDB connection succeeds and API listens on port 5000.

## 3. Build and preview the frontend
Open a second terminal:
```powershell
cd frontend
npm install
npm run build
npm run preview
```
Open `http://localhost:5173`. This preview serves the production bundle and the strict response headers used for the final DAST check.

## 4. Verify headers and CORS
```powershell
curl.exe -I http://localhost:5173/
curl.exe -i http://localhost:5000/api/health
curl.exe -i -H "Origin: https://attacker.example" http://localhost:5000/api/health
```
Expected checks:
- CSP has no `*`, no `https:` wildcard source, and no `unsafe-inline`.
- `X-Content-Type-Options: nosniff` is present.
- `X-Frame-Options: DENY` is present on frontend responses.
- `Referrer-Policy` and `Permissions-Policy` are present.
- `X-Powered-By` and `Server` version banners are absent where controlled by this app.
- The API response does not include `Access-Control-Allow-Origin: https://attacker.example`.
- API responses include `Cache-Control: no-store`.

A `200 OK` response to `curl` with an untrusted Origin is normal. CORS is a browser response-read policy; inspect that the attacker's origin is not allowed.

## 5. Run Semgrep standard and custom scans
From the project root:
```powershell
New-Item -ItemType Directory -Force reports
semgrep scan --error --config auto --json --output reports/final-standard.json .
semgrep scan --error --config semgrep-rules/library-security.yml --json --output reports/final-custom.json backend frontend
```
The two custom rules should return zero matches because the app uses `jwt.verify()` and contains no `eval()`.
The standard scan should not report the documented CSRF heuristic because the Bearer-only CSRF false-positive suppression is present, and `.semgrepignore` excludes local `.env` and generated reports. If a finding remains, inspect and fix the actual path/rule; do not mark the scan clean by hiding it.

## 6. Run OWASP ZAP on the correct scope
1. Stop the old Vite and backend processes, then restart both so the updated middleware is loaded.
2. Run the backend and the frontend production preview (`npm run build`, then `npm run preview`); do not scan the Vite development server.
3. Create a **new ZAP session**; old alerts remain in old sessions.
4. Start the browser from ZAP → Quick Start → Manual Explore and browse only `http://localhost:5173`.
5. Keep the ZAP context/scope limited to `http://localhost:5173` and `http://localhost:5000`; exclude third-party hosts such as Google Fonts and Unsplash because they are not part of LIBRA.
6. Browse login, catalogue search, My Reading, borrow and return using synthetic test accounts/data. Wait for passive scanning to finish.
7. Inspect each alert's exact URL, risk, evidence and response. Confirm that an untrusted `Origin` does not receive `Access-Control-Allow-Origin`, including on preflight requests.
8. For the limited active scan in the class practical, scan only harmless `/api/health`, with recursion disabled. Do not active-scan account or borrowing routes.
9. Generate `reports/after-remediation/After_Report.html` from the new ZAP session.

**HSTS limitation:** Localhost over plain HTTP cannot demonstrate browser enforcement of HSTS. The application emits the header, but verify the actual HSTS control on an HTTPS deployment. Do not claim HSTS is proven by an HTTP-only localhost test.

## 7. Interpret remaining alerts honestly
Some ZAP observations are not exploitable application vulnerabilities and may remain:
- **Modern Web Application** is an informational SPA fingerprint.
- **Authentication Request Identified** and **Session Management Response Identified** are informational protocol observations.
- **Timestamp Disclosure** should disappear for authentication responses because JWT `iat` is omitted. Check the exact response if it remains; ordinary date fields may be harmless.
- **Retrieved from Cache** is informational. Inspect its `Age` evidence and verify user-specific responses carry the strict no-cache/no-store headers.
- **HSTS** is enforceable only over HTTPS; localhost HTTP is not a real HSTS deployment test. A report may still note the lack of HTTPS on the local test URL.
- Third-party host findings are out of scope unless the student is explicitly assessing those providers.

The target is **zero confirmed actionable High/Medium/Low vulnerabilities in the in-scope LIBRA responses**, with informational and non-applicable observations documented. No scanner can honestly guarantee that every alert category will be zero.

## 8. Run TruffleHog without dependency/example noise
Run from the repository root in PowerShell:
```powershell
.\scan-trufflehog.ps1
```
The included `trufflehog-exclude-paths.txt` skips only installed `node_modules` directories, whose dependency documentation contains dummy examples. It does not exclude `.env` files: any credential discovered in a local environment file must be reviewed and rotated. The release ZIP itself contains no `.env` file. Run the scan on the extracted release before adding local secrets. The script passes `--fail`, so any result makes the command return a non-zero code.

## 9. Dependency audit must also be clean
The previous local frontend install reported 4 npm audit vulnerabilities (3 moderate, 1 high). The package-level advisory details were not included in that output. Run the following in both `frontend` and `backend`, inspect the package-level output, apply compatible fixes, and repeat the build/tests:
```powershell
npm audit
npm audit fix
npm audit
```
Do not use `npm audit fix --force` without reviewing the breaking version changes. The release cannot be called fully clean until high/critical dependency advisories are resolved and the normal install/build succeeds.

## 10. Evidence to retain
- `reports/final-standard.json`
- `reports/final-custom.json`
- `reports/after-remediation/After_Report.html`
- `evidence/03_OWASP_ZAP/Sites_Tree.png`
- `evidence/03_OWASP_ZAP/HTTP_Request.png`
- `evidence/03_OWASP_ZAP/HTTP_Response.png`
- `evidence/03_OWASP_ZAP/Alerts_After.png`
- `evidence/03_OWASP_ZAP/Active_Scan.png`

Redact bearer tokens, passwords, database URIs and private information from screenshots.


## CSRF Semgrep audit finding
The Semgrep CSRF audit is suppressed on the exact Express app declaration only because this API authenticates with explicit Bearer headers and no authentication cookies. The rationale is documented beside that declaration. If authentication changes to cookies, remove the suppression and implement CSRF protection.
