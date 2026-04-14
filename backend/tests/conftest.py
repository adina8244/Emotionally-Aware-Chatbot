from __future__ import annotations

import pytest

from app.db.database import init_db


@pytest.fixture(autouse=True)
def _isolated_data_dir(monkeypatch: pytest.MonkeyPatch, tmp_path) -> None:
    """Avoid touching the real project data/ directory during tests."""
    data_dir = tmp_path / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    db_path = data_dir / "app.db"
    monkeypatch.setattr("app.db.database.DB_PATH", db_path)
    monkeypatch.setattr("app.db.database.DATA_DIR", data_dir)
    monkeypatch.setattr("app.services.chat_service.DATA_DIR", data_dir)
    monkeypatch.setattr("app.services.mood_service.DATA_DIR", data_dir)
    # App lifespan init_db runs only once per process; re-init per test tmp dir.
    init_db()
