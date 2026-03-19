from loguru import logger
from agents.llm_factory import large_llm
from observability.tracer import get_trace_id

_SYS = """你是专业的信息分析助手。
根据搜索结果生成高质量分析报告。
使用Markdown格式，信息具体，不要输出JSON或计划结构。"""

async def summary_node(state: dict) -> dict:
    tid = get_trace_id()
    query = state["user_query"]
    step_results = state.get("step_results", {})
    plan = state.get("plan", [])
    reflections = state.get("reflections", [])
    parts = []
    if plan and step_results:
        for step in plan:
            r = step_results.get(step["id"], "")
            if not r or str(r).startswith("FAILED"): continue
            if step.get("tool") == "generate_report": continue
            parts.append(f"### {step['desc']}\n{str(r)[:2000]}")
    else:
        for msg in reversed(state.get("messages",[])):
            content = msg.get("content","") if isinstance(msg,dict) else getattr(msg,"content","")
            role = msg.get("role","") if isinstance(msg,dict) else getattr(msg,"type","")
            if role in ("assistant","ai") and content:
                parts.append(content); break
    if not parts:
        ans = "未能获取足够信息，请重试。"
        return {**state, "final_answer": ans, "draft_answer": ans}
    ctx = "\n\n---\n\n".join(parts)
    ref_ctx = ""
    if reflections:
        ref_ctx = f"\n\n【历史反思，请注意改进】\n" + "\n".join(f"- {r}" for r in reflections[-3:])
    prompt = f"用户问题：{query}{ref_ctx}\n\n收集到的信息：\n{ctx}\n\n请生成完整分析报告："
    logger.info(f"[{tid}] 生成答案，上下文长度: {len(ctx)}")
    full = ""
    try:
        async for chunk in large_llm().astream([
            {"role":"system","content":_SYS},
            {"role":"user","content":prompt},
        ]):
            if hasattr(chunk,"content") and chunk.content:
                full += chunk.content
    except Exception as e:
        logger.error(f"[{tid}] 生成失败: {e}")
        full = f"生成答案出错：{e}"
    logger.info(f"[{tid}] 答案完成，长度: {len(full)}")
    return {**state, "final_answer": full, "draft_answer": full}
