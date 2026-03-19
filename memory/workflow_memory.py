import sqlite3, json, os
from pathlib import Path
from loguru import logger

class WorkflowMemory:
    def __init__(self):
        db = os.getenv("WORKFLOW_DB_PATH", "./data/workflow.db")
        Path(db).parent.mkdir(parents=True, exist_ok=True)
        self.conn = sqlite3.connect(db, check_same_thread=False)
        self.conn.execute("""CREATE TABLE IF NOT EXISTS workflows (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT, query TEXT, plan TEXT,
            plan_summary TEXT, result TEXT, token_cost REAL,
            created_at TEXT DEFAULT (datetime('now')))""")
        self.conn.commit()

    def save(self, session_id: str, query: str, plan: list,
             result: str, token_cost: float = 0.0):
        try:
            summary = " → ".join(s.get("desc","")[:20] for s in plan[:3])
            self.conn.execute(
                "INSERT INTO workflows (session_id,query,plan,plan_summary,result,token_cost) VALUES (?,?,?,?,?,?)",
                (session_id, query, json.dumps(plan, ensure_ascii=False),
                 summary, result[:500], token_cost))
            self.conn.commit()
        except Exception as e:
            logger.error(f"WorkflowMemory.save: {e}")

    def recall(self, query: str, top_k: int = 3) -> list[dict]:
        try:
            rows = self.conn.execute(
                "SELECT query, plan_summary FROM workflows ORDER BY created_at DESC LIMIT 20"
            ).fetchall()
            kws = query.split()[:5]
            return [{"query": r[0], "plan_summary": r[1]}
                    for r in rows if any(k in r[0] for k in kws)][:top_k]
        except Exception:
            return []
