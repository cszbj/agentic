import json, re
from typing import Optional
from pydantic import BaseModel, ValidationError
from loguru import logger
from agents.llm_factory import mid_llm
from observability.tracer import get_trace_id
from prompts import PLANNER_SYSTEM, PLANNER_USER_TEMPLATE, PLANNER_MEMORY_CONTEXT_TEMPLATE

class _Step(BaseModel):
    id: str; desc: str; tool: str; deps: list[str] = []

class _Plan(BaseModel):
    steps: list[_Step]

def _extract_json(text: str) -> Optional[str]:
    text = text.strip()
    if text.startswith("{"): return text
    m = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if m: return m.group(1)
    s, e = text.find("{"), text.rfind("}")
    if s != -1 and e > s: return text[s:e+1]
    return None

def _fallback(query: str) -> list[dict]:
    logger.warning(f"[{get_trace_id()}] 使用降级计划")
    return [
        {"id":"T1","desc":f"搜索：{query[:40]}","tool":"search_web","deps":[]},
        {"id":"T2","desc":f"深度调研：{query[:40]}","tool":"deep_search","deps":[]},
        {"id":"T3","desc":"整合信息生成报告","tool":"generate_report","deps":["T1","T2"]},
    ]

async def plan_task(state: dict) -> dict:
    query = state["user_query"]
    tid = get_trace_id()
    mem_ctx = ""
    try:
        from memory.workflow_memory import WorkflowMemory
        h = WorkflowMemory().recall(query, top_k=3)
        if h:
            mem_ctx = PLANNER_MEMORY_CONTEXT_TEMPLATE.format(
                history="\n".join(f"- {m.get('query','')[:30]}" for m in h))
    except Exception: pass
    try:
        resp = await mid_llm().ainvoke([
            {"role":"system","content":PLANNER_SYSTEM.format(memory_context=mem_ctx)},
            {"role":"user","content":PLANNER_USER_TEMPLATE.format(query=query)},
        ])
        js = _extract_json(resp.content)
        if not js: raise ValueError("无法提取JSON")
        plan = [s.model_dump() for s in _Plan(**json.loads(js)).steps]
        if not plan: raise ValueError("步骤为空")
        logger.info(f"[{tid}] 规划完成: {len(plan)}步")
    except Exception as e:
        logger.error(f"[{tid}] Planner失败: {e}")
        plan = _fallback(query)
    return {**state, "plan": plan, "step_results": {}, "replan_count": 0}

async def replan_node(state: dict) -> dict:
    cnt = state.get("replan_count", 0)
    if cnt >= 2: return {**state, "error": "重规划次数超限"}
    new = await plan_task({**state, "user_query":
        f"已完成：{list(state.get('step_results',{}).keys())}，继续：{state['user_query']}"})
    return {**new, "replan_count": cnt+1}
