# Website audit and cleanup · 18 December 2026

**Release decision — hold for staging and school approval.** All reported writes from integration and browser testing used isolated data. The existing school database was inspected read-only. No deployment or school credential reset occurred.

## Findings and corrections

| Finding | Work and verification |
| --- | --- |
| Sign-in component required a missing media prop and failed type checking | Switched to the bundled crest, one school name, labelled fields, password visibility and feedback. Sign-in, refresh and invalid-input checks passed. |
| Dashboard loaded chart data and presented 17 counters | Six role-aware counters, recent admissions and messages, quick actions and grouped navigation. Summary API skips chart and unrelated queries. Compared counts with the original full endpoint. |
| Private failures could bypass cache controls | Moved no-store earlier, protected admin page headers, redirected expired browser sessions and rechecked pages restored from history. Anonymous dashboard returned 401 with no-store. |
| Some homepage controls had no visible effect | Connected existing leadership, testimonials, featured selections and optional previews to published data and settings. Retained the hero and public navigation. |
| A 110-byte WebM without playable frames passed upload checks | Added bounded checks for WebM codec and cluster data and MP4 metadata and payload boxes. Invalid fixtures now rejected. A valid WebM was accepted with 201. A saved video played after API restart with 206 range delivery. |
| Unhandled page failures lacked a recovery path | Added retry and home navigation. Excluded preview paths from indexing when enabled. |

## Tests and measurements

- Both npm packages installed from lockfiles in clean temporary directories. Both passed ESLint, TypeScript and production builds. The final frontend build also passed in the working directory after cleanup. npm audit reported zero known vulnerabilities in both dependency trees at the initial check. The frontend subsequently dropped Recharts. npm warned about ESLint 9 deprecation.
- Backend integration run passed 2 of 2 tests with zero skips. Covered health, unknown routes, origin checks, authentication, role restrictions, expiry, password rotation of a disposable user, logout, protected files, admissions options, duplicate submissions, status updates, export, publishing, invalid uploads and rate limits. Production-mode local API smoke checks returned 200 for health and readiness.
- Local MySQL 5.5.27 inspection found 17 tables with primary keys, utf8mb4 and nine migrations. Replayed migrations on a separate instance. No schema rewrite was necessary. Production query plans and capacity remain unverified.
- Production Next.js in headless Chrome loaded 12 public and 25 admin routes. Each was resized to 320, 360, 375, 390, 414, 425, 480, 768, 1024, 1280, 1440 and 1920 pixels. All 444 combinations passed the document-width and applicable header-brand checks. Route checks found one H1, no broken completed images and no unexpected page errors. All 12 public pages had noindex, nofollow.
- At the eight widths through 768 pixels, opened Campus Life and Resources, checked expansion and panel width, pressed Escape, verified focus return and followed Enquire Now to the admission form. Verified admin mobile logout and browser Back. Tested both public forms through HTTP 201 and confirmed the records appeared in administration. Opened a gallery photo, played a video, checked a published news detail and an unknown URL. Query links for campus visits and gallery events loaded.
- Local public load-event samples ranged from 98 to 308 ms. In separate unthrottled homepage samples LCP was 1,356 ms at 390 px and 292 ms at 1440 px. Observed layout shift was zero during each short sample. External requests were blocked, school production media was absent and runs used local servers. These observations cannot predict field performance. No Lighthouse score or INP measurement was obtained.
- The initial type failure and empty-video acceptance were corrected. No final automated check failed. The browser sweep checks layout dimensions and selected interactions. It does not establish pixel parity, full CRUD coverage for every module, WCAG conformance or real-device compatibility.

## Changes and cleanup

Paths below are relative to each package. Existing unrelated working-tree changes were left in place.

- Frontend — package.json, package-lock.json, next.config.ts, .env.example, src/app/{error.tsx,robots.ts}, src/components/home/{home-page.tsx,home-refresh.css}, src/features/admin/{admin.module.css,api.ts,login.tsx,modules.ts,overview.tsx,service.ts,shell.tsx}.
- Backend — .env.example, src/app.ts, src/routes/index.ts, src/services/{dashboard.ts,media.ts}, tests/integration/{health.test.ts,mysql.test.ts}.
- Removed Recharts from the frontend dependencies and unused homepage styles. Moved the unreferenced academic-explorer.tsx, sanskruti-advantage.tsx and sanskruti-advantage.css from frontend/src/components/home and Lora-Latin.woff2 with Lora-OFL.txt from frontend/src/app/fonts into the ignored local .cache/audit-retired folder for recovery. No client media, migrations or lockfiles were deleted.
- Documentation — README, ADMIN, OPERATIONS, MEDIA_ASSETS, CLIENT_HANDOVER, TEST_REPORT and PROGRESS. The operations guide consolidates setup, API, database, security and deployment. This report includes the cleanup record.

## Outstanding risks

| Priority | Required action |
| --- | --- |
| Critical | None identified in the tested scope. This was not an independent penetration test. |
| High | Move the existing private plaintext credential handoff into a password manager, rotate it with owner approval and retire the local copy. Keep the project folder out of public archives. |
| High | Verify a maintained MySQL target, restricted runtime grants, HTTPS and proxy behaviour, persistent media and a successful backup restoration before accepting live data. Local database permissions include schema changes. |
| Medium | Obtain final branding, media consent, school documents and domain approval. Check maps, external links, metadata, upload sizes, playback, email availability and production-like form delivery on staging. |
| Medium | Test real iOS and Android devices, Safari, Firefox, assistive technologies, keyboard and contrast across remaining workflows. Measure field performance with approved media. |
| Low | Schedule a compatible ESLint upgrade and repeat dependency checks before release. |
