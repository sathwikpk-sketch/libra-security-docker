# LIBRA remediated-folder audit recheck — 25 November 2026

## What was rechecked in the release files

- No local `.env` file is included in this folder.
- No `node_modules` directory is included.
- The backend `.env.example` contains a neutral placeholder, not a credential-shaped MongoDB URI.
- Application source review found no `eval(...)`, `jwt.decode(...)`, `localStorage`, or `sessionStorage` use.
- The backend uses `jwt.verify()` with issuer/audience checks and Bearer-token transport.
- CORS is restricted to `FRONTEND_ORIGIN`; requests with an untrusted or absent Origin do not get wildcard CORS permission.
- Helmet and no-store response headers are set before CORS handling.
- Vite production preview applies CSP, HSTS, frame, content-type, referrer, permissions and no-store headers.
- GitHub Actions references in the workflow use full commit SHAs.
- The Semgrep CI step is configured to fail on findings.
- TruffleHog's filesystem script excludes only `node_modules` and uses `--fail`; local `.env` files are not exempted.
- TruffleHog's GitHub workflow scans full Git history and uses `--fail`.
- ZAP CI checks the frontend production preview and backend API, uses `fail_action: true`, and only classifies informational SPA/cache/plain-HTTP HSTS observations as INFO. No Low/Medium/High rules are ignored.

## What is not certified by this static recheck

The live Semgrep engine, TruffleHog binary and OWASP ZAP were not available in this build environment, and package installation/build could not be completed here. Therefore this folder is **not certified as scan-clean** by live tools. Run the provided scanners locally or in GitHub Actions and retain their real reports.

The MongoDB Atlas credential in the user's earlier TruffleHog output was verified. It must be revoked/rotated in Atlas. If it was committed previously, a full Git-history scan will continue to detect it until the history is cleaned; rotation alone does not erase historical copies.

The user's previous npm install showed 3 moderate and 1 high dependency advisories. Review `npm audit` output separately; dependency advisories are not Semgrep/ZAP/TruffleHog findings, but they still matter before describing the whole project as secure.

## Exact local commands

From this folder's project root in PowerShell:

```powershell
semgrep scan --error --config auto --json --output reports/final-standard.json .
semgrep scan --error --config semgrep-rules/library-security.yml --json --output reports/final-custom.json backend frontend
.\scan-trufflehog.ps1
```

Then run the frontend production preview and API, start a new ZAP session, and follow `ZAP_RESCAN_STEPS.md`. Any Low/Medium/High finding must be fixed and rescanned; informational observations should remain visible and documented.
