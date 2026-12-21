# Deployment checklist

## Completed locally

- [x] Preserve original images, video mapping, school logo, SEO and API contracts.
- [x] Run lint, type checks, production builds and both integration tests.
- [x] Verify responsive public pages and authenticated admin pages with synthetic records.
- [x] Check carousel interaction, film playback, enquiry retries and status persistence.

## Required before release

- [ ] Confirm school approval of every photograph, video, caption, transcript and public document. Check legibility of campus signage and mobile crops. Populate the existing published media slots with approved originals. Development previews stay local.
- [ ] Confirm the domain and official spelling. Review canonical links, structured data, social cards and sitemap on the verified origin. Keep indexing disabled until launch approval and keep admin private.
- [ ] Verify Hostinger support for the actual Node runtime, MySQL version, HTTPS, allowed origins, proxy topology, persistent private files, backups, restore and optional SMTP.
- [ ] Keep credentials and uploaded files outside source control. Back up the database before migrations. Test the release and rollback on staging.
- [ ] Recheck admin editing, publication, downloads, session expiry, records and access permissions with authorized staff. Validate contact destinations and approved social accounts.
- [ ] Repeat real-device, assistive technology and network testing with final media. Collect field Web Vitals and review the [testing limits](testing-report.md).

Production approval remains pending. No deployment was performed.
