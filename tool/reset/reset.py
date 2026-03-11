from __future__ import annotations

import json
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT_DIR / "data"
WORDS_FILE = DATA_DIR / "words.json"
SETTINGS_FILE = DATA_DIR / "settings.json"
PROGRESS_FILE = DATA_DIR / "progress.json"
TODAY_WORD_FILE = DATA_DIR / "today_word.json"
CONVERSATIONS_FILE = DATA_DIR / "conversations.json"

DEFAULT_SETTINGS: dict[str, Any] = {
    "daily_new_count": 20,
    "review_mode": "识别模式（选择题）",
    "audio_enabled": True,
    "auto_play_audio": False,
    "font_size": "中",
    "llm_api_key": "",
    "llm_api_url": "https://api.deepseek.com",
    "llm_model": "deepseek-chat",
}

DEFAULT_PROGRESS: dict[str, Any] = {
    "activity": {},
    "totals": {
        "attempts": 0,
        "correct": 0,
        "wrong": 0,
        "study_seconds": 0,
        "session_count": 0,
    },
    "recent_sessions": [],
}

DEFAULT_TODAY_WORDS: dict[str, Any] = {
    "updated_at": "",
    "word_ids": [],
}

DEFAULT_CONVERSATIONS: list[dict[str, Any]] = []

RESET_TARGETS: dict[Path, Any] = {
    SETTINGS_FILE: DEFAULT_SETTINGS,
    PROGRESS_FILE: DEFAULT_PROGRESS,
    TODAY_WORD_FILE: DEFAULT_TODAY_WORDS,
    CONVERSATIONS_FILE: DEFAULT_CONVERSATIONS,
}


def write_json(path: Path, payload: Any) -> None:
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


def reset_data() -> None:
    DATA_DIR.mkdir(exist_ok=True)

    if not WORDS_FILE.exists():
        raise FileNotFoundError(f"Missing required file: {WORDS_FILE}")

    for path, payload in RESET_TARGETS.items():
        write_json(path, payload)


def main() -> None:
    reset_data()
    print("Reset completed.")
    print(f"Preserved: {WORDS_FILE.name}")
    for path in RESET_TARGETS:
        print(f"Reset: {path.name}")


if __name__ == "__main__":
    main()
