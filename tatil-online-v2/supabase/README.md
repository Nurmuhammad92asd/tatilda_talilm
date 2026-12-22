# Ta’til Online v2: database setup

This database already exists in the dedicated `tatil-online` hosted project; do not run installation again there. For a fresh test database, apply the files in order:

1. `schema.sql`
2. Private starter content (owner-only seed file, never publish live answer keys)
3. `hardening.sql`
4. `teacher_scope.sql`
5. `resources_invites.sql`
6. Private extended starter material, then `shuffle_starter.sql` (only before enrollment; keep answer keys private)
7. `notices.sql`
8. `invite_management.sql`
9. `activity_archive.sql`

The `tatil_private` schema must not be added to Supabase's exposed API schemas. No service-role key is needed by the frontend. Public API uses authenticated grants + RLS. Private RPC functions check auth.uid and authorization. The answers table and invitation hashes are outside the exposed schema and have no client table grants.

## First administrator (owner-only action)
1. Configure [Supabase Auth URL configuration](https://supabase.com/dashboard/project/fdrlnyszjbzyqrskiqbr/auth/url-configuration): Site URL `https://tatildatalilm.vercel.app/`; exact redirect URL `https://tatildatalilm.vercel.app/`. Add local development URLs only when needed. Avoid wildcard production redirects.
2. Configure [custom SMTP](https://supabase.com/dashboard/project/fdrlnyszjbzyqrskiqbr/auth/smtp). Supabase default email delivery is not suitable for school-wide onboarding. Keep email confirmation enabled. Test sign-up, verification mail and recovery with school-approved test mailboxes before inviting actual users.
3. School owner signs up on the approved site with their own email and password and confirms the email.
4. Verify the chosen email belongs to the intended school administrator. Then run the following one-time SQL in the dashboard as the project owner, replacing the placeholders yourself. Do not send passwords or service keys in chat.

```sql
insert into public.school_profiles (id, full_name, role, class_id)
select id, 'YOUR_CONFIRMED_ADMIN_NAME', 'admin', null
from auth.users
where lower(email) = lower('YOUR_CONFIRMED_ADMIN_EMAIL')
  and email_confirmed_at is not null
  and not exists (select 1 from public.school_profiles p where p.id = auth.users.id)
returning id, role;
```

A successful insert returns exactly one administrator row. Do not change an existing student to admin without independently verifying identity. After refreshing the site, the administrator can invite teachers and students. Teacher and student permissions are restricted to assigned classes. Named invitation history is scoped; codes may be revoked only before use. The original code is not stored in plain text. Suspension prevents further activity; it does not erase existing records.

## Current hosted verification

On 22 December 2026 the free hosted project contained 14 classes, 66 activities, 165 questions and 165 private answer keys, but zero real accounts. All 9 application tables use RLS. Hosted synthetic security/scoring smoke test rolled back its test users and submissions. Local tests cover roles, invite lifecycle, ranking, archiving and teaching workflows.

## Privacy
- No authentic roster has been imported. Current class labels are based on the prior project's class names only; review them before use.
- Each learner's name is visible to themselves and authorized staff, never displayed on a public leaderboard. Rankings require a verified active account. Actual learner rankings use randomly assigned aliases and explicit opt-in.
- Keep old GitHub history and old deployments containing student records private/restrict access and arrange a documented cleanup before public launch. Removing it from the new tree alone cannot erase history or old deployments.
- Only use school-approved, legally shareable books and links. Starter material is original learning content, not an official syllabus or standardized exam.
