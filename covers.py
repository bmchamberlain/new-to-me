#!/usr/bin/env python3
"""Lets the New to me page put BGG covers in a saved image. Run it, save the image, then press Ctrl+C.

Listens on this computer only, and only fetches from BGG's image server.
"""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

HOST, PORT = "cf.geekdo-images.com", 8377
MAX_BYTES = 15_000_000


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


opener = build_opener(NoRedirect)


class Handler(BaseHTTPRequestHandler):
    def reply(self, code, body=b"", kind="text/plain"):
        self.send_response(code)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        req = urlsplit(self.path)
        if req.path == "/ping":
            return self.reply(200, b"new-to-me")
        url = parse_qs(req.query).get("u", [""])[0]
        target = urlsplit(url)
        if req.path != "/cover" or target.scheme != "https" or target.netloc != HOST:
            return self.reply(400)
        try:
            with opener.open(Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=15) as r:
                kind, body = r.headers.get_content_type(), r.read(MAX_BYTES)
        except (OSError, ValueError):
            return self.reply(502)
        if not kind.startswith("image/"):
            return self.reply(502)
        self.reply(200, body, kind)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    print("Ready. Go back to the page and click Save as image. Press Ctrl+C here when done.", flush=True)
    try:
        ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
    except KeyboardInterrupt:
        pass
