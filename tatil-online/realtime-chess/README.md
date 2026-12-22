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
