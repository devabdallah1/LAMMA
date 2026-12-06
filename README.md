# LAMMA – Social Activity Platform

Turn shared interests into real plans. Built with **React 18 + Vite** on the frontend, powered by **Supabase** (Authentication, PostgreSQL Database & Realtime) on the backend, and deployed globally via **Cloudflare Pages**.

## Tech Stack
- **Frontend:** React 18, Vite, Leaflet (Interactive Maps), Recharts (Analytics), Web Speech API
- **Backend & Database:** Supabase (Auth, PostgreSQL, Row Level Security)
- **Hosting & CDN:** Cloudflare Pages

## Local Setup & Build
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

> **Note:** Make sure to configure your `.env` file with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` before running the project locally.

## Accounts
Sign in on the login page with your **username or email** and password (handled securely via **Supabase Auth**; nothing is pre-filled and there is no one-click login).

| Name | Role | Username | Email | Password |
|---|---|---|---|---|
| Abdallah Ahmed | Admin Panel | `abdallah_admin` | abdallah@lamma.app | `Abdallah@2026` |
| Medrona Hanna | Member & Organizer | `medrona_h` | medrona@lamma.app | `Medrona@2026` |
| Yassmin Yasser | Member & Organizer | `yassmin_y` | yassmin@lamma.app | `Yassmin@2026` |
| Shahd Ahmed | Member & Organizer | `shahd_a` | shahd@lamma.app | `Shahd@2026` |
| Demiana Hany | Member & Organizer | `demiana_h` | demiana@lamma.app | `Demiana@2026` |

## Features
- **Auth & Roles:** Powered by Supabase Auth with role-based access control (guest / member / organizer / admin) and sign-up validation.
- **Discover:** Search, filters, recommendations with explanations, Leaflet map, **voice search** (EN / Egyptian Arabic).
- **Activity Details:** Join / waiting list / automatic promotion, organizer management, reviews, share, report.
- **Activity Management:** Create activity (organizer), auto-completion of past activities, group chat per activity (kept in sync with participants).
- **Messages:** Group + direct chats, unread badges, **voice dictation**.
- **Friends:** Requests, accept / decline, find people by shared interests, message friends.
- **Notifications:** Join requests, decisions, waiting-list promotion, cancellations, friend requests, reviews, unlocked badges.
- **Gamification & Profiles:** Profiles, achievements, Top 10 rankings (all-time / monthly / weekly), per-profile category chart.
- **Admin Dashboard:** Overview with charts (Recharts), users management (list of all registered users, **ban**, **timeout** for 1 hour / 24 hours / 7 days / custom, organizer role), activities (cancel / delete), categories (add / hide), moderation reports.

## Brand & Design
- **Palette (strict):** `#176B5B`, `#36A889`, `#F4F1E8`, `#F4B942`, `#252B2A` (tints are `colour-mix()` of these).
- **Logo:** Three overlapping circles = three people (or interests) coming together. «لمّة» (lamma) means a gathering.
  - Source files: `src/components/common/Logo.jsx`, `public/favicon.svg`, `public/logo.svg`, `src/assets/logo/`.

## Notes
- Voice input uses the Web Speech API (Chrome / Edge). Other browsers show a disabled mic button.
- Deployed via **Cloudflare Pages** with continuous integration from Git.
