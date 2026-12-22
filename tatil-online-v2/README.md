# Ta’til Online | 54-maktab — v2

A new responsive Uzbek education portal with real Supabase Auth + PostgreSQL backend. This is a **development candidate; no Vercel deployment is authorized automatically**.

## Run locally
Node.js 22.12+ (24 also works). 
```sh
npm ci
cp .env.example .env.local
# Fill in the public Supabase URL and publishable key.
npm run dev -- --host 127.0.0.1
npm run build
npm test
```
The demo works without Supabase and uses fictional activities only. Demo work stays in the current browser. Production uses a dedicated Supabase project with an authenticated session, named single-use class invitation, RLS, and server-side scoring.

## Features
- Account registration, email verification, login and password reset.
- Named one-time student/teacher invitations, up to 30 per batch; 7-day expiration, audit status and revocation.
- Student home, assignments, quizzes, reading text and linked educational resources, results and opt-in aliases in class/school rankings. Personal subject progress, seven-day activity and private achievement milestones.
- Teacher: assigned classes, publish activities, quizzes with private answer keys, review written work, filtered results and CSV export. Class completion monitoring including missing work. Reversible activity archiving with previous submissions preserved.
- Class and school announcements; scheduled online classes with school-approved external meeting links.
- Hosted starter library: 66 original activities and 165 questions, six activities and fifteen questions for each grade 1–11. The school must review content before assigning it. 14 class labels are configured; no authentic learner/teacher accounts are imported.
- Administrator: class creation, teacher class scope, named invitations, account suspension/reactivation, results.
- Local two-player chess with legal moves, promotion and undo. Not an online multiplayer or spectator service.
- Demo grade selector, sample assessments, example progress and local chess. No live answer keys in bundle.

## Rank logic
Each available, non-archived activity is worth up to 100 points. Archive and restore recalculate ranks; historic submissions are retained. Total earned points divided by number of available activities gives a normalized percentage. Unsubmitted and ungraded tasks temporarily contribute zero, and a written task is graded once by authorized staff. A reading result at least 60% is counted as completed mutolaa. Equal scores share a rank. Class scores are averages of active learners. Class-wide leaderboard requires at least three learners for student viewers. Personal names never appear in the ranking endpoint; top individual aliases require opt-in.

## Deploy: ONLY with owner permission
- `git.deploymentEnabled` is false in the Vercel config. Do not enable automatic deploys.
- Project root for source build: `tatil-online-v2`, framework Vite, npm install/build, `dist` output.
- For the existing static Vercel root `tatil-online`, use only the tested dist bundle in that directory; no SQL, private seed or historical roster.
- Set environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Never put service role keys in frontend.
- Before publication: configure email SMTP and authorized redirect URLs; bootstrap first verified admin using `supabase/README.md`; review actual classes; protect old personal data. Do not publish students' full names, birth dates, IDs or documents in code or public rankings.
- Run all browser tests (demo, staff UI, authentication) with a supported Chromium: `CHROMIUM_PATH=/path/to/chromium python tests/browser_test.py` (requires Python Playwright); repeat for tests/staff_browser_test.py and tests/auth_browser_test.py. These use synthetic transport fixtures and never deliver real emails. Database test uses PGlite and verifies policies, enrollment, answer-key isolation, server-scoring, role escalation rejection, teacher multi-class permissions and invite-name matching.
