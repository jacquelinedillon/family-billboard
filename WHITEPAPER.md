# Family Billboard & Couples Library — Security, Ethics and Backend White Paper

**Version:** 1.0 · **Date:** 12 December 2026 · **Classification:** Public (Family Billboard) / Private-by-design (Couples Library)
**Products:** Our Family Billboard (installable PWA, GitHub Pages) · Couples Library (private Muse Space)
**Audience:** Family members, future maintainers, and anyone evaluating the safety of the downloadable end product.

> This paper describes the system as built and verified on 12 December 2026. It is a
> technical and ethical description, not legal advice. Where law is mentioned
> (e.g. PIPEDA), it is general information only.

---

## 1. Executive summary

Two sibling products share one design philosophy — *private by default, family-safe by
construction, and honest about what syncs and what does not*:

| | **Family Billboard** | **Couples Library** |
|---|---|---|
| Purpose | Kids-friendly interconnected "watcher" app that grows with children: photos, food log, movement/sleep, cookbook, ideas, chat, plans, places | Private shared library for Jacqueline & Michael: couple photos, notes, memories, plans, trips, Places map, wellbeing, food log, Kitchen Grimoire cookbook, Market Ledger |
| Distribution | Public static site + downloadable ZIP + installable PWA | Private Muse Space; **no public link**; export/replica kit for portability |
| Hosting | GitHub Pages (`jacquelinedillon.github.io/family-billboard`) | Muse hosted runtime (server-backed artifact) |
| Data at rest | Browser `localStorage` on each device; live-chat messages in Supabase | Muse artifact database (server-side, account-scoped) |
| Accounts | Optional email login (Supabase Auth) for live chat only | Jacqueline's Muse account; Michael access via shared use / replica |
| Content boundary | **No sex/intimacy, no exact addresses, no children's private details, no calorie/weight tracking** | Adult couple content permitted (incl. private intimacy movement logging); never published |
| AI | "Lotus Studio" local theme commands; no data leaves device for theming | Lotus shared memory, Ask Lotus, Lotus Studio restyling, scheduled auto-update |

The core security decision is **data minimisation by architecture**: almost everything
lives on the device or inside a private account space. The only networked, multi-device
feature in the downloadable product is allowlisted family chat, protected by
server-side row-level security (RLS) rather than by secrecy of the client.

---

## 2. Product description

### 2.1 Family Billboard (downloadable end product)

- **Age modes** — Little Kids / Growing / Teens / Grown-ups change wording, target size
  and form complexity; the choice persists on-device. The same app therefore remains
  usable as children age, without accounts for children.
- **Family Watcher dashboard** — summary cards (food, movement, photos, ideas, chat,
  next plan) computed locally from the logs; tapping a card navigates to its section.
- **Food log** — meals/snacks/drinks/water, optional photo, cookbook cross-links,
  Week/Month/Year/All-time totals and entries-over-time chart.
- **Move, Play & Sleep** — steps, walk/play minutes, sleep hours; range totals, sleep
  average, steps chart. Deliberately **no calories, weight or body metrics** for kids.
- **Photos** — seeded family photos; user-added photos are resized in-browser and stored
  device-locally; lightbox viewing.
- **Family Cookbook** — recipes with search, favourites, cross-links and
  "We made this — log it!" pre-fill into the food log.
- **Ideas wall** — pin and heart-vote ideas; top idea surfaces on the dashboard.
- **Family chat** — device-local notes wall by default; **live realtime chat** with
  email login when signed in with an allowlisted address (Section 5).
- **Plans & Places** — family plans; general-area place pins (town/park/region) on a
  stylised offline map/list. Coordinates are rounded; exact addresses are prohibited
  by UI copy and convention.
- **Lotus Studio** — eight themes (Cozy, Energetic, Minimal, Witch Grimoire, Spider,
  Ocean, Sunset, Dark), density, accent, corner radius, shuffle/reset, and a local
  "Ask Lotus" command box (e.g. *cozy dark*, *energetic workout*). Purely local.
