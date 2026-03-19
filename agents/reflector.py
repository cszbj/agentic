from loguru import logger
from agents.llm_factory import mid_llm
from observability.tracer import get_trace_id
from prompts import REFLECTOR_SYSTEM, REFLECTOR_USER_TEMPLATE

async def generate_reflection(state: dict) -> dict:
    tid = get_trace_id()
    try:
        resp = await mid_llm().ainvoke([
            {"role":"system","content":REFLECTOR_SYSTEM},
            {"role":"user","content":REFLECTOR_USER_TEMPLATE.format(
                query=state["user_query"],
                answer=(state.get("draft_answer",""))[:500],
                overall_score=state.get("eval_score",0),
                feedback=state.get("eval_feedback",""),
                steps_record=str(list(state.get("step_results",{}).keys())),
                previous_reflections="\n".join(state.get("reflections",[])[-3:]))},
        ])
        ref = resp.content.strip()
        logger.info(f"[{tid}] 反思: {ref[:60]}")
        return {**state,
                "reflections": state.get("reflections",[]) + [ref],
                "reflexion_rounds": state.get("reflexion_rounds",0)+1,
                "draft_answer": None}
    except Exception as e:
        logger.warning(f"[{tid}] 反思失败: {e}")
        return {**state, "reflexion_rounds": state.get("reflexion_rounds",0)+1}
