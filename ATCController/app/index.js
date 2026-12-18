const express = require('express');
const http = require('http');
const path = require('path');
const WebSocket = require('ws');

const app = express();

// Serve the controller page
app.use(express.static(path.join(__dirname, 'public')));

// One HTTP server carries both the web page and the WebSocket connections
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Map of client name ("Starling" = the game, "Controller" = the phone) to socket
const clients = new Map();

function forward(target, message, isBinary) {
    const ws = clients.get(target);
    if (ws && ws.readyState === WebSocket.OPEN) {
        console.log(`sending message ${message} to ${target}`);
        ws.send(message, { binary: isBinary });
    }
}

wss.on('connection', (ws) => {
    console.log('Client connected');

    ws.on('message', (data, isBinary) => {
        // ws delivers a Buffer; keep text frames as text when forwarding them.
        const message = isBinary ? data : data.toString();
        console.log(`Received a message: ${message}`);

        if (message == "Hello from Starling") {
            console.log("Identified Starling client");
            clients.set("Starling", ws);
            ws.send(String(message));
        } else if (message == "Hello from Controller") {
            console.log("Identified controller");
            clients.set("Controller", ws);
        }

        // Controller -> game: "Starling: upArrow clicked" etc.
        // Game -> controller: "Controller: <status>", e.g. "Controller: gameOver"
        if (message.includes("Starling: ")) {
            forward("Starling", message, isBinary);
        } else if (message.includes("Controller: ")) {
            forward("Controller", message, isBinary);
        }
    });

    ws.on('close', () => {
        console.log('Client disconnected');
        for (const [key, clientWs] of clients) {
            if (clientWs === ws) {
                clients.delete(key);
                break;
            }
        }
    });
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
