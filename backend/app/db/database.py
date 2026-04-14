from __future__ import annotations

import sqlite3
from contextlib import contextmanager
from typing import Iterator

from app.core.config import DATA_DIR, DB_PATH


def init_db() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                conversation_id TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
                content TEXT NOT NULL,
                created_at TEXT NOT NULL,
                mood_score REAL
            )
            """
        )

        cols = {row[1] for row in conn.execute("PRAGMA table_info(messages)").fetchall()}
        if "mood_score" not in cols:
            conn.execute("ALTER TABLE messages ADD COLUMN mood_score REAL")

        conn.commit()


@contextmanager
def get_conn() -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def save_message(
    *,
    conversation_id: str,
    role: str,
    content: str,
    created_at: str,
    mood_score: float | None = None,
) -> int:
    with get_conn() as conn:
        cur = conn.execute(
            """
            INSERT INTO messages (conversation_id, role, content, created_at, mood_score)
            VALUES (?, ?, ?, ?, ?)
            """,
            (conversation_id, role, content, created_at, mood_score),
        )
        return int(cur.lastrowid)


def get_conversation_messages(conversation_id: str, limit: int = 50) -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT id, role, content, created_at, mood_score
            FROM messages
            WHERE conversation_id = ?
            ORDER BY id ASC
            LIMIT ?
            """,
            (conversation_id, limit),
        ).fetchall()
    return [dict(row) for row in rows]


def get_mood_points(conversation_id: str) -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT id, created_at, mood_score, content
            FROM messages
            WHERE conversation_id = ?
              AND role = 'user'
              AND mood_score IS NOT NULL
            ORDER BY id ASC
            """,
            (conversation_id,),
        ).fetchall()
    return [dict(row) for row in rows]
