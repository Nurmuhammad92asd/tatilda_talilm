import express from 'express';
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { WebSocketServer } from 'ws';
import { Chess } from 'chess.js';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({
  server,
  maxPayload: 4096
});

const rooms = new Map();

app.use(express.static(
  new URL('./public', import.meta.url).pathname
));

function send(socket, data) {
  if (socket.readyState === 1) {
    socket.send(JSON.stringify(data));
  }
}

function state(r) {
  return {
    id: r.id,
    white: r.white,
    black: r.black,
    fen: r.game.fen(),
    moves: r.game.history(),
    over: r.game.isGameOver(),
    check: r.game.isCheck(),
    mate: r.game.isCheckmate(),
    turn: r.game.turn(),
    viewers: [...wss.clients].filter(
      s => s.room === r.id &&
      s.role === 'watch'
    ).length
  };
}

function publish() {
  const list = [...rooms.values()].map(state);

  for (const s of wss.clients) {
    send(s, {
      type: 'rooms',
      rooms: list
    });
  }
}

function update(r) {
  for (const s of wss.clients) {
    if (s.room === r.id) {
      send(s, {
        type: 'state',
        ...state(r),
        role: s.role || 'watch'
      });
    }
  }
  publish();
}

wss.on('connection', socket => {
  publish();

  socket.on('close', () => {
    const r = rooms.get(socket.room);
    if (r) update(r);
  });

  socket.on('message', raw => {
    try {
      const m = JSON.parse(raw);

      const name = typeof m.name === 'string'
        ? m.name.trim().slice(0, 80)
        : '';

      if (m.type === 'create') {
        if (!name) {
          throw Error('Ism-familiyangizni kiriting');
        }

        if (rooms.size >= 200) {
          throw Error('Partiyalar limiti');
        }

        const r = {
          id: randomUUID(),
          white: name,
          black: null,
          w: randomUUID(),
          b: null,
          game: new Chess()
        };

        rooms.set(r.id, r);

        socket.room = r.id;
        socket.role = 'w';

        send(socket, {
          type: 'token',
          id: r.id,
          token: r.w
        });

        update(r);
        return;
      }

      const r = rooms.get(m.id);

      if (!r) {
        throw Error('Partiya topilmadi');
      }

      if (m.type === 'watch' || m.type === 'join') {
        socket.room = r.id;
        socket.role = 'watch';

        if (m.token && m.token === r.w) {
          socket.role = 'w';

        } else if (m.token && m.token === r.b) {
          socket.role = 'b';

        } else if (
          m.type === 'join' &&
          name &&
          !r.black
        ) {
          r.black = name;
          r.b = randomUUID();
          socket.role = 'b';

          send(socket, {
            type: 'token',
            id: r.id,
            token: r.b
          });
        }

        update(r);

      } else if (m.type === 'move') {

        if (
          socket.room !== r.id ||
          socket.role !== r.game.turn() ||
          !r.black ||
          r.game.isGameOver()
        ) {
          throw Error('Yurishga ruxsat yo‘q');
        }

        r.game.move({
          from: m.from,
          to: m.to,
          promotion: m.promotion || 'q'
        });

        update(r);
      }

    } catch (error) {
      send(socket, {
        type: 'error',
        message: 'Amal bajarilmadi: ' + error.message
      });
    }
  });
});

server.listen(
  process.env.PORT || 3000,
  '0.0.0.0',
  () => console.log('CHESS ARENA ONLINE')
);
