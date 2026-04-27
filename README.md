# MercNet

MercNet is a standalone Torn mercenary marketplace starter built with **Next.js 16**, **TypeScript**, **SQLite**, **Tailwind CSS**, and the **App Router**.

It is designed for safe, manual coordination only. It does **not** automate attacks, gameplay actions, scraping, or abuse Torn. It only displays opt-in mercenary listings, availability, services, prices, reviews, reports, and contact information.

## Features

- Premium dark cyber/economy/mercenary UI
- Mobile-first responsive layout
- Home page with marketplace stats
- Merc Board with search and filters
- Merc Profile pages with badges, reviews, contact, and report form
- Post Contract page with manual request form
- Admin page for contract status, reports, and pending merc approval
- SQLite schema for `mercs`, `contracts`, `reviews`, and `reports`
- Seed data with fake demo mercs
- Placeholder Torn API service file for future safe integrations

## Stack

- Next.js 16
- TypeScript
- SQLite via `better-sqlite3`
- Tailwind CSS v4
- App Router

## Install

```bash
npm install
cp .env.example .env
npm run init-db
npm run dev
```

Open:

```bash
http://localhost:3000
```

## Admin

Default local demo admin code:

```bash
mercnet-admin
```

For real deployment, set this in `.env`:

```bash
ADMIN_CODE=your-strong-admin-code
```



The admin login is stored in a secure HTTP-only cookie for 8 hours. If you copied `.env.example`, the default code is already `mercnet-admin`. If you change `ADMIN_CODE`, restart the dev server before trying the new code.

Then open:

```bash
http://localhost:3000/admin
```

## Useful commands

```bash
npm run dev       # development server
npm run build     # production build
npm run start     # start production server
npm run init-db   # create SQLite schema and seed demo data
npm run seed      # alias for init-db
```

## Database

Default database path:

```bash
./data/mercnet.sqlite
```

Override it with:

```bash
DATABASE_PATH=/absolute/path/to/mercnet.sqlite
```

## Tables

### mercs

Core fields:

- `torn_id`
- `name`
- `faction_name`
- `level`
- `discord`
- `status`
- `price_per_hit`
- `specialties`
- `timezone`
- `verified`
- `reputation_score`
- `last_action`
- `profile_note`

Extra moderation field:

- `approved`

### contracts

- `client_name`
- `client_contact`
- `target_id`
- `service_type`
- `budget`
- `urgency`
- `notes`
- `status`

### reviews

- `merc_id`
- `reviewer_name`
- `rating`
- `comment`

### reports

- `merc_id`
- `reporter_name`
- `reason`
- `details`
- `status`

## Torn API placeholder

Future safe Torn API work belongs in:

```bash
src/lib/torn-api.ts
```

Keep future integrations manual, opt-in, rate-limited, and compliant. Good future uses could include public profile verification or voluntary proof flows. Do not add automation for attacks, scraping, gameplay actions, or abusive workflows.

## Project structure

```bash
src/app/
  page.tsx                 # Home
  mercs/page.tsx           # Merc Board
  mercs/[id]/page.tsx      # Merc Profile
  post-contract/page.tsx   # Contract form
  admin/page.tsx           # Admin moderation
src/components/            # UI components
src/lib/db.ts              # SQLite schema and queries
src/lib/actions.ts         # Server actions
src/lib/torn-api.ts        # Future Torn API placeholder
scripts/init-db.ts         # Schema + seed data
```

## Production notes

This is a working starter, not a finished production auth system. Before opening it publicly:

1. Replace demo admin code with proper authentication.
2. Add rate limiting to forms.
3. Add stricter validation and spam protection.
4. Add a real merc self-submission flow if needed.
5. Add moderation logs.
6. Review Torn rules and only use consent-based API access.

## Safety boundary

MercNet is only a directory and request board. It must not perform or automate in-game Torn actions.

## Vercel note

This starter uses SQLite because MercNet is designed as a standalone app. On Vercel, the deployment filesystem is not persistent at runtime, so the app automatically falls back to `/tmp/mercnet.sqlite` when `DATABASE_PATH` is not set. That is fine for demo/testing, but real contract submissions and admin changes can disappear on redeploy/cold start. For production on Vercel, move the database to a persistent provider such as Turso/LibSQL or Postgres.

If Vercel shows `package.json: Unexpected token`, it means the uploaded `package.json` was overwritten with TypeScript code. Replace it with the JSON file included in this ZIP and make sure your project root is the folder that contains `package.json`, not `src/lib`.

## Vercel runtime notes

This ZIP includes a safer Vercel runtime path:

- Locally, MercNet uses SQLite through `better-sqlite3` and `DATABASE_PATH=./data/mercnet.sqlite`.
- On Vercel, leave `DATABASE_PATH` unset. The app will use `/tmp/mercnet.sqlite` for demo runtime data.
- If Vercel cannot load the native SQLite binding, MercNet now falls back to seeded in-memory demo data instead of crashing the page.
- Visit `/api/health` after deployment to see whether it is running in `sqlite` mode or `memory-fallback` mode.

For a real production marketplace, move from Vercel `/tmp` SQLite to a persistent database such as Turso/LibSQL, Supabase, Neon, or a VPS-hosted SQLite file.

Optional Vercel environment variables:

```bash
ADMIN_CODE=your-private-code
AUTO_SEED=true
# Do not set DATABASE_PATH on Vercel unless it points to /tmp or a mounted writable volume.
# FORCE_MEMORY_DB=true can be used to force the demo fallback if native SQLite is failing.
```

## Netlify deploy

This package includes `netlify.toml` for Netlify's Next.js/OpenNext adapter. Netlify must run the build; do not publish the raw source folder as a plain static site.

Recommended Netlify settings:

```text
Base directory: leave empty unless this project is inside a subfolder
Build command: npm run build
Publish directory: .next
Node version: 20
Framework preset: Next.js
```

Recommended environment variables on Netlify:

```text
ADMIN_CODE=mercnet-admin
AUTO_SEED=true
FORCE_MEMORY_DB=true
```

`FORCE_MEMORY_DB=true` is recommended for the online demo because serverless filesystems are ephemeral and SQLite is not persistent on Netlify. Local development still uses SQLite through `npm run init-db`. For a real production marketplace, replace the storage layer with Turso/LibSQL, Supabase, Neon, or another persistent database.

After deploy, test:

```text
/api/health
/
/mercs
/post-contract
/admin
```

If the site shows Netlify's **Page not found**, the most common cause is the wrong publish directory. Set it to `.next`, clear cache, and redeploy.