- **Downloadable / installable** — PWA manifest + service worker (offline after first
  load), install prompts/instructions per platform, and a ZIP of the source from GitHub.

### 2.2 Couples Library (private sibling)

A private, server-backed Muse Space containing: Us photo feed (9 couple photos,
metadata-stripped), Notes wall, Lotus shared memory + Ask Lotus, Planner, Trips,
**Places** (one map encompassing food pins, photo places, trip wishes, plans and saved
places, with filters and "Needs a place" for unlocated items), Wellbeing (steps/sleep/
distance/flights/energy charts, Week→All-time, Queen vs King), spider-themed Food tab
(meals/snacks/drinks/water, calories needed vs counted for adults, macros, geo map,
tap-to-enlarge), Kitchen Grimoire cookbook (pizza rotation, shawarma, tzatziki, salads,
meat sauces; every cross-reference a link), Market Ledger ingredient price tracker
(checked Mondays, estimates marked until verified), Lotus Studio theming, and a
Download & Sync panel (JSON/CSV export, import, install steps, email-login sync guide).
Daily auto-update draws on connected Apple Health, Google Calendar, Google Photos and
summarised Instagram highlights only — never bulk message copying.

**Boundary rule:** Couples Library data is never published to GitHub Pages or any public
link. The Family Billboard is a separate, sanitised derivative — health/food *concepts*
were merged, private couple data was not.

---

## 3. Architecture

### 3.1 System diagram

```mermaid
flowchart TB
  subgraph Device["Family device (browser / installed PWA)"]
    UI["Family Billboard UI<br/>index.html · styles.css · script.js"]
    LS[("localStorage<br/>logs · photos · ideas · plans<br/>places · theme · age mode")]
    SW["Service worker<br/>offline cache (versioned)"]
    UI <--> LS
    SW --- UI
  end
  GH["GitHub Pages (static hosting, HTTPS)<br/>jacquelinedillon/family-billboard"]
  subgraph SB["Supabase project: family-billboard (ca-central-1, free tier)"]
    AUTH["Supabase Auth<br/>email/password + magic link"]
    DB[("Postgres<br/>family_allowlist · family_messages<br/>Row-Level Security")]
    RT["Realtime<br/>postgres_changes"]
    AUTH --- DB
    DB --- RT
  end
  GH -->|"first load / updates"| UI
  UI -->|"only if signed in:<br/>chat read/post + realtime"| SB
  CDN["jsDelivr CDN<br/>@supabase/supabase-js@2"] --> UI
```

```text
Couples Library (separate trust domain)
┌──────────────┐   private Space    ┌────────────────────────────┐
│ Jacqueline / │ ─────────────────▶ │ Muse artifact runtime      │
│ Michael      │   (no public URL)  │ UI + server actions + DB   │
└──────────────┘                    │ photos·food·health·places  │
                                    └─────────────▲──────────────┘
        scheduled auto-update (daily) ────────────┘
        Apple Health · Google Calendar · Google Photos · IG summaries
```

### 3.2 Components

| Layer | Technology | Notes |
|---|---|---|
| Front end | Hand-written HTML/CSS/JS, no build step, no framework | Auditable source; ZIP download is the product |
| Offline | Service worker, cache-first assets, network-first navigations | `CACHE_VERSION` bumped on release (currently `family-billboard-v4`) |
| Install | Web App Manifest (192/512/maskable/apple-touch icons, shortcuts) | `en-CA`, standalone display |
| Hosting | GitHub Pages over HTTPS | Public read; write access limited to repo collaborators |
| Auth | Supabase Auth (email/password, magic link) | Only needed for live chat |
| Database | Supabase Postgres, Canada (Central) `ca-central-1` | Two tables; RLS on both |
| Realtime | Supabase Realtime (`postgres_changes` INSERT) | Dedupe on client |
| Client SDK | `@supabase/supabase-js@2` via jsDelivr CDN | Graceful fallback to local notes if unreachable |
| Couples backend | Muse fullstack artifact (actions + DB) | Private; export/import for portability |

