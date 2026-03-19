#!/bin/bash
set -e
cd "$(dirname "$0")/.."
echo "启动后端..."
export $(grep -v '^#' .env | grep -v '^$' | xargs) 2>/dev/null || true
lsof -ti:8001 | xargs kill -9 2>/dev/null || true
sleep 0.5
mkdir -p logs
uv run uvicorn api.server:app \
    --host 0.0.0.0 --port 8001 --reload --log-level info \
    > logs/backend.log 2>&1 &
echo $! > .backend.pid
echo -n "等待后端就绪"
for i in $(seq 1 20); do
    curl -s http://localhost:8001/health > /dev/null 2>&1 && \
        echo "" && echo "✓ 后端启动成功 → http://localhost:8001" && exit 0
    echo -n "."; sleep 1
done
echo ""; echo "✗ 后端超时，查看：tail -f logs/backend.log"; exit 1
