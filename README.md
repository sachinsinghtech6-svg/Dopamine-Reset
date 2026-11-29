# Dopamine Reset — Your Time. Your Attention. Your Life.

A MERN (MongoDB, Express, React, Node.js) digital wellbeing application for people who want to reduce compulsive scrolling, reflect on triggers, build digital boundaries, and make time for meaningful activities. This is **an educational habit-building tool, not medical treatment**.

## Application features

- Secure registration, login/logout, HTTP-only session cookies, CSRF validation, password reset and optional email verification.
- Personalized onboarding, recovery baseline, platform selection, personal motivation and a starting goal.
- Real MongoDB-backed dashboard with day streaks, goal progress, daily usage, and insight summaries.
- Editable day check-ins, screen-time entries, trigger recording, and monthly recovery calendar.
- Personal goals, manual habit completion, goal-aware daily evaluation, and historical evaluation snapshots.
- Private journal CRUD and paginated journal history.
- 6 learning stages with 12 concise lessons and practical exercises.
- Self-guided urge toolkit, completed focus sessions, and optional challenges.
- Insights, settings, personal JSON export, and account/data deletion.
- Mobile-friendly navigation and responsive design.

**Limitations:** Screen time is entered manually. This website **does not** automatically read phone app usage or block Instagram, YouTube, etc. Insights only summarize reported data. Notifications preferences are stored, but automatic reminders have not been implemented. The prototype's lessons require editorial/clinical review before positioning as evidence-based treatment. Community and AI assistant are not included.

**October 2026 local-run fixes:** The current updated ZIP incorporates the original startup and API corrections, subsequent frontend lint fixes, and explicit `server/.env` loading. See [Fixes and retest instructions](docs/FIXES_OCT2026.md). The `server/.env` file is deliberately not included; configure a random `COOKIE_SECRET` and MongoDB connection before starting.

## Prerequisites

1. Node.js 20.19+ (Node.js 22 LTS recommended) and npm.
2. A running local MongoDB server **or** a MongoDB Atlas cluster, with permission to connect from your development machine.
3. VS Code or another editor.
4. Internet access for the initial `npm install` (this artifact was prepared in an offline environment, so packages are **not** included in the ZIP).

## First-time local setup (VS Code)

1. Extract the ZIP. Open the `reclaim` folder in VS Code (File → Open Folder).
2. From VS Code terminal, create the server environment file:

   ```bash
   cp .env.example server/.env
   ```

3. Generate a strong secret (do not use the example placeholder):

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Paste it as `COOKIE_SECRET` in `server/.env`. Never put secrets in `client/` or push `server/.env` to GitHub.
4. Set the MongoDB connection URL in `server/.env`:

   ```dotenv
   MONGODB_URI=mongodb://127.0.0.1:27017/reclaim
   CLIENT_ORIGIN=http://localhost:5173
   PORT=4000
   ```

   Or use the Atlas `mongodb+srv://...` URL. URL-encode special characters in database passwords. Ensure network access is allowed.
5. Install everything **from the root folder**:

   ```bash
   npm install
   ```

6. Start both servers:

   ```bash
   npm run dev

   ```
   ## Open a terminal and run ##
   
## /opt/homebrew/bin/mongod --config /opt/homebrew/etc/mongod.conf ##

7. Open **http://localhost:5173**. Vite proxies `/api` to Express on `localhost:4000`, so login cookies work through a same-origin API.
8. Sign up, complete onboarding, set a goal, and record a daily check-in. The data should persist in MongoDB across browser refreshes.

**If MongoDB is not running**, Express deliberately fails on startup with a database connection error; check `MONGODB_URI`. Do not substitute fake data.

## Available commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite and Express concurrently |
| `npm run typecheck` | TypeScript check in both workspaces |
| `npm run lint` | ESLint checks |
| `npm run test` | Vitest client and server tests |
| `npm run build` | Compile Express and Vite production bundles |
| `npm run dev -w client` | Start only frontend |
| `npm run dev -w server` | Start only backend |

## Password reset and email verification

To enable emails, enter valid `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM` values in `server/.env`.

- If SMTP is missing, registration and login work but email verification is not required; the forgot-password endpoint explicitly says it is unavailable rather than pretending an email was sent.
- When SMTP is configured, new accounts receive a verification link. Existing users can request a link using `/api/auth/resend-verification`.
- The forgot-password flow sends a single-use password-reset link by email; completion invalidates existing login sessions. Configure an SMTP sender before public deployment.

## Security practices

- Passwords are bcrypt-hashed, sessions stored in MongoDB as SHA-256 hashes, and session IDs sent in HTTP-only same-site cookies. A signed CSRF cookie/token pair is required on mutations.
- Per-account authorization checks on user-owned records; rate limit for auth endpoints; Helmet and restricted CORS; server-side Zod validation; no secrets or access tokens in localStorage.
- Production should use HTTPS, a strong random secret, a restricted MongoDB network, secure backups, monitoring, enforced TLS, secret rotation, and a real legal/privacy review.
- The app serves the Vite bundle from Express in production. Set `NODE_ENV=production`, `CLIENT_ORIGIN` to your exact HTTPS site origin, and configure `PORT` and MongoDB/SMTP as appropriate. Build with `npm run build`; run with `node server/dist/server.js` **from the root directory**. Keep the production UI and API on the same origin.
- Rate limiting is in-memory. For multiple Express server replicas, use a shared distributed rate-limit store. Production email and account verification need operational monitoring.

## Known design decisions

- Days are tracked as local `YYYY-MM-DD` dates; no record means **unknown**, not failure.
- The dashboard's streak uses the main goal's stored check-in evaluation. Historical evaluations are snapshotted when check-ins are recorded to prevent retroactive goal edits from rewriting the past.
- A habit goal can be checked off from My Goals and/or reported in check-in. The streak currently reflects the check-in evaluation, so complete your check-in for streak credit. This can be unified in a future iteration.
- Tracked screen time is self-reported; only platforms explicitly recorded are counted. The dashboard uses up to 1,200 recent check-ins; older long-term analytics should migrate to a scalable aggregation approach.
- 7-, 14-, and 30-day challenges are optional; a restart resets that challenge's run.

## Documentation

- [Product requirements and scope](docs/PRD.md)
- [Architecture and design](docs/ARCHITECTURE.md)
- [API guide](docs/API.md)
- [Testing and launch checklist](docs/TESTING.md)

## GitHub

After checking `.gitignore` and ensuring `server/.env` is not staged:

```bash
git init
git add .
git commit -m "Initial Dopamine Reset MERN application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/reclaim.git
git push -u origin main
```

Create the empty `reclaim` repository in GitHub before adding the remote. **Never commit** actual secrets, journal exports, `.env`, or your MongoDB URI containing credentials.

## Status of this delivery

The source code is provided as a **development build candidate**. Dependency installation and browser/database integration could not be run in the authoring environment because the npm registry was inaccessible. Pure TypeScript syntax parsing and dependency-free logic tests are documented separately. Run `npm install`, `npm run typecheck`, `npm run test`, and `npm run build` locally; review any issues before treating it as deployed or production-ready.
