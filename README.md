# NEON FRONTLINES

A browser-based real-time multiplayer modern-world strategy game prototype built with Node.js, Express and Socket.IO.

## Current prototype
- Create or join a world using a room code.
- Up to 20 commanders per room.
- Choose from 20 country options; each country can be controlled by one player per room.
- View connected commanders and place a marker on the strategic map.

## Run locally
1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

## Deploy on Render
This repository includes a `render.yaml` Blueprint. In Render, choose **New + → Blueprint**, connect the GitHub repository `bpiryayi-rgb/neon-frontlines-game`, and deploy the detected service. Render will use `npm install`, `npm start`, and `/health` for its health check.

The free web-service tier may sleep when idle. The current prototype keeps room state in server memory, so room/player state is not persistent across server restarts or deployments. A database and persistent world simulation are still required for an always-on strategy world.

## Planned systems
Economy, diplomacy, alliances, military units, conflict resolution, AI-controlled countries, and persistent world storage.
