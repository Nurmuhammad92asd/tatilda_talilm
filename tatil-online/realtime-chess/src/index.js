import { Chess } from "chess.js";

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,POST,PUT,OPTIONS",
    "access-control-allow-headers": "content-type,authorization"
  }
});

const base64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");

async function signToken(payload, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const body = base64url(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return body + "." + base64url(signature);
}

async function verifyToken(token, secret) {
  if (!token || !secret) return false;
  const [body, signature] = token.split(".");
  if (!body || !signature) return false;
  try {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const raw = Uint8Array.from(atob(signature.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
    const valid = await crypto.subtle.verify("HMAC", key, raw, new TextEncoder().encode(body));
    if (!valid) return false;
    const payload = JSON.parse(atob(body.replace(/-/g, "+").replace(/_/g, "/")));
    return payload.exp > Date.now() && payload.role === "admin";
  } catch (_) { return false; }
}

async function isAdmin(request, env) {
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  return verifyToken(token, env.ADMIN_SESSION_SECRET);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,PUT,OPTIONS",
      "access-control-allow-headers": "content-type,authorization"
    }});
    if (url.pathname === "/health") return json({ ok: true, service: "54-school-platform" });

    if (url.pathname === "/api/admin/login" && request.method === "POST") {
      if (!env.ADMIN_PASSWORD || !env.ADMIN_SESSION_SECRET) return json({ error: "Admin serveri sozlanmagan. ADMIN_PASSWORD va ADMIN_SESSION_SECRET secretlarini kiriting." }, 503);
      let body = {};
      try { body = await request.json(); } catch (_) {}
      if (typeof body.password !== "string" || body.password.length < 1 || body.password !== env.ADMIN_PASSWORD) {
        return json({ error: "Parol noto‘g‘ri." }, 401);
      }
      const token = await signToken({ role: "admin", exp: Date.now() + 12 * 60 * 60 * 1000 }, env.ADMIN_SESSION_SECRET);
      return json({ token, expiresIn: 43200 });
    }

    if (url.pathname === "/api/admin/data") {
      if (!(await isAdmin(request, env))) return json({ error: "Ruxsat yo‘q. Qayta tizimga kiring." }, 401);
      const stub = env.SCHOOL_DATA.get(env.SCHOOL_DATA.idFromName("school-main"));
      if (request.method === "GET") return stub.fetch("https://school-data.internal/admin");
      if (request.method === "PUT") return stub.fetch(new Request("https://school-data.internal/admin", request));
      return json({ error: "Method not allowed" }, 405);
    }

    if (url.pathname === "/api/public/data" && request.method === "GET") {
      const stub = env.SCHOOL_DATA.get(env.SCHOOL_DATA.idFromName("school-main"));
      return stub.fetch("https://school-data.internal/public");
    }

    const roomInfoMatch = url.pathname.match(new RegExp("^/api/rooms/([A-Za-z0-9_-]{4,40})$"));
    if (roomInfoMatch && request.method === "GET") {
      const roomId = roomInfoMatch[1].toUpperCase();
      const stub = env.CHESS_ROOMS.get(env.CHESS_ROOMS.idFromName(roomId));
      return stub.fetch("https://chess-room.internal/info");
    }
    if (url.pathname === "/api/rooms" && request.method === "POST") {
      let body = {};
      try { body = await request.json(); } catch (_) {}
      const tournament = body.tournament === "parents" ? "parents" : "students";
      const random = new Uint8Array(1);
      crypto.getRandomValues(random);
      const hostRole = random[0] % 2 === 0 ? "white" : "black";
      const roomId = crypto.randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase();
      const stub = env.CHESS_ROOMS.get(env.CHESS_ROOMS.idFromName(roomId));
      const init = await stub.fetch("https://chess-room.internal/init", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tournament, hostRole })
      });
      if (!init.ok) return json({ error: "Partiya xonasini yaratib bo‘lmadi." }, 500);
      return json({ roomId, hostRole, tournament });
    }
    const match = url.pathname.match(/^\/room\/([A-Za-z0-9_-]{4,40})$/);
    if (!match) return json({ error: "Yo‘l topilmadi." }, 404);
    const roomId = match[1].toUpperCase();
    const role = url.searchParams.get("role") || "watch";
    if (!["white", "black", "watch"].includes(role)) return json({ error: "Noto‘g‘ri rol." }, 400);
    if (request.headers.get("Upgrade") !== "websocket") return json({ error: "WebSocket ulanishi kerak." }, 426);
    const id = env.CHESS_ROOMS.idFromName(roomId);
    const stub = env.CHESS_ROOMS.get(id);
    const internal = new URL("https://chess-room.internal/connect");
    internal.searchParams.set("role", role);
    internal.searchParams.set("tournament", url.searchParams.get("tournament") === "parents" ? "parents" : "students");
    internal.searchParams.set("name", (url.searchParams.get("name") || "").slice(0, 50));
    internal.searchParams.set("kind", url.searchParams.get("kind") === "Ota-ona" ? "Ota-ona" : "O‘quvchi");
    internal.searchParams.set("participant", (url.searchParams.get("participant") || "").slice(0, 80));
    return stub.fetch(new Request(internal, request));
  }
};

