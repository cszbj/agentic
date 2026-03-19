#!/bin/bash
cd "$(dirname "$0")"
echo "停止所有服务..."
for f in .backend.pid .frontend.pid; do
    [ -f "$f" ] && kill $(cat "$f") 2>/dev/null && echo "✓ 停止 $(cat $f)" && rm "$f"
done
lsof -ti:8001 | xargs kill -9 2>/dev/null && echo "✓ 清理端口 8001" || true
lsof -ti:3001 | xargs kill -9 2>/dev/null && echo "✓ 清理端口 3001" || true
echo "✓ 完成"
