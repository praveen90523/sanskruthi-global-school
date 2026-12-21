# Sanskruthi Global School: project instructions

## Scope and current phase

- Workspace: `E:\sanskruthi-global-school`.
- Act as a senior full-stack developer; keep code simple, clean and maintainable.
- Frontend Phases 1-4 and the visual refresh are complete. Current authorization is homepage overview enhancement: Infrastructure, Sports & Clubs, Student Life, Student Achievements, Gallery and Parent Resources. Preserve the hero, approved design/content, shared layout and working pages. No backend/admin development or deployment.
- Read `docs/CLIENT_CONTENT_AND_CORRECTIONS.md`, `docs/FRONTEND_IMPLEMENTATION.md` and all eleven files in `docs/design-references/` before implementation. Latest client content overrides conflicting screenshot copy and old documentation.
- Preserve the existing project, backend, package versions, lockfiles, completed pages and content/media contracts. Limit current changes to homepage previews, their typed media and documentation. Do not implement business APIs or admin.
- Do not configure production databases, deploy, add paid integrations or install libraries for unimplemented features.
- Do not invent school information, contact details, achievements, affiliations, policies, dates or client corrections.
- Use approved Figma designs and client-provided content when implementation is requested. Record later corrections in `docs/CLIENT_CORRECTIONS.md`.

## Repository and technology

- Maintain a single Git repository at the root, with `frontend/`, `backend/`, `docs/`, `AGENTS.md`, `README.md` and `.gitignore`.
- Never initialize nested repositories or commit `node_modules`, build output, environment secrets or uploaded media.
- Frontend: Next.js App Router, TypeScript, Tailwind CSS, ESLint, with code in `frontend/src/`.
- Backend: Node.js, Express.js and TypeScript, with code in `backend/src/`.
- Database target: MySQL through Prisma ORM. Do not substitute another database or ORM. Database packages, schema and migrations are deferred until database work is requested.
- Hosting target: the client's Hostinger Unlimited plan, subject to account-level verification. Do not assume Node.js app hosting or persistent writable storage is available.
- Baseline environment: Node.js 24.16.0, npm 11.13.0, Git 2.54.0 on Windows PowerShell.
- Use npm and retain both application `package-lock.json` files. Each app is an independent npm package; no root package or workspace manager is necessary.
- On this machine use `npm.cmd` and `npx.cmd` when PowerShell execution policy blocks the `.ps1` launchers. Do not change system execution policy.
- Prefer simple, free, open-source libraries. Add dependencies only when necessary for the current authorized work.

## Required public pages

The responsive, SEO-friendly website must eventually contain exactly these eleven public pages:

1. Home
2. About Us
3. Academics
4. Admissions
5. Infrastructure
6. Sports & Clubs
7. Student Life
8. News & Events
9. Gallery
10. Parent Resources
11. Contact

Keep indexing disabled while incomplete. Prepare semantic headings and per-route metadata, but do not invent canonical URLs, structured data or a verified production domain. The seven earlier pages are complete. Phase 4 completes the four remaining public pages and the supporting CBSE Disclosure route. Backend/admin development remains unauthorized.

## Latest client corrections and frontend rules

- Use visible brand `Sanskruti Global School` provisionally, centralized in site configuration. Existing sanskruthi folder/domain names remain unchanged; verify official spelling against the logo/records before launch.
- School established 2009–10; Chaitanya Institutions began in 1984. CBSE affiliation 130302; school code 57107. Do not repeat those identifiers or founding year in the footer.
- Admissions are for 2027–28. Nursery through XII; distinguish Secondary IX–X from Senior Secondary XI–XII. Five streams: MPC, BiPC, MEC, COMMERCE, HUMANITIES. Common subjects: English, Physical Education, Artificial Intelligence.
- Use only client-confirmed contacts, leadership, facilities, activities and school procedures from the client content file. Four leadership profiles; no adjacent Our Campus leadership card. Separate day scholar/residential processes; no pre-school admission test.
- Remove XSEED, Aakash names/logos/partnerships, horse riding/equestrian content, classroom counts, and unconfirmed THINKEDGE claims. Independent IIT-JEE/NEET foundation guidance remains approved.
- Area figures conflict: publish neither acreage nor square metres pending clarification. Use green/spacious campus. Withhold 100% pass claims without cohort/year and evidence. Do not invent news, events, awards, statistics or media counts.
- No original logo/photos/videos are supplied. Use neutral labelled placeholders; never use screenshots as photography, fabricated portraits, unrelated school stock or generated school imagery.
- Current visual palette: teal #00A0A4/#019191/#018C91, deep teal #006269, ink #03053F, gold #FDCF30, pale #EEF7FA and navy footer #002F3D to #06465F. Tokens live in frontend/src/app/design-tokens.css. Use local Poppins/Inter fonts; see docs/VISUAL_STYLE.md.
- Main navigation: Home, About Us, Academics, Admissions, Campus Life (Infrastructure, Sports & Clubs, Student Life), Resources (News & Events, Gallery, Parent Resources, CBSE Disclosure), Contact and Enquire Now. Accessible disclosure dropdowns and mobile navigation; no dummy # links, portal/payment links or fake login.
- Admission CTAs target `/admissions#enquiry`. Online submission must be clearly unavailable until the real backend is connected; do not show fake success, save personal data locally or open WhatsApp. Provide confirmed phone/email contact alternatives.
- All images/videos/logos must use the typed centralized slot/asset system, including missing assets. No production media URLs in individual components. Keep source-controlled general copy separate from dynamic records. Document the future API and cache refresh contract; do not fake CMS persistence or admin security.
- Respect reduced motion; hero media must never autoplay audio. Provide pause/play when actual ambient video is available; show an honest static placeholder otherwise.
- Verify lint/typecheck/build and responsive views at 1440, 1024, 768 and 390px when browser tooling permits. Report the checks actually performed and any limits.

