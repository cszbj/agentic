EVALUATOR_SYSTEM = "你是严格的输出质量评审官，从多维度评估AI回答质量。"

EVALUATOR_USER_TEMPLATE = """评估以下回答：

【原始问题】{query}

【AI回答】{answer}

【使用工具】{tool_calls_summary}

从4个维度打分（0.0-1.0），严格按JSON输出：
{{"accuracy":0.0,"completeness":0.0,"logic":0.0,"relevance":0.0,"overall":0.0,"feedback":"一句话改进建议","should_reflect":true}}

overall = accuracy*0.35 + completeness*0.30 + logic*0.20 + relevance*0.15
should_reflect = overall < 0.75"""

REFLECTOR_SYSTEM = "你帮助AI从错误中学习，生成可操作的改进建议。"

REFLECTOR_USER_TEMPLATE = """任务：{query}
回答：{answer}
总分：{overall_score}
评审意见：{feedback}
步骤记录：{steps_record}
历史反思：{previous_reflections}

按格式生成反思（不超过80字）：
我在[步骤]因为[原因]导致[问题]，下次应该[改进行动]。"""

REFLECTION_INJECT_TEMPLATE = "【历史经验教训】\n{reflections_list}"
