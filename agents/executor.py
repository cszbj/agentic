import asyncio, time, re
from loguru import logger
from observability.tracer import get_trace_id
from observability.metrics import save_tool_metric
from tools import TOOL_MAP

async def _run_step(step: dict, done: dict) -> str:
    tid = get_trace_id()
    tn = step.get("tool","search_web")
    desc = step.get("desc","")
    sid = step.get("id","?")
    fn = TOOL_MAP.get(tn) or TOOL_MAP["search_web"]
    if tn in ("search_web","deep_search"): inp = {"query": desc}
    elif tn == "fetch_page":
        urls = re.findall(r"https?://\S+", desc)
        inp = {"url": urls[0] if urls else desc}
    elif tn == "execute_python": inp = {"code": desc}
    elif tn == "read_file": inp = {"filepath": desc}
    elif tn == "generate_report":
        inp = {"title": desc, "content": "\n\n".join(
            f"## {k}\n{v}" for k,v in done.items() if not str(v).startswith("FAILED"))}
    else: inp = {"query": desc}
    logger.info(f"[{tid}] 执行 {sid}: {tn} | {desc[:40]}")
    start = time.monotonic()
    try:
        result = await fn.ainvoke(inp)
        ms = int((time.monotonic()-start)*1000)
        logger.info(f"[{tid}] 完成 {sid} | {ms}ms")
        save_tool_metric(tid, tn, "ok", ms, len(str(inp)), len(str(result)))
        return str(result)
    except Exception as e:
        ms = int((time.monotonic()-start)*1000)
        logger.error(f"[{tid}] 失败 {sid}: {e}")
        save_tool_metric(tid, tn, "error", ms, 0, 0)
        return f"FAILED: {e}"

async def execute_dag(state: dict) -> dict:
    plan = state.get("plan", [])
    done = dict(state.get("step_results", {}))
    ready = [s for s in plan if s["id"] not in done and
             all(d in done for d in s.get("deps",[]))]
    if not ready: return {**state, "step_results": done}
    logger.info(f"[{get_trace_id()}] 并行执行: {[s['id'] for s in ready]}")
    results = await asyncio.gather(*[_run_step(s, done) for s in ready], return_exceptions=True)
    for s, r in zip(ready, results):
        done[s["id"]] = f"FAILED: {r}" if isinstance(r, Exception) else r
    return {**state, "step_results": done}

def check_dag_done(state: dict) -> str:
    plan = state.get("plan", [])
    done = state.get("step_results", {})
    all_ids = {s["id"] for s in plan}
    failed = {k for k,v in done.items() if str(v).startswith("FAILED")}
    if state.get("error"): return "done"
    if all_ids == set(done.keys()) and not failed: return "done"
    if failed: return "replan" if state.get("replan_count",0) < 2 else "done"
    return "continue"
