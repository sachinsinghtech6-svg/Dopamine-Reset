# Fixes for first local npm run — 18 October 2026

The following fixes were applied after reviewing the actual Mac terminal logs.

## What changed

- `server/src/routes/activities.ts`: Normalize optional `targetMinutes` from `null` to `undefined` before passing it to `evaluateGoal`, resolving TS2345. Apply `requireAuth` only to recognized activity route prefixes, so unknown paths can reach the application's 404 fallback.
- `server/src/middleware/security.ts`: Replace the ESLint-disallowed global `namespace Express` declaration with a TypeScript module augmentation for `express-serve-static-core`.
- `server/src/app.ts`: Use the required fourth Express error-middleware argument to delegate errors when response headers have already been sent, resolving `@typescript-eslint/no-unused-vars`.
- `server/src/tests/api.test.ts`: Retain the unknown-route 404 test and add a smoke test requiring authentication for known private activity endpoints.

## Important: fix the local environment file

This ZIP deliberately does **not** include `server/.env` because it contains secrets. Copy `.env.example` to `server/.env` if needed; **replace** its placeholder `COOKIE_SECRET` with a unique random value, e.g. generate one using:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste the output into `COOKIE_SECRET=...` in `server/.env` and set `MONGODB_URI` to a reachable database (local MongoDB or MongoDB Atlas). Do not publish either value.

## Verify on your Mac

```bash
npm install
npm run typecheck
npm run lint
npm run test
npm run build
npm run dev
```

Visit `http://localhost:5173` and check the backend independently at `http://localhost:4000/api/health`.

## npm vulnerability and deprecation notices

The warnings about ESLint and Recharts do not explain the backend crash. The four reported vulnerabilities should be investigated with `npm audit` after installing. Avoid `npm audit fix --force` without reviewing breaking dependency updates and retesting the project.

## Validation limitation

These source changes were reviewed and syntax-checked, but could **not** be run through full npm TypeScript, ESLint, Vitest, or build commands in the preparation environment because dependencies could not be installed. The above checks are required before calling the fixes verified.


## Additional fixes after 18 October local checks

After the user reported that all 18 tests, TypeScript, and the production build passed but frontend lint and local startup still failed, these changes were made:

- Removed unused imports from `Challenges.tsx`, `Landing.tsx`, and `Roadmap.tsx` and the unused `user` variable from `Onboarding.tsx`.
- Updated the effect dependencies in `Tracker.tsx` to `[selected, existing]`, matching the values it actually reads.
- Updated `server/src/config/env.ts` to explicitly load `server/.env` relative to the module location (both in development and after compilation), and improved missing-secret diagnostics.

**The ZIP does not include `server/.env`**. Generate and install a secret on your machine:

```bash
cd ~/Desktop/reclaim
cp -n .env.example server/.env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste the output in `server/.env` after `COOKIE_SECRET=`, replacing the placeholder. Configure `MONGODB_URI` for an accessible MongoDB instance. Never share or commit the secret.

Then run `npm run lint && npm run typecheck && npm run test && npm run build && npm run dev`. The source correction was syntax-reviewed in this environment, but these dependency-based commands still need to be executed on your Mac.

`npm audit` also found Vitest / `@vitest/mocker` / `tinypool` and Nodemailer advisories. Dependency major versions have not been automatically upgraded in this ZIP: use supported, patched releases followed by a complete test and integration regression pass before public deployment. Do not use `npm audit fix --force` blindly.
