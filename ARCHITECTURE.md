# ShaadiStories — Architecture

> Architecture notes describe the implementation currently present in this repository. Planned improvements are listed separately in [TODO.md](./TODO.md).

## 1. Product overview

ShaadiStories is a mobile-first wedding invitation studio. A couple can choose a visual starting template, edit invitation details and event schedules, preview the design, save a draft, publish a slug-based public invitation, share its URL/QR code, and receive guest RSVP responses.

## 2. Technology stack

| Layer | Current implementation |
|---|---|
| UI | React 19 function components and hooks |
| Language | TypeScript |
| Build/dev server | Vite 6 |
| Styling | CSS in `src/styles.css`, responsive media queries |
| Icons | lucide-react |
| QR code | qrcode |
| Backend client | Supabase JavaScript client |
| Data store (cloud) | Supabase Postgres |
| Authentication | Supabase email magic-link API |
| Local demo store | Browser localStorage |
| Hosting configuration | Netlify and Vercel SPA fallback files |

## 3. High-level architecture

```mermaid
flowchart TB
  Visitor[Visitor / Couple / Guest]
  subgraph Browser[Browser — React + TypeScript]
    App[App.tsx — app shell and view state]
    Home[Landing page and template gallery]
    Dashboard[Invitation dashboard]
    Editor[Editor.tsx]
    Preview[InvitationPreview.tsx]
    Public[Public invitation /i/:slug]
    RSVP[RSVPForm.tsx]
    Data[src/lib/data.ts — data access functions]
    Auth[src/lib/supabase.ts — Supabase client]
    Local[(localStorage demo fallback)]
  end
  subgraph Supabase[Supabase project — optional cloud mode]
    AuthSvc[Supabase Auth]
    DB[(Postgres: invitations and rsvps)]
    Storage[(Storage bucket: wedding-assets)]
    RLS[Row Level Security policies]
  end
  Visitor --> App
  App --> Home
  App --> Dashboard
  App --> Editor
  App --> Public
  Editor --> Preview
  Public --> Preview
  Public --> RSVP
  Dashboard --> Data
  Editor --> Data
  RSVP --> Data
  Data --> Local
  Data --> Auth
  Auth --> AuthSvc
  Data --> DB
  DB --> RLS
  AuthSvc --> DB
  DB -. future image integration .-> Storage
```

## 4. Source layout and responsibilities

| Path | Responsibility |
|---|---|
| `src/main.tsx` | Mounts the React application |
| `src/App.tsx` | Main application shell, navigation/view state, dashboard, public invitation route handling, sign-in UI, sharing and QR generation |
| `src/components/Editor.tsx` | Edits invitation content, events and theme; saves or publishes |
| `src/components/InvitationPreview.tsx` | Renders the invitation design from an `Invitation` object |
| `src/components/RSVPForm.tsx` | Captures a guest's name, attendance, guest count and message |
| `src/lib/data.ts` | Invitation/RSVP data access; Supabase operations with localStorage fallback |
| `src/lib/supabase.ts` | Creates the Supabase client only when both Vite environment values are configured |
| `src/types.ts` | Shared `Invitation`, `EventItem` and `RSVP` types |
| `src/styles.css` | Global, page, editor, invitation and responsive styles |
| `supabase/schema.sql` | Postgres tables, indexes, RLS policies and wedding-assets bucket setup |
| `.env.example` | Names/placeholders for public frontend Supabase configuration |
| `netlify.toml`, `vercel.json` | SPA route fallback for deep links |

## 5. Main user flows

### Create and edit an invitation

1. The landing page offers four template starting points.
2. `App.tsx` creates a draft model using `sampleInvitation()` and applies the selected template colors.
3. `Editor.tsx` updates couple details, family line, date, venue, story, hashtag, slug, event list and theme.
4. `InvitationPreview.tsx` renders the current model as a live invitation.
5. Save calls `saveInvitation()` in `src/lib/data.ts`.

### Save and publish

- With Supabase configured, `saveInvitation()` upserts into `public.invitations`.
- Without Supabase, the draft is stored in the current browser's `localStorage` under `shaadistories:v1`.
- Publish sets `published=true` and derives a URL slug if one has not been entered.
- The public URL shape is `/i/:slug`.

### Guest invitation and RSVP

1. The app checks the current path for `/i/:slug`.
2. It loads a published invitation with `getPublicInvitation()`.
3. The preview shows an RSVP action.
4. `RSVPForm.tsx` submits a response through `saveRSVP()`.
5. Owners can view responses through the dashboard's RSVP view.

### Authentication

- The sign-in UI calls Supabase `signInWithOtp()` (email magic link).
- The app listens for Supabase auth state changes and offers sign out.
- When Supabase environment values are absent, the app is in local demo mode; authentication is not available.

## 6. Data model

### Invitation

The TypeScript model in `src/types.ts` includes:

- Identity and routing: `id`, `slug`, `template`
- Couple copy: `couple_one`, `couple_two`, `family_line`, `intro`, `story`, `hashtag`
- Ceremony details: `wedding_date`, `venue`, `address`, `events`
- Design/media: `theme`, `accent`, `cover_image`, `music_url`
- State and timestamps: `published`, `created_at`

Each `EventItem` has an id, title, date, time, venue and address.

### RSVP

Each `RSVP` has an id, invitation id, guest name, attendance (`yes`, `maybe`, `no`), guest count, message and creation timestamp.

### Database

`supabase/schema.sql` defines:

- `public.invitations` with an owner UUID, unique slug, invitation fields and JSONB events.
- `public.rsvps` linked to an invitation.
- Indexes for owner, published slug and invitation response lookup.
- RLS policies for owner invitation management, public reads of published invitations, guest RSVP inserts for published invitations and owner reads of their RSVP responses.
- A public `wedding-assets` storage bucket with authenticated upload and owner-delete policies.

## 7. Configuration and deployment

Required frontend environment values:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

- Apply `supabase/schema.sql` in the Supabase SQL Editor before using cloud persistence.
- Configure Supabase Auth redirect URLs for local and deployed origins.
- Build command: `npm run build`.
- Vite output directory: `dist`.
- Netlify and Vercel rewrites send application paths to `index.html`, allowing `/i/:slug` to load the SPA.

## 8. Current limitations and architecture notes

These are implementation observations, not claims that the features are production-ready:

- LocalStorage data is browser/device-local and is not synchronized with other devices.
- Supabase is optional; cloud persistence requires a real project, schema deployment and environment configuration.
- The app currently uses view state and a pathname check rather than a dedicated routing library.
- Image and music fields are editable URLs; a complete upload/asset-management workflow is not implemented in the UI.
- The SQL file creates a storage bucket and policies, but the current UI does not upload files to it.
- The dashboard displays invitation records returned by the data layer; production account ownership and authorization should be verified end-to-end.
- Public RSVP insertion is protected by the published-invitation RLS condition, but rate limiting, CAPTCHA and abuse monitoring are not implemented here.
- No automated test suite or verified CI build is currently included in the repository.
- Payments, custom domains, email notifications, export and operational monitoring are not implemented.

## 9. Engineering principles

1. Keep invitation rendering presentational and driven by the typed invitation model.
2. Keep persistence behind `src/lib/data.ts` so local demo and cloud implementations remain replaceable.
3. Treat Supabase RLS as a required authorization boundary; never expose a service-role key in the browser.
4. Validate all public inputs on the server/database boundary, not only in React forms.
5. Keep this document aligned with shipped code; move future capabilities into TODO until implemented.
