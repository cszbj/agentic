import uuid, time, json
from contextlib import contextmanager
from contextvars import ContextVar
from pathlib import Path
from datetime import datetime
from loguru import logger

_current_trace_id: ContextVar[str] = ContextVar("trace_id", default="no-trace")

def get_trace_id() -> str:
    return _current_trace_id.get()

_FMT = {
    "request":("→","info"), "router":("⊙","info"), "plan":("▤","info"),
    "tool_call":("⚡","info"), "tool_result":("✓","info"), "tool_error":("✗","warning"),
    "llm_call":("◈","debug"), "eval":("◉","info"), "reflection":("↻","info"),
    "replan":("⟳","warning"), "done":("◆","info"), "error":("✗","error"),
}

class Tracer:
    def __init__(self, operation: str, **kw):
        self.trace_id = str(uuid.uuid4())[:8]
        self.operation = operation
        self.t0 = time.monotonic()
        self.ts = datetime.now().isoformat()
        self.events: list[dict] = []
        self.meta = kw
        self.tokens = {"input": 0, "output": 0}

    def event(self, name: str, **kw):
        e = {"ts": datetime.now().isoformat(),
             "ms": int((time.monotonic()-self.t0)*1000),
             "trace_id": self.trace_id, "event": name, **kw}
        self.events.append(e)
        icon, level = _FMT.get(name, ("·","debug"))
        msg = f"{icon} [{self.trace_id}] {name}" + "".join(f" | {k}={str(v)[:60]}" for k,v in kw.items())
        getattr(logger, level)(msg)

    def add_tokens(self, inp: int, out: int):
        self.tokens["input"] += inp; self.tokens["output"] += out

    def _cost(self):
        return round(self.tokens["input"]*0.001/1000 + self.tokens["output"]*0.002/1000, 6)

    def _save(self):
        ms = int((time.monotonic()-self.t0)*1000)
        trace = {"trace_id": self.trace_id, "operation": self.operation,
                 "start_ts": self.ts, "elapsed_ms": ms,
                 "tokens": self.tokens, "cost_usd": self._cost(), "events": self.events}
        d = Path(f"logs/{datetime.now().strftime('%Y-%m-%d')}")
        d.mkdir(parents=True, exist_ok=True)
        (d/f"trace_{self.trace_id}.json").write_text(
            json.dumps(trace, ensure_ascii=False, indent=2))

    @classmethod
    @contextmanager
    def start(cls, operation: str, **kw):
        t = cls(operation, **kw)
        tok = _current_trace_id.set(t.trace_id)
        logger.info(f"▶ [{t.trace_id}] {operation}")
        try:
            yield t
        except Exception as e:
            t.event("error", error=str(e))
            raise
        finally:
            t._save()
            _current_trace_id.reset(tok)

def trace_event(name: str, **kwargs):
    """
    在当前 trace 上下文中记录事件的便捷函数。
    可在任意位置调用，不需要持有 Tracer 实例。

    用法：
        from observability.tracer import trace_event
        trace_event("tool_call", tool="search_web", query="xxx")
    """
    tid = get_trace_id()
    icon, level = _FMT.get(name, ("·", "debug"))
    msg = f"{icon} [{tid}] {name}" + "".join(
        f" | {k}={str(v)[:60]}" for k, v in kwargs.items()
    )
    getattr(logger, level)(msg)