### 3.3 Data flows

1. **First load:** browser fetches static files from GitHub Pages; service worker
   precaches page, CSS/JS, manifest, icons and seeded photos.
2. **Everyday use:** all logs/photos/ideas/plans/places/theme writes go to
   `localStorage` only. Nothing is transmitted. Dashboard recomputes locally.
3. **Live chat (opt-in by signing in):** Supabase Auth issues a JWT; client queries
   `family_messages` (latest 200) and subscribes to realtime INSERTs; posting inserts
   one row. RLS decides visibility server-side (Section 5.2).
4. **Offline:** app shell and local data work offline; live chat degrades to the
   device-local notes wall, clearly labelled.
5. **Couples sync:** scheduled agent runs read connected sources and write through
   declared artifact actions; exports are user-initiated files.

### 3.4 Data inventory (Family Billboard)

| Data | Where stored | Leaves device? | Retention |
|---|---|---|---|
| Food/movement/sleep entries | `localStorage` | No | Until user clears device data |
| Added photos (resized) | `localStorage` (data URL) | No | Same |
| Ideas, plans, places, theme, age mode | `localStorage` | No | Same |
| Local chat notes | `localStorage` | No | Same |
| Live chat messages | Supabase Postgres (ca-central-1) | Yes — allowlisted family only | Until deleted by project owner in Supabase |
| Account email + password hash | Supabase Auth | Yes | Until account deleted |
| Seeded photos/recipes | Static files in repo | Public by design | Repo history |

No analytics, advertising, tracking pixels or third-party fonts are used. The only
third-party runtime requests are GitHub Pages (hosting), jsDelivr (Supabase SDK) and
Supabase itself (auth/chat), plus user-initiated "open in maps" links.

---

## 4. Backend design

### 4.1 Why a static-first backend

The downloadable product must work from a ZIP, offline, and on a child's tablet without
an account. A static PWA with device-local storage satisfies this and removes whole
classes of risk (no server to breach for logs/photos, no sync conflicts, no operating
cost). A backend is introduced only where multi-device behaviour is the point — chat —
and then the smallest possible backend: one auth service, two tables, two policies.

### 4.2 Supabase project (as provisioned, 12 Dec 2026)

- Project **`family-billboard`**, free tier, region **Canada (Central) `ca-central-1`**,
  organisation owned via Jacqueline's GitHub identity.
- Project URL and **publishable (anon) key are baked into the client** for one-tap
  simplicity. This is safe by design: the publishable key identifies the project, it
  does not authorise data access — RLS does. It is not a secret and may be public.
- The **`service_role`/secret key is never shipped, pasted or stored in the app**; the
  config UI actively rejects keys that look like service keys (prefix and JWT
  role-claim checks). The database password was generated by Supabase and is not
  recorded in the repo; reset it in project settings if direct DB access is needed.
- Schema (run once via SQL editor; full text in `README.md`):

```sql
create table public.family_allowlist (email text primary key);
-- seeded with the two family emails (Jacqueline, Michael)
create table public.family_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null default 'Family',
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
alter table public.family_allowlist enable row level security;
alter table public.family_messages  enable row level security;
-- SELECT: authenticated AND email on allowlist
-- INSERT: authenticated AND user_id = auth.uid()
--         AND email matches JWT AND email on allowlist
-- No UPDATE/DELETE policies: messages are immutable via the API.
alter publication supabase_realtime add table public.family_messages;
```

### 4.3 Couples Library backend

