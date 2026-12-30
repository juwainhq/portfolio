#!/usr/bin/env python3
"""Static preview server for the portfolio export.

Serves the repo root while mapping the production base path (/portfolio/...)
to the same files, so absolute asset URLs from the Next.js export work both
in local preview and on GitHub Pages.
"""
import http.server
import os
import sys
from urllib.parse import unquote

ROOT = os.path.dirname(os.path.abspath(__file__))
BASE = "/portfolio"


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def translate_path(self, path):
        path = path.split("?", 1)[0].split("#", 1)[0]
        if path == BASE or path.startswith(BASE + "/"):
            path = path[len(BASE):] or "/"
        # Next export routes have no extension: /work -> work.html
        candidate = os.path.join(ROOT, path.lstrip("/"))
        if not os.path.splitext(candidate)[1]:
            if os.path.isfile(candidate + ".html"):
                return candidate + ".html"
            if os.path.isdir(candidate) and os.path.isfile(
                os.path.join(candidate, "index.html")
            ):
                return os.path.join(candidate, "index.html")
        return super().translate_path(path)

    def send_head(self):
        # Never serve dot-files or dot-directories (.git, .env, .freebuff, ...).
        # The server binds to 0.0.0.0 for the live preview, so exposing the
        # repository metadata here would leak it to anyone who can reach it.
        raw_path = unquote(self.path.split("?", 1)[0].split("#", 1)[0])
        if any(part.startswith(".") for part in raw_path.split("/") if part):
            self.send_error(404, "Not Found")
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    http.server.ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()
