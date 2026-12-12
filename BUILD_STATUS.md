# Build status — ShaadiStories

## Included in this build
- React + TypeScript + Vite app structure
- Responsive branded landing page and template selection
- Invitation editor with details, event schedule, theme colors, validation and a working preview-only mode
- Local draft persistence for demo use
- Supabase client integration and SQL schema with Row Level Security
- Email magic-link authentication UI
- Public invitation route `/i/:slug`
- Guest RSVP form with client/server validation, protected Edge Function submission and owner RSVP list/removal controls
- Copy-link sharing and downloadable QR code
- Netlify and Vercel SPA routing configuration

## Not yet production-connected
- Supabase project credentials, base schema and RSVP security migration have not yet been applied to a real Supabase project; Edge Function deployment and secrets remain outstanding
- GitHub repository commits are being made directly through the connected GitHub integration; live hosting deployment has not been verified
- Local demo mode uses the browser's localStorage and is not shared between devices
- Payments, transactional email, custom domains, automated moderation, and admin/operator role management are future work

## Build verification
A GitHub Actions workflow is configured to run `npm install` and `npm run build` on pushes to `main` and pull requests. The latest run for the current branch was queued when last checked; do not treat the current branch as build-verified until it completes successfully.
