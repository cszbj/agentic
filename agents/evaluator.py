import json, os, re
from loguru import logger
from agents.llm_factory import mid_llm
from observability.tracer import get_trace_id
from prompts import EVALUATOR_SYSTEM, EVALUATOR_USER_TEMPLATE

# 评估通过分数线，低于此分则触发反思；默认 0.5 避免长报告被截断误判导致死循环
EVAL_PASS_THRESHOLD = float(os.getenv("EVAL_PASS_THRESHOLD", "0.5"))
# 传给评估的答案最大长度，过短会导致长报告被判「不完整」
EVAL_ANSWER_MAX_CHARS = int(os.getenv("EVAL_ANSWER_MAX_CHARS", "2500"))
# 最大反思轮次，达到后强制结束并返回当前答案
MAX_REFLEXION_ROUNDS = int(os.getenv("MAX_REFLEXION_ROUNDS", "2"))

async def evaluate_answer(state: dict) -> dict:
    tid = get_trace_id()
    answer = state.get("draft_answer") or state.get("final_answer","")
    if not answer: return state
    try:
        resp = await mid_llm().ainvoke([
            {"role":"system","content":EVALUATOR_SYSTEM},
            {"role":"user","content":EVALUATOR_USER_TEMPLATE.format(
                query=state["user_query"],
                answer=answer[:EVAL_ANSWER_MAX_CHARS],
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
    score = state.get("eval_score")
    if score is None:
        return "done"
    rounds = state.get("reflexion_rounds", 0)
    if score < EVAL_PASS_THRESHOLD and rounds < MAX_REFLEXION_ROUNDS:
        return "reflect"
    return "done"
