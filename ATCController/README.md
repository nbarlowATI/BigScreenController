# ATCController
Remote control for ATC game, allowing people to select and control aircraft via a webapp on e.g. a mobile phone, while the game frontend and backend run on another device.
The communication between the controller app and the frontend is done via websockets.

`app/index.js` is both the web server for the controller page (`app/public/index.html`) and the websockets server that passes messages between the controller and the game.

## Running locally

```
cd app
npm install
node index.js
```

Then open `http://<this machine's IP>:8080` on the phone. Set `PORT` to use a different port. The page connects back to whichever server served it, so there is no address to edit.

The game connects to the same server (`ws://<host>:8080`) and sends `Hello from Starling` to identify itself.

## Docker

```
docker build -t atccontroller .
docker run -p 8080:8080 atccontroller
```