## Administration and content

- One administrator signs in using a single email/password login.
- No parent or student portals at this stage; no public registration or multiple admin roles are required.
- Admin manages all website images and videos, news, events, gallery items, student achievements, CBSE disclosures, academic calendars and circulars.
- General website text and headings are maintained in source code and are not editable through admin.
- Structured records such as news and events may have their own editable fields. This does not authorize a general page editor or CMS.
- News and events have no draft/preview workflow.
- Implement password hashing, protected admin operations and safe authentication handling when authentication work is authorized; never store plaintext passwords or hard-code credentials.

## Admissions, exports and communication

- Admission enquiries must be validated and stored in MySQL through the backend.
- Database persistence must succeed before offering the WhatsApp action.
- Provide free Excel/CSV export for admission enquiries. Protect exported personal information and avoid spreadsheet formula injection when that feature is implemented.
- Use Nodemailer with existing SMTP only if available without additional cost. SMTP remains conditional until verified.
- WhatsApp is only a free `wa.me` click-to-chat link after a successful database submission.
- The user manually sends the prefilled WhatsApp message; opening a link does not mean a message was sent.
- Never add WhatsApp Business API, paid message providers or automatic WhatsApp delivery.
- Do not make an optional email or WhatsApp failure erase an already persisted enquiry.

## Media, environment and hosting

- Store admin-uploaded media in a persistent directory outside deployment directories, after Hostinger support and permissions are verified.
- Never use `frontend/public`, `.next`, backend `dist` or the Git checkout as the production upload store.
- Versioned, approved design assets may later live in `frontend/public/assets`; those are distinct from runtime uploads.
- Keep secrets in ignored local environment files or the hosting environment. Track only safe `.env.example` templates.
- Never expose credentials, database URLs, session secrets or SMTP passwords through `NEXT_PUBLIC_*`.
- Runtime uploads, media, private exports, backups and local database dumps must stay outside Git. Use ignored runtime directories during development.
- Do not create production paths, accounts, databases, storage, external services or deployments during initialization.
- Verify Node.js support, MySQL access/Prisma compatibility, persistent storage, SMTP availability and deployment topology before implementing hosting-specific assumptions.

## Structure and verification

- Keep route composition separate from server startup. The only initial backend route is `GET /health`, returning HTTP 200 and `{"status":"ok"}`.
- The health check measures the API process only; it does not claim database or integration readiness.
- Create feature folders only when they are needed; avoid speculative abstractions and unused packages.
- Frontend checks: `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` from `frontend/`.
- Backend checks: `npm.cmd run typecheck`, `npm.cmd run build` from `backend/`.
- Smoke-check the built backend over HTTP and verify the health response. Verify Git ignore rules and the absence of nested repositories.
- Do not add a test framework just to test the placeholder. Use focused smoke checks for initialization.
- Update `docs/PROGRESS.md` with actual work, checks and material limitations. Never report an unrun or failed check as passed.
- At the end of this checkpoint, update progress/media documentation and report the homepage enhancement, checks and remaining work, then stop for review. No backend/admin development or deployment.

See `docs/REQUIREMENTS.md` for scope, `docs/ARCHITECTURE.md` and `docs/MEDIA_MANAGEMENT.md` for boundaries/contracts, and `docs/CLIENT_CONTENT_AND_CORRECTIONS.md` plus `docs/CLIENT_CORRECTIONS.md` for client changes. All previously agreed admin requirements above remain in force.
