# Verification | 21 December 2026

## Environment and results

Windows, Node 24, Chromium via existing Playwright, Next production server on loopback port 3490, Express on 5090 and a copy of the dedicated sgs_test_audit schema on 3389. The development site on 3000 was used for the image and film checks. No writes were sent to the client database.

| Check | Observed result |
| --- | --- |
| Frontend and backend | npm.cmd run lint, npm.cmd run typecheck and npm.cmd run build completed in both packages. |
| API and database | Both Node integration tests passed with the MySQL fixture enabled, zero skipped. Exercised process health, readiness, unknown routes, admission options, validation, retries, filters, pagination, follow-ups, notes, CSV, status changes, dashboard counts, news and event publication, private media and session protections. |
| Production browser | 12 public pages, one populated news detail route, login and 24 authenticated admin routes returned 200. All 38 routes were measured at 11 widths, 418 combinations. No document overflow, duplicate public shell, measured CTA collision, uncaught page exception or console error recorded in this sweep. |
| Development browser | Repeated the 12 public pages and login at 11 widths. Checked 91 rendered image elements across public pages after requesting lazy images. All had intrinsic widths. These include repeated assets. |
| Carousel | All ten local photos decoded. Verified timed advance, hover and focus suspension, pause/play, dot selection, arrows, looping both ways, simulated swipe and reduced-motion startup. The 390px hero content remained 317.48px tall across the first transition. |
| Film | The configured local video reported 1920px width and 25.07s duration. Playback, muted start, pause, volume, fullscreen, close button, Escape, focus return, scroll lock and unavailable-source fallback worked. Editorial approval cannot be determined by playback. |
| Enquiries | Both empty forms reported three invalid fields. Simulated HTTP 503 responses displayed errors. Valid retries returned 201 and displayed success. Class XI exposed the stream field. Each test record appeared once in MySQL and its admin list. Authenticated status changes to Contacted and Read persisted on reread. Duplicate IDs were tested, including 409 on conflicting payloads and 422 for invalid phone or email. |
| Navigation | Keyboard skip link was hidden initially, received Tab focus and moved focus to main. Verified utility hide and return, mobile dropdown navigation and dismissal, admissions and parent FAQs, gallery opening and category selection. Phone, email and map links were present. |
| SEO | 13 distinct public titles. Each checked page had one H1, a description and Open Graph title. No rendered image lacked an alt attribute. Robots and sitemap returned 200. Indexing remained off. Canonical links and JSON-LD were absent without a verified origin. The login response included noindex, nofollow. |

Widths in CSS pixels were 320, 360, 375, 390, 425, 480, 768, 1024, 1280, 1440 and 1920. Each page was loaded and resized. The browser used 880px height on narrow screens and 720px from tablet widths. Automated checks covered geometry and selected interactions, not every possible content state.

## Performance

One unthrottled production homepage sample at 390 x 900 on localhost reported LCP 1.844s and observed layout shift sum 0. The longest recorded interaction event during a short menu exercise was 24ms. This does not establish INP. Field targets remain p75 LCP at most 2.5s, INP at most 200ms and CLS at most 0.1. Production data and school photography may change these values.

## Limits

The initial form script looked for XI instead of the rendered Class XI label. The corrected run passed. No outstanding failed assertion in the completed sweeps. No dedicated frontend unit suite was available. Unverified areas include exhaustive create/edit/delete across every admin module, all download destinations, every event detail state, login lockout and expiry timing, external map rendering, opening mail or phone apps, social ownership, real-device rotation, other browser engines and screen readers. No live delivery, load testing or public indexing was attempted.
