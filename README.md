# MOM Capture

Capture and generate Minutes of Meeting from Zoom, Teams, Google Meet, and Google Chat.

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
- Minutes are stored in a database (SQLite by default) and can be edited, deleted, and exported
  as Markdown.

The app is gated behind a single shared password (set via `APP_PASSWORD`) — there's no
multi-user accounts model, so treat it as a small-team/personal tool.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in:

   | Variable | Required | Purpose |
   | --- | --- | --- |
   | `DATABASE_URL` | yes | SQLite file path by default. Point at a Postgres URL for production (see below). |
   | `APP_PASSWORD` | yes | Shared password to sign in to the app. |
   | `ANTHROPIC_API_KEY` | yes | Powers minutes generation. Get one at [console.anthropic.com](https://console.anthropic.com/settings/keys). |
   | `ANTHROPIC_MODEL` | no | Defaults to `claude-sonnet-5`. |
   | `FIREFLIES_API_KEY` | no | Only needed if you want to pull meetings from Fireflies. Get it from Fireflies → Settings → Developer Settings. Without it, the "Fireflies Meetings" page will show a clear error but manual paste still works. |

3. Create the database:

   ```bash
   npx prisma migrate deploy
   ```

4. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Switching to Postgres

Prisma is configured for SQLite out of the box. To use Postgres instead:

1. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
2. Set `DATABASE_URL` to your Postgres connection string.
3. Run `npx prisma migrate dev` to create a fresh migration against Postgres.

## Project structure

- `src/app` — pages and API routes (Next.js App Router).
- `src/lib/anthropic.ts` — Claude call that structures raw text into minutes.
- `src/lib/fireflies.ts` — Fireflies GraphQL client (list meetings, fetch transcript + summary).
- `src/lib/auth.ts` + `src/proxy.ts` — single-password auth gate (Next.js 16 renamed
  `middleware.ts` to `proxy.ts`).
- `prisma/schema.prisma` — the `MeetingMinutes` model.

## Notes / next steps

- Auth is intentionally minimal (one shared password via a signed cookie). If this needs to
  support multiple named users or roles, swap in a real auth provider (e.g. NextAuth).
- There's no live "bot joins the call" capture — that requires a paid meeting-bot service (e.g.
  Recall.ai) plus Zoom/Teams OAuth app approval, which needs credentials only you can provision.
  Fireflies already fills that role for Zoom/Teams/Google Meet; Google Chat threads (and anything
  else) go through manual paste.
- Export is Markdown today; PDF export could be added later if needed.
