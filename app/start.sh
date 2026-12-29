#!/usr/bin/env bash
# TactiScope Football Analyser — start (no dependencies, Python 3 stdlib only)
set -e
cd "$(dirname "$0")"
PORT="${PORT:-8765}"
echo "TactiScope starting on http://localhost:${PORT}  (Ctrl+C to stop)"
PORT="$PORT" python3 server.py
