# ShaadiStories — TODO and Roadmap

This checklist tracks work that is not yet complete in the current repository. Priorities are suggested engineering order, not delivery commitments.

## P0 — Verify the current foundation

- [ ] Install dependencies and run `npm run build`; fix all TypeScript and Vite build errors.
- [x] Add a GitHub Actions workflow that installs dependencies and runs the production build on pushes and pull requests.
- [ ] Create a Supabase project for a test environment and apply `supabase/schema.sql`.
- [ ] Configure `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and Auth redirect URLs in local and hosting environments.
- [ ] Verify email magic-link sign-in, session restoration and sign-out on mobile Safari and desktop browsers.
- [ ] Verify create, edit, save, publish, reload and delete flows using real Supabase persistence.
- [ ] Verify a public `/i/:slug` page loads in a fresh/incognito browser and only published invitations are visible.
- [ ] Verify guest RSVP submission and owner-only RSVP reading with separate guest and owner accounts.
- [ ] Review and test every RLS policy using anonymous and authenticated test sessions.
- [ ] Confirm invitation ownership is assigned to the authenticated user and that one user cannot read, update or delete another user's records.
- [ ] Test duplicate slugs, missing fields, invalid dates, long text and network/API failures.

## P1 — Fix product and data-flow gaps

- [x] Gate cloud dashboard and invitation creation/editing behind sign-in. Track remaining session/ownership integration tests in [issue #1](https://github.com/manojmehra9014/ShaadiStories/issues/1).
- [ ] Add dedicated loading states to dashboard, public invitation and RSVP views. Error notices and empty states are present.
- [x] Fix editor Preview mode so the editor panel hides correctly.
- [ ] Refresh the RSVP list after new submissions and handle failed response loading visibly.
- [ ] Add a server-backed unique-slug availability check before publishing (friendly database conflict message is implemented).
- [ ] Ensure invitation and RSVP IDs use the database-generated UUID strategy consistently in cloud mode.
- [ ] Review the `owner_id` default and insert/upsert behavior against the RLS policies; add integration coverage.
- [ ] Decide and document whether local demo drafts can be migrated into a signed-in Supabase account.
- [x] Show a clear notice when public invitation lookup fails or the network is unavailable.
- [ ] Add accessible labels, keyboard focus states, dialog focus management and reduced-motion checks.

## P1 — Security and privacy

- [x] Add a server-side RSVP Edge Function with validation and per-IP/per-invitation rate limiting (5 attempts per 10 minutes). Apply migration and deploy function before production. Track rollout verification in [issue #2](https://github.com/manojmehra9014/ShaadiStories/issues/2).
- [x] Add client-side length, required-field, URL and RSVP input validation.\n- [x] Validate RSVP name, attendance, guest count and message in the server-side Edge Function.
- [x] Add an owner dashboard action to remove inappropriate RSVP responses.\n- [ ] Add RSVP spam monitoring and alerting.
- [ ] Review the public storage bucket decision; document which assets are public and avoid uploading private guest data.
- [ ] Add image MIME/type/size validation and safe upload paths before enabling user uploads.
- [ ] Add privacy policy, terms of service and a clear data-retention/deletion process.
- [ ] Ensure no Supabase service-role key or other secret is bundled into client assets.

## P2 — Core invitation experience

- [ ] Implement real image upload, preview, crop and replacement using Supabase Storage.
- [ ] Render the selected cover image in the invitation preview and public page.
- [ ] Implement optional music playback with user-controlled play/pause and sensible mobile behavior.
- [ ] Add richer invitation sections such as photo gallery, family details, map/directions link and dress code.
- [ ] Add more editable templates and ensure template changes preserve invitation content.
- [ ] Add language/localization support, including Hindi and regional wedding copy.
- [ ] Add guest RSVP export (CSV) and summary counts by attendance.
- [ ] Add invitation preview metadata and social share image/title/description for messaging apps.
- [x] Add a live wedding countdown to invitation previews and public pages.
- [ ] Add timezone-aware countdown handling and a calendar event download.

## P2 — Reliability and quality

- [ ] Add unit tests for data helpers, slug generation and invitation model behavior.
- [ ] Add component tests for editor fields, preview rendering, countdown boundaries and RSVP validation.
- [ ] Add end-to-end tests for create → publish → guest RSVP → owner review.
- [ ] Test responsive layouts on common iPhone and Android viewport sizes.
- [ ] Add error monitoring and structured client-side diagnostics without collecting unnecessary personal data.
- [ ] Add database backup and recovery notes for the Supabase project.
- [ ] Add dependency update and vulnerability review cadence.

## P3 — Business and scale features

- [ ] Define pricing, free-tier limits and paid feature boundaries.
- [ ] Integrate payments only after pricing, tax, refund, webhook and subscription lifecycle requirements are documented.
- [ ] Add transactional email notifications for new RSVPs and invitation updates.
- [ ] Add custom domains and domain verification for published invitations.
- [ ] Add invitation analytics with privacy-aware view and RSVP metrics.
- [ ] Add admin/support workflows and audit logs for sensitive operations.
- [ ] Add quotas for storage, invitations and RSVP volume.

## Release checklist

- [ ] Production build passes in CI.
- [ ] Supabase schema and RLS have been reviewed and tested.
- [ ] Production environment variables and Auth redirect URLs are configured.
- [ ] Public invitation and RSVP flows pass end-to-end tests.
- [ ] Privacy, terms and support contact are published.
- [ ] Hosting deployment and deep-link refresh behavior are verified.
- [ ] Monitoring, backups and rollback procedure are documented.

## Working agreement

- Move an item to Done only after the feature is implemented and verified.
- Keep architecture documentation in [ARCHITECTURE.md](./ARCHITECTURE.md) aligned with shipped code.
- Do not mark a feature complete based only on a UI mock or placeholder field.
