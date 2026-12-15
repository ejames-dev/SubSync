# Changelog

All notable changes to SubSync are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0] - 2026-12-15

See [`docs/release-notes-v2.0.0.md`](docs/release-notes-v2.0.0.md) for the full notes.

### Added
- Automatic renewal rollover: elapsed `nextRenewal` dates advance by billing
  cadence, a `renewal` event is recorded for each charge, the reminder flag is
  reset, and elapsed `canceled_pending` subscriptions move to a terminal
  `canceled` state. Rollover and reminder dispatch also run at API startup.
- `paused` and `canceled` subscription statuses, `weekly` and `custom`
  (`customIntervalDays`) billing intervals, trial tracking (`trialEndsAt` and a
  post-trial amount) with alerts before a trial converts, and a
  per-subscription reminder lead-time override.
- Custom services (`POST /api/services`, `PATCH /api/services/:id`), five new
  categories (`saas`, `productivity`, `cloud`, `utilities`, `fitness`), and
  user-defined subscription tags.
- Nine more services in the built-in catalog: Paramount+, Amazon Prime,
  Crunchyroll, HBO Max, Peacock, Xbox Game Pass, PlayStation Plus, Nintendo
  Switch Online, and Audible, with logos and cancellation links.
- Duplicate review on the dashboard: merge duplicates into one subscription
  (`POST /api/subscriptions/duplicates/merge`, recorded as a `merged` event) or
  dismiss the group (`POST /api/subscriptions/duplicates/:serviceId/dismiss`).
- Desktop resident mode: system tray / menu bar icon with a status summary,
  optional "keep running in tray on close", a launch-at-login toggle, and OS
  notifications that open the related subscription.
- Renewal calendar page (`/calendar`), dark mode, grid sorting and bulk actions
  (`POST /api/subscriptions/bulk`), custom snooze durations, previous → new
  amount badges on timelines and the activity feed, and a pending-review count
  badge on Imports.
- CSV / JSON subscription importer (`POST /api/data/import/subscriptions`) for
  restoring exports or migrating from a spreadsheet.
- Local bank / card statement scanner (`POST /api/ingest/bank-csv`) that
  detects recurring charges and queues them in `/imports/review`.
- Dedicated receipt parsers for Amazon Prime, Disney+ / Hulu, YouTube / Google
  Play, Xbox / Microsoft, PlayStation, and Steam.
- `.eml` receipt upload (`POST /api/ingest/eml`) and IMAP inbox sync
  (`/api/imap/status`, `connect`, `sync`, `disconnect`) alongside Gmail.
- Multi-currency normalization: cached exchange rates with manual overrides
  (`GET /api/exchange-rates`, `PATCH /api/exchange-rates/:currency`,
  `POST /api/exchange-rates/refresh`). The dashboard and Yearly Review convert
  foreign-currency subscriptions into the budget currency.
- Family plan and bundle modeling: `totalSeats`, `sharedSeats`, a personal
  share amount, and `bundleParentId`, so the dashboard can report gross billed
  spend separately from net personal spend.
- Encrypted folder sync: passphrase-protected AES-256-GCM snapshots that can be
  exported, imported, or pushed to and pulled from a sync folder
  (`POST /api/data/sync/export`, `import`, `push`, `pull`).
- Subscribable renewal calendar feed (`GET /api/calendar/renewals.ics`).
- Outbound alerts: SMTP email and webhook delivery (Discord, Slack, and generic
  JSON webhooks), configured in Settings, with `POST /api/settings/test-alert`.
- `POST /api/notifications/claim` to claim pending notifications atomically.
- Release workflow hooks for Windows and macOS code signing and notarization.
  Builds stay unsigned until the signing secrets are configured.
- API end-to-end tests in CI and before every release build, plus the first
  automated web tests (`apps/web/src/lib/calendar.test.ts`).
- Static showcase site under `site/` with a Cloudflare Workers deploy workflow.

### Changed
- Email-channel reminders are now delivered over SMTP when it is configured in
  Settings, instead of only being logged.
- Removed the unused `NotificationPreference` table; preferences live in
  `UserSettings`.
- Dependency upgrades: Next.js 16.4.5, Electron 42, `@sentry/nextjs` and
  `@sentry/nestjs` 10.78, `@nestjs/platform-express` 11.2.8, and `multer` 2.5.0.

