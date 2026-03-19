#!/bin/bash
set -e
cd "$(dirname "$0")"
GREEN='\033[0;32m'; RED='\033[0;31m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'; NC='\033[0m'
echo -e "\n${BLUE}╔══════════════════════════════════╗"
echo -e "║     joyagent-lg 启动中...        ║"
echo -e "╚══════════════════════════════════╝${NC}\n"
echo -e "${YELLOW}[1/3] 环境检查...${NC}"
uv run python scripts/check_env.py || { echo -e "${RED}检查失败${NC}"; exit 1; }
echo -e "${YELLOW}[2/3] 启动后端...${NC}"
bash scripts/start_backend.sh
echo -e "${YELLOW}[3/3] 启动前端...${NC}"
bash scripts/start_frontend.sh
echo -e "${GREEN}\n╔══════════════════════════════════════════╗"
echo -e "║  前端  → http://localhost:3000           ║"
echo -e "║  后端  → http://localhost:8001           ║"
echo -e "║  文档  → http://localhost:8001/docs      ║"
echo -e "║  停止  → bash stop.sh                   ║"
echo -e "╚══════════════════════════════════════════╝${NC}\n"
