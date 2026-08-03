# MOM Capture

Capture and generate Minutes of Meeting from Zoom, Teams, Google Meet, and Google Chat. This app
also includes a **Tea Shop POS** section (`/shop`) — a separate billing tool for a small tea shop,
sharing the same login and deployment. See [Tea Shop POS](#tea-shop-pos) below.

## How it works

- **Fireflies meetings** — if you use [Fireflies.ai](https://fireflies.ai) as a notetaker bot on
  your Zoom / Teams / Google Meet calls, this app can pull its transcripts and summaries and turn
  them into structured minutes. Fireflies handles joining the call and transcribing; this app just
  reads that data via the Fireflies GraphQL API.
- **Manual paste** — for anything else (a Google Chat thread, a transcript exported from
  elsewhere, notes someone typed up), paste the raw text in on the "New MOM" page.
- Either way, the raw text is sent to Claude (Anthropic API) with a structured-output tool call
  that extracts: title, attendees, summary, discussion points, decisions, and action items
  (task / owner / due date).
- Minutes are stored in Postgres and can be edited, deleted, and exported as Markdown.

The app is gated behind a single shared password (set via `APP_PASSWORD`) — there's no
multi-user accounts model, so treat it as a small-team/personal tool.

The database is Postgres (via a Prisma driver adapter — Prisma 7 requires one, there's no more
implicit built-in query engine). Any Postgres works; the deployment guide below uses
[Neon](https://neon.tech), which pairs naturally with Vercel and has a free tier.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in:

   | Variable | Required | Purpose |
   | --- | --- | --- |
   | `DATABASE_URL` | yes | Postgres connection string. Local example: `postgresql://postgres:postgres@localhost:5432/mom_dev`. |
   | `APP_PASSWORD` | yes | Shared password to sign in to the app. |
   | `ANTHROPIC_API_KEY` | yes | Powers minutes generation. Get one at [console.anthropic.com](https://console.anthropic.com/settings/keys). |
   | `ANTHROPIC_MODEL` | no | Defaults to `claude-sonnet-5`. |
   | `FIREFLIES_API_KEY` | no | Only needed if you want to pull meetings from Fireflies. Get it from Fireflies → Settings → Developer Settings. Without it, the "Fireflies Meetings" page will show a clear error but manual paste still works. |

3. Point `DATABASE_URL` at any Postgres instance you have (local install, Docker, or a free Neon
   branch — see deployment steps below) and apply the schema:

   ```bash
   npx prisma migrate deploy
   ```

4. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Deploying to Vercel + Neon

This is the recommended path — Vercel for hosting (serverless, so its filesystem is ephemeral,
which is why this app uses Postgres rather than a local SQLite file), Neon for a free managed
Postgres database.

1. **Create the database.**
   - Go to [neon.tech](https://neon.tech), sign up, and create a new project.
   - On the project dashboard, copy the **pooled** connection string (Neon shows both a direct and
     a `-pooler` variant — use the pooled one; it handles the many short-lived connections
     serverless functions open much better than a direct connection would).

2. **Apply the schema to that database**, from your machine, once:

   ```bash
   DATABASE_URL="<paste the Neon pooled connection string>" npx prisma migrate deploy
   ```

   Re-run this any time `prisma/schema.prisma` changes and you've committed a new migration.

3. **Push this repo to GitHub** if it isn't already (it's on the `claude/mom-capture-webapp-flig7v`
   branch in this repo).

4. **Import the project on Vercel.**
   - Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repo.
   - Vercel auto-detects Next.js; no build command changes are needed (`prisma generate` already
     runs automatically via the `postinstall` script).

5. **Set environment variables** in the Vercel project settings (Settings → Environment Variables),
   for both Production and Preview:
   - `DATABASE_URL` — the same Neon pooled connection string from step 1.
   - `APP_PASSWORD` — pick a real password (don't reuse the local dev one).
   - `ANTHROPIC_API_KEY` — your Anthropic API key.
   - `FIREFLIES_API_KEY` — optional, if you want the Fireflies meetings picker to work.

6. **Deploy.** Vercel will build and deploy automatically. Once it's live, visit the URL, sign in
   with `APP_PASSWORD`, and confirm you can create a MOM.

7. **Schema changes later on:** edit `prisma/schema.prisma`, run
   `npx prisma migrate dev --name <description>` locally against a dev database to generate the
   migration file, commit it, then run `DATABASE_URL="<neon url>" npx prisma migrate deploy`
   against production before (or right after) the next Vercel deploy picks up the code change.
   Vercel does not run migrations for you automatically — that's intentional, so a bad migration
   can't silently roll out on every preview deploy.

## Project structure

- `src/app` — pages and API routes (Next.js App Router).
- `src/lib/anthropic.ts` — Claude call that structures raw text into minutes.
- `src/lib/fireflies.ts` — Fireflies GraphQL client (list meetings, fetch transcript + summary).
- `src/lib/auth.ts` + `src/proxy.ts` — single-password auth gate (Next.js 16 renamed
  `middleware.ts` to `proxy.ts`).
- `src/lib/db.ts` — Prisma client, wired to Postgres via `@prisma/adapter-pg`.
- `prisma/schema.prisma` — the `MeetingMinutes` model (MOM Capture) and the `Product` / `Order` /
  `OrderItem` models (Tea Shop POS).

## Tea Shop POS

A small billing tool for a tea shop, at `/shop`, gated behind the same `APP_PASSWORD` login as the
rest of the app.

- **`/shop`** — dashboard with today's revenue, bill count, and items sold.
- **`/shop/pos`** — tap menu items (Tea, Coffee, Ginger Tea, Cardamom Tea, Black Tea, Black
  Coffee, Puffs, Bajji, Bonda, Veg Roll, Egg Roll, or any items added later) to build a cart, then
  "Generate Bill".
- **`/shop/bills`** and **`/shop/bills/[id]`** — bill history and a printable receipt (browser
  print dialog).
- **`/shop/reports`** — daily and monthly sales: total revenue, bill count, items sold, and a
  per-item breakdown.
- **`/shop/products`** — add new menu items, edit prices inline, deactivate items no longer sold
  (past bills keep their original item name/price, so deactivating is safe).

Data model: `Product` (menu item + price), `Order` (one bill, with an auto-incrementing
`billNumber`), `OrderItem` (line items, snapshotting the product name/price at time of sale so
later price changes don't rewrite history). Prices are stored as whole rupees.

After the first `prisma migrate deploy`, seed the default menu once:

```bash
npx prisma db seed
```

It's safe to re-run — it skips items that already exist by name. New items can also be added
directly from `/shop/products`.

### Using it on a phone (PWA)

`/shop` is built as an installable PWA, separate from the rest of the app:

- On Android/Chrome, a banner offers a one-tap **Install** button (via `beforeinstallprompt`).
- On iOS Safari (no install API), the banner explains: tap Share → "Add to Home Screen".
- Once installed it opens full-screen from the home screen icon, no browser chrome.
- The UI itself is tuned for a phone and a non-technical owner: large tap targets on the POS
  screen, a bottom tab bar (New Bill / Bills / Reports / Menu) instead of a cramped top nav on
  small screens, and the same one-tap "Generate Bill" flow works the same on mobile and desktop.
- A small service worker (`public/sw.js`) caches static assets and shows an offline page if the
  connection drops entirely. It does **not** queue bills offline — creating a bill still needs a
  live connection to the database, since that's where the daily/monthly totals come from.

### Standalone single-file version

[`standalone/index.html`](./standalone/index.html) is a separate, self-contained copy of the Tea
Shop app — one HTML file, no build step, no server, no database. Open it directly in any browser
(double-click it, or host it anywhere as a static file) and it works immediately.

Trade-offs versus `/shop` above:

- Data (menu, bills, sales history) is stored in that browser's `localStorage`, **per
  device/browser** — nothing syncs between a phone and a desktop, and clearing browser data
  erases it. There's no login, since anyone with the file has the same access a browser profile
  would.
- Everything else — billing, printable receipts, daily/monthly reports, editable menu/prices — is
  the same feature set and the same mobile-first UI (bottom tab bar, large tap targets).
- Best fit for a single till/tablet that always stays at the counter. If bills need to be visible
  across multiple devices or you want a shared login, use the Next.js `/shop` app instead.

## Notes / next steps

- Auth is intentionally minimal (one shared password via a signed cookie). If this needs to
  support multiple named users or roles, swap in a real auth provider (e.g. NextAuth).
- There's no live "bot joins the call" capture — that requires a paid meeting-bot service (e.g.
  Recall.ai) plus Zoom/Teams OAuth app approval, which needs credentials only you can provision.
  Fireflies already fills that role for Zoom/Teams/Google Meet; Google Chat threads (and anything
  else) go through manual paste.
- Export is Markdown today; PDF export could be added later if needed.
