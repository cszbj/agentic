#!/bin/bash
set -e
cd "$(dirname "$0")/.."
echo "启动前端..."
lsof -ti:3001 | xargs kill -9 2>/dev/null || true
sleep 0.5
mkdir -p logs
export NEXT_PUBLIC_API_URL=http://localhost:8001
export NEXT_PUBLIC_API_BASE=http://localhost:8001
cd frontend
pnpm dev > ../logs/frontend.log 2>&1 &
echo $! > ../.frontend.pid
cd ..
echo -n "等待前端就绪"
for i in $(seq 1 30); do
    curl -s http://localhost:3001 > /dev/null 2>&1 && \
        echo "" && echo "✓ 前端启动成功 → http://localhost:3001" && exit 0
    echo -n "."; sleep 1
done
echo ""; echo "✗ 前端超时，查看：tail -f logs/frontend.log"; exit 1
