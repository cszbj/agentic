from dataclasses import dataclass, field
from typing import Any

@dataclass
class ToolResult:
    status: str
    summary: str
    data: Any
    raw: str
    tool_name: str
    elapsed_ms: int
    metadata: dict = field(default_factory=dict)

    def to_llm_context(self, max_chars: int = 3000) -> str:
        if self.status == "error":
            return f"[{self.tool_name} 失败] {self.summary}"
        body = self.raw[:max_chars]
        if len(self.raw) > max_chars:
            body += f"\n...(已截断，完整{len(self.raw)}字)"
        return f"[{self.tool_name} 结果] {self.summary}\n\n{body}"
