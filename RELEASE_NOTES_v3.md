# LIBRA security refresh — v3

## Changes in this package
- The backend no longer grants wildcard CORS permission to requests without an `Origin` header. Only the configured `FRONTEND_ORIGIN` receives an explicit CORS response.
- Helmet and no-cache headers are applied before CORS so preflight responses receive the security headers too.
- JWTs omit the optional `iat` claim while retaining the expiry claim and server-side signature/issuer/audience verification.
- Added backend tests for security headers, the allowed/denied CORS origins, and preflight header coverage.
- Added `scan-trufflehog.ps1` plus `trufflehog-exclude-paths.txt` to scan the application while excluding installed dependency folders and private local `.env` files. Application source is not excluded.
- Added `ZAP_RESCAN_STEPS.md` and updated the security verification guide.

## Important handling of the exposed credential
The MongoDB URI reported by the student's TruffleHog scan is not included in this archive. It must still be revoked/rotated in MongoDB Atlas because it was exposed in the terminal output. Update the local `backend/.env` using the new URI and never commit or share that file.

## Verification status
- `node --check` passed for the edited backend JavaScript, backend security test, and Vite configuration.
- TruffleHog path-filter regexes were syntax-checked and tested against Windows paths: `node_modules` and exact `.env` files match; `.env.example` and application source do not.
- ZIP integrity passed; the archive contains no local `.env` file and no `node_modules` directory.
- A full npm install/build and live TruffleHog/ZAP scans were not run in this build environment. Run the included local steps and save the actual reports. Do not present this release as having a completed clean scan until your local scan output confirms it.

## ZAP interpretation
The desired outcome is no confirmed actionable High/Medium/Low issues in the in-scope LIBRA responses. Informational SPA fingerprints may remain. Do not disable alert rules or suppress findings simply to make the ZAP Alerts panel empty. HSTS enforcement must be verified over HTTPS, not plain HTTP localhost.


## Remaining verification items before claiming a clean result
- The actual MongoDB Atlas credential exposed in the earlier local `.env` output must be rotated. This archive intentionally contains only `.env.example`.
- The user previously reported 4 frontend npm audit vulnerabilities (3 moderate, 1 high). The exact advisories were not available in the screenshot, and the npm audit registry request failed in this build environment because DNS/network access to registry.npmjs.org was unavailable. Run `npm audit` in both `frontend` and `backend`, resolve the high/critical issue(s), then rerun the build and tests.
- The live Semgrep, TruffleHog and ZAP scans have not been run from this build environment. The included procedures are for generating genuine after-remediation evidence; do not invent or pre-fill scan reports.
- Do not describe this package as scanner-certified or as having zero total ZAP alert categories until fresh local scan reports confirm the result. Informational/non-applicable observations should be documented, not hidden.
