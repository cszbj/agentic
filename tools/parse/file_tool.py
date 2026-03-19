import time
from pathlib import Path
from tools.base import ToolResult
from langchain_core.tools import tool

@tool
async def read_file(filepath: str) -> str:
    """读取本地文件。支持txt/md/py/json/csv。"""
    start = time.monotonic()
    p = Path(filepath)
    if not p.exists():
        return ToolResult("error",f"文件不存在:{filepath}",{},"","read_file",0).to_llm_context()
    try:
        content = p.read_text(encoding="utf-8")
        if len(content) > 50000: content = content[:50000]+"\n...(已截断)"
        ms = int((time.monotonic()-start)*1000)
        return ToolResult("ok",f"读取成功{len(content)}字",{},content,"read_file",ms).to_llm_context()
    except Exception as e:
        return ToolResult("error",str(e),{},"","read_file",0).to_llm_context()
