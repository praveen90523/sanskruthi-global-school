# Setup, API, database and deployment

## Local development

Follow the [root quick start](../README.md) with Node 24 and npm 11. Install each package using its own lockfile. Copy the [frontend template](../frontend/.env.example) to frontend/.env.local and the [API template](../backend/.env.example) to backend/.env only if absent. Set a unique random JWT secret and local MySQL credentials. Never copy secrets into browser variables. Keep the browser origin, session cookie name and upload limits consistent across both apps.

For an authorised empty database, provision utf8mb4, review the [migration scripts](../backend/database/migrations) and run `npm.cmd --prefix backend run migrate`. Review seed material before any first-time use. Do not load a schema dump over an existing installation. Provision an initial administrator only with owner approval via `npm.cmd --prefix backend run create-admin`. Never reuse the setup tool to reset an existing login.

## Interfaces and security

Browser requests use /school-api, rewritten to the backend /api base configured at build time. See the [router](../backend/src/routes/index.ts) for exact methods, permissions and subroutes.

| Method and path | Purpose |
| --- | --- |
| GET /health | Process liveness |
| GET /api/ready | Database and migration readiness, 503 on failure |
| GET /api/public/admissions/options | Current classes, types, streams and availability |
| POST /api/public/admissions and /api/public/contact | Validated submissions. Retain the same request ID for a retry |
| POST /api/admin/auth/login and /logout under the same prefix | Start and end a cookie session |
| GET /api/admin/auth/me | Current account |
| PATCH /api/admin/profile/password | Verify current password and revoke sessions |
| GET /api/admin/dashboard?view=summary | Role-filtered overview |
| /api/admin/admissions and /api/admin/contact-enquiries | Protected lists, updates and exports |
| /api/public/media/:id and /api/admin/media/:id | Published and restricted files respectively |

Send the exact configured Origin and X-SGS-Request header with browser mutations. Use JSON for fields and multipart for file uploads. Never log cookies, form bodies, private files or connection strings. Treat 401 as sign-in required, 403 as forbidden, 409 as a conflict, 422 as invalid input and 429 as a request to slow down. Keep admin responses out of proxy caches.

## Verification and release gates

1. Run lint, typecheck and build separately in both packages. For backend tests use a separate disposable MySQL schema containing _test, separate upload storage and test-only credentials. Set NODE_ENV=test, SGS_MYSQL_TEST=1, SGS_ADMIN_EMAIL and SGS_TEST_PASSWORD only in that isolated process. Run npm.cmd test in backend. Without opt-in the MySQL suite skips. Tests write records and change settings.
2. Verify hosting supports both Node processes, a maintained compatible MySQL version, a private persistent volume, backups, reverse proxy headers and upload limits. Restrict the runtime database user to necessary data operations. Use a separate migration identity. Require verified TLS for remote MySQL.
3. Use production secrets, NODE_ENV=production, exact HTTPS FRONTEND_URL, a private ADMIN_API_URL ending in /api and an absolute UPLOAD_DIR outside the checkout. Trust only known proxy addresses. Verify secure cookies, request origins, API routing, range requests and no-store responses over HTTPS. Never expose the database or the upload folder directly.
4. Back up database and uploads together, encrypt them, restrict access and test restoration in isolation. Record the prior application version and schema before applying reviewed migrations. If release checks fail, stop writes and revert to a compatible build. Restore the matched backup only with owner approval and reconciliation of newer submissions.
5. Check health, readiness, sign-in, logout, both forms, private downloads, publishing and playback after restart on staging. Confirm consent, contacts and the domain. Configure NEXT_PUBLIC_SITE_URL before building. Keep SITE_INDEXING_ENABLED false until launch approval, then verify robots and sitemap. Monitor errors, storage, backup success and suspicious sign-ins without recording personal data.
