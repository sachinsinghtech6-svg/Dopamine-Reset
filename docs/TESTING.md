# Testing, acceptance, and deployment checklist

## Automated tests included

- `server/src/tests/progress.test.ts`: goal evaluation, missing data handling, date boundaries, streaks, and reduction math.
- `server/src/tests/api.test.ts`: health endpoint, CSRF issuance, rejection of unsafe unprotected requests, auth access rules, and unknown routes. Does not require a running MongoDB for these smoke checks.
- `client/src/components/ui/Shared.test.tsx`: progress bar accessibility and empty-state copy.

Run `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` after `npm install`.

## Required manual integration checks before public use

1. Start MongoDB, the frontend, and backend. Verify the health endpoint.
2. Register User A and User B. Confirm they cannot access each other's goals, journal records or check-ins by resource ID.
3. Verify logout invalidates the current session and protected routes reject access.
4. Verify registration/login error states, CSRF errors, invalid inputs and large journal submissions.
5. Complete onboarding and verify goal data is persisted in MongoDB.
6. Log screen-time entries for several calendar days and verify limits, zero usage, missing data, partial days and streaks.
7. Write, edit, paginate, and delete journal entries. Refresh after each action to verify persistence.
8. Complete a roadmap lesson, use the urge toolkit, finish a focus session, and join/mark a challenge.
9. Export data; verify JSON contains the correct user's records only and does not contain session tokens or password hashes.
10. Delete an account and verify owned records are removed from MongoDB; attempt to log in again.
11. Check mobile widths (320px, 390px, 768px) and desktop widths (1280px, 1440px); check keyboard navigation, focus outlines and color contrast.
12. Configure SMTP and check verification, resend verification, password reset and invalidated old sessions.
13. Build for production, serve through Express using one HTTPS origin, and test direct refresh of `/dashboard` and `/journey`.

## Deployment checklist

- [ ] MongoDB Atlas cluster configured with restricted network and role permissions.
- [ ] Strong randomized `COOKIE_SECRET` stored as a hosting secret.
- [ ] `NODE_ENV=production`, `CLIENT_ORIGIN=https://your-domain.com`, `PORT` and `MONGODB_URI` set.
- [ ] HTTPS termination and forwarded-proxy settings checked on your hosting platform.
- [ ] `npm ci` or `npm install` and `npm run build` pass.
- [ ] Express starts from repository root and serves Vite `client/dist` and all `/api` routes.
- [ ] Email SMTP sender configured, tested, and monitored.
- [ ] Privacy and terms replaced with operator-specific legal documents.
- [ ] Database backups and restoration test completed.
- [ ] Rate limit shared store installed if running multiple API replicas.
- [ ] Server and browser error monitoring added with journal-sensitive data filtered out.
- [ ] Account deletion/exports exercised on production-like infrastructure.
- [ ] Accessibility and security audit completed.

## Validation status in the artifact authoring environment

- npm package registry was unreachable (`EAI_AGAIN`), so no dependency installation, full TypeScript resolution, Vitest run, Playwright rendering, or live MongoDB integration was possible. Do not mistake source inspection for full execution testing.
- The creator performed dependency-free TypeScript parsing and logic checks; see the final delivery note for results.
