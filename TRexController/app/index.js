const express = require('express');
const http = require('http');
const WebSocket = require('ws');

const app = express();

// Serve static files or your web app
app.use(express.static('public'));

// Create HTTP server
const server = http.createServer(app);

// Create WebSocket server on top of HTTP server
const wss = new WebSocket.Server({ server });

// Map of clients with identifiers
const clients = new Map();


wss.on('connection', (ws) => {
  console.log('Client connected');

  ws.on('message', (data, isBinary) => {
      // ws delivers a Buffer; turn text frames into a string so they are forwarded as text, not binary.
      const message = isBinary ? data : data.toString();
      console.log(`Received a message: ${message}`);

      if (message === "TREG") {
	  console.log("Identified TREG client");
	  clients.set("TREG", ws);
	  ws.send(message);
	  return;
      }

      // Forward everything else (joystick positions, "centred", "open", "close", "start")
      // to the TREG client, once it has done its handshake.
      const treg = clients.get("TREG");
      if (treg && treg !== ws && treg.readyState === WebSocket.OPEN) {
	  console.log("sending message " + message + " to TREG");
	  treg.send(message, { binary: isBinary });
      }
  });

  ws.on('close', () => {
      console.log('Client disconnected');
      for (let [key, clientWs] of clients) {
      if (clientWs === ws) {
        clients.delete(key);
        break;
      }
    }
  });
});

// Start the server
const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
