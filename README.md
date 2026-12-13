# Family Billboard — Watcher App (installable PWA)

A kids-friendly, interconnected family watcher app for Jacqueline & Michael, merging the
Couples Library's health & food-log concepts into a family version that grows with the kids.
It installs as an app (PWA), works offline, and includes free Supabase live chat with email login (pre-configured for the family allowlist).

**Live site:** https://jacquelinedillon.github.io/family-billboard/
**Download ZIP:** https://github.com/jacquelinedillon/family-billboard/archive/refs/heads/main.zip

## Install / download

- **Android / Chrome / Edge:** open the live site and tap **Install Family Billboard**
  (in the 📲 Download section), or use the browser menu → *Install app / Add to Home screen*.
- **iPhone / iPad (Safari):** Share button → **Add to Home Screen** → Add.
- **ZIP:** download the archive above, unzip, open `index.html` (install/offline features
  need the hosted https version; everything else works from the files).

Offline support comes from `service-worker.js` (cache-first static assets,
network-first pages with cache fallback). Bump `CACHE_VERSION` there when files change
so installed apps refresh. `manifest.webmanifest` + `icons/` (192/512/maskable/apple-touch)
provide the install identity and home-screen shortcuts.

## What's inside

- **Age modes** — 🧸 Little Kids / 🌱 Growing / 🎧 Teens / 👑 Grown-ups: wording, button size
  and form complexity change with the mode (choice is remembered on the device).
- **Family Watcher dashboard** — cards summarise the food log, movement, photos, ideas,
  chat and plans, update live from the logs, and jump to each section when tapped.
- **Food log** — meals, snacks, drinks and water (one-tap water), optional photo,
  cookbook-recipe cross-links, Week / Month / Year / All-time views with totals **and an
  entries-over-time chart**. Seeded with family favourites.
- **Move, Play & Sleep** — steps, walk/play minutes and sleep hours; Week / Month / Year /
  All-time totals, sleep average, and a steps bar chart per range. No calories or weight.
- **Photos** — tap to enlarge (lightbox); add your own with instant preview. Uploads are
  resized in the browser and stored device-locally.
- **Family Cookbook** — Margherita Plus pizza, loaded shawarma bowl, tzatziki, salads of
  all sorts, classic meat sauce and breakfast plate, with search, ❤️ favourites,
  cross-links between recipes, and "We made this — log it!" food-log pre-fill.
- **Ideas wall** — pin ideas, heart-vote favourites; the top idea surfaces on the dashboard.
- **Family chat** — device-local notes wall by default (clearly labelled), or **live
  realtime chat via Supabase** with email login once a grown-up connects it (below).
- **Plans & Places** — family plans plus general-area place pins on a stylised offline
  map/list with filters (favourites, wish trips, yummy memories, photo spots).
  General town/park/region areas only — never exact addresses.
- **🪷 Lotus Studio** — theme/layout customization: Cozy, Energetic, Minimal, Witch
  Grimoire, Spider, Ocean, Sunset and Dark themes, density (compact/cozy/comfy), accent
  colour + swatches, corner radius, shuffle/reset, and an "Ask Lotus" command box
  (try *cozy dark*, *energetic workout*, *ocean compact*). Persisted on the device.

## Live chat + email login (Supabase free tier, pre-configured)

The production build ships with the family Supabase project URL, publishable key and
allowlist baked in, so family members just sign in. The manual steps below document how
that backend was provisioned and how to reproduce it. See [WHITEPAPER.md](WHITEPAPER.md)
for the full security, ethics and backend paper.

Without configuration the chat is a **device-local notes wall** and nothing leaves the
browser. A grown-up can connect a free [Supabase](https://supabase.com) project for real
realtime family chat across devices:

1. Create a free Supabase project.
2. **Authentication → Providers → Email:** keep Email enabled.
   **Authentication → URL Configuration:** set Site URL to the billboard address and add
   it under Redirect URLs (magic links / email confirmation need this).
3. In the app: Chat → *Grown-ups: connect live chat* — enter the **family email
   allowlist** (the setup SQL updates automatically), copy the SQL, and run it once in
   Supabase **SQL Editor**.
4. **Project Settings → API:** copy the Project URL and the **anon / publishable public
   key** into the app config. Config is stored only in that browser's `localStorage`.
   ⚠️ **Never paste the `service_role` / secret key** into the app — it bypasses all
   security. The app rejects keys that look like service keys.
5. Each family member signs up / signs in / uses a magic link in the app. Only
   allowlisted emails can read or post (enforced in the app *and* by row-level security).
   After everyone has an account, optionally disable new sign-ups in Supabase Auth
   settings. To change who's family: update the allowlist in the app **and** the
   `family_allowlist` table.

The Supabase JS library loads from the jsDelivr CDN; if it can't load (offline), the app
falls back to device-local notes. Live messages are the only data that ever leaves the
device, and only when connected.

### Exact SQL (replace the example emails with real family emails)

```sql
-- Family Billboard live chat — run once in Supabase SQL Editor.
-- 1) Family allowlist: ONLY these emails can read or post.
create table if not exists public.family_allowlist (
  email text primary key
);
insert into public.family_allowlist (email) values
  ('parent1@example.com'),
  ('parent2@example.com')
on conflict (email) do nothing;

-- 2) Messages table.
create table if not exists public.family_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  email text not null,
  display_name text not null default 'Family',
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);

-- 3) Row-level security: allowlisted, signed-in family only.
alter table public.family_allowlist enable row level security;
alter table public.family_messages enable row level security;

drop policy if exists "family can read messages" on public.family_messages;
create policy "family can read messages"
  on public.family_messages for select
  to authenticated
  using (exists (
    select 1 from public.family_allowlist
    where lower(email) = lower(auth.jwt() ->> 'email')
  ));

drop policy if exists "family can post own messages" on public.family_messages;
create policy "family can post own messages"
  on public.family_messages for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and lower(email) = lower(auth.jwt() ->> 'email')
    and exists (
      select 1 from public.family_allowlist
      where lower(email) = lower(auth.jwt() ->> 'email')
    )
  );
-- No update/delete policies: messages can't be edited or removed via the app.

-- 4) Realtime updates.
alter publication supabase_realtime add table public.family_messages;
```

Note: if step 4 errors because the table is already in the publication, that's fine —
realtime is already on.

## Privacy & storage

Static site — no build step, no tracking. Logs, photos, ideas, plans, places and theme
choices are saved only in that browser's `localStorage`; they do not sync or publish.
The only exception is opt-in Supabase live chat (above). Grown-ups mode includes a footer
button to clear the device's added entries (including Supabase config/session).

Family-safe by design: no sex/intimacy content, no exact addresses, no kids' private
details, no calorie/weight tracking. Chat is allowlist-only; kids should only use an
email a grown-up approved and never share passwords or magic links.

Open `index.html`, or deploy the folder to GitHub Pages / any static host.
