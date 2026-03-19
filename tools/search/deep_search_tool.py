import asyncio, time, os
from tools.base import ToolResult
from tools.search.search_tool import TavilySearchClient
from tools.search.fetch_tool import fetch_page_content
from langchain_core.tools import tool
from loguru import logger

_llm = None

def _get_llm():
    global _llm
    if _llm is None:
        try:
            from langchain_openai import ChatOpenAI as _ChatOpenAI
        except ImportError:
            from langchain_community.chat_models import ChatOpenAI as _ChatOpenAI
        _llm = _ChatOpenAI(
            model=os.getenv("OPENAI_MODEL","glm-4.5-air"),
            openai_api_key=os.getenv("OPENAI_API_KEY"),
            openai_api_base=os.getenv("OPENAI_API_BASE"),
            max_tokens=500, temperature=0,
        )
    return _llm

async def _gen_sub_queries(query: str) -> list[str]:
    try:
        from prompts import SUBQUERY_GENERATION_SYSTEM, SUBQUERY_GENERATION_USER_TEMPLATE
        resp = await _get_llm().ainvoke([
            {"role":"system","content":SUBQUERY_GENERATION_SYSTEM},
            {"role":"user","content":SUBQUERY_GENERATION_USER_TEMPLATE.format(original_query=query)},
        ])
        subs = [q.strip() for q in resp.content.strip().split("\n") if q.strip()]
        logger.info(f"deep_search 子查询: {subs[:3]}")
        return subs[:3]
    except Exception:
        return [query]

async def _merge(query: str, texts: list[str]) -> str:
    combined = "\n\n---\n\n".join(texts)[:6000]
    try:
        from prompts import MERGE_AND_DEDUPLICATE_SYSTEM, MERGE_AND_DEDUPLICATE_USER_TEMPLATE
        resp = await _get_llm().ainvoke([
            {"role":"system","content":MERGE_AND_DEDUPLICATE_SYSTEM},
            {"role":"user","content":MERGE_AND_DEDUPLICATE_USER_TEMPLATE.format(
                original_query=query, collected_info=combined)},
        ])
        return resp.content
    except Exception:
        return combined[:3000]

@tool
async def deep_search(query: str) -> str:
    """深度搜索。适用：对比分析、生成报告。比search_web慢5-10倍，消耗更多资源。"""
    start = time.monotonic()
    subs = await _gen_sub_queries(query)
    search_cli = TavilySearchClient()
    results = await asyncio.gather(
        *[search_cli.search(q, depth="advanced", max_results=5) for q in subs],
        return_exceptions=True)
    texts, web_results = [], []
    for r in results:
        if isinstance(r, Exception) or r.status == "error": continue
        texts.append(r.raw)
        web_results.extend(r.data.get("results", []))
    top_urls = [r.get("url","") for r in
                sorted(web_results, key=lambda x: x.get("score",0), reverse=True)[:2]
                if r.get("url")]
    pages = await asyncio.gather(*[fetch_page_content(u) for u in top_urls],
                                  return_exceptions=True)
    for i, p in enumerate(pages):
        if not isinstance(p, Exception) and p:
            texts.append(f"[来自{top_urls[i]}]\n{p[:2000]}")
    if not texts:
        return ToolResult("error","未获取到结果",{},""," deep_search",0).to_llm_context()
    merged = await _merge(query, texts)
    ms = int((time.monotonic()-start)*1000)
    logger.info(f"deep_search {ms}ms {len(web_results)}条来源")
    return ToolResult("ok", f"深度调研完成，{len(subs)}角度{len(web_results)}来源",
                      {"sub_queries":subs}, merged, "deep_search", ms).to_llm_context()
