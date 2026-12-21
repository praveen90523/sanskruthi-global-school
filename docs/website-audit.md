# Website audit | 21 December 2026

## Decision

Ready for a local demonstration with the existing media and API. Production sign-off remains open. The school must confirm media rights and the final domain. The local review does not establish live hosting or field performance.

## Changes

| Priority | Evidence and cause | Correction |
| --- | --- | --- |
| High | At 390px the admission action ended at 413.64px and the absolutely positioned film action began at 405.45px. Fixed offsets placed the two controls in different containers. | Both actions now share a wrapping flex row. They stack at widths below 560px with 12px spacing. The controls occupy a separate row above the feature strip. |
| Medium | The old manual gallery replaced a single keyed poster instantly. The requested automatic rotation, swipe and pause controls were absent. | Move only the outgoing and incoming image frames after decoding. Hold for 5 seconds and slide for 520ms. Keep the text, overlay, logo and controls stationary. Skip duplicate URLs and failed photos. |
| Medium | Native film dialog lacked an explicit background scroll lock. | Lock scrolling while open. Suspend rotation, retain native controls, pause on close, restore trigger focus and keep the existing failure message. |
| Review | Some bundled development crops are small or contain inconsistent lettering. | All original files and preview mappings remain intact as requested. Confirm originals and rights before public use. |

## Source files

- frontend/src/components/home/home-page.tsx passes the original heading, copy, dynamic admission link and fallback link into the hero.
- frontend/src/components/media/hero-media.tsx handles media selection, transition timing, keyboard-accessible buttons, touch gestures, focus, visibility and film state.
- frontend/src/components/home/home-refresh.css and frontend/src/app/(website)/uniform-theme.css remove conflicting film and control offsets and the competing fade animation.

The same media library supplies the original four hero sources plus classroom, science, computing, sports, student life and cultural slots. The first available image displays immediately. Only the next and requested images are mounted alongside it. Production shows published media and retains the original preview restrictions. With one usable photo rotation controls are unnecessary. No media files, SEO, live records, admin modules, API contracts, dependencies or lockfiles were changed.

The repository had no initial commit. A local snapshot of frontend source, Git index listing, tracked diff and progress file was saved under the ignored .cache/hero-review-21 directory before edits. The original index was left alone.

See [tests](testing-report.md), [security review](security-audit.md) and [release checklist](deployment-checklist.md).