Server-backed Muse artifact: declared actions (e.g. `addfoodentry`, `updatefoodentry`,
`additem`, `addphoto`, `savehealthdays`, `savepricecheck`, `setUiPreferences`,
`askLotus`, `refreshlibrary`) validate input server-side; data rows cover items,
photos, food entries, health days, price checks, UI preferences and sync state.
Scheduled jobs perform daily auto-update and Monday price checks. Portability is via
JSON export (photos embedded), CSV exports, dedupe-safe import, and a replica kit —
not via public hosting, because the data is private.

### 4.4 Deployment & release process

1. Edit source in `~/workspace/family-billboard`, validate (`node --check` on JS/SW,
   manifest JSON parse, ID/anchor/asset checks), commit to git.
2. Bump `CACHE_VERSION` in `service-worker.js` whenever shipped files change.
3. Upload changed files to `jacquelinedillon/family-billboard` (`main`), GitHub Pages
   serves from branch root; verify the live URL (hard-refresh past cache).
4. ZIP download is GitHub's archive of `main` — always matches the live site.

---

## 5. Security model

### 5.1 Principles

- **Least data, least privilege, least surprise.** Default state transmits nothing.
- **Server-side enforcement.** Client checks (allowlist gate, key-format rejection) are
  usability; Postgres RLS is the security boundary.
- **No secrets in the client.** Only the publishable key ships. Passwords go to
  Supabase Auth over TLS; the app never stores them.
- **Safe rendering.** User input is rendered via `textContent`, not `innerHTML`
  (the few `innerHTML` uses are fixed status strings with no user data), preventing
  stored XSS through chat/ideas/logs.
- **Transport security.** HTTPS everywhere (GitHub Pages, Supabase, CDN).

### 5.2 Authentication & authorisation

- Email/password or magic-link sign-in via Supabase Auth; session restored via
  `onAuthStateChange`; sign-out clears the session.
- Authorisation is **allowlist-based**: only listed family emails can read or post,
  enforced identically in the UI and in RLS policies keyed on the JWT email claim.
- Insert policy additionally binds `user_id = auth.uid()` and the row email to the JWT,
  preventing impersonation of another family member.
- No update/delete policies exist, so messages cannot be edited or erased through the
  API (moderation/deletion is a project-owner action in the Supabase dashboard).
- Recommended hardening once family accounts exist: disable new sign-ups in Supabase
  Auth settings; keep the allowlist to grown-up-approved emails; children use only an
  email a grown-up controls.

### 5.3 Threat model

| Threat | Mitigation | Residual risk |
|---|---|---|
| Stranger finds public site | No private data on site; chat requires allowlisted login; logs are per-device | Seeded family photos are public by design — only publish photos the family accepts being public |
| Attacker extracts publishable key | Key is public by design; RLS denies non-allowlisted access | Abuse limited to auth endpoint rate limits; monitor Supabase usage |
| Credential stuffing / weak password | Supabase Auth hashing + magic-link option; allowlist limits blast radius | Encourage strong unique passwords; grown-ups own accounts |
| Malicious message content (XSS) | `textContent` rendering; 500-char DB check; 240-char UI limit | Links in messages are plain text; family guidance: don't share passwords/codes |
| Lost/stolen device | Local data is only that device's logs; live chat needs login; clear-data button in Grown-ups mode | `localStorage` is not encrypted; device lock screen is the control |
| Repo compromise | GitHub account security (2FA recommended); Pages serves `main` | A compromised repo could ship malicious JS — protect the GitHub account like a bank login |
| CDN compromise (jsDelivr) | SDK only used for chat; app falls back local | Consider pinning/SRI or self-hosting SDK in a future release |
| Supabase outage / free-tier pause | App remains fully usable offline/local; chat degrades gracefully | Free projects may pause after inactivity; owner can restore in dashboard |
| Location disclosure | General-area pins only, rounded coordinates, no exact addresses, photo EXIF stripped before publishing seeded images | Users must not type home addresses into places/plans |
| Child safety | No stranger contact surface; allowlist-only chat; no public profiles/comments | Supervision still required; chat is family-only, not a kids' social network |

