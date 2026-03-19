from loguru import logger
from agents.llm_factory import small_llm
from observability.tracer import get_trace_id
from prompts import ROUTER_SYSTEM, ROUTER_USER_TEMPLATE, PLAN_EXECUTE_KEYWORDS, REACT_KEYWORDS

async def route_task(state: dict) -> dict:
    query = state["user_query"]
    tid = get_trace_id()
    for kw in PLAN_EXECUTE_KEYWORDS:
        if kw in query:
            logger.info(f"[{tid}] plan_execute（关键词：{kw}）")
            return {**state, "mode": "plan_execute", "react_steps": 0, "replan_count": 0}
    for kw in REACT_KEYWORDS:
        if kw in query:
            logger.info(f"[{tid}] react（关键词：{kw}）")
            return {**state, "mode": "react", "react_steps": 0, "replan_count": 0}
    if len(query) < 20:
        return {**state, "mode": "react", "react_steps": 0, "replan_count": 0}
    try:
        resp = await small_llm().ainvoke([
            {"role":"system","content":ROUTER_SYSTEM},
            {"role":"user","content":ROUTER_USER_TEMPLATE.format(query=query)},
        ])
        mode = "plan_execute" if "plan" in resp.content.lower() else "react"
        logger.info(f"[{tid}] LLM路由: {mode}")
        return {**state, "mode": mode, "react_steps": 0, "replan_count": 0}
    except Exception as e:
        logger.warning(f"[{tid}] 路由失败，默认react: {e}")
        return {**state, "mode": "react", "react_steps": 0, "replan_count": 0}

def decide_mode(state: dict) -> str:
    return state.get("mode", "react")
