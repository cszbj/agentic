import os, json, asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sse_starlette.sse import EventSourceResponse
from pydantic import BaseModel
from loguru import logger
from observability.log_config import setup_logging
from observability.metrics import init_metrics_db, get_stats
from observability.middleware import TracingMiddleware
from graph.main_graph import app_graph

@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging()
    init_metrics_db()
    logger.info("joyagent-lg 启动")
    yield
    logger.info("joyagent-lg 关闭")

app = FastAPI(title="JoyAgent-LG API", version="1.0.0", lifespan=lifespan)
app.add_middleware(TracingMiddleware)
app.add_middleware(CORSMiddleware,
    allow_origins=["http://localhost:3000","http://127.0.0.1:3000"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

class ChatRequest(BaseModel):
    query: str
    session_id: str
    mode: str = "auto"

_HINTS = {
    "route_task":"正在分析任务类型...",
    "planner_node":"正在规划执行步骤...",
    "executor_node":"正在执行任务...",
    "replan_node":"步骤出错，正在重新规划...",
    "react_node":"正在思考并执行...",
    "evaluator_node":"正在评估答案质量...",
    "reflector_node":"正在优化答案...",
    "summary_node":"正在生成最终答案...",
}

async def _generate(query: str, session_id: str, mode: str, tid: str):
    cfg = {"configurable":{"thread_id":session_id},"recursion_limit":30}
    state = {
        "user_query":query,"session_id":session_id,"mode":mode,
        "messages":[{"role":"user","content":query}],
        "react_steps":0,"max_react_steps":int(os.getenv("MAX_REACT_STEPS","10")),
        "plan":[],"step_results":{},"replan_count":0,
        "reflections":[],"reflexion_rounds":0,
        "token_usage":{"input":0,"output":0},
        "final_answer":None,"error":None,
        "draft_answer":None,"eval_score":None,"eval_feedback":None,
    }
    tokens = {"input":0,"output":0}
    ans_started = False

    def sse(d): return f"data: {json.dumps(d,ensure_ascii=False)}\n\n"

    try:
        async for evt in app_graph.astream_events(state, config=cfg, version="v2"):
            et  = evt.get("event","")
            nd  = evt.get("metadata",{}).get("langgraph_node","")
            dat = evt.get("data",{})
            if et == "on_chain_start" and nd in _HINTS:
                yield sse({"type":"thinking","content":_HINTS[nd]})
            if et == "on_chain_end" and nd:
                out = dat.get("output",{})
                if not isinstance(out,dict): continue
                if nd == "route_task" and out.get("mode"):
                    yield sse({"type":"route","mode":out["mode"]})
                if nd == "planner_node" and out.get("plan"):
                    yield sse({"type":"plan","steps":[
                        {"id":s.get("id",""),"desc":s.get("desc",""),
                         "tool":s.get("tool",""),"deps":s.get("deps",[]),
                         "status":"pending"} for s in out["plan"]]})
                if nd == "executor_node":
                    for s in out.get("plan",[]):
                        sid = s.get("id","")
                        if sid in out.get("step_results",{}):
                            v = out["step_results"][sid]
                            yield sse({"type":"step_update","step_id":sid,
                                       "status":"failed" if str(v).startswith("FAILED") else "done"})
                if nd == "evaluator_node" and out.get("eval_score") is not None:
                    yield sse({"type":"eval","score":out["eval_score"],
                               "feedback":out.get("eval_feedback","")})
                if nd == "reflector_node" and out.get("reflections"):
                    yield sse({"type":"reflection","content":out["reflections"][-1]})
            if et == "on_chat_model_stream" and nd == "summary_node":
                chunk = dat.get("chunk")
                if chunk and hasattr(chunk,"content") and chunk.content:
                    if not ans_started:
                        ans_started = True
                        yield sse({"type":"answer_start"})
                    yield sse({"type":"answer_token","token":chunk.content})
            if et == "on_chat_model_end":
                o = dat.get("output")
                if o and hasattr(o,"usage_metadata"):
                    m = o.usage_metadata
                    tokens["input"]  += getattr(m,"input_tokens",0)
                    tokens["output"] += getattr(m,"output_tokens",0)
        cost = tokens["input"]*0.001/1000 + tokens["output"]*0.002/1000
        yield sse({"type":"done","token_usage":tokens,"cost_usd":round(cost,6)})
    except asyncio.CancelledError:
        yield sse({"type":"cancelled"})
    except Exception as e:
        logger.error(f"[{tid}] SSE异常: {e}", exc_info=True)
        yield sse({"type":"error","message":str(e)})

@app.post("/api/chat")
async def chat(body: ChatRequest, request: Request):
    tid = getattr(request.state,"trace_id","no-trace")
    logger.info(f"[{tid}] query={body.query[:50]}")
    return EventSourceResponse(
        _generate(body.query, body.session_id, body.mode, tid),
        media_type="text/event-stream",
        headers={"Cache-Control":"no-cache","X-Accel-Buffering":"no"})

@app.get("/health")
async def health():
    return {"status":"ok","version":"1.0.0"}

@app.get("/api/stats")
async def stats():
    return get_stats(days=7)