### 5.4 What is *not* claimed

- Live chat is **not end-to-end encrypted**; Supabase (and the project owner) can
  technically read messages. Sensitive conversations belong in an encrypted messenger.
- The Couples Library is private but **not end-to-end encrypted** either; it relies on
  Muse account security.
- `localStorage` data has no backup unless the user exports (Couples) or keeps the
  device; clearing browser data erases Family Billboard logs on that device.

---

## 6. Privacy & ethics

### 6.1 Children first

- The family product contains **no sex/intimacy content, no dating/social discovery,
  no public commenting, and no advertising or engagement-maximising mechanics**
  (no streak-shaming; encouragement copy is gentle).
- **No calorie, weight or body-image tracking for children.** Movement/sleep are framed
  as play and rest. (Adult calorie targets exist only in the private Couples Library.)
- Children are not required to have accounts. Age modes adapt complexity without
  collecting a child's name, birthdate or identifiers.
- Chat participation requires a grown-up-approved, allowlisted email. Guidance in-app:
  never share passwords or magic links.

### 6.2 Consent & family governance

- Seeded photos are of the adult couple; children's photos/names/private details are
  excluded from the public product unless a guardian explicitly chooses otherwise,
  understanding GitHub Pages is public.
- Adding a person to chat = adding their email to the allowlist (app + table) — a
  deliberate grown-up decision, reversible the same way.
- Health/food logging is opt-in per entry; missing data is shown as missing, never
  fabricated or treated as zero. Imported meal/health history carries no invented
  calories, locations or sleep.

### 6.3 Location ethics

- Family places are **general areas** (town/park/region), coordinates rounded, with
  explicit "never a home address" guidance.
- Couples Places pins derive only from real photo geotags or user-entered places;
  unlocated items are labelled "Needs a place" rather than guessed. Trip-wish pins are
  labelled approximate.
- Published images have EXIF/GPS stripped. Precise geotags stay in the private library.

### 6.4 Health-data ethics

- Steps/sleep/food are wellbeing aids, not medical records; no diagnosis, no
  weight-loss pressure, no sharing with insurers/employers/advertisers.
- Michael's and Jacqueline's health data are shown to each other in the Couples
  Library by their explicit choice; the family product shows only gentle aggregates
  entered on that device.

### 6.5 AI (Lotus) boundaries

- Lotus Studio theming and Ask-Lotus restyle commands run locally / within the private
  Space; they do not send family data to third parties.
- Auto-update uses **summarised highlights**, never bulk-copying private message
  history or media; disappearing/view-once content is never mirrored.
- Lotus must not invent prices, locations, calories, sleep or steps; estimates are
  labelled until verified (e.g. Market Ledger).
- AI changes to layout are reversible (Apply/Discard/Reset) and user-visible.

### 6.6 Retention, deletion, portability

- **Family local data:** delete via "Clear this device's added entries" (also removes
  Supabase config/session on that device) or browser site-data controls.
- **Live chat:** owner deletes rows/accounts in Supabase; deleting a user cascades
  their messages (`on delete cascade`).
- **Couples data:** JSON/CSV export at any time; import is dedupe-safe; replica kit
  allows rebuilding in another account. Deleting the Space deletes its database.
- **Repo history:** anything committed to the public repo should be treated as
  permanent; never commit secrets or private photos.

### 6.7 Regulatory notes (general information, not legal advice)

- The family is in Ontario, Canada. **PIPEDA** generally governs commercial handling
  of personal information; a purely personal/family activity is typically outside its
  scope, but if the product were ever offered commercially, privacy obligations
  (consent, safeguards, breach reporting, access/correction) would need formal review.
- Canada's **CASL** (anti-spam) is not engaged: no marketing email is sent; auth emails
  are transactional via Supabase.
