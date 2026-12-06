# LIBRA — Atria Sprint 1 final verification checklist

Mark an item complete only after performing it and saving evidence.

## Minimum functionality
- [ ] Register with name, email and password
- [ ] Login with email and password
- [ ] Logout clears client authentication state
- [ ] Admin creates a book
- [ ] Authenticated user views books
- [ ] Admin updates a book
- [ ] Admin deletes a book with no active loans
- [ ] Unauthenticated protected API request returns 401
- [ ] Member book write request returns 403
- [ ] Member cannot return another member's loan
- [ ] Backend validation rejects invalid required fields and types
- [ ] Error responses do not disclose stack traces or secrets

## Initial vs final security improvements
- [ ] Password hashes verified in database (never plaintext)
- [ ] JWT signature, issuer, audience and expiry verified
- [ ] Ownership restrictions tested
- [ ] Input validation tested on frontend and backend
- [ ] `.env` ignored and no live secrets in Git history
- [ ] Helmet security headers inspected
- [ ] Generic safe error responses verified
- [ ] Manual and automated security scans completed
- [ ] Before/after evidence captured

## Eight artifacts
- [ ] 1. MERN source code and working demo
- [ ] 2. Semgrep report, findings and custom rule explanation
- [ ] 3. OWASP ZAP report and validated alerts
- [ ] 4. TruffleHog report and synthetic-secret test evidence
- [ ] 5. Risk assessment and prioritization
- [ ] 6. Before/after remediation code and verification
- [ ] 7. GitHub Actions workflow and successful run evidence
- [ ] 8. Final technical report and demonstration

## Important technical note
Borrowing/returning/inventory operations now use MongoDB transactions. Use MongoDB Atlas or a local replica set; standalone MongoDB does not support transactions.
