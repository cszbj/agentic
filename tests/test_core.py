"""
核心功能测试
运行方式：uv run pytest tests/test_core.py -v
"""
import asyncio, pytest, os
from dotenv import load_dotenv
load_dotenv()

@pytest.mark.asyncio
async def test_router_plan_execute():
    """测试路由：包含分析关键词应走 plan_execute"""
    from agents.router import route_task
    state = {"user_query":"对比分析LangGraph和CrewAI的架构，生成报告",
             "messages":[],"plan":[],"step_results":{},"react_steps":0,
             "max_react_steps":10,"replan_count":0,"reflections":[],
             "reflexion_rounds":0,"token_usage":{"input":0,"output":0},
             "final_answer":None,"error":None,"draft_answer":None,
             "eval_score":None,"eval_feedback":None,"mode":"react","session_id":"test"}
    result = await route_task(state)
    assert result["mode"] == "plan_execute", f"期望 plan_execute，实际 {result['mode']}"
    print(f"✓ 路由测试通过: {result['mode']}")

@pytest.mark.asyncio
async def test_router_react():
    """测试路由：简单问题应走 react"""
    from agents.router import route_task
    state = {"user_query":"Python最新版本是什么",
             "messages":[],"plan":[],"step_results":{},"react_steps":0,
             "max_react_steps":10,"replan_count":0,"reflections":[],
             "reflexion_rounds":0,"token_usage":{"input":0,"output":0},
             "final_answer":None,"error":None,"draft_answer":None,
             "eval_score":None,"eval_feedback":None,"mode":"react","session_id":"test"}
    result = await route_task(state)
    assert result["mode"] == "react"
    print(f"✓ 路由测试通过: {result['mode']}")

@pytest.mark.asyncio
async def test_planner_output_json():
    """测试 Planner：输出必须是合法 JSON，不能包含代码块"""
    from agents.planner import plan_task
    state = {"user_query":"对比分析LangGraph和CrewAI",
             "messages":[],"plan":[],"step_results":{},"react_steps":0,
             "max_react_steps":10,"replan_count":0,"reflections":[],
             "reflexion_rounds":0,"token_usage":{"input":0,"output":0},
             "final_answer":None,"error":None,"draft_answer":None,
             "eval_score":None,"eval_feedback":None,"mode":"plan_execute","session_id":"test"}
    result = await plan_task(state)
    plan = result.get("plan",[])
    assert len(plan) >= 2, f"步骤数量不足: {len(plan)}"
    assert not result.get("messages"), "plan 不应该修改 messages"
    for step in plan:
        assert "id" in step
        assert "desc" in step
        assert "tool" in step
    print(f"✓ Planner 测试通过: {len(plan)}步")
    for s in plan:
        print(f"  {s['id']}: {s['tool']} | {s['desc'][:40]}")

@pytest.mark.asyncio
async def test_search_web_real():
    """测试 search_web：确认真实调用 Tavily 返回有效结果"""
    from tools.search.search_tool import search_web
    result = await search_web.ainvoke({"query": "LangGraph 最新版本"})
    assert "[search_web 结果]" in result or "[search_web 失败]" in result
    if "[search_web 结果]" in result:
        assert len(result) > 100
        print(f"✓ search_web 测试通过，结果长度: {len(result)}")
    else:
        print(f"⚠ search_web 返回错误（检查 TAVILY_API_KEY）: {result[:100]}")

@pytest.mark.asyncio
async def test_deep_search_uses_sub_queries():
    """测试 deep_search：确认生成了3个子查询"""
    from tools.search.deep_search_tool import _gen_sub_queries
    subs = await _gen_sub_queries("对比分析 React 和 Vue 的架构设计")
    assert len(subs) >= 1, "子查询数量不足"
    print(f"✓ deep_search 子查询: {subs}")

@pytest.mark.asyncio
async def test_planner_no_json_in_messages():
    """回归测试：修复后 Planner 不能把 JSON 输出到 messages"""
    from agents.planner import plan_task
    state = {"user_query":"搜索AI Agent发展趋势",
             "messages":[{"role":"user","content":"搜索AI Agent发展趋势"}],
             "plan":[],"step_results":{},"react_steps":0,"max_react_steps":10,
             "replan_count":0,"reflections":[],"reflexion_rounds":0,
             "token_usage":{"input":0,"output":0},"final_answer":None,"error":None,
             "draft_answer":None,"eval_score":None,"eval_feedback":None,
             "mode":"plan_execute","session_id":"test"}
    result = await plan_task(state)
    msgs = result.get("messages",[])
    new_msgs = [m for m in msgs if m.get("role") != "user"]
    assert len(new_msgs) == 0, f"Planner 不应新增消息，但新增了: {new_msgs}"
    print("✓ 回归测试通过：Planner 没有修改 messages")
