# SubSync Release Roadmap

> Refreshed December 2026. Reflects shipped features through **v2.0.0** (see
> [CHANGELOG.md](../CHANGELOG.md)) and lists the work that remains.

## Current State (v2.0.0)

SubSync is a **local-first desktop and web subscription command center**
(Electron + NestJS API + Next.js UI + SQLite).

The previous roadmap planned four themed releases after v1.2.1. All four were
built together and ship as v2.0.0:

- **"Track Anything, Accurately"** (planned as v1.3.0) — automatic renewal
  rollover with `renewal` events, `paused` and `canceled` statuses, trial
  countdowns, weekly and custom cadences, per-subscription reminder lead time,
  custom services, expanded categories, and tags.
- **"Always-On Command Center"** (planned as v1.4.0) — system tray and
  minimize-to-tray, launch at login, notifications that open the related
  subscription, the `/calendar` renewal calendar, price timelines, custom snooze
  durations, dark mode, grid sorting and bulk actions, and the pending-review
  badge.
- **"Zero-Friction Imports"** (planned as v1.5.0) — CSV / JSON subscription
  importer, local bank statement scanner, six new provider parsers, `.eml`
  upload, and IMAP inbox sync.
- **"Household & Local-First Ecosystem"** (planned as v2.0.0) — multi-currency
  FX normalization with offline overrides, family plan and bundle modeling,
  encrypted folder sync, the `.ics` calendar feed, SMTP and webhook alerts, and
  API e2e tests in CI.

Earlier releases are summarized in [CHANGELOG.md](../CHANGELOG.md).

---

## Carried over from v2.0.0

Two items from the v2.0.0 plan are only partly done.

1. **Code signing and notarization** — `.github/workflows/release.yml` already
   reads the signing secrets (`CSC_LINK`, `WIN_CSC_LINK`, `APPLE_ID`, and
   related values) and falls back to unsigned builds when they are missing.
   Remaining work: obtain a Windows code-signing certificate and an Apple
   Developer ID, configure the repository secrets, ship a signed build, and
   enable macOS auto-update.
2. **Automated web test coverage** — the web workspace runs one test file
   (`apps/web/src/lib/calendar.test.ts`). Remaining work: cover the API client
   (`apps/web/src/lib/api.ts`), shared utilities, and the main client
   components, and run the web tests as their own CI step.

## Candidates for the next release

These are open items found in the README and architecture notes. They are not
yet scheduled or prioritized.

- **Intel or universal macOS builds** — macOS artifacts are Apple Silicon only.
- **Real per-provider OAuth** — Spotify and YouTube connections are still
  simulated; Gmail and IMAP are the real integrations.
- **Continuous folder sync** — encrypted sync is a manual push and pull.
- **Shared households** — invite family members to a shared view, building on
  the seat and bundle fields added in v2.0.0.