- Children's privacy expectations (e.g. age-appropriate design, guardian consent) are
  addressed by design choices in §6.1 rather than by collecting children's data.
- Data residency: chat data is stored in Canada (ca-central-1); GitHub Pages and
  jsDelivr are global CDNs serving only public static files/SDK.

---

## 7. Operations

| Task | How | Cadence |
|---|---|---|
| Publish update | Commit → bump SW cache → upload to `main` → verify live URL | Per release |
| Add/remove family chat member | Edit allowlist in app config **and** `family_allowlist` table | As needed |
| Moderate/delete message | Supabase dashboard (Table Editor) as owner | As needed |
| Check backend health | Supabase dashboard (project status, usage, auth logs) | Monthly |
| Restore paused free project | Supabase dashboard → Restore | If chat stops connecting |
| Rotate publishable key | Supabase Settings → API Keys → update `DEFAULT_SB_CONFIG`, redeploy | If ever needed |
| Couples auto-update | Scheduled agent (daily) + Refresh button | Daily |
| Price tracker | Scheduled Monday check; verified prices only | Weekly |

**Incident playbook:** if chat misbehaves, remove emails from `family_allowlist`
(instantly revokes read/post via RLS), disable sign-ups, and rotate keys if a secret
was ever exposed. If the repo is compromised, revert `main` to a known-good commit and
secure the GitHub account (password + 2FA + session revocation).

---

## 8. Limitations & known risks

1. **No cross-device sync** for Family logs/photos (by design); each device has its
   own copy. Live chat is the only synced surface.
2. **`localStorage` fragility:** browser data clearing, private-browsing eviction, or
   quota limits (photos) can lose local entries. Export/backup for the family product
   is a roadmap item.
3. **Public seeded content:** anything in the repo (photos, names Jacqueline & Michael)
   is world-readable. Review before adding media.
4. **Free-tier dependency:** Supabase/GitHub Pages free tiers can pause, rate-limit or
   change terms; the app degrades to local-only rather than failing.
5. **CDN trust:** Supabase SDK loads from jsDelivr without SRI pinning today.
6. **No E2E encryption** for chat or Couples Library (§5.4).
7. **Single-owner administration:** Supabase and GitHub are under Jacqueline's
   identities; succession/backup-admin arrangements are a family decision.
8. **Accessibility:** semantic HTML, aria labels/live regions, alt text and large
   Little-Kids targets are in place; a formal WCAG audit has not been performed.

## 9. Roadmap

- Self-host or SRI-pin the Supabase SDK; add a Content-Security-Policy meta where
  compatible with GitHub Pages.
- Family data export/import (JSON) mirroring the Couples panel; optional encrypted
  backup file.
- Optional Supabase sync for plans/ideas (allowlisted, RLS) if the family wants it —
  with the same ethics review as chat.
- Disable public sign-ups once all family accounts exist; add a second project admin.
- Formal accessibility pass (WCAG 2.2 AA) and a kids'-usability review per age mode.
- Couples: partner invite by email when Muse Space sharing supports it; health
  backfill completion; verified Monday price data replacing estimates.

## 10. Conclusion

The downloadable Family Billboard achieves an unusual combination: a genuinely useful,
growing-with-the-kids family app with **almost no attack surface** — static files,
device-local data, and one small, allowlisted, RLS-protected chat backend in Canada.
Its private sibling, the Couples Library, keeps adult couple data, precise geotags and
health history out of public infrastructure entirely. The ethical commitments —
children's safety, no body-metric pressure, location generalisation, consent-based
sharing, honest AI boundaries, and no invented data — are enforced as much by
architecture as by policy, which is exactly where they belong.

---

*Companion documents: `README.md` (install, features, exact SQL), `manifest.webmanifest`,
`service-worker.js`. Live product: https://jacquelinedillon.github.io/family-billboard/*
