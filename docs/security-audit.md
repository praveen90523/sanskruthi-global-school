# Defensive review | 21 December 2026

The review used the existing integration suite, code inspection and synthetic records in a loopback-only copy of the test database. The source test database was preserved. No schema migration or production data change was required.

## Evidence

- The isolated schema had nine tracked migrations and 17 InnoDB tables. All 17 had primary keys and utf8mb4 table collations. Metadata reported 11 foreign key columns. Checks found no duplicate admin email groups or orphan admission follow-ups. Both synthetic browser enquiries had one matching row.
- Reviewed the connection pool, parameterized enquiry writes, validation, retry fingerprints, authentication middleware, origin checks, access permissions and file handling. The application uses bcrypt and HTTP-only session cookies, SameSite Lax and a production Secure flag. Express applies Helmet and private response cache restrictions. Next adds frame and content-type restrictions.
- Tests covered invalid and valid credentials, protected API rejection, private avatar upload and retrieval, missing request protection header rejection, rate limiting of submissions, session refresh by page reload, password visibility and logout. A signed-in session survived reload. Logout returned 204 and the following session lookup returned 401.
- npm.cmd audit --omit=dev returned zero known advisories for each production dependency tree. Development dependency advisories were outside that command.
- No confirmed backend defect required changing authentication, API or database code in this pass.

## Outstanding risk

| Priority | Action before release |
| --- | --- |
| High | Confirm HTTPS, allowed origins, trusted proxies, production cookie behavior, restricted database permissions, secret isolation and persistent private upload storage on the actual host. |
| High | The disposable local fixture ran MySQL 5.5.27. Validate the release against a supported host version and verify backup recovery. No production version was assumed. |
| Medium | Verify password reset and session expiry timing, sign-in throttling, all role boundaries, production file size limits, scanning and retention with the operator. File signature checks alone cannot establish complete media safety. |
| Medium | Review production indexing, public document permissions, image consent and external providers. Keep test accounts, exports, logs and test databases out of deployments. |

This was a scoped functional and defensive review. It does not certify every query, client bundle, file format or production security setting.
