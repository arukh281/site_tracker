# Site Tracker

A dead-simple, mobile-first work tracker for a construction business running
several sites at once. Track **what's done and what's left** across every floor,
flat, room, and task — data is shared live via Neon Postgres, so everyone sees
the same progress.

## How it's organised

```
Site (project)   e.g. Aadya Residency        ← 3–4 running at a time
  └─ Floor       e.g. Floor 1                 ← each new floor auto-adds 2 flats
      └─ Flat    e.g. Flat 1 (3 BHK + 3 toilet)
          └─ Room   Hall, Kitchen, Bedroom 1–3, Toilet 1–3
              └─ Task   tap to mark done / left
```

Every new flat is pre-filled with all its rooms and each room's checklist (from
the site's work-sequence sketch), so there's almost nothing to type. Tasks have
a natural order but can be ticked off in any order. You can add custom rooms or
items anywhere a site needs something extra.

## One-time setup

1. **Create a Neon database** at <https://console.neon.tech> (free tier is fine).

2. **Add your connection string.** Copy the example env file and paste your
   *pooled* connection string (the host contains `-pooler`):

   ```bash
   cp .env.local.example .env.local
   # then edit .env.local and set DATABASE_URL
   ```

3. **Create the tables:**

   ```bash
   npm run db:setup
   ```

## Run it

```bash
npm run dev
```

Open <http://localhost:3000> on your phone or browser. To use it on a phone on
the same network, run `npm run dev` and visit `http://<your-computer-ip>:3000`.

**Add to Home Screen** (Safari/Chrome → Share → Add to Home Screen) to use it
like a native app — it's a PWA.

## Deploy (so the whole team can use it)

Deploy to [Vercel](https://vercel.com): import the repo, set the `DATABASE_URL`
environment variable to the same Neon string, and deploy. Neon + Vercel need no
extra config.

## Stack

- **Next.js 16** (App Router) + **React 19** — one codebase for UI and backend
- **Neon serverless Postgres** via `@neondatabase/serverless`
- **Server Actions** for every change; pages read live data on each request
- No client-side state library and only one small client component — the app
  works even before JavaScript loads.

## Project layout

```
db/
  schema.sql          tables (project → floor → flat → room → task)
  setup.ts            `npm run db:setup` applies the schema
src/
  lib/
    db.ts             lazy Neon client
    templates.ts      room checklists from the site sketch
    queries.ts        all reads + template-based structure creation
    types.ts, progress.ts
  app/
    actions.ts        server actions (add / toggle / delete)
    page.tsx          sites list
    p/[projectId]/    a site: floors + flats
    f/[flatId]/       a flat: rooms
    r/[roomId]/       a room: the checklist
    manifest.ts       PWA manifest
  components/
    ProgressBar.tsx
    ConfirmForm.tsx   confirm-before-delete
```
