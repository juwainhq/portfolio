#!/usr/bin/env python3
"""Static preview server for a Next.js export directory.

Usage: python3 tools/serve.py [port] [dir]

Maps the production base path (/portfolio/...) onto the served directory and
resolves extensionless routes to .html files, so the export behaves exactly
like it does on GitHub Pages.
"""
import http.server
import os
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8081
ROOT = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out"))
BASE = "/portfolio"


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def translate_path(self, path):
        path = path.split("?", 1)[0].split("#", 1)[0]
        if path == BASE or path.startswith(BASE + "/"):
            path = path[len(BASE):] or "/"
        candidate = os.path.join(ROOT, path.lstrip("/"))
        if not os.path.splitext(candidate)[1]:
            if os.path.isfile(candidate + ".html"):
                return candidate + ".html"
            if os.path.isdir(candidate) and os.path.isfile(
                os.path.join(candidate, "index.html")
            ):
                return os.path.join(candidate, "index.html")
        return super().translate_path(path)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    print(f"serving {ROOT} on :{PORT} (base {BASE})")
    http.server.ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
