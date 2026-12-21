# Sanskruthi Global School

Public school website and protected administration portal. The frontend uses Next.js, React, Tailwind CSS and TypeScript. The Express backend uses TypeScript and MySQL through mysql2.

## Quick start

Use Node.js 24 and npm 11. From the repository root on Windows:

```powershell
npm.cmd --prefix frontend ci
npm.cmd --prefix backend ci
```

Use [the frontend template](frontend/.env.example) and [the backend template](backend/.env.example) to configure local settings. Keep frontend/.env.local and backend/.env private. For a new local database, review [the migrations](backend/database/migrations) and configure MySQL before running npm.cmd --prefix backend run migrate. Use the existing admin provisioning script only when setting up an authorized account.

Run `npm.cmd run dev` from the root. Open [the website](http://localhost:3000) or [admin sign-in](http://localhost:3000/admin/login). The Express API defaults to http://localhost:5000/api.

## Project structure

| Folder | Contents |
| --- | --- |
| [frontend/src](frontend/src) | Public routes, admin screens, shared components, configuration and media contracts |
| [frontend/public](frontend/public) | Static branding assets |
| [frontend/preview-media](frontend/preview-media) | Development-only reference images |
| [backend/src](backend/src) | Express routes, services and database access |
| [backend/database](backend/database) | Schema and versioned migrations |
| [backend/tests](backend/tests) | Integration checks |
| [scripts](scripts) | Local development launcher |
| [docs](docs) | [Progress](docs/PROGRESS.md), [reference designs](docs/design-references) and [review screenshots](docs/assets) |

## Checks

Run `npm.cmd run typecheck` and `npm.cmd run build` at the root for both apps. Run `npm.cmd test` for backend tests. Use a dedicated test schema for MySQL integration tests.

Keep runtime uploads, private credentials, generated builds and local caches outside version control.

## Handover

[Staff guide](docs/ADMIN.md) · [Operations](docs/OPERATIONS.md) · [Media](docs/MEDIA_ASSETS.md) · [Audit and cleanup](docs/TEST_REPORT.md) · [Client checklist](docs/CLIENT_HANDOVER.md)
