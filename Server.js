const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const rooms = {};

io.on("connection", (socket) => {
  socket.on("joinRoom", ({ room, player }) => {
    socket.join(room);

    if (!rooms[room]) rooms[room] = [];

    rooms[room].push({
      id: socket.id,
      name: player,
      country: null,
      x: 0,
      y: 0
    });

    io.to(room).emit("updatePlayers", rooms[room]);
  });

  socket.on("selectCountry", ({ room, country }) => {
    const players = rooms[room] || [];
    const current = players.find(p => p.id === socket.id);

    if (current) current.country = country;

    io.to(room).emit("updatePlayers", players);
  });

  socket.on("move", ({ room, x, y }) => {
    const players = rooms[room] || [];
    const current = players.find(p => p.id === socket.id);

    if (current) {
      current.x = x;
      current.y = y;
    }

    io.to(room).emit("updatePlayers", players);
  });

  socket.on("disconnect", () => {
    for (const room in rooms) {
      rooms[room] = rooms[room].filter(p => p.id !== socket.id);
      io.to(room).emit("updatePlayers", rooms[room]);
    }
  });
});

server.listen(process.env.PORT || 3000, () => {
  console.log("Neon Frontlines server is running");
});
