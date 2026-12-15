# SubSync v2.0.0

SubSync 2.0.0 is the largest release so far. It ships everything planned for
v1.3 through v2.0: accurate subscription lifecycle tracking, a desktop app that
keeps running in the tray, imports from almost any source, multi-currency and
family-plan spend, and encrypted folder sync.

## Highlights

### Track anything, accurately
- Renewal dates roll forward automatically and each charge is recorded as a
  `renewal` event, so yearly spend history stays intact
- New `paused` and `canceled` statuses; subscriptions pending cancellation are
  archived as `canceled` once their paid period ends
- Weekly and custom-interval billing, in addition to monthly, quarterly, and
  yearly
- Trial end dates with a post-trial price and an alert before the trial
  converts
- Per-subscription reminder lead time
- Custom services, five new categories (SaaS, productivity, cloud, utilities,
  fitness), and tags
- Nine more built-in services, with logos and cancellation links

### Always-on desktop app
- System tray / menu bar icon with a quick status summary
- Optional "keep running in tray on close", so reminders and email sync
  continue in the background
- Launch-at-login toggle
- Clicking a notification opens the related subscription

### Dashboard and web UI
- Monthly renewal calendar at `/calendar`
- Dark mode
- Grid sorting and bulk actions (pause, activate, flag for cancellation,
  archive, snooze, delete)
- Custom snooze durations
- Duplicate review: merge or dismiss duplicate plans
- Previous → new amount badges on timelines and the activity feed
- Pending-review count badge on Imports

### Imports from anywhere
- Import subscriptions from CSV or JSON, including SubSync's own exports
- Scan a bank or card statement CSV locally for recurring charges; candidates
  go to the review queue and nothing leaves your machine
- Upload `.eml` receipt files
- Sync billing emails from any IMAP inbox, alongside Gmail
- New receipt parsers for Amazon Prime, Disney+ / Hulu, YouTube / Google Play,
  Xbox / Microsoft, PlayStation, and Steam

### Household and local-first ecosystem
- Foreign-currency subscriptions are converted into your budget currency using
  cached exchange rates, which you can override manually for offline use
- Family plans and bundles: record seats and your personal share, so the
  dashboard separates gross billed spend from what you actually pay
- Encrypted folder sync: passphrase-protected AES-256-GCM snapshots for
  Syncthing, iCloud Drive, Dropbox, or any shared folder
- Subscribable calendar feed at `GET /api/calendar/renewals.ics`
- Outbound alerts by SMTP email and webhook (Discord, Slack, or generic JSON)

## Security

- OAuth tokens are encrypted with a random key stored next to the database
  when `OAUTH_TOKEN_ENCRYPTION_KEY` is unset. Existing Gmail connections keep
  working.
- Restoring a backup removes Gmail connection and OAuth state rows from the
  restored data. Reconnect Gmail after a restore.
- IMAP and `.eml` receipts are only auto-approved when the sender passes SPF or
  DKIM for a domain aligned with the `From` header. Everything else goes to the
  review queue.
- Additional hardening across the API, desktop shell, email ingest, and CI.

## Upgrade notes

Your data stays in the local SQLite database. This release adds four
migrations, which the desktop app applies automatically on launch and records
in the `_migrations` ledger. For local development:

```bash
npm run prisma:migrate --workspace api
npm run prisma:generate --workspace api
```

The unused `NotificationPreference` table is dropped. Reminder settings were
already stored in `UserSettings`, so no preferences are lost.

API clients should expect new values in existing enums: subscription status
(`paused`, `canceled`), billing interval (`weekly`, `custom`), and service
category.

SMTP, webhook, IMAP, and sync folder settings are all optional and are
configured in Settings and Connections.

## Installation note

SubSync remains unsigned on Windows and macOS. Download it only from the
official [GitHub release](https://github.com/ejames-dev/SubSync/releases).

- Windows SmartScreen may show an "Unknown publisher" warning; see the
  [Windows portable quickstart](windows-portable-quickstart.md).
- macOS requires right-click → Open on first launch, and automatic updates
  stay disabled on macOS until builds are signed; see the
  [macOS and Linux quickstart](macos-linux-desktop-quickstart.md).
- In-app auto-update works on Windows and Linux.

## Known limitations

- Builds are unsigned. The release workflow is ready to sign once certificates
  are configured.
- macOS builds are Apple Silicon only.
- Per-provider Spotify / YouTube OAuth is still simulated; Gmail and IMAP are
  the real email integrations.
- Folder sync is a manual push and pull, not continuous background sync.