export class SchoolData {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/admin" && request.method === "GET") {
      const data = await this.ctx.storage.get("schoolData");
      return json({ initialized: Boolean(data), data: data || null });
    }
    if (url.pathname === "/admin" && request.method === "PUT") {
      let data;
      try { data = await request.json(); } catch (_) { return json({ error: "JSON formati noto‘g‘ri." }, 400); }
      if (!data || !Array.isArray(data.students) || !Array.isArray(data.teachers)) return json({ error: "O‘quvchi va o‘qituvchi ro‘yxati talab qilinadi." }, 400);
      const safe = {
        students: data.students.map((s, i) => ({
          id: Number(s.id) || Date.now() + i,
          name: String(s.name || "").trim().slice(0, 120),
          class: String(s.class || "").trim().toUpperCase().slice(0, 8),
          score: Math.max(0, Math.min(100, Number(s.score) || 0)),
          booksRead: Math.max(0, Number(s.booksRead) || 0),
          onlineHours: Math.max(0, Number(s.onlineHours) || 0)
        })).filter(s => s.name && /^\d{1,2}-[A-Z]$/.test(s.class)),
        teachers: data.teachers.map(t => ({
          id: String(t.id || crypto.randomUUID()),
          name: String(t.name || "").trim().slice(0, 120),
          subject: String(t.subject || "").trim().slice(0, 120),
          position: String(t.position || "Fan o‘qituvchisi").trim().slice(0, 120)
        })).filter(t => t.name && t.subject),
        tasks: Array.isArray(data.tasks) ? data.tasks.slice(0, 500) : [],
        news: Array.isArray(data.news) ? data.news.slice(0, 500) : [],
        updatedAt: new Date().toISOString()
      };
      await this.ctx.storage.put("schoolData", safe);
      return json({ ok: true, updatedAt: safe.updatedAt });
    }
    if (url.pathname === "/public" && request.method === "GET") {
      const data = await this.ctx.storage.get("schoolData");
      if (!data) return json({ initialized: false, students: [], teachers: [], tasks: [], news: [] });
      return json({ initialized: true, students: data.students, teachers: data.teachers, tasks: data.tasks, news: data.news, updatedAt: data.updatedAt });
    }
    return json({ error: "Not found" }, 404);
  }
}

