#!/usr/bin/env python3
"""Static preview server for the hand-authored site.

Serves the repo root while mapping the production base path (/portfolio/...)
to the same files, so absolute URLs that GitHub Pages serves under
/portfolio/ work locally too. Extensionless paths resolve to .html files.
"""
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
BASE = "/portfolio"


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def translate_path(self, path):
        path = path.split("?", 1)[0].split("#", 1)[0]
        if path == BASE or path.startswith(BASE + "/"):
            path = path[len(BASE):] or "/"
        # Extensionless routes: /work -> work.html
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
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    http.server.ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()
