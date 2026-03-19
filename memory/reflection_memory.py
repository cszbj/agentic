import sqlite3, os
from pathlib import Path
from loguru import logger

class ReflectionMemory:
    def __init__(self):
        db = os.getenv("REFLECTION_DB_PATH", "./data/reflect.db")
        Path(db).parent.mkdir(parents=True, exist_ok=True)
        self.conn = sqlite3.connect(db, check_same_thread=False)
        self.conn.execute("""CREATE TABLE IF NOT EXISTS reflections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            query TEXT, reflection TEXT,
            created_at TEXT DEFAULT (datetime('now')))""")
        self.conn.commit()

    def save(self, query: str, reflection: str):
        try:
            self.conn.execute("INSERT INTO reflections (query,reflection) VALUES (?,?)",
                              (query, reflection))
            self.conn.commit()
        except Exception as e:
            logger.error(f"ReflectionMemory.save: {e}")

    def recall(self, query: str, top_k: int = 5) -> list[str]:
        try:
            rows = self.conn.execute(
                "SELECT reflection FROM reflections ORDER BY created_at DESC LIMIT 20"
            ).fetchall()
            return [r[0] for r in rows[:top_k]]
        except Exception:
            return []
