import os
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver
from langgraph.prebuilt import create_react_agent
from agents.state import AgentState
from agents.router import route_task, decide_mode
from agents.planner import plan_task, replan_node
from agents.executor import execute_dag, check_dag_done
from agents.summary import summary_node
from agents.evaluator import evaluate_answer, should_reflect
from agents.reflector import generate_reflection
from agents.llm_factory import get_llm
from tools import ALL_TOOLS
from prompts import REACT_SYSTEM

def build_graph():
    g = StateGraph(AgentState)

    async def react_node(state: dict) -> dict:
        llm = get_llm(max_tokens=4000)
        agent = create_react_agent(
            model=llm,
            tools=ALL_TOOLS,
            prompt=REACT_SYSTEM.format(reflection_context=""),
        )
        result = await agent.ainvoke({"messages": state.get("messages",[])})
        msgs = result.get("messages",[])
        final = ""
        for m in reversed(msgs):
            c = getattr(m,"content","") or (m.get("content","") if isinstance(m,dict) else "")
            t = getattr(m,"type","") or (m.get("role","") if isinstance(m,dict) else "")
            if t in ("ai","assistant") and c:
                final = c; break
        return {**state, "messages": msgs, "draft_answer": final,
                "react_steps": state.get("react_steps",0)+1}

    g.add_node("route_task",     route_task)
    g.add_node("planner_node",   plan_task)
    g.add_node("executor_node",  execute_dag)
    g.add_node("replan_node",    replan_node)
    g.add_node("react_node",     react_node)
    g.add_node("summary_node",   summary_node)
    g.add_node("evaluator_node", evaluate_answer)
    g.add_node("reflector_node", generate_reflection)
    g.add_edge(START, "route_task")
    g.add_conditional_edges("route_task", decide_mode,
        {"react":"react_node","plan_execute":"planner_node"})
    g.add_edge("react_node", "summary_node")
    g.add_edge("planner_node", "executor_node")
    g.add_conditional_edges("executor_node", check_dag_done,
        {"done":"summary_node","continue":"executor_node","replan":"replan_node"})
    g.add_conditional_edges("replan_node",
        lambda s: "executor_node" if not s.get("error") else "summary_node",
        {"executor_node":"executor_node","summary_node":"summary_node"})
    g.add_edge("summary_node", "evaluator_node")
    g.add_conditional_edges("evaluator_node", should_reflect,
        {"reflect":"reflector_node","done":END})
    g.add_edge("reflector_node","summary_node")
    return g.compile(checkpointer=MemorySaver())

_app_graph = None

def get_app_graph():
    global _app_graph
    if _app_graph is None:
        _app_graph = build_graph()
    return _app_graph

def __getattr__(name):
    if name == "app_graph":
        return get_app_graph()
    raise AttributeError(name)
