# LIBRA — Cybersecurity Sprint 1 Technical Report

> Complete this report with your own outputs. Remove this note before submission. Never claim a scan passed unless the report proves it.

## 1. Project overview
- Project: LIBRA — Library Management System
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB
- Authentication: bcrypt password hashing + JWT
- Environment tested:
- Date tested:

## 2. Minimum functionality verification

| Requirement | Test performed | Expected result | Actual result | Evidence |
|---|---|---|---|---|
| Registration | | | | |
| Login | | | | |
| Logout | | | | |
| Add book | | | | |
| View books | | | | |
| Update book | | | | |
| Delete book | | | | |
| Authorization | | | | |
| Input validation | | | | |
| Error handling | | | | |

## 3. Initial security baseline
Record the initial commit/tag, date, tool versions, scan commands and reports. Attach baseline Semgrep, ZAP and TruffleHog outputs in `evidence/before/`.

## 4. Semgrep SAST
- Version:
- Command:
- Rules used:
- Total findings by severity:
- Important findings and affected files:
- False-positive analysis:
- Report path:

## 5. OWASP ZAP DAST
- Version:
- Target URL (authorized local/lab target only):
- Scan type:
- Authentication coverage:
- Alerts by risk:
- Validated alerts and false positives:
- HTML/JSON report path:

## 6. TruffleHog secret detection
- Version:
- Scan scope (working tree/Git history):
- Findings:
- Synthetic test performed:
- Any real credential rotation required:
- Sanitized report path:

## 7. Risk assessment

Use `reports/RISK_ASSESSMENT_TEMPLATE.csv`. Explain likelihood, impact, risk score and prioritization criteria. Include only validated findings.

## 8. Remediation and retesting

For each finding:
- Finding ID and description:
- Initial evidence:
- Root cause:
- Code change:
- Why the change mitigates the issue:
- Functional regression test:
- Retest scan result:
- Remaining risk:

## 9. GitHub Actions
List workflow jobs, trigger conditions, latest run URL/commit, job results and uploaded artifact names. Include screenshots from the actual GitHub run.

## 10. Final verification
Attach final Semgrep, ZAP and TruffleHog reports, application screenshots, test output and a short demo sequence. State any remaining limitations honestly.

## 11. Conclusion
Summarize what was implemented, tested, remediated and what remains.
