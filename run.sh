#!/bin/bash
# 04. 월간보고 현황 대시보드 로컬 실행 스크립트

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Ensure Homebrew and standard paths are available
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

# Check for node
if command -v node >/dev/null 2>&1; then
    NODE_CMD="node"
elif [ -f "/Applications/Antigravity.app/Contents/MacOS/Antigravity" ]; then
    NODE_CMD="ELECTRON_RUN_AS_NODE=1 /Applications/Antigravity.app/Contents/MacOS/Antigravity"
else
    echo "⚠️ Node.js 실행 환경을 찾을 수 없습니다."
    exit 1
fi

# Load PORT from .env if present
if [ -f .env ]; then
    ENV_PORT=$(grep -E '^PORT=' .env | cut -d '=' -f 2 | tr -d ' "\r\n')
fi

echo "🚀 대시보드 서버를 시작합니다..."
if [ -n "$PORT" ]; then
    PORT_VAL="$PORT"
elif [ -n "$ENV_PORT" ]; then
    PORT_VAL="$ENV_PORT"
else
    PORT_VAL=3030
fi

# Open browser after a slight delay
(sleep 1 && open "http://localhost:${PORT_VAL}") &

eval $NODE_CMD server.mjs
