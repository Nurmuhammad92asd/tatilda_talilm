# Tatil Online — Cloudflare Worker

This folder is the server for the complete Tatil Online platform, not a standalone chess app.

## What it serves

- The full static website from \`../\` (the \`tatil-online/\` directory).
- Admin login and protected school data management.
- Class assignments, reading lists, quizzes and result records.
- Student quiz submissions are checked on the server; correct answers are not sent by the public API.
- Durable Object storage for school data and real-time chess rooms. Chess is one module inside the platform.

## Cloudflare deployment

In the Cloudflare Git build settings, set:

- Root directory: \`tatil-online/realtime-chess\`
- Build command: \`npm install\`
- Deploy command: \`npm run deploy\`

Or use a terminal:

\`\`\`bash
cd tatil-online/realtime-chess
npm install
npx wrangler login
npm run deploy
\`\`\`

The Worker serves the site at the root URL and the APIs at \`/api/...\`.

## Required secrets

Set these as Worker secrets in Cloudflare (never commit them):

\`\`\`bash
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put ADMIN_SESSION_SECRET
\`\`\`

Use a strong administrator password and a separate random signing secret of at least 32 characters.

## Data privacy

Only a small public student record is used: student ID, full name, class and birth year, plus learning-progress totals used for rankings. Do not upload source spreadsheets or CSV exports containing passport, PINFL, document, address, exact date of birth or other sensitive fields.

## Important

A student's class/name selection is an identification convenience, not password-based identity verification. For reliable protection against impersonation, add individual student access codes or school-managed accounts before using high-stakes assessments.
