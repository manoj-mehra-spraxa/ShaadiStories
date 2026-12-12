# Build status — ShaadiStories

## Included in this build
- React + TypeScript + Vite app structure
- Responsive branded landing page and template selection
- Invitation editor with details, event schedule, theme colors, validation and a working preview-only mode
- Local draft persistence for demo use
- Supabase client integration and SQL schema with Row Level Security
- Email magic-link authentication UI
- Public invitation route `/i/:slug`
- Guest RSVP form with input validation and owner RSVP list
- Copy-link sharing and downloadable QR code
- Netlify and Vercel SPA routing configuration

## Not yet production-connected
- Supabase project credentials and schema have not been applied to a real Supabase project
- GitHub repository commits are being made directly through the connected GitHub integration; live hosting deployment has not been verified
- Local demo mode uses the browser's localStorage and is not shared between devices
- Payments, transactional email, custom domains, automated moderation, and admin/operator role management are future work

## Build verification
A GitHub Actions workflow is configured to run `npm install` and `npm run build` on pushes to `main` and pull requests. Earlier workflow runs were cancelled while the workflow was being adjusted. The latest run is pending; do not treat the current branch as build-verified until it completes successfully.
