import time
from pathlib import Path
from datetime import datetime
from tools.base import ToolResult
from langchain_core.tools import tool

@tool
async def generate_report(title: str, content: str) -> str:
    """生成Markdown报告并保存到output/目录。必须是plan的最后一步。"""
    Path("output").mkdir(exist_ok=True)
    start = time.monotonic()
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe = "".join(c for c in title if c.isalnum() or c in "_ -")[:30]
    fp = Path(f"output/{safe}_{ts}.md")
    body = f"# {title}\n\n生成时间：{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n{content}"
    fp.write_text(body, encoding="utf-8")
    ms = int((time.monotonic()-start)*1000)
    return ToolResult("ok",f"报告已保存至{fp}",{"filepath":str(fp)},
                      body[:1000],"generate_report",ms).to_llm_context()
