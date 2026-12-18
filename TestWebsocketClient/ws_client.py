import sys
import asyncio
import websockets

if len(sys.argv) > 1:
    handshake = sys.argv[-1]
else:
    handshake = None

async def listen(handshake_msg=None):
    async with websockets.connect("ws://localhost:8080") as ws:
        if handshake_msg:
            print(f"Sending handshake {handshake_msg}")
            await ws.send(handshake_msg)
        async for message in ws:
            print(message)


asyncio.run(listen(handshake))
