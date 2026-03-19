SUBQUERY_GENERATION_SYSTEM = "你是搜索策略专家，把复杂问题拆解成最优的搜索子查询。"

SUBQUERY_GENERATION_USER_TEMPLATE = """原始问题：{original_query}

拆解成3个搜索子查询，覆盖：
- 维度1（事实层）：基本事实、定义、背景
- 维度2（分析层）：深度分析、评测、专家观点
- 维度3（对比/趋势层）：对比数据、最新动态

只输出3行，每行一个子查询，不要编号："""

MERGE_AND_DEDUPLICATE_SYSTEM = "你是信息整合专家，将多来源搜索结果整合成结构化摘要。"

MERGE_AND_DEDUPLICATE_USER_TEMPLATE = """原始问题：{original_query}

收集到的信息：
{collected_info}

请：
1. 去除重复内容
2. 按逻辑顺序整理
3. 重要观点标注来源 [来源: URL]
4. 摘要控制在600-900字

输出格式：
## 摘要
[结构化摘要]

## 关键信息来源
- [标题](URL)"""
