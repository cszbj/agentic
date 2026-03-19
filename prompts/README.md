# Prompts 目录说明

所有 LLM prompt 集中在此目录管理，参考 JoyAgent 设计理念。
修改 prompt 只需改这里，不需要动业务代码。

| 文件 | 用途 | 影响模块 |
|------|------|---------|
| router_prompts.py  | 决定走 ReAct 还是 P&E | agents/router.py |
| planner_prompts.py | Planner 生成 DAG 任务图 | agents/planner.py |
| react_prompts.py   | ReAct system prompt | agents/react_agent |
| search_prompts.py  | deep_search 子查询拆解和合并 | tools/search/deep_search_tool.py |
| eval_prompts.py    | 质量评估和反思生成 | agents/evaluator.py, reflector.py |

## 修改 Prompt 的注意事项

1. planner_prompts.py 的 PLANNER_SYSTEM 必须保留末尾的"只输出JSON"约束
2. PLANNER_USER_TEMPLATE 末尾必须有"只输出JSON"提醒
3. search_prompts.py 的子查询模板必须保持"只输出3行"约束
4. eval_prompts.py 的评分模板必须保持 JSON 格式约束