export class ChessRoom {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }

  async getRoom() {
    return (await this.ctx.storage.get("room")) || {
      moves: [], players: { white: null, black: null }, tournament: "students",
      hostRole: "white", result: null, createdAt: Date.now()
    };
  }
  async saveRoom(room) { await this.ctx.storage.put("room", room); }
  gameFrom(room) {
    const game = new Chess();
    for (const move of room.moves || []) {
      const applied = game.move({ from: move.from, to: move.to, promotion: move.promotion || "q" });
      if (!applied) throw new Error("Partiya yurishlari buzilgan.");
    }
    return game;
  }
  snapshot(room) {
    const sockets = this.ctx.getWebSockets();
    const online = {
      white: sockets.some(ws => ws.deserializeAttachment()?.role === "white"),
      black: sockets.some(ws => ws.deserializeAttachment()?.role === "black")
    };
    const game = this.gameFrom(room);
    return {
      type: "state", roomId: this.ctx.id.toString(), fen: game.fen(), moves: room.moves,
      players: room.players, tournament: room.tournament || "students", hostRole: room.hostRole || "white",
      online, turn: game.turn() === "w" ? "white" : "black", check: game.isCheck(),
      result: room.result, gameOver: game.isGameOver()
    };
  }
  send(ws, payload) { try { ws.send(JSON.stringify(payload)); } catch (_) {} }
  async broadcast(room) {
    const payload = JSON.stringify(this.snapshot(room));
    for (const ws of this.ctx.getWebSockets()) { try { ws.send(payload); } catch (_) {} }
  }
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/info" && request.method === "GET") {
      const room = await this.getRoom();
      return json({ tournament: room.tournament || "students", hostRole: room.hostRole || "white" });
    }
    if (url.pathname === "/init" && request.method === "POST") {
      const data = await request.json();
      const room = await this.getRoom();
      room.tournament = data.tournament === "parents" ? "parents" : "students";
      room.hostRole = data.hostRole === "black" ? "black" : "white";
      await this.saveRoom(room);
      return json({ ok: true });
    }
    if (request.headers.get("Upgrade") !== "websocket") return new Response("WebSocket required", { status: 426 });
    const role = url.searchParams.get("role") || "watch";
    const participant = url.searchParams.get("participant") || crypto.randomUUID();
    const name = (url.searchParams.get("name") || "").trim().slice(0, 50);
    const kind = url.searchParams.get("kind") === "Ota-ona" ? "Ota-ona" : "O‘quvchi";
    const tournament = url.searchParams.get("tournament") === "parents" ? "parents" : "students";
    const room = await this.getRoom();
    if ((room.tournament || "students") !== tournament) return new Response("Bu xona boshqa turnirga tegishli.", { status: 403 });
    if ((tournament === "students" && kind !== "O‘quvchi") || (tournament === "parents" && kind !== "Ota-ona")) return new Response("Tanlangan maqom ushbu turnirga mos emas.", { status: 403 });
    if (role === "white" || role === "black") {
      const occupied = this.ctx.getWebSockets().some(ws => {
        const attachment = ws.deserializeAttachment() || {};
        return attachment.role === role && attachment.participant !== participant;
      });
      if (occupied) return new Response("Bu tomon band. Tomosha rejimida kiring.", { status: 409 });
      room.players[role] = { name: name || (role === "white" ? "Oq o‘yinchi" : "Qora o‘yinchi"), kind };
      await this.saveRoom(room);
    }
    const pair = new WebSocketPair();
    const client = pair[0], server = pair[1];
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ role, participant });
    this.send(server, this.snapshot(room));
    await this.broadcast(room);
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, message) {
    let data;
    try { data = JSON.parse(message); } catch (_) { return this.send(ws, { type: "error", message: "Xabar formati noto‘g‘ri." }); }
    const attachment = ws.deserializeAttachment() || { role: "watch" };
    const role = attachment.role;
    if (data.type === "profile") {
      if (role !== "white" && role !== "black") return;
      const room = await this.getRoom();
      room.players[role] = { name: String(data.name || "").trim().slice(0, 50) || (role === "white" ? "Oq o‘yinchi" : "Qora o‘yinchi"), kind: data.kind === "Ota-ona" ? "Ota-ona" : "O‘quvchi" };
      await this.saveRoom(room);
      return this.broadcast(room);
    }
    if (data.type === "new-game" || data.type === "resign" || data.type === "move") {
      if (role !== "white" && role !== "black") return this.send(ws, { type: "error", message: "Tomoshabin yurish qila olmaydi." });
      const room = await this.getRoom();
      if (data.type === "new-game") {
        if (role !== (room.hostRole || "white")) return this.send(ws, { type: "error", message: "Yangi partiyani xonani ochgan o‘yinchi boshlashi mumkin." });
        room.moves = []; room.result = null; await this.saveRoom(room); return this.broadcast(room);
      }
      if (room.result) return this.send(ws, { type: "error", message: "Partiya yakunlangan." });
      const game = this.gameFrom(room);
      if (data.type === "resign") {
        room.result = { type: "win", winner: role === "white" ? "black" : "white", reason: "Raqib taslim bo‘ldi." };
        await this.saveRoom(room); return this.broadcast(room);
      }
      if (game.turn() !== (role === "white" ? "w" : "b")) return this.send(ws, { type: "error", message: "Hozir sizning navbatingiz emas." });
      let move;
      try { move = game.move({ from: String(data.from || ""), to: String(data.to || ""), promotion: ["q", "r", "b", "n"].includes(data.promotion) ? data.promotion : "q" }); } catch (_) { move = null; }
      if (!move) return this.send(ws, { type: "error", message: "Bu yurish shaxmat qoidalariga mos emas." });
      room.moves.push({ from: move.from, to: move.to, promotion: move.promotion || "q", san: move.san });
      if (game.isCheckmate()) room.result = { type: "win", winner: role, reason: "Mot!" };
      else if (game.isDraw()) room.result = { type: "draw", reason: "Durang." };
      await this.saveRoom(room); return this.broadcast(room);
    }
  }
  async webSocketClose() { const room = await this.getRoom(); await this.broadcast(room); }
  async webSocketError() { const room = await this.getRoom(); await this.broadcast(room); }
}
