# LIBRA — Security Viva Notes

## Semgrep: the five baseline examples

### Two custom YAML rules
1. **JWT decode without verification** — `jwt.decode()` only parses a token's contents; it does not verify the signature. Authentication code must use `jwt.verify()` with the expected issuer/audience.
2. **Dynamic eval** — `eval()` interprets a string as JavaScript. If untrusted input reaches it, an attacker may execute code. Avoid dynamic evaluation.

### Three standard baseline findings
3. **Mutable GitHub Actions tag** — a version tag can be moved by its owner. Pin actions to a verified full commit SHA so the workflow uses immutable source.
4. **Generic secret in `.env`** — credentials must not be committed. Keep `.env` local, track only `.env.example`, rotate credentials that were exposed, and scan Git history because deleting a file does not remove past commits.
5. **CSRF middleware audit** — the Semgrep Express rule is a heuristic. LIBRA sends the JWT explicitly in the `Authorization: Bearer` header and does not authenticate through cookies. Browsers do not automatically attach that custom header to a forged cross-site form request, so this is documented as not applicable to the current architecture. Revisit if the app moves to cookies.

## What changed in the final version
- JWT lives in application memory, not localStorage or sessionStorage. A page reload requires the user to sign in again.
- CORS allows only the configured frontend origin; credentialed cookies are not enabled.
- API responses use `Cache-Control: no-store`.
- 404 responses do not echo the requested URL; validation errors do not echo submitted field values.
- Express does not disclose its `X-Powered-By` banner.
- The production preview sets a restrictive CSP, `nosniff`, frame protection, referrer and permissions policies.
- GitHub Actions use pinned action commits; the TruffleHog image is pinned by digest.
- `.semgrepignore` excludes the local `.env` and generated artifacts.

## ZAP findings: how to explain them
- **CSP Header Not Set / Wildcard / unsafe-inline** — CSP restricts where scripts, styles, images and other resources can load from. LIBRA's preview CSP uses explicit sources and no wildcard or `unsafe-inline`.
- **Cross-Domain Misconfiguration** — CORS must not reflect arbitrary origins. LIBRA allows only `FRONTEND_ORIGIN`.
- **Missing Anti-clickjacking Header** — `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'` prevent framing.
- **X-Content-Type-Options Missing** — `nosniff` tells browsers not to guess content types.
- **Server version disclosure** — unnecessary server/framework banner headers are removed.
- **Cache alerts** — `no-store` is used for API and preview responses to avoid storing user-specific content.
- **HSTS** — browsers enforce HSTS only after receiving it over HTTPS. A localhost HTTP test is not proof of HSTS enforcement; verify after HTTPS deployment.
- **Timestamp Disclosure** — inspect the exact value and response. Normal dates or JWT time claims are not automatically sensitive vulnerabilities.
- **Sensitive Information in URL** — inspect the exact URL; credentials and tokens should not be placed in query strings or paths.
- **Suspicious Comments** — production builds are minified without source maps; review any remaining exposed comment before classifying it.
- **Modern Web Application / Authentication Request Identified** — informational application/protocol observations, not by themselves exploitable vulnerabilities.

## Important DAST distinction
Use Vite **preview** after `npm run build`, not the Vite development server, for the final ZAP scan. Development HMR assets and comments can create noisy findings that do not exist in the production bundle.

## Honest result statement
Report the actual scan output. The goal is zero confirmed actionable High/Medium/Low findings in the scoped LIBRA responses. ZAP may still show informational, heuristic or HTTP-localhost observations; explain them rather than hiding them.
