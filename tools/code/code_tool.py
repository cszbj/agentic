import tempfile, subprocess, time, os
from pathlib import Path
from tools.base import ToolResult
from langchain_core.tools import tool

@tool
async def execute_python(code: str) -> str:
    """执行Python代码。适用：数值计算、数据处理。"""
    Path("output").mkdir(exist_ok=True)
    start = time.monotonic()
    try:
        with tempfile.NamedTemporaryFile(mode='w',suffix='.py',delete=False,encoding='utf-8') as f:
            f.write(code); fp = f.name
        r = subprocess.run(["python",fp], capture_output=True, text=True, timeout=30)
        os.unlink(fp)
        ms = int((time.monotonic()-start)*1000)
        if r.returncode == 0:
            return ToolResult("ok",f"执行成功{ms}ms",{},r.stdout[:2000],"execute_python",ms).to_llm_context()
        return ToolResult("error","执行失败",{},r.stderr[:1000],"execute_python",ms).to_llm_context()
    except subprocess.TimeoutExpired:
        return ToolResult("error","超时30s",{},"","execute_python",30000).to_llm_context()
    except Exception as e:
        return ToolResult("error",str(e),{},"","execute_python",0).to_llm_context()
