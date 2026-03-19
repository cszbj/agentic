import json, re
from loguru import logger
from agents.llm_factory import mid_llm
from observability.tracer import get_trace_id
from prompts import EVALUATOR_SYSTEM, EVALUATOR_USER_TEMPLATE

async def evaluate_answer(state: dict) -> dict:
    tid = get_trace_id()
    answer = state.get("draft_answer") or state.get("final_answer","")
    if not answer: return state
    try:
        resp = await mid_llm().ainvoke([
            {"role":"system","content":EVALUATOR_SYSTEM},
            {"role":"user","content":EVALUATOR_USER_TEMPLATE.format(
                query=state["user_query"], answer=answer[:1000],
                tool_calls_summary=str(list(state.get("step_results",{}).keys())))},
        ])
        m = re.search(r"\{.*\}", resp.content, re.DOTALL)
        if m:
            d = json.loads(m.group())
            score = float(d.get("overall", 0.8))
            feedback = d.get("feedback","")
            logger.info(f"[{tid}] 评估: {score:.2f} | {feedback}")
            return {**state, "eval_score": score, "eval_feedback": feedback}
    except Exception as e:
        logger.warning(f"[{tid}] 评估失败: {e}")
    return {**state, "eval_score": 0.8, "eval_feedback": ""}

def should_reflect(state: dict) -> str:
    if (state.get("eval_score",1.0) or 1.0) < 0.75 and state.get("reflexion_rounds",0) < 3:
        return "reflect"
    return "done"
