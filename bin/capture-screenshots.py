#!/usr/bin/env python3
"""
Screenshot Capture Tool using Chrome DevTools Protocol (CDP)
Captures pixel-perfect desktop and authentic mobile viewports.
"""
import base64
import http.server
import json
import os
import socket
import socketserver
import struct
import subprocess
import threading
import time
import urllib.request

PORT = 13135
CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
ARTIFACT_DIR = "/Users/timbernhard/.gemini/antigravity-cli/brain/9e75d2d9-bb6a-48cf-9537-99f30c0dbfad"

os.makedirs(ARTIFACT_DIR, exist_ok=True)

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory="public", **kwargs)
    def log_message(self, format, *args):
        pass

def run_server():
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        httpd.serve_forever()

server_thread = threading.Thread(target=run_server, daemon=True)
server_thread.start()
time.sleep(1)

targets = [
    {
        "name": "desktop-en-dark.png",
        "url": f"http://localhost:{PORT}/?theme=dark",
        "width": 1280,
        "height": 850,
        "mobile": False
    },
    {
        "name": "desktop-en-light.png",
        "url": f"http://localhost:{PORT}/?theme=light",
        "width": 1280,
        "height": 850,
        "mobile": False
    },
    {
        "name": "desktop-de-dark.png",
        "url": f"http://localhost:{PORT}/de/?theme=dark",
        "width": 1280,
        "height": 850,
        "mobile": False
    },
    {
        "name": "desktop-post-dark.png",
        "url": f"http://localhost:{PORT}/blog/en/2026/citeauthors-of-multiple-publications-in-latex/?theme=dark",
        "width": 1280,
        "height": 850,
        "mobile": False
    },
    {
        "name": "mobile-en-dark.png",
        "url": f"http://localhost:{PORT}/?theme=dark",
        "width": 390,
        "height": 844,
        "mobile": True
    },
    {
        "name": "desktop-search-modal.png",
        "url": f"http://localhost:{PORT}/?theme=dark",
        "width": 1280,
        "height": 850,
        "mobile": False,
        "action": "document.querySelector('.search-trigger-btn').click(); setTimeout(() => { const inp = document.getElementById('search-modal-input'); if(inp) { inp.value = 'latex'; inp.dispatchEvent(new Event('input')); } }, 200);"
    },
    {
        "name": "desktop-about-section.png",
        "url": f"http://localhost:{PORT}/?theme=dark",
        "width": 1280,
        "height": 850,
        "mobile": False,
        "action": "document.getElementById('about').scrollIntoView();"
    }
]

def capture_target(target):
    debug_port = 9330
    chrome_cmd = [
        CHROME_PATH,
        "--headless=new",
        f"--remote-debugging-port={debug_port}",
        "--disable-gpu",
        target["url"]
    ]
    proc = subprocess.Popen(chrome_cmd)
    time.sleep(1.5)
    try:
        tabs = json.loads(urllib.request.urlopen(f"http://localhost:{debug_port}/json").read())
        page = [t for t in tabs if t.get("type") == "page"][0]
        ws_url = page["webSocketDebuggerUrl"]
        host, port = ws_url.replace("ws://", "").split("/devtools/page/")[0].split(":")
        path = "/devtools/page/" + ws_url.split("/devtools/page/")[1]

        s = socket.socket()
        s.connect((host, int(port)))
        key = base64.b64encode(os.urandom(16)).decode()
        handshake = f"GET {path} HTTP/1.1\r\nHost: {host}:{port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n"
        s.sendall(handshake.encode())
        s.recv(4096)

        def recv_exact(n):
            buf = bytearray()
            while len(buf) < n:
                c = s.recv(n - len(buf))
                if not c:
                    raise EOFError
                buf.extend(c)
            return buf

        def cdp_cmd(cid, method, params=None):
            payload = json.dumps({"id": cid, "method": method, "params": params or {}}).encode()
            mask = os.urandom(4)
            h = bytearray([0x81])
            l = len(payload)
            if l <= 125:
                h.append(0x80 | l)
            elif l <= 65535:
                h.extend([0x80 | 126, (l >> 8) & 0xff, l & 0xff])
            else:
                h.extend([0x80 | 127] + [(l >> (8*i)) & 0xff for i in range(7, -1, -1)])
            h.extend(mask)
            masked = bytearray(b ^ mask[i % 4] for i, b in enumerate(payload))
            s.sendall(h + masked)

            # read frame
            f = recv_exact(2)
            plen = f[1] & 0x7f
            if plen == 126:
                plen = struct.unpack(">H", recv_exact(2))[0]
            elif plen == 127:
                plen = struct.unpack(">Q", recv_exact(8))[0]
            return json.loads(recv_exact(plen).decode("utf-8"))

        # Set device metrics override
        cdp_cmd(1, "Emulation.setDeviceMetricsOverride", {
            "width": target["width"],
            "height": target["height"],
            "deviceScaleFactor": 2 if target["mobile"] else 1,
            "mobile": target["mobile"]
        })
        time.sleep(0.8) # allow canvas & fonts to render

        if target.get("action"):
            cdp_cmd(5, "Runtime.evaluate", {"expression": target["action"]})
            time.sleep(1.0) # allow search index load and results render

        shot = cdp_cmd(2, "Page.captureScreenshot", {"format": "png"})
        raw_bytes = base64.b64decode(shot["result"]["data"])
        out_path = os.path.join(ARTIFACT_DIR, target["name"])
        with open(out_path, "wb") as f:
            f.write(raw_bytes)
        print(f"Captured {target['name']} -> {out_path} ({len(raw_bytes)} bytes)")
        s.close()
    finally:
        proc.terminate()
        proc.wait()

print("Capturing 5 high-fidelity screenshots via CDP...")
for t in targets:
    capture_target(t)
    time.sleep(0.5)

print("All screenshots captured successfully.")
