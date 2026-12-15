# SubSync

[![CI](https://github.com/ejames-dev/SubSync/actions/workflows/ci.yml/badge.svg)](https://github.com/ejames-dev/SubSync/actions/workflows/ci.yml)

**A local-first subscription command center for streaming, music, gaming, and media services.**

SubSync helps you track plans, billing cadence, renewal dates, and monthly spend in one place — without cloud accounts or third-party data hosting. Everything runs on your machine: a NestJS API, a Next.js dashboard, and a SQLite database bundled inside a desktop app.

**Current version:** 2.0.0 · **Platforms:** Windows portable · macOS Apple Silicon · Linux AppImage

---

## Why SubSync?

Most subscription trackers assume a hosted backend. SubSync is built for people who want full control of their data:

- **Local-only storage** — subscriptions, settings, and import history stay in a SQLite file on your device
- **No login required** — single-user desktop workflow with no external auth dependency
- **Automatic imports** — connect Gmail to pull billing emails, or paste/import receipts manually
- **Renewal awareness** — dashboard KPIs, upcoming renewals, and OS notification reminders

---

## Features

### Dashboard
- Monthly equivalent spend and spend-by-category breakdown
- Upcoming renewals list sorted by date, with per-subscription snooze
- Active subscription count and duplicate-plan detection
- Recent activity feed of subscription status changes
- Inline add/delete and quick navigation to subscription details
- Monthly renewal calendar (`/calendar`), duplicate review with merge and dismiss, and dark mode
- Budget alerts, a three-month spend forecast, and an estimated Yearly Review

### Subscription management
- Full CRUD for subscriptions (plan, amount, currency, interval, renewal date, payment method)
- Statuses for active, trial, paused, flagged for cancellation, pending cancellation, and canceled
- Weekly, monthly, quarterly, yearly, and custom-interval billing
- Automatic renewal rollover: elapsed renewal dates advance on their own and each charge is recorded
- Trial end dates with a post-trial price, tags, and a per-subscription reminder lead time
- Family plans and bundles: seats, your personal share, and a parent bundle
- `SubscriptionEvent` audit log per subscription (created, status changed, renewal, price changed, merged)
- Built-in service catalog plus your own custom services
- Grid sorting and bulk actions (pause, activate, flag for cancellation, archive, snooze, delete)

### Import & connections
- **Gmail OAuth** — read-only access to scan billing and subscription emails automatically
- **IMAP inbox sync** — pull billing emails from any IMAP mailbox
- **Manual email import** — paste billing email content or upload an `.eml` receipt file
- **CSV / JSON importer** — restore a SubSync export or migrate from a spreadsheet
- **Bank statement scanner** — detect recurring charges in a bank or card CSV, entirely on your machine
- **Review queue** — low-confidence imports wait in `/imports/review` for approval
- **Provider connect** — persist connection state for OAuth-capable and email-based providers
- Provider-specific receipt parsers for Apple, Netflix, Spotify, Amazon Prime, Disney+ / Hulu, YouTube / Google Play, Xbox / Microsoft, PlayStation, and Steam
- Scheduled Gmail sync every 6 hours when connected

### Renewal reminders
- Configurable lead time (days before renewal), with per-subscription overrides
- **Desktop / browser push notifications** delivered through the Electron shell or web client
- **Email and webhook alerts** — optional SMTP delivery and Discord, Slack, or generic JSON webhooks
- Subscribable calendar feed at `/api/calendar/renewals.ics`
- Hourly background worker queues reminders for active and trial subscriptions
- Unified notification preferences in Settings (shared by the UI and reminder worker)

### Data & backup
- CSV / JSON export of subscriptions (`/api/data/export/subscriptions`)
- One-click SQLite backup and restore from Settings
- Encrypted folder sync: passphrase-protected AES-256-GCM snapshots for Syncthing, iCloud Drive, Dropbox, or any shared folder
- Multi-currency normalization with cached exchange rates and manual offline overrides

### Desktop app
- Windows portable `.exe`, macOS `.dmg` / `.zip` for Apple Silicon, and Linux AppImage
- Unsigned today; Windows SmartScreen may warn and macOS requires right-click Open until SubSync is signed
- In-app auto-update from GitHub Releases (`electron-updater`) on Windows and Linux; macOS updates are disabled until signing
- Bundles API (`127.0.0.1:43100`) and packaged web UI (`127.0.0.1:43101`)
- Applies SQLite migrations automatically on first launch (tracked in a `_migrations` ledger)
- Native OS notification polling while the app is running; clicking a notification opens the subscription
- System tray / menu bar icon, optional "keep running in tray on close", and launch at login

---

## Quick start (desktop)

1. Download the latest build for your platform from [GitHub Releases](https://github.com/ejames-dev/SubSync/releases): `SubSync *.exe` for Windows, `SubSync *-arm64.dmg` for macOS Apple Silicon, or `SubSync-*.AppImage` for Linux.
2. Launch it. Windows users should read [docs/windows-portable-quickstart.md](docs/windows-portable-quickstart.md); macOS and Linux users should read [docs/macos-linux-desktop-quickstart.md](docs/macos-linux-desktop-quickstart.md).
3. Open **Dashboard** to review spend and renewals.
4. Open **Connections** to link Gmail or import billing emails.
5. Open **Settings** to set reminder lead time and enable desktop notifications.

---

## Developer setup

### Prerequisites
- Node.js 22+ (the desktop migration tests use the built-in `node:sqlite` module)
- npm 10+

### Install and run

```bash
git clone https://github.com/ejames-dev/SubSync.git
cd SubSync
npm install
```

Copy environment variables and initialize the database:

```bash
cp .env.example .env
cp .env apps/api/.env
npm run prisma:migrate --workspace api
npm run prisma:generate --workspace api
npm run prisma:seed --workspace api
```

Start the API and web UI (in separate terminals):

```bash
npm run dev:api    # http://127.0.0.1:43100/api
npm run dev:web    # http://127.0.0.1:3000
```

Open `http://127.0.0.1:3000/dashboard` for local web development. The packaged desktop app still uses `127.0.0.1:43101` for its bundled web server.

Or launch the full Electron shell:

```bash
npm run build:desktop
npm run dev:desktop
```

### Gmail OAuth (optional, for billing import)

Gmail integration requires Google Cloud OAuth credentials. Configure:

```env
GOOGLE_OAUTH_CLIENT_ID="your-client-id"
GOOGLE_OAUTH_CLIENT_SECRET="your-client-secret"
GOOGLE_OAUTH_REDIRECT_URI="http://127.0.0.1:43100/api/gmail/callback"
```

Authorized redirect URI in Google Console must match `GOOGLE_OAUTH_REDIRECT_URI`.

---

## Project structure

```
SubSync/
├── apps/
│   ├── api/          # NestJS 11 REST API (Prisma + SQLite)
│   └── web/          # Next.js 16 App Router UI
├── desktop/
│   ├── main.cjs      # Electron entry — starts API, web, notifications
│   └── prepare-dist.mjs
├── packages/
│   └── types/        # Shared TypeScript contracts (@subscription-tracker/types)
└── docs/             # Architecture, roadmap, release notes
```

---

## API overview

All routes are prefixed with `/api`.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/services` | Streaming service catalog |
| `GET` | `/subscriptions` | List subscriptions |
| `POST` | `/subscriptions` | Create subscription |
| `PATCH` | `/subscriptions/:id` | Update subscription |
| `DELETE` | `/subscriptions/:id` | Delete subscription |
| `POST` | `/subscriptions/:id/snooze` | Snooze an upcoming renewal |
| `GET` | `/subscriptions/:id/events` | Subscription event timeline |
| `GET` | `/subscriptions/events/recent` | Recent status changes |
| `GET` | `/dashboard/summary` | Dashboard KPIs and breakdowns |
| `GET` | `/integrations` | List provider connections |
| `POST` | `/integrations/:provider/connect` | Connect or save a provider |
| `DELETE` | `/integrations/:provider` | Disconnect a provider |
| `POST` | `/ingest/email` | Import subscription from billing email content |
| `GET` | `/data/export/subscriptions` | Export subscriptions (`?format=json\|csv`) |
| `GET` | `/data/backups` | List SQLite backups |
| `POST` | `/data/backup` | Create a SQLite backup |
| `GET` | `/data/backup/:fileName` | Download a backup file |
| `POST` | `/data/restore` | Restore from an uploaded backup |
| `POST` | `/data/restore/:fileName` | Restore from an existing backup |
| `GET` | `/settings` | Reminder preferences and email alias |
| `PUT` | `/settings` | Update reminder preferences |
| `GET` | `/notifications/preferences` | Notification preferences (unified with settings) |
| `PUT` | `/notifications/preferences` | Update notification preferences |
| `GET` | `/notifications/pending` | Undelivered push notifications |
| `POST` | `/notifications/claim` | Atomically claim pending notifications for delivery |
| `POST` | `/notifications/:id/ack` | Mark notification as delivered |
| `GET` | `/gmail/status` | Gmail connection status *(v1.1)* |
| `GET` | `/gmail/auth-url` | Start Gmail OAuth *(v1.1)* |
| `GET` | `/gmail/callback` | Gmail OAuth redirect handler *(v1.1)* |
| `POST` | `/gmail/sync` | Sync billing emails from Gmail *(v1.1)* |
| `POST` | `/gmail/disconnect` | Disconnect Gmail *(v1.1)* |
| `POST` | `/services` | Create a custom service *(v2.0)* |
| `PATCH` | `/services/:id` | Update a custom service *(v2.0)* |
| `POST` | `/subscriptions/bulk` | Apply a bulk action to several subscriptions *(v2.0)* |
| `POST` | `/subscriptions/duplicates/merge` | Merge duplicate subscriptions *(v2.0)* |
| `POST` | `/subscriptions/duplicates/:serviceId/dismiss` | Dismiss a duplicate group *(v2.0)* |
| `GET` | `/insights/yearly-review` | Estimated yearly spend review |
| `GET` | `/email-receipts` | Imported receipts and the review queue |
| `POST` | `/email-receipts/:receiptId/items/:itemId/approve` | Approve a reviewed import |
| `POST` | `/email-receipts/:receiptId/items/:itemId/reject` | Reject a reviewed import |
| `POST` | `/ingest/eml` | Import an uploaded `.eml` receipt *(v2.0)* |
| `POST` | `/ingest/bank-csv` | Scan a bank or card CSV for recurring charges *(v2.0)* |
| `POST` | `/data/import/subscriptions` | Import subscriptions from CSV or JSON *(v2.0)* |
| `POST` | `/data/sync/export` | Download an encrypted sync snapshot *(v2.0)* |
| `POST` | `/data/sync/import` | Import an encrypted sync snapshot *(v2.0)* |
| `POST` | `/data/sync/push` | Write an encrypted snapshot to the sync folder *(v2.0)* |
| `POST` | `/data/sync/pull` | Read an encrypted snapshot from the sync folder *(v2.0)* |
| `GET` | `/imap/status` | IMAP connection status *(v2.0)* |
| `POST` | `/imap/connect` | Connect an IMAP inbox *(v2.0)* |
| `POST` | `/imap/sync` | Sync billing emails over IMAP *(v2.0)* |
| `DELETE` | `/imap/disconnect` | Disconnect IMAP *(v2.0)* |
| `GET` | `/exchange-rates` | Cached exchange rates *(v2.0)* |
| `PATCH` | `/exchange-rates/:currency` | Set a manual exchange-rate override *(v2.0)* |
| `POST` | `/exchange-rates/refresh` | Refresh exchange rates *(v2.0)* |
| `GET` | `/calendar/renewals.ics` | Renewal calendar feed *(v2.0)* |
| `POST` | `/settings/test-alert` | Send a test email / webhook alert *(v2.0)* |

---

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `DATABASE_URL` | `file:./dev.db` | SQLite database path |
| `API_PORT` | `43100` | NestJS API port |
| `CORS_ORIGIN` | `http://localhost:3000,http://127.0.0.1:3000` | Allowed local web UI origin(s) |
| `NEXT_PUBLIC_API_BASE_URL` | `http://127.0.0.1:43100/api` | API base URL for the web client |
| `GOOGLE_OAUTH_CLIENT_ID` | — | Gmail OAuth client ID |
| `GOOGLE_OAUTH_CLIENT_SECRET` | — | Gmail OAuth client secret |
| `GMAIL_OAUTH_RETURN_URL` | `http://127.0.0.1:3000/connect` | Web URL used after Gmail OAuth in local development |
| `OAUTH_TOKEN_ENCRYPTION_KEY` | local key file | Base64 32-byte key for token encryption. When unset, a random key is generated and persisted next to the database (`oauth-token-key.key`, or `OAUTH_TOKEN_KEY_FILE`); the desktop app injects a key sealed with OS secure storage instead |

See [.env.example](.env.example) for the full list.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev:api` | NestJS API in watch mode on port 43100 |
| `npm run dev:web` | Next.js dev server on port 3000 |
| `npm run dev:desktop` | Launch Electron shell |
| `npm run build` | Build types, API, and web |
| `npm run build:desktop` | Build and stage Electron runtime |
| `npm run dist:desktop` | Package the current platform's desktop build into `release/` |
| `npm run test` | Run workspace tests |
| `npm run lint` | Lint all workspaces |
| `npm run format` | Prettier across workspaces |
| `npm run prisma:migrate --workspace api` | Apply SQLite migrations |
| `npm run prisma:seed --workspace api` | Seed service catalog |

---

## Building the desktop app

```bash
npm run dist:desktop
```

Local packaging produces the current platform's artifact:

```text
release/SubSync-2.0.0.exe        # Windows portable
release/SubSync 2.0.0-arm64.dmg  # macOS Apple Silicon
release/SubSync-2.0.0.AppImage   # Linux
```

The `Release` GitHub workflow builds Windows, macOS Apple Silicon, and Linux artifacts on matching hosted runners and uploads them to a draft GitHub Release when a `v*` tag is pushed or the workflow is dispatched manually.

Release checklist: [docs/release-checklist.md](docs/release-checklist.md)

---

## Documentation

| Doc | Contents |
| --- | --- |
| [docs/release-roadmap.md](docs/release-roadmap.md) | Shipped state and remaining work |
| [docs/architecture.md](docs/architecture.md) | System design and long-term vision |
| [docs/data-model-and-integrations.md](docs/data-model-and-integrations.md) | Schema and provider integration notes |
| [docs/wireframes.md](docs/wireframes.md) | UI wireframes |
| [docs/windows-portable-quickstart.md](docs/windows-portable-quickstart.md) | End-user desktop guide |
| [docs/macos-linux-desktop-quickstart.md](docs/macos-linux-desktop-quickstart.md) | macOS and Linux desktop launch notes |
| [CHANGELOG.md](CHANGELOG.md) | Version history |

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Desktop | Electron 42, electron-builder |
| API | NestJS 11, Prisma 5, SQLite |
| Web | Next.js 16, React 18, Tailwind CSS |
| Shared types | TypeScript monorepo package |
| Scheduling | `@nestjs/schedule` (reminders, Gmail sync) |

`docker-compose.yml` is legacy (Postgres) and is not required for local development.

---

## Roadmap

v2.0.0 shipped everything planned for v1.3 through v2.0. Still open:

- Code signing for Windows and macOS builds (the release workflow is ready; certificates are not configured yet)
- Broader automated test coverage for the web app
- Intel or universal macOS builds
- Real per-provider OAuth for Spotify and YouTube

Full plan: [docs/release-roadmap.md](docs/release-roadmap.md)

---

## Known limitations

- Builds are unsigned: Windows SmartScreen may warn, and macOS requires right-click Open on first launch
- macOS builds are Apple Silicon only and do not auto-update until signing is configured
- Per-provider Spotify/YouTube OAuth is simulated — Gmail and IMAP are the real email integrations
- Email reminders are sent only when SMTP is configured in Settings; push/desktop notifications work out of the box
- No hosted cloud sync or multi-user support; encrypted folder sync is a manual push and pull

---

## Author

Evan Newman · [GitHub](https://github.com/ejames-dev/SubSync)

---

## License

Copyright © 2026 Evan Newman.

SubSync is free software licensed under the
[GNU Affero General Public License v3.0 only](LICENSE). You may use, study,
modify, and redistribute it under that license. Modified versions offered to
users over a network must also provide those users access to the corresponding
source code.

SubSync is provided without warranty. Third-party components remain under
their respective licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
