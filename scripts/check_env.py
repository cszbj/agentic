#!/usr/bin/env python3
import os, sys, subprocess, socket
from pathlib import Path

GREEN="\033[92m"; RED="\033[91m"; YELLOW="\033[93m"; RESET="\033[0m"
def ok(msg):   print(f"{GREEN}✓{RESET} {msg}")
def fail(msg): print(f"{RED}✗{RESET} {msg}"); return False
def warn(msg): print(f"{YELLOW}!{RESET} {msg}")

passed = True
print("\n=== joyagent-lg 启动检查 ===\n")

if sys.version_info >= (3, 12):
    ok(f"Python {sys.version_info.major}.{sys.version_info.minor}")
else:
    passed = fail("Python 版本过低，需要 3.12+")

if Path(".env").exists():
    ok(".env 文件存在")
    from dotenv import load_dotenv
    load_dotenv()
    for var, desc in {
        "OPENAI_API_KEY":  "GLM API Key",
        "OPENAI_API_BASE": "GLM API Base URL",
        "TAVILY_API_KEY":  "Tavily Search Key",
    }.items():
        val = os.getenv(var, "")
        if not val or val.startswith("your_"):
            passed = fail(f"{var} 未设置 — {desc}")
        else:
            ok(f"{var} 已设置")
else:
    passed = fail(".env 不存在，请复制 .env.example 并填写")

r = subprocess.run(["uv","--version"], capture_output=True, text=True)
if r.returncode == 0: ok("uv 已安装")
else: passed = fail("uv 未安装")

for p, name in [(8001,"后端"),(3001,"前端")]:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        if s.connect_ex(("localhost", p)) == 0: warn(f"端口 {p}（{name}）已被占用")
        else: ok(f"端口 {p}（{name}）可用")

Path("data").mkdir(exist_ok=True)
Path("output").mkdir(exist_ok=True)
ok("data/ output/ 就绪")

print()
if passed: print(f"{GREEN}✓ 检查通过{RESET}\n"); sys.exit(0)
else:       print(f"{RED}✗ 有问题需修复{RESET}\n"); sys.exit(1)
