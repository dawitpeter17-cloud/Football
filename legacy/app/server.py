#!/usr/bin/env python3
"""TactiScope Football Analyser — stdlib-only backend.

Serves the single-page app, stores projects as JSON under data/projects/,
and proxies chat requests to an OpenAI-compatible endpoint when configured
(env CHAT_API_BASE_URL / CHAT_API_KEY / CHAT_MODEL, or per-request config
from the Settings UI). With no API configured, /api/chat returns a local
summary built from the supplied project context.
"""
import json
import os
import re
import time
import urllib.error
import urllib.request
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data" / "projects"
DATA.mkdir(parents=True, exist_ok=True)
# Load .env next to server.py (KEY=VALUE lines; real env vars win).
_env_file = ROOT / ".env"
if _env_file.exists():
    for _line in _env_file.read_text(encoding="utf-8").splitlines():
        _line = _line.strip()
        if _line and not _line.startswith("#") and "=" in _line:
            _k, _v = _line.split("=", 1)
            os.environ.setdefault(_k.strip(), _v.strip().strip('"').strip("'"))
PORT = int(os.environ.get("PORT", "8765"))
HOST = os.environ.get("HOST", "0.0.0.0")
MAX_BODY = int(os.environ.get("MAX_BODY_BYTES", str(25 * 1024 * 1024)))
ID_RE = re.compile(r"^[A-Za-z0-9_-]{1,80}$")


def project_path(pid):
    if not ID_RE.match(pid or ""):
        return None
    return DATA / f"{pid}.json"


