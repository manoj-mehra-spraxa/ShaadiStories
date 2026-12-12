# Build status — ShaadiStories

## Included in this build
- React + TypeScript + Vite app structure
- Responsive branded landing page and template selection
- Invitation editor with details, event schedule, theme colors and live invitation preview
- Local draft persistence for demo use
- Supabase client integration and SQL schema with Row Level Security
- Email magic-link authentication UI
- Public invitation route `/i/:slug`
- Guest RSVP form and owner RSVP list
- Copy-link sharing and downloadable QR code
- Netlify and Vercel SPA routing configuration

## Not yet production-connected
- Supabase project credentials and schema have not been applied to a real Supabase project
- GitHub repository commits are being made directly through the connected GitHub integration; live hosting deployment has not been verified
- Local demo mode uses the browser's localStorage and is not shared between devices
- Payments, transactional email, custom domains, automated moderation, and admin/operator role management are future work

## Build verification
Dependency installation could not complete in this execution environment (npm install timed out), so a production build has not yet been verified here. Run `npm install && npm run build` locally or in CI before deployment.
