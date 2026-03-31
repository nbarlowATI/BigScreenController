# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the Server

No `package.json` exists. Install dependencies manually before first run:

```bash
npm install express ws
node DOOMController/app/index.js
```

Server runs on port 8080 by default; override with `PORT` environment variable.

## Architecture

This is a **WebSocket message broker** connecting two clients:

- **DOOM** — the game application running on the big screen
- **Controller** — the web UI served at `http://localhost:8080`, opened on a mobile device

### Message Protocol

Clients identify themselves on connect by sending a literal string:
- `"Hello from DOOM"` → registered as `"DOOM"` in the clients map
- `"Hello from Controller"` → registered as `"Controller"`

Subsequent messages are routed by prefix:
- `"DOOM: ..."` → forwarded to the DOOM client (controller → game)
- `"Controller: ..."` → forwarded to the Controller client (game → controller UI)

The game sends status updates in the form `"Controller: <status>"`. The controller parses the second word as the status string and calls `updateView(status)`.

### Controller UI Views

The HTML controller ([DOOMController/app/public/index.html](DOOMController/app/public/index.html)) has three mutually-exclusive views toggled by CSS class `active`:

| View ID | Triggered by status | Shows |
|---|---|---|
| `gameRunning` | `gameRunning` (default) | Directional arrows + "Select next aircraft" |
| `gameOverInitialEntry` | `gameOverInitialEntry` | On-screen keyboard for entering initials |
| `button-view` | `gameLoading`, `gameCountdown`, `gameOver`, `gameRestart`, `gameStart`, `gameOverAnalysis`, `gameScoreboard` | Large button (text changes per status) |

## Notes

- The server uses `==` (not `===`) intentionally when comparing WebSocket messages to handle potential type coercion with Buffer/string comparisons.
