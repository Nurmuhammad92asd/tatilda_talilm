# 54-maktab Live Chess server

This folder contains the Cloudflare Worker + Durable Objects backend for real-time school chess.

## Deploy once

1. Open Cloudflare Dashboard → Workers & Pages → Create → Worker.
2. Or deploy this folder with Node.js installed:
   `npm install`
   `npx wrangler login`
   `npm run deploy`
3. Copy the Worker URL, for example `https://54-maktab-live-chess.<account>.workers.dev`.
4. Open the chess page, paste that URL into **Onlayn server manzili**, and save it. It is saved in the browser.
5. Choose **O‘quvchilar turniri** or **Ota-onalar turniri**, select the matching participant status, enter the participant name, and create a room.
6. The server randomly assigns the room creator white or black. Share the generated opponent link with the second player and the spectator link with viewers. The opponent automatically receives the other color.

## Tournament rules

- Student rooms accept only participants with the **O‘quvchi** status.
- Parent rooms accept only participants with the **Ota-ona** status.
- The Worker checks tournament and status on every connection; a player cannot join a room from the other tournament.
- Spectators can watch either tournament but cannot make moves.
- The room creator may start a new game; legal moves and results are synchronized to all connected devices.

The Worker uses Durable Objects to keep room state and broadcast legal moves. No API secret is placed in the public website.


## Admin panel and shared school data

The same Worker also provides the protected admin API and persistent school roster storage.

1. In this folder run npm install.
2. Log in with npx wrangler login.
3. Set a strong private admin password with: npx wrangler secret put ADMIN_PASSWORD
4. Set a separate random signing secret (at least 32 random characters) with: npx wrangler secret put ADMIN_SESSION_SECRET
5. Deploy with npm run deploy. The v2 Durable Object migration creates the school-data storage class.
6. Open the site at /admin.html. Enter the deployed Worker URL and the admin password.
7. The first successful admin login seeds the server with the current safe roster fields. After that, student and teacher changes are saved in Cloudflare Durable Object storage and can be read by the public site from other devices.

Admin API:
- POST /api/admin/login — checks the password and issues a short-lived signed session.
- GET/PUT /api/admin/data — protected roster management.
- GET /api/public/data — public display fields only.

Only student name, class, score, books-read count and online hours are stored. No PINFL, birth date, passport/document details, gender or address fields are used. Never commit the raw source roster CSV to the public repository.
