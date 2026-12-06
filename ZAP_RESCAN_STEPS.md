# ZAP re-scan checklist for LIBRA

Use a new ZAP session after restarting both servers. Old ZAP alerts remain in their old session and can make a fixed project appear unchanged.

1. Stop old backend/Vite terminals.
2. Start the backend from `backend` with `npm run dev`.
3. From `frontend`, run `npm run build` and `npm run preview` (not the Vite development server).
4. Confirm `http://localhost:5173` loads and `http://localhost:5000/api/health` responds.
5. In ZAP, create a new session and use Manual Explore. Browse only the two LIBRA localhost origins. Exclude third-party Google Fonts and Unsplash hosts from the application scope.
6. Browse the app with synthetic test accounts/data; allow passive scanning to complete.
7. Inspect each alert's exact URL, risk, evidence, request and response. An untrusted Origin must not receive `Access-Control-Allow-Origin`, including on preflight requests. API responses should carry `Cache-Control: no-store`.
8. For the instructor-approved active scan, scan only `/api/health` with recursion disabled. Do not actively scan account or borrowing routes unless the instructor authorizes it.
9. Save a fresh HTML report and screenshots of the sites tree, representative requests/responses, alerts, and the permitted active scan.

## ZAP policy

`zap-baseline.conf` classifies only explicitly informational observations as INFO so they remain visible without failing the CI gate:
- `10050` Retrieved from Cache — inspect the evidence and ensure responses are not user-specific cache leaks
- `10109` Modern Web Application — informational SPA fingerprint
- `10035` HSTS family — local test targets use plain HTTP, so HSTS enforcement must be verified on an HTTPS deployment

No High or Medium application finding is ignored. The HSTS scanner family is classified as INFO only for this HTTP-localhost CI context; the expected header is also asserted in backend tests and must be verified on HTTPS before deployment. Any other warning or failure must be investigated and remediated, not suppressed. The GitHub Actions ZAP jobs use `fail_action: true` for both the frontend production preview and backend API.

**HSTS limitation:** Localhost over plain HTTP cannot demonstrate browser enforcement of HSTS. Verify the actual HSTS control on an HTTPS deployment. A plain HTTP localhost scan may show the informational `10035-4` observation.

The target is zero confirmed actionable findings. Do not disable ZAP rules or mark alerts false-positive merely to create an empty panel. Keep informational/non-applicable observations visible and document them accurately.
