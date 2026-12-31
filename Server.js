const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 1e5 });

app.use(express.static("public"));

const MAX_PLAYERS = 20;
const rooms = Object.create(null);
const countries = [
  "Iran", "United States", "Russia", "China", "Germany", "United Kingdom",
  "France", "Japan", "Turkey", "India", "Brazil", "Canada", "Australia",
  "Saudi Arabia", "Egypt", "Ukraine", "Poland", "Italy", "South Korea", "Pakistan"
];

function safeRoom(value) {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{2,24}$/.test(value) ? value : null;
}
function safeName(value) {
  return typeof value === "string" ? value.trim().slice(0, 20) : "";
}
function publicPlayers(room) {
  return (rooms[room] || []).map(({ id, name, country, x, y }) => ({ id, name, country, x, y }));
}
function broadcast(room) {
  io.to(room).emit("updatePlayers", publicPlayers(room));
  io.to(room).emit("roomInfo", { count: (rooms[room] || []).length, max: MAX_PLAYERS });
}

io.on("connection", (socket) => {
  socket.on("joinRoom", (payload = {}, ack = () => {}) => {
    const room = safeRoom(payload.room);
    const name = safeName(payload.player);
    if (!room || !name) return ack({ ok: false, error: "Enter a name and a room code (2–24 letters/numbers)." });

    // Rejoining moves this socket out of its previous room membership.
    for (const oldRoom of socket.rooms) {
      if (oldRoom !== socket.id && rooms[oldRoom]) {
        rooms[oldRoom] = rooms[oldRoom].filter(p => p.id !== socket.id);
        broadcast(oldRoom);
        if (!rooms[oldRoom].length) delete rooms[oldRoom];
      }
    }

    if (!rooms[room]) rooms[room] = [];
    const existing = rooms[room].find(p => p.id === socket.id);
    if (!existing && rooms[room].length >= MAX_PLAYERS) {
      return ack({ ok: false, error: "This world is full (20/20 players)." });
    }
    if (existing) existing.name = name;
    else rooms[room].push({ id: socket.id, name, country: null, x: 0, y: 0 });

    socket.join(room);
    socket.data.room = room;
    ack({ ok: true, room });
    broadcast(room);
  });

  socket.on("selectCountry", (payload = {}, ack = () => {}) => {
    const room = socket.data.room;
    const country = payload.country;
    if (!room || !rooms[room] || !countries.includes(country)) {
      return ack({ ok: false, error: "Join a world and choose a listed country." });
    }
    const taken = rooms[room].some(p => p.id !== socket.id && p.country === country);
    if (taken) return ack({ ok: false, error: "That country is already controlled by another player." });
    const player = rooms[room].find(p => p.id === socket.id);
    if (!player) return ack({ ok: false, error: "Player not found." });
    player.country = country;
    ack({ ok: true });
    broadcast(room);
  });

  socket.on("move", (payload = {}) => {
    const room = socket.data.room;
    if (!room || !rooms[room]) return;
    const x = Number(payload.x);
    const y = Number(payload.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const player = rooms[room].find(p => p.id === socket.id);
    if (!player) return;
    player.x = Math.max(0, Math.min(1000, x));
    player.y = Math.max(0, Math.min(520, y));
    broadcast(room);
  });

  socket.on("disconnect", () => {
    const room = socket.data.room;
    if (!room || !rooms[room]) return;
    rooms[room] = rooms[room].filter(p => p.id !== socket.id);
    broadcast(room);
    if (!rooms[room].length) delete rooms[room];
  });
});

app.get("/health", (_req, res) => res.json({ ok: true, game: "Neon Frontlines" }));

server.listen(process.env.PORT || 3000, () => {
  console.log("Neon Frontlines server is running");
});
