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
5. Create a room. Share the black-player link with the opponent and the spectator link with viewers.

The Worker uses Durable Objects to keep the room state and broadcast legal moves to all connected devices. No API secret is placed in the public website.
