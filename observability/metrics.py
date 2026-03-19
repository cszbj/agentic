import sqlite3
from pathlib import Path
from loguru import logger

_DB = "logs/metrics.db"

def init_metrics_db():
    Path("logs").mkdir(exist_ok=True)
    with sqlite3.connect(_DB) as c:
        c.execute("""CREATE TABLE IF NOT EXISTS task_metrics (
            id INTEGER PRIMARY KEY AUTOINCREMENT, trace_id TEXT,
            session_id TEXT, query TEXT, mode TEXT, status TEXT,
            elapsed_ms INTEGER, input_tokens INTEGER, output_tokens INTEGER,
            cost_usd REAL, tool_calls INTEGER, eval_score REAL, error_msg TEXT,
            created_at TEXT DEFAULT (datetime('now')))""")
        c.execute("""CREATE TABLE IF NOT EXISTS tool_metrics (
            id INTEGER PRIMARY KEY AUTOINCREMENT, trace_id TEXT,
            tool_name TEXT, status TEXT, elapsed_ms INTEGER,
            input_chars INTEGER, output_chars INTEGER,
            created_at TEXT DEFAULT (datetime('now')))""")
        c.commit()
    logger.info("metrics DB 初始化完成")

def save_task_metric(trace_id: str, **kw):
    try:
        with sqlite3.connect(_DB) as c:
            cols = ["trace_id"] + list(kw.keys())
            vals = [trace_id] + list(kw.values())
            c.execute(f"INSERT INTO task_metrics ({','.join(cols)}) VALUES ({','.join(['?']*len(vals))})", vals)
            c.commit()
    except Exception as e:
        logger.error(f"save_task_metric: {e}")

def save_tool_metric(trace_id: str, tool_name: str, status: str,
                     elapsed_ms: int, input_chars: int=0, output_chars: int=0):
    try:
        with sqlite3.connect(_DB) as c:
            c.execute("INSERT INTO tool_metrics (trace_id,tool_name,status,elapsed_ms,input_chars,output_chars) VALUES (?,?,?,?,?,?)",
                      (trace_id,tool_name,status,elapsed_ms,input_chars,output_chars))
            c.commit()
    except Exception as e:
        logger.error(f"save_tool_metric: {e}")

def get_stats(days: int = 7) -> dict:
    try:
        with sqlite3.connect(_DB) as c:
            c.row_factory = sqlite3.Row
            r = c.execute("""SELECT COUNT(*) total,
                SUM(CASE WHEN status='success' THEN 1 ELSE 0 END) success,
                AVG(elapsed_ms) avg_ms, SUM(cost_usd) total_cost,
                AVG(eval_score) avg_eval
                FROM task_metrics WHERE created_at >= datetime('now',? || ' days')""",
                (f"-{days}",)).fetchone()
            modes = c.execute("""SELECT mode, COUNT(*) cnt FROM task_metrics
                WHERE created_at >= datetime('now',? || ' days') GROUP BY mode""",
                (f"-{days}",)).fetchall()
            tools = c.execute("""SELECT tool_name, COUNT(*) cnt, AVG(elapsed_ms) avg_ms,
                SUM(CASE WHEN status='error' THEN 1 ELSE 0 END) errors
                FROM tool_metrics WHERE created_at >= datetime('now',? || ' days')
                GROUP BY tool_name ORDER BY cnt DESC""", (f"-{days}",)).fetchall()
            total = r["total"] or 0
            return {
                "total_tasks": total,
                "success_rate": round((r["success"] or 0)/max(total,1), 3),
                "avg_elapsed_ms": round(r["avg_ms"] or 0),
                "total_cost_usd": round(r["total_cost"] or 0, 4),
                "avg_eval_score": round(r["avg_eval"] or 0, 3),
                "mode_distribution": {row["mode"]: row["cnt"] for row in modes},
                "tool_usage": [{"tool": row["tool_name"], "calls": row["cnt"],
                                "avg_ms": round(row["avg_ms"]), "errors": row["errors"]}
                               for row in tools],
            }
    except Exception as e:
        logger.error(f"get_stats: {e}")
        return {}
