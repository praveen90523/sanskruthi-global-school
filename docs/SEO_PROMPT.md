# Sanskruti Global School SEO audit and homepage improvement prompt

Act as a senior technical SEO specialist, local search researcher and Next.js developer. Work in the current repository root. Help parents in Visakhapatnam (Vizag) find accurate information about the school, compare day scholar and residential options, and reach the admissions team. Prioritize useful answers, accessible navigation and genuine enquiries. Never promise rankings.

## 1. Establish the baseline and scope

Follow AGENTS.md. Before implementation, read docs/CLIENT_CONTENT_AND_CORRECTIONS.md, docs/CLIENT_CORRECTIONS.md, docs/FRONTEND_IMPLEMENTATION.md and inspect all eleven files in docs/design-references/. Review docs/PROGRESS.md, docs/VISUAL_STYLE.md, docs/MEDIA_MANAGEMENT.md and relevant architecture and requirements notes. Check the working tree and preserve unrelated edits. Use the actual checkout even if older notes name another drive.

Latest client corrections govern school facts. Inspect the current code to determine what already works. Existing functionality does not expand authorization. If a fact is unresolved, omit it and record the question.

**Audit the entire public website. Implement verified improvements only in the six homepage previews for Infrastructure, Sports & Clubs, Student Life, Student Achievements, Gallery and Parent Resources, their typed media entries and supporting documentation.** Preserve the hero, approved content and styling, section order, shared layout, navigation, other pages and existing functionality. Leave shared SEO configuration, backend, admin, authentication, database, uploads, dependencies, lockfiles, environment and hosting untouched. Keep indexing disabled. No deployment, account changes, external submissions or paid services.

## 2. Audit the existing implementation

Trace frontend/src/app/(website), the root layout, src/lib/seo, page configuration, robots.ts, sitemap.ts and social image handling under frontend/. Inspect existing dynamic public routes and published content boundaries. Compare source with rendered HTML and local HTTP responses where possible. Avoid duplicate implementations.

- Check page titles, descriptions, heading hierarchy, landmarks, crawlable links, descriptive anchors, redirects, error responses, duplicate URLs and mobile content parity.
- Inspect canonical and social URLs, structured data, robots directives, sitemap entries and modification dates. Verify the disabled state locally without enabling indexing. Distinguish intentional prelaunch restrictions from defects. Check for private, preview, API or unpublished URLs in public output. Never treat robots rules as access control.
- Check image dimensions, responsive sizes, alt text, video controls, layout shifts, render blocking resources, font loading and unnecessary client JavaScript. Separate measured lab results from real-user LCP, INP and CLS. Mark unavailable measurements explicitly.
- Record severity, affected route and file, reproducible evidence, parent or search impact, proposed fix, scope and verification status for each finding. Mark healthy features as verified only when checked.

## 3. Research search demand and competing schools

Use accessible public search results, Google Trends, related questions, Maps listings and relevant school websites. Use Search Console or Keyword Planner data only when already authorized and available. Cite direct sources with observation date, location and query context. Report access limits. Label unverified phrases as hypotheses. Never invent volume, difficulty, rankings, traffic, competitor metrics or account access.

Compare Vizag and Visakhapatnam wording, branded spelling variants, CBSE, day scholar, boarding, residential, admissions, grade and stream choices, facilities, sports and parent queries. Treat “best”, “top”, fee and day-boarding searches as signals of parent intent only. Verify localities and services before recommending wording. Compare relevant organic and Maps competitors separately where observable. Identify useful answers, navigation and local information gaps without copying content.

Produce a keyword table with query cluster, intent, source, evidence, target route, priority and rationale. Assign one primary destination per intent. Suggest concise unique titles, descriptions and internal links in the report for each route. Keep existing route metadata unchanged this checkpoint.

