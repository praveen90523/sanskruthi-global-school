# Project progress

## Mobile navigation review

Removed the duplicate drawer brand and replaced the old height cap with a fixed white panel. [390px screenshot](assets/mobile-navigation.png). Chromium verified single branding, viewport coverage, no horizontal overflow, both disclosures, scroll locking, focus wrapping, Escape and Home at 320, 360, 375, 390, 414, 425, 480 and 768px. Additional checks covered the enquiry anchor, submenu navigation, 250ms transitions, reduced motion and the desktop dropdown at 1440px. Lint passed. Typecheck and production build stopped at TS2741 in src/app/admin/login/page.tsx line 7 because Login requires media. Admin changes were excluded.

## Workspace cleanup

Removed 647.5 MiB of generated cache data and temporary image checks. Verified all eleven design references against Git object hashes and restored their descriptive filenames in [design-references](design-references). Kept the [admin](assets/admin), [redesign](assets/redesign) and [media preview](assets/media-preview) captures separate. The README now links to existing folders and templates. Local settings, uploads, dependencies, QA scripts, baselines and active server output were preserved.

## 18 December 2026 — Website and administration audit

Corrected login, simplified dashboard queries and navigation, connected homepage settings, added private cache controls and strengthened video checks. Both builds, lint and type checks passed. Two integration tests passed on isolated MySQL. Chrome covered 37 routes at 12 widths. School credentials and client data were preserved. Deployment remains on hold. See the [audit report](TEST_REPORT.md) and [handover checklist](CLIENT_HANDOVER.md).

## 21 December 2026 | Homepage carousel and functional review

Preserved the existing page images and added background-only rotation, accessible controls, aligned hero actions and film scroll locking. Lint, type checks and builds completed. Two integration tests passed on an isolated database copy. Chromium checked 418 production route/width combinations. Both browser enquiries persisted and admin status changes were verified. No production deployment. See [website audit](website-audit.md), [testing](testing-report.md), [security](security-audit.md) and [release checklist](deployment-checklist.md) for scope and limitations.
