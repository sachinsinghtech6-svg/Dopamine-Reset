# Dopamine Reset — Product Requirements Document (PRD)

## Product summary

**Vision:** Help people intentionally reduce social media use, understand emotional triggers, and reclaim attention for meaningful life activities. The product should not replace scrolling addiction with compulsive engagement in another app.

**Problem:** Automatic scrolling, social comparison, validation seeking, procrastination, bedtime distractions, and difficulty reducing usage. People need a supportive, structured, approachable place to reflect and experiment with behavior change.

**Target audience:** Students, working professionals, habitual scrollers, digital minimalists, people affected by social comparison, and users seeking digital boundaries. **No medical diagnosis or clinical claims.**

**Product principles:** Awareness without shame. Progress not perfection. Private by default. Agency and flexibility. Respect user attention. Evidence-informed but transparent about limits. No competitive leaderboards or engagement-maximizing loops.

## Personas & core user journey

1. **Student:** Creates an Instagram limit, records daily usage and stressful study triggers, and uses a focus timer.
2. **Professional:** Completes check-ins, identifies procrastination triggers, and practices interruption tactics in the urge toolkit.
3. **Intentional user:** Takes a scheduled break, follows lessons about comparison and FOMO, and journals privately.

User flow: `Landing → Register → Onboarding → Personalized Goal → Dashboard → Check-in → Insights → Adjust goals`. Journaling, roadmap, focus, and urge toolkit are available at every stage.

## MVP acceptance criteria

| Priority | Feature | Acceptance criterion | Implementation |
|---|---|---|---|
| P0 | Authentication | New account persists; incorrect password fails; sessions are HTTP-only | Implemented |
| P0 | Onboarding | Motivations/platforms/baseline/triggers saved; creates starter goal | Implemented |
| P0 | Dashboard | Real per-user saved summaries with sensible empty states | Implemented |
| P0 | Goal tracking | Time-limit, abstinence, habit goal; ownership checks; primary goal selection | Implemented |
| P0 | Daily check-in | Create/edit check-in with mood, platforms, triggers and reflection | Implemented |
| P0 | Day calendar | Goal met/missed/partial/unrecorded; no penalty for missing data | Implemented |
| P0 | Journal | Create, list, edit and delete private entries | Implemented |
| P0 | Learning roadmap | Six stages, 12 lessons, track per-lesson completion | Implemented |
| P0 | Urge tool | Notice feeling, pause, choose action, optionally log | Implemented |
| P1 | Analytics | Usage chart, frequent triggers, data-grounded insights | Implemented (limited historical range) |
| P1 | Focus | Timer with completion persistence, not a real app blocker | Implemented |
| P1 | Challenges | Optional structured 7/14/30-day practice | Implemented |
| P0 | Privacy | Data export, account deletion, protected personal records | Implemented; legal policy needs customization |
| P2 | AI companion/community | Moderated, privacy-conscious, intentionally scoped | Not implemented |
| P2 | Automatic app tracking/blocking | Requires platform-specific permissions/integrations | Not implemented |

## Success metrics (privacy conscious)

- **Activation:** Percentage of signed-up users completing onboarding and a first check-in.
- **Useful engagement:** Weekly share of users who voluntarily complete a check-in (not raw time spent inside Dopamine Reset).
- **Reported behavior:** Change in self-reported screen time relative to each user's baseline, when sufficient data exists.
- **Self-agency:** User-reported progress toward personal goals rather than leaderboard ranking.
- **Trust:** Rate of successful data exports/deletions; zero known unauthorized cross-account access.

Do not interpret self-reported correlation as scientific proof that the app reduced addiction.

## Nonfunctional requirements

React TypeScript frontend, Express TypeScript backend, MongoDB persistent storage, accessible keyboard navigation, responsive layouts, secure cookie sessions, CSRF handling, API validation, error states, no fabricated statistics, no medical claims, data minimization, ability to delete/export account information.

## Development sequence

1. MERN setup, config and secure auth.
2. Onboarding, dashboard, goals and check-ins.
3. Roadmap, journal and urge toolkit.
4. Focus, challenges, insights, privacy features.
5. Testing, accessible interaction review, SMTP setup, deployment and editorial review.

This repository contains code through step 4 and foundational tests for step 5. A live external deployment and database-backed end-to-end acceptance test are not included.