| Existing destination | Parent question to address |
| --- | --- |
| / | What does the school offer in Visakhapatnam? |
| /about | What is the school's history and who leads it? |
| /academics | Which grades, subjects and streams are available? |
| /admissions | How do families enquire for 2027–28? |
| /infrastructure | Which campus facilities are confirmed? |
| /sports-clubs | Which sports and clubs can students join? |
| /student-life | What is daily life like for day scholars and residential students? |
| /news-events | Where are published school updates? |
| /gallery | Where can families see approved photos and videos? |
| /parent-resources | Where can parents find calendars and circulars? |
| /contact | How can families contact or locate the school? |
| /cbse-disclosure | Where are the school's public disclosures? |

Keep the eleven main pages and supporting disclosure route. Preserve existing detail routes. Do not create fee, residential, achievement, blog or locality pages. Map fee questions to confirmed enquiry options without publishing unverified amounts.

## 4. Improve the six homepage previews

Apply small, evidence-backed fixes within scope. Use semantic section headings under the existing page heading, meaningful link text and accessible keyboard focus. Reuse existing routes and components. Link achievements only to a verified relevant destination if one exists. Preserve honest empty states. Avoid dummy links, hidden text, repeated location phrases, fabricated records and keyword stuffing.

Use the centralized provisional brand “Sanskruti Global School”. Preserve repository and domain spellings. Distinguish the school's 2009–10 establishment from Chaitanya Institutions' 1984 start. Follow client rules for Nursery through XII, IX–X versus XI–XII, the five streams and separate admission processes. Exclude disputed campus figures, unsupported results, partnerships, rankings, awards and activities. Use only confirmed contacts. Keep admission links at /admissions#enquiry. Do not change submission behavior, simulate success, store personal data or open WhatsApp.

Use centralized typed slots for all media. Preserve content and cache contracts. Use neutral labelled placeholders for missing assets. Describe actual informative images accurately and use empty alt text for decorative images. Reserve space for media, defer appropriate offscreen assets, respect reduced motion and avoid autoplay audio. Never generate school imagery or use design screenshots as photos. Preserve local fonts and design tokens.

## 5. Prepare a separate launch and growth plan

Document these proposals only. Each requires later authorization before implementation.

- Verify official spelling, domain, school address, phone, map pin and existing Google Business Profile with the client. Recommend accurate categories, hours, approved media and an ethical review process. Avoid fake reviews, duplicate listings, bulk backlinks and doorway pages.
- Review existing canonical, sitemap, robots, social image and schema behavior against current official documentation. Specify launch checks for public URLs, genuine update dates and valid visible school facts. Do not invent a domain, coordinates, ratings or structured data. Keep private routes protected independently of crawling rules.
- Outline Search Console ownership verification, sitemap submission, URL inspection and GA4 measurement subject to privacy review. Distinguish enquiry link clicks, phone or email clicks and confirmed database submissions. Exclude personal information and form values. Do not add scripts, tracking IDs or admin SEO controls. Keep general copy in source and respect existing structured record ownership.
- Build a 90-day post-launch plan. Cover verification and baselines on days 1–15, indexing and local listing checks on days 16–30, parent questions and relevant community outreach on days 31–60, then performance review and refinements on days 61–90. Include owners by role, dependencies and measurable outcomes. Track branded and non-branded impressions, clicks, CTR, local actions and verified enquiries where available. Use observed baselines. Propose content within existing routes using confirmed facts.

## 6. Verify and deliver

Run npm.cmd run lint, npm.cmd run typecheck and npm.cmd run build from frontend/. Where browser tooling permits, inspect 1440, 1024, 768 and 390px widths. Check headings, links, keyboard navigation, overflow, missing media, reduced motion and unchanged hero behavior. Verify local indexing safeguards and inspect the final diff. Report failures, skipped checks and pre-existing issues with evidence. Do not change unrelated code to make checks pass.

Write the audit, keyword map, competitor findings, metadata proposals, launch checklist and 90-day plan in docs/SEO_AUDIT.md. Update docs/PROGRESS.md and relevant media documentation with actual changes and limitations. Record only new client-confirmed corrections in docs/CLIENT_CORRECTIONS.md. Summarize implemented fixes, files changed, checks, unresolved facts and deferred actions. Stop for review with indexing disabled.