### Fixed
- The dashboard's recent activity feed refreshes after merge, snooze, and
  delete actions instead of staying stale until a page reload.
- Queued reminders honor a snooze set after they were queued, and pending
  notifications can no longer be delivered twice by concurrent clients.
- Subscription imports reject rows with a blank amount instead of importing a
  zero-cost subscription, and repeated bank CSV scans no longer create
  duplicate review items.

### Security
- Hardened the API, desktop shell, email ingest, and CI workflows.
- OAuth tokens are no longer encrypted with a key derived from predictable
  inputs. When `OAUTH_TOKEN_ENCRYPTION_KEY` is unset, a random key is generated
  next to the database (`oauth-token-key.key`, or `OAUTH_TOKEN_KEY_FILE`).
  Existing Gmail connections keep working.
- Restoring a backup strips Gmail connection and OAuth state rows, so a
  restored file cannot import someone else's refresh tokens.
- Service cancellation links are validated before they are rendered.
- IMAP and `.eml` imports only auto-approve a receipt when SPF or DKIM passes
  for a domain aligned with the `From` header, read from the trusted
  `Authentication-Results` header.
- The sync folder is constrained to an allowed root directory.
## [1.2.1] - 2026-09-14

### Fixed
- Windows portable releases now generate and publish `latest.yml` during
  `electron-builder --publish always`, restoring in-app auto-update for CI
  and local publish flows (fixes #41).

## [1.2.0] - 2026-09-04

### Added
- Money-awareness tools: configurable monthly budget alerts, a currency-safe
  three-month renewal forecast, provider cancellation links with a
  flagged-for-cancellation workflow, and an estimated yearly review of spend,
  price increases, and subscriptions that may need attention.
- macOS (Apple Silicon) and Linux (AppImage) desktop builds. `npm run
  dist:desktop` now packages the current platform's target, CI packages all
  three platforms on main, and a tag-triggered Release workflow builds and
  publishes Windows, macOS, and Linux artifacts to a draft GitHub Release.
- Linux AppImage builds auto-update through the existing Settings flow.
  Automatic updates stay disabled on macOS until builds are signed; Settings
  explains this and points to GitHub Releases.
- Spend-by-category chart on the dashboard, built on the existing category
  breakdown endpoint.
- Smarter Gmail email receipt imports: richer parsing, a dedicated
  `EmailReceipt` audit trail, and a review endpoint for low-confidence
  parses.
- Optional Sentry error tracking for the API and web app, off unless a host
  sets `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN`. Left unset in the published
  desktop builds, so packaged releases send nothing.

### Changed
- SubSync is now licensed under AGPL-3.0 (previously unlicensed); see
  `LICENSE` and `THIRD_PARTY_NOTICES.md`.
- `docs/release-roadmap.md` rewritten for the post-v1.1.2 state: the June 2026
  plan (largely shipped in v1.1.0–v1.1.2) is replaced with themed releases
  through v2.0.0 — v1.2.0 "Cross-platform", v1.2.x signing patches, v1.3.0
  "Smarter imports", v1.4.0 "Money awareness", and v2.0.0 "Beyond one
  machine".

### Fixed
- All 14 open CodeQL code-scanning alerts.

## [1.1.3] - 2026-07-15

### Fixed
- The Windows portable app now starts its bundled Next.js server from a real
  filesystem directory instead of Electron's ASAR archive. This fixes the
  `ENOENT` startup failure caused by Next.js calling `process.chdir()` inside
  `app.asar`.
- The complete standalone web runtime, including its traced `node_modules`, is
  included as a physical packaged resource.

### Changed
- Desktop readiness checks use bounded `node:http` probes, and the Windows
  package pipeline now includes an automated launch smoke test that requires
  HTTP 200 responses from both the API and dashboard.
- Windows release assets use the stable `SubSync-{version}.exe` filename.

## [1.1.2] - 2026-07-02

### Fixed
- Fresh installs no longer crash on first launch: SQLite migrations now apply
  in dependency order and are recorded in a `_migrations` ledger so each one
  runs exactly once. Existing databases are baselined in place with no data
  loss, which also removes the relaunch crash from re-running non-idempotent
  `ALTER TABLE` migrations.
- Email import no longer invents a $9.99 price when no billing amount can be
  parsed from the email; the import is rejected with a clear message instead.
  Manual imports surface it on the Connect page, and Gmail sync counts the
  message as failed and retries it on a later sync.
- The packaged desktop app loads the API from its post-1.1.1 build location
  (`dist/main.js`). Desktop builds made from v1.1.1 would have failed at
  startup; no such build was ever published.

### Changed
- `npm run prisma:migrate --workspace api` uses the same migration runner as
  the desktop app, so the manual migration-ordering workaround for fresh dev
  databases is no longer needed.
- `npm test` now also runs the desktop migration-runner tests
  (`npm run test:desktop`).

## [1.1.1] - 2026-06-20

### Fixed
- API now builds to `dist/` root so the Prisma client path resolves at runtime
  (`nest start` and the packaged desktop runtime no longer fail to find the
  generated client).
- Desktop packaging no longer breaks on rebuilds: the API's incremental
  `tsbuildinfo` now lives inside `dist/` so Nest's `deleteOutDir` clears it each
  build, preventing empty output and the `Missing build artifact: apps/api/dist`
  failure in `prepare-dist.mjs`.

### Changed
- `*.tsbuildinfo` build artifacts are gitignored.
- AGENTS.md drops the obsolete `ts-node` dev-server workaround.

## [1.1.0] - 2026-06-05

See [`docs/release-notes-v1.1.0.md`](docs/release-notes-v1.1.0.md) for the full notes.

### Added
- Real Gmail OAuth with read-only access for automatic billing email import.
- Gmail sync API (`POST /api/gmail/sync`) and scheduled background sync every 6 hours.
- Connect page UI for linking Gmail, manual sync, and disconnect.
- Renewal reminder delivery via OS notifications in the Electron desktop app.
- Browser notification polling for local web development when push alerts are enabled.
- Pending notification queue API (`GET /api/notifications/pending`, `POST /api/notifications/:id/ack`).
- Unified notification preferences so Settings and the reminder worker share `UserSettings`.
- CSV and JSON export of subscriptions (`GET /api/data/export/subscriptions`).
- SQLite backup and restore APIs with automatic safety backup before restore.
- Settings UI for export, backup download, restore from file, and restore from local backups.
- Desktop auto-update via `electron-updater` with GitHub Releases publishing.
- Settings UI for checking, downloading, and installing portable desktop updates.
- `npm run dist:desktop:publish` release script and `docs/desktop-auto-update.md`.
- Richer dashboard subscriptions grid with search, status filters, and service logos.
- Recent activity feed for subscription events.
- Renewal snooze (7-day) from the upcoming renewals list.
- Multi-currency formatting via `Intl.NumberFormat`.
- Provider disconnect (`DELETE /api/integrations/:provider`).
- Persisted `logoUrl` on the service catalog.
- Rewritten README covering Gmail OAuth, renewal notifications, and developer setup.

### Changed
- Provider `Connect` actions now include real Gmail OAuth in addition to local connection state.

## [1.0.1] - 2026-05-17

See [`docs/release-notes-v1.0.1.md`](docs/release-notes-v1.0.1.md) for the full notes.

### Added
- Global `HttpExceptionFilter` so API errors return consistent JSON payloads instead of leaking stack traces.
- DTO validation on subscription, settings, and email-ingest endpoints.

### Fixed
- Dashboard monthly spend and spend-by-category now exclude `canceled_pending` subscriptions.
- `subscriptions.service.spec.ts` mocks the `ServiceCatalogService` dependency correctly and uses the `billingAmountCents` integer field.
- Cross-platform `dev:api` / `dev:web` scripts (previous `set VAR=...&&` form only worked on Windows).

### Changed
- Consolidated duplicated fetch helpers in the web client's `lib/api.ts`.

## [1.0.0] - 2026-05 (prior release)

See [`docs/release-notes-v1.0.0.md`](docs/release-notes-v1.0.0.md).

### Added
- Windows portable desktop executable bundling the NestJS API and Next.js web client.
- Local SQLite persistence for subscriptions, integrations, and settings.
- Dashboard summary metrics, renewal stack, and status-change feed.
- Manual subscription CRUD with `SubscriptionEvent` logging.
- Billing email import endpoint that creates or updates subscriptions.

### Known limitations
- Provider `Connect` actions persist local state only — no real third-party OAuth.
- The portable executable is unsigned, so Windows SmartScreen may warn on first launch.