def read_json(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


def local_chat_reply(body):
    ctx = body.get("context") or {}
    stats = ctx.get("stats") or {}
    actions = ctx.get("actions") or []
    total = stats.get("total", len(actions))
    by_action = stats.get("byAction") or {}
    top = sorted(by_action.items(), key=lambda kv: -kv[1])[:5]
    lines = [
        f"Local engine summary for {ctx.get('projectName', 'this project')}: "
        f"{total} tagged action(s)."
    ]
    if top:
        lines.append("Most tagged: " + ", ".join(f"{k} ({v})" for k, v in top) + ".")
    if actions:
        first = actions[0]
        lines.append(
            f"First tagged moment: {first.get('type', 'action')} at "
            f"{int(first.get('start', 0)) // 60:02d}:{int(first.get('start', 0)) % 60:02d}."
        )
    lines.append(
        "Connect an API in Settings (or set CHAT_API_BASE_URL / CHAT_API_KEY / "
        "CHAT_MODEL) for full video-aware answers."
    )
    return "\n".join(lines)


def call_chat_api(body):
    cfg = body.get("config") or {}
    base = (cfg.get("baseUrl") or os.environ.get("CHAT_API_BASE_URL") or "").rstrip("/")
    key = cfg.get("apiKey") or os.environ.get("CHAT_API_KEY") or ""
    model = cfg.get("model") or os.environ.get("CHAT_MODEL") or "gpt-4o-mini"
    if not base:
        return None  # signal: use local fallback
    url = base if base.endswith("/chat/completions") else base + "/chat/completions"
    ctx = body.get("context") or {}
    system = (
        "You are a football video-analysis assistant inside an analysis app. "
        "Use the structured project context (tagged actions with timestamps in "
        "seconds, players, labels, notes, statistics). Cite moments as [mm:ss] "
        "so the UI can make them clickable. Be specific and concise.\n"
        "Project context JSON:\n" + json.dumps(ctx)[:60000]
    )
    messages = [{"role": "system", "content": system}]
    for m in body.get("messages") or []:
        if m.get("role") in ("user", "assistant") and m.get("content"):
            messages.append({"role": m["role"], "content": str(m["content"])[:8000]})
    payload = json.dumps({"model": model, "messages": messages}).encode()
    req = urllib.request.Request(url, data=payload, method="POST")
    req.add_header("Content-Type", "application/json")
    if key:
        req.add_header("Authorization", f"Bearer {key}")
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = json.loads(resp.read().decode("utf-8", "replace"))
    reply = data["choices"][0]["message"]["content"]
    return {"mode": "api", "model": model, "reply": reply}


class Handler(BaseHTTPRequestHandler):
    server_version = "TactiScope/1.0"

    def log_message(self, fmt, *args):
        print(f"[{time.strftime('%H:%M:%S')}] {fmt % args}")

    def send_json(self, obj, status=200):
        raw = json.dumps(obj).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def body_json(self):
        """Parsed JSON body, {} for empty, None for invalid/oversized.
        Callers must turn None into a safe 400/413 JSON error."""
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            return None
        if length <= 0:
            return {}
        if length > MAX_BODY:
            self.rfile.read(min(length, MAX_BODY + 1))
            return None
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8", "replace"))
        except Exception:
            return None
        return data if isinstance(data, dict) else None

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/config":
            return self.send_json({
                "ok": True, "app": "TactiScope Football Analyser", "version": "1.0",
                "chatConfigured": bool(os.environ.get("CHAT_API_BASE_URL")),
                "chatModel": os.environ.get("CHAT_MODEL") or None,
                "pitchDefaults": {"preset": "FIFA 105×68", "length": 105, "width": 68,
                                  "markings": {"penaltyDepth": 16.5, "penaltyWidth": 40.32,
                                               "goalAreaDepth": 5.5, "goalAreaWidth": 18.32,
                                               "penaltySpot": 11, "centreRadius": 9.15,
                                               "goalWidth": 7.32}},
                "maxBodyBytes": MAX_BODY,
            })
        if path == "/api/health":
            return self.send_json({
                "ok": True, "app": "TactiScope Football Analyser",
                "chatConfigured": bool(os.environ.get("CHAT_API_BASE_URL")),
                "time": int(time.time()),
            })
        if path == "/api/projects":
            items = []
            for f in sorted(DATA.glob("*.json")):
                p = read_json(f)
                if p:
                    items.append({k: p.get(k) for k in
                                  ("id", "name", "competition", "date", "updatedAt", "team1Name", "team2Name", "score", "venue")})
            items.sort(key=lambda x: x.get("updatedAt") or 0, reverse=True)
            return self.send_json({"projects": items})
        m = re.match(r"^/api/projects/([^/]+)$", path)
        if m:
            p = project_path(m.group(1))
            data = read_json(p) if p and p.exists() else None
            if data is None:
                return self.send_json({"error": "project not found"}, 404)
            return self.send_json(data)
        # static files (index.html at /)
        rel = "index.html" if path in ("/", "") else path.lstrip("/")
        target = (ROOT / rel).resolve()
        if ROOT not in target.parents and target != ROOT:
            return self.send_json({"error": "forbidden"}, 403)
        if target.is_file() and target.suffix in (".html", ".js", ".css", ".md", ".png", ".svg"):
            raw = target.read_bytes()
            ctype = {".html": "text/html; charset=utf-8", ".js": "text/javascript",
                     ".css": "text/css", ".md": "text/plain; charset=utf-8",
                     ".png": "image/png", ".svg": "image/svg+xml"}[target.suffix]
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(raw)))
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            self.wfile.write(raw)
            return
        return self.send_json({"error": "not found"}, 404)

    def do_POST(self):
        path = urlparse(self.path).path
        if path == "/api/projects":
            body = self.body_json()
            if body is None:
                return self.send_json({"error": "invalid or oversized JSON body"}, 400)
            pid = body.get("id") if ID_RE.match(str(body.get("id", ""))) else uuid.uuid4().hex[:16]
            body["id"] = pid
            body["updatedAt"] = int(time.time() * 1000)
            project_path(pid).write_text(json.dumps(body), encoding="utf-8")
            return self.send_json(body, 201)
        if path == "/api/chat":
            body = self.body_json()
            if body is None:
                return self.send_json({"error": "invalid or oversized JSON body"}, 400)
            try:
                result = call_chat_api(body)
            except urllib.error.HTTPError as e:
                detail = e.read().decode("utf-8", "replace")[:500]
                return self.send_json(
                    {"error": f"Chat API HTTP {e.code}", "detail": detail}, 502)
            except Exception as e:  # timeout, DNS, bad shape, etc.
                return self.send_json(
                    {"error": "Chat API request failed", "detail": str(e)[:500]}, 502)
            if result is None:
                return self.send_json({"mode": "local", "reply": local_chat_reply(body)})
            return self.send_json(result)
        return self.send_json({"error": "not found"}, 404)

    def do_PUT(self):
        path = urlparse(self.path).path
        m = re.match(r"^/api/projects/([^/]+)$", path)
        if m and project_path(m.group(1)):
            body = self.body_json()
            if body is None:
                return self.send_json({"error": "invalid or oversized JSON body"}, 400)
            body["id"] = m.group(1)
            body["updatedAt"] = int(time.time() * 1000)
            project_path(m.group(1)).write_text(json.dumps(body), encoding="utf-8")
            return self.send_json({"ok": True, "id": body["id"], "updatedAt": body["updatedAt"]})
        return self.send_json({"error": "not found"}, 404)

    def do_DELETE(self):
        path = urlparse(self.path).path
        m = re.match(r"^/api/projects/([^/]+)$", path)
        if m and project_path(m.group(1)) and project_path(m.group(1)).exists():
            project_path(m.group(1)).unlink()
            return self.send_json({"ok": True})
        return self.send_json({"error": "not found"}, 404)


if __name__ == "__main__":
    print(f"TactiScope Football Analyser running at http://{HOST}:{PORT}  (open http://localhost:{PORT})")
    print("Projects stored in", DATA)
    if os.environ.get("CHAT_API_BASE_URL"):
        print("Chat API configured via environment.")
    else:
        print("No chat API configured — local analysis engine will answer. "
              "Set CHAT_API_BASE_URL / CHAT_API_KEY / CHAT_MODEL to connect one.")
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
