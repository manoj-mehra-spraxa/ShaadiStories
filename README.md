# ShaadiStories

A mobile-first digital wedding invitation studio built with React, TypeScript, Vite and Supabase. Customers can create invitation pages, customize names/dates/events/colors, publish a public slug, share a link and collect RSVP responses. Includes a dashboard and RSVP management view.

## Stack
- React 19 + TypeScript + Vite
- Supabase Auth (email magic link), Postgres, Row Level Security and Storage
- Local browser fallback when Supabase environment variables are not configured
- Lucide icons and QR-ready public URL structure

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open the Vite URL printed in the terminal. The app works in local demo mode without Supabase; demo drafts and RSVP replies are stored in the current browser's localStorage. This is for preview only, not production persistence.

## Connect Supabase
1. Create a free Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Copy Project URL and anon/public key from Project Settings → API.
4. Put them in `.env.local`:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```
5. In Authentication → URL Configuration, add your local URL and production domain to allowed redirect URLs.
6. Configure email delivery for production. Supabase's default email service is rate limited; use an SMTP provider for real customer traffic.
7. Restart `npm run dev`.

The schema enables RLS: authenticated owners manage their own invitations, public visitors can only read published invitations, and owners can read/delete RSVP responses for their own invitations. The cloud dashboard query is explicitly scoped to the signed-in owner's ID.

### Secure public RSVP endpoint
1. Run `supabase/rsvp_security.sql` in the Supabase SQL Editor after `schema.sql`.
2. Deploy the Edge Function: `supabase functions deploy public-rsvp`.
3. Set secrets: `supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<service-role-key> RSVP_RATE_LIMIT_SALT=<long-random-secret> ALLOWED_ORIGIN=https://your-domain.example`.
4. Keep the service-role key only in Supabase Edge Function secrets. Never add it to `.env.local`, Vercel, Netlify frontend variables or source control.
5. The endpoint validates public RSVP fields and allows up to five requests per IP and invitation in a ten-minute window. Owners can remove inappropriate RSVP entries from the dashboard.

Guests can submit more than one response because the form does not collect a verified guest identity; the rate limit is the abuse control, not a one-response-per-person guarantee. Owners should treat repeat submissions as separate responses and remove obsolete or abusive entries.

## Deploy (Netlify / Vercel)
- Build command: `npm run build`
- Publish directory: `dist`
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the hosting provider's environment variables.
- Add an SPA fallback rewrite so deep links such as `/i/aarav-weds-anaya` serve `index.html`.
- Configure the production domain in Supabase Auth redirect URLs.

`netlify.toml` and `vercel.json` are included for SPA routing. Never put a Supabase service-role key in frontend environment variables. Only the anon key belongs in this client app; RLS is the security boundary.

## Current implementation scope
- Landing page, four template starting points, responsive dashboard and invitation editor
- Live preview with names, family line, date, venue, events, story, hashtag, theme colors and a live wedding countdown
- Draft save, publish state, slug-based public invitation, guest RSVP and response list
- Email magic-link sign-in when Supabase is configured
- LocalStorage fallback for design/demo testing

## Production hardening before taking payments
- Add server-side image uploads and validation, image moderation and storage quotas
- Apply the RSVP hardening migration and deploy the validated, rate-limited public RSVP Edge Function before production use
- Add custom-domain support, SEO metadata per invitation and social share cards
- Add transactional email notifications and RSVP export
- Add payment provider only after pricing, tax, refund and webhook handling are defined
- Add automated tests, error monitoring, backups and privacy/terms pages

## License
Private project starter. Replace sample imagery and copy with assets you own or are licensed to use before commercial launch.
