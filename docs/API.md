# REST API summary

**Base path:** `/api`. JSON requests and responses use `{ data: ... }` on success and `{ error: "..." }` on failure. Standard HTTP status codes are used. Auth relies on `reclaim_session` secure HttpOnly cookie. Browser client calls `GET /api/auth/csrf`, then sends `X-CSRF-Token` matching the signed CSRF cookie on mutations. Cookies are automatically managed by the frontend API helper.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API status |
| GET | `/auth/csrf` | Get signed CSRF token and cookie |
| POST | `/auth/register` | Create user and session |
| POST | `/auth/login` | Sign in |
| GET | `/auth/me` | Current account |
| POST | `/auth/logout` | Invalidate current session |
| POST | `/auth/forgot-password` | Email reset link (requires SMTP) |
| POST | `/auth/reset-password` | Reset password using single-use token |
| POST | `/auth/verify-email` | Verify email using single-use token |
| POST | `/auth/resend-verification` | Resend verification email |
| GET/PUT | `/users/onboarding` | Get/save onboarding answers |
| PATCH/DELETE | `/users/me` | Update profile/password or permanently delete account |
| GET | `/users/export` | Download your personal JSON data |
| GET | `/dashboard/summary` | Dashboard stats, charts and data-grounded insights |
| GET/POST | `/goals` | List/create goals |
| PATCH/DELETE | `/goals/:id` | Modify/delete owned goal |
| PUT | `/goals/:id/days/:date` | Mark daily habit result |
| GET | `/goal-days` | Daily habit records |
| GET | `/check-ins` | Query check-ins with optional `from`/`to` |
| PUT/DELETE | `/check-ins/:date` | Upsert or delete a check-in |
| GET/POST | `/journal` | Paginated list or create journal entry |
| GET/PATCH/DELETE | `/journal/:id` | View/edit/delete owned entry |
| GET | `/roadmap` | Learning lessons and owner progress |
| PUT | `/roadmap/:stageId/lessons/:lessonId` | Mark lesson complete/incomplete |
| GET/POST | `/urges` | List/log urge-management activities |
| GET/POST | `/focus` | List/log completed focus sessions |
| GET | `/challenges` | Catalog and personal progress |
| POST | `/challenges/:id/join` | Start or restart challenge |
| PUT | `/challenges/:id/days/:date` | Record a challenge date |

## Sample interaction

`POST /api/auth/register` with `{"name":"Example User","email":"example@example.com","password":"a-long-unique-password"}` and CSRF header signs up a new user. A 201 response returns `{ "data": { "user": { "id": "...", "name": "...", "email": "...", "emailVerified": true, "timezone": "UTC", "notifications": false } } }` when SMTP is unconfigured.

`PUT /api/check-ins/2026-10-12` body:

```json
{
  "date":"2026-10-12",
  "mood":"Good",
  "platformUsage":[{"platform":"Instagram","minutes":25}],
  "triggers":["Boredom"],
  "reflection":"Took a walk when I felt distracted.",
  "positiveAction":"Read a book",
  "habitGoalMet":null
}
```

`goalEvaluation` is computed on the server from the primary active goal. Do not send or trust the evaluation in request bodies. Missing platform usage is considered unknown rather than zero.

## Error contracts

- 400: invalid request or malformed resource ID, with optional `details` for validation.
- 401: no valid session.
- 403: CSRF mismatch or disallowed request origin.
- 404: no route or no user-owned resource exists.
- 409: duplicate account/check-in or conflicting record.
- 429: rate limited authentication.
- 503: email reset unavailable without configured SMTP.
