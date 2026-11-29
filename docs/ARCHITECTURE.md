# Software architecture and UX system

## Architecture

```
Browser — React 19 + Vite + React Router + TanStack Query
     |
     | /api same-origin HTTP requests (credentials + signed CSRF header)
     v
Express 5 / TypeScript
  ├── Helmet, CORS, validation, rate limits, CSRF protection
  ├── /api/auth: secure session lifecycle + optional SMTP email
  ├── /api/users: profile, onboarding, export, deletion
  ├── /api/goals, check-ins, journal: private CRUD
  ├── /api/roadmap, urges, focus, challenges
  └── /api/dashboard/summary
     |
     v
Mongoose → MongoDB (local or Atlas)
```

Backend packages: `config`, `models`, `routes`, `middleware`, `data`, `services`, `utils`, `tests`. Frontend: `components`, `lib` (API, types, auth), `pages`. Controllers are currently lightweight route handlers, split by feature for simplicity.

## MongoDB models and relationships

- `User` 1 → many `Session`; sessions store `tokenHash`, not cleartext tokens; TTL expiry.
- `User` 1 → 1 `Onboarding`; records motivations, selected platforms, baseline, triggers, goal intent, commitment.
- `User` 1 → many `Goal`; `Goal` 1 → many `GoalDay` (manual habit completion by date).
- `User` 1 → many `CheckIn`; unique per `userId + date`; snapshot of goal result at time of entry.
- `User` 1 → many `Journal` entries; private by account ID.
- `User` 1 → many `RoadmapProgress` (unique stage progress for each stage).
- `User` 1 → many `UrgeLog` and `FocusSession`.
- `User` 1 → many `ChallengeProgress` (one active/history document per challenge ID in current MVP).
- `User` 1 → many `ActionToken` records for password reset / email verification; hashed and expiring.

Every query of personal records uses `userId` derived from the validated server session, not submitted by a user. MongoDB is indexed on email, session token hash, check-in date, goals and owner IDs, learning progress, and challenge records. Account deletion removes owned records; in an app with replicated backups the backup-retention period must also be documented to users.

## Day-level progress rules

- All day keys use `YYYY-MM-DD`. User profile saves IANA timezone; the server uses it to determine the user's current day.
- A day with no check-in is **unknown**, not failure.
- A day with a check-in but no evaluable main goal is **partial**.
- Time-limit goals pass only when applicable reported platform usage is at or below the target; no entered usage is **unknown**, not 0 minutes.
- Abstinence goals pass only when the applicable recorded usage is 0 minutes.
- Habit goals are explicitly reported by the user; separate habit-day toggles do not automatically write check-in evaluations.
- Current streak counts backward from today, or yesterday if today is not yet fully evaluated. A missed, evaluable day ends the current streak. Longest streak is based on consecutive successful days.
- Goal evaluation values are snapshotted on check-in to prevent edits to today's target from rewriting previous days.

## UI design system

- Palette: deep forest `#1b302a`, moss `#326846`, sage `#78a184`, mist `#e4eee6`, off-white `#f7f9f6`, muted `#728175`.
- Typography: system sans-serif for interface; Georgia italic accent for editorial/emotional emphasis.
- Page shell: 251px sidebar on desktop, compact top navigation + fixed quick-link bar and drawer on mobile.
- Components: responsive cards, accessible input labels, progress bars, keyboard-accessible links/buttons, chart empty states, short notices, visible calls to action.
- Landing page: editorial split hero + UI-style visual, three-step explanation, feature cards and low-pressure CTA.
- No push notifications, infinite feeds, engagement streak reminders, or competitive leaderboards.

## Security boundaries and limitations

Production app and API served from one origin to support same-site cookies and avoid complex third-party cookie flows. Signed CSRF token returned by `/api/auth/csrf`; automatically used by the browser API helper on each mutation. Sensitive session cookies are HTTP-only. CSRF tokens are not session secrets and are readable in JavaScript; authenticity derives from the HMAC and same-origin restrictions. Require HTTPS in production.

Journal text is protected by authorization, but **not end-to-end encrypted**. Operators of MongoDB and backend infrastructure can technically access data. Add database-at-rest encryption, operational alerts, accessible legal policies, audit logs, and better session-revocation UX before large public use.

## Future enhancements

- Per-goal measurement timelines and historical goal versioning.
- Live backend browser/mobile tracking integrations where platform permissions allow.
- More scalable server-side aggregation for multi-year history.
- SMTP resend controls in the UI; optional passwordless sign-in and MFA.
- Browser E2E checks backed by an isolated MongoDB test database.
- A carefully evaluated supportive AI companion with opt-in privacy and crisis safety policies.
- More durable challenge run histories and server-coordinated focus timer sessions.
