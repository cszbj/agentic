import os, time, asyncio
from tavily import AsyncTavilyClient
from tools.base import ToolResult
from langchain_core.tools import tool
from loguru import logger

class TavilySearchClient:
    _inst = None
    def __new__(cls):
        if cls._inst is None:
            cls._inst = super().__new__(cls)
            cls._inst._client = None
        return cls._inst

    @property
    def client(self):
        if self._client is None:
            self._client = AsyncTavilyClient(api_key=os.environ["TAVILY_API_KEY"])
        return self._client

    async def search(self, query: str, depth: str = "basic",
                     max_results: int = 5, timeout: int = 30) -> ToolResult:
        start = time.monotonic()
        try:
            resp = await asyncio.wait_for(
                self.client.search(query=query, search_depth=depth,
                                   max_results=max_results, include_answer=True),
                timeout=timeout)
            results = resp.get("results", [])
            answer = resp.get("answer", "")
            lines = []
            if answer: lines.append(f"直接答案：{answer}\n")
            for i, r in enumerate(results, 1):
                lines.append(f"来源{i}（{r.get('score',0):.2f}）：{r.get('title','')}\n"
                             f"链接：{r.get('url','')}\n"
                             f"内容：{r.get('content','')[:500]}\n")
            raw = "\n".join(lines)
            ms = int((time.monotonic()-start)*1000)
            summary = f"找到{len(results)}条" + (f"，答案：{answer[:50]}" if answer else "")
            logger.info(f"search_web {ms}ms {len(results)}条")
            return ToolResult("ok", summary, {"results":results,"answer":answer},
                              raw, "search_web", ms)
        except asyncio.TimeoutError:
            return ToolResult("error", "搜索超时", {}, "", "search_web", timeout*1000)
        except Exception as e:
            logger.warning(f"search_web 失败: {e}")
            return ToolResult("error", str(e), {}, "", "search_web",
                              int((time.monotonic()-start)*1000))

_client = TavilySearchClient()

@tool
async def search_web(query: str) -> str:
    """快速搜索互联网。适用：单点事实、最新新闻。不适用：需要全面分析（用deep_search）。"""
    r = await _client.search(query, depth="basic", max_results=5)
    return r.to_llm_context()
