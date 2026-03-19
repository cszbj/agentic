from typing import TypedDict, Annotated, Literal, Optional
from langgraph.graph.message import add_messages

class AgentState(TypedDict):
    user_query: str
    session_id: str
    mode: Literal["react","plan_execute"]
    messages: Annotated[list, add_messages]
    react_steps: int
    max_react_steps: int
    plan: list[dict]
    step_results: dict[str, str]
    replan_count: int
    draft_answer: Optional[str]
    eval_score: Optional[float]
    eval_feedback: Optional[str]
    reflections: list[str]
    reflexion_rounds: int
    final_answer: Optional[str]
    error: Optional[str]
    token_usage: dict
