from __future__ import annotations

import importlib.util
import json
from datetime import datetime
from pathlib import Path
from typing import Any

import eel


BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent.parent
WEB_DIR = BASE_DIR / "web"
SOURCE_DATA_DIR = ROOT_DIR / "data"
TARGET_DATA_DIR = BASE_DIR / "data"
TARGET_WORDS_FILE = TARGET_DATA_DIR / "word_copy.json"
WORD_PUSH_SCRIPT = ROOT_DIR / "tool" / "word_push" / "word_push.py"

STATUS_NEW = "new"
STATUS_LEARNING = "learning"
STATUS_MASTER = "master"
VALID_STATUSES = {STATUS_NEW, STATUS_LEARNING, STATUS_MASTER}

RATING_TO_STATUS = {
    "known": STATUS_MASTER,
    "fuzzy": STATUS_LEARNING,
    "unknown": STATUS_NEW,
}


class WordFilterApp:
    def __init__(self) -> None:
        TARGET_DATA_DIR.mkdir(exist_ok=True)
        self.show_meaning = False
        self.current_index = 0
        self.reset_word_copy(force=False)
        self.words = self._load_words()
        self._move_to_resume_position()

    def _load_word_push_module(self) -> Any:
        spec = importlib.util.spec_from_file_location("word_push_module", WORD_PUSH_SCRIPT)
        if spec is None or spec.loader is None:
            raise RuntimeError(f"无法加载词库脚本: {WORD_PUSH_SCRIPT}")

        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        return module

    def _rebuild_target_from_word_push(self) -> None:
        module = self._load_word_push_module()
        input_path = Path(module.DEFAULT_INPUT).resolve()
        if not input_path.exists():
            raise RuntimeError(f"找不到词库源文件: {input_path}")

        module.convert_xlsx_to_words(input_path, TARGET_WORDS_FILE.resolve())

    def reset_word_copy(self, force: bool = False) -> dict[str, Any]:
        if force or not TARGET_WORDS_FILE.exists():
            self._rebuild_target_from_word_push()
        self.words = self._load_words()
        self.show_meaning = False
        self.current_index = 0
        self._move_to_resume_position()
        return self.get_state()

    def _load_words(self) -> list[dict[str, Any]]:
        if not TARGET_WORDS_FILE.exists():
            self._rebuild_target_from_word_push()
        with TARGET_WORDS_FILE.open("r", encoding="utf-8") as file:
            payload = json.load(file)
        return [self._normalize_word(item) for item in payload]

    def _normalize_word(self, word: dict[str, Any]) -> dict[str, Any]:
        normalized = dict(word)
        status = str(normalized.get("status", STATUS_NEW)).strip() or STATUS_NEW
        if status == "mastered":
            status = STATUS_MASTER
        if status not in VALID_STATUSES:
            status = STATUS_NEW
        return {
            "id": str(normalized.get("id", "")).strip(),
            "word": str(normalized.get("word", "")).strip(),
            "phonetic": str(normalized.get("phonetic", "")).strip(),
            "meaning": str(normalized.get("meaning", "")).strip(),
            "example": str(normalized.get("example", "")).strip(),
            "status": status,
            "created_at": str(normalized.get("created_at", datetime.now().isoformat())).strip() or datetime.now().isoformat(),
        }

    def _save_words(self) -> None:
        TARGET_WORDS_FILE.write_text(json.dumps(self.words, ensure_ascii=False, indent=2), encoding="utf-8")

    def _pending_indices(self) -> list[int]:
        return [index for index, word in enumerate(self.words) if word["status"] != STATUS_MASTER]

    def _move_to_resume_position(self) -> None:
        if not self.words:
            self.current_index = 0
            return

        for index in range(len(self.words) - 1, -1, -1):
            if self.words[index]["status"] != STATUS_NEW:
                self.current_index = index + 1
                return

        self.current_index = 0

    def _move_to_next_pending(self, reset_if_finished: bool = False) -> None:
        pending_indices = self._pending_indices()
        if not pending_indices:
            self.current_index = 0
            return

        for index in pending_indices:
            if index >= self.current_index and self.words[index]["status"] != STATUS_MASTER:
                self.current_index = index
                return

        if reset_if_finished:
            self.current_index = pending_indices[0]

    def _summary(self) -> dict[str, int]:
        return {
            "total": len(self.words),
            "known": sum(1 for word in self.words if word["status"] == STATUS_MASTER),
            "fuzzy": sum(1 for word in self.words if word["status"] == STATUS_LEARNING),
            "unknown": sum(1 for word in self.words if word["status"] == STATUS_NEW),
            "remaining": sum(1 for word in self.words if word["status"] != STATUS_MASTER),
        }

    def _progress(self) -> dict[str, Any]:
        summary = self._summary()
        current_word = self._current_word()
        if current_word is None:
            reviewed = summary["total"]
            reviewed_numeric = summary["total"]
        else:
            reviewed = current_word["id"]
            try:
                reviewed_numeric = int(str(current_word["id"]).strip())
            except (TypeError, ValueError):
                reviewed_numeric = min(self.current_index + 1, summary["total"])

        percent = round((reviewed_numeric / summary["total"]) * 100, 1) if summary["total"] else 0
        return {
            "reviewed": reviewed,
            "percent": percent,
        }

    def _current_word(self) -> dict[str, Any] | None:
        if not self.words:
            return None
        if self.current_index < 0 or self.current_index >= len(self.words):
            return None
        word = self.words[self.current_index]
        if word["status"] == STATUS_MASTER:
            return None
        return word

    def get_state(self) -> dict[str, Any]:
        summary = self._summary()
        return {
            "source_file": str(WORD_PUSH_SCRIPT),
            "target_file": str(TARGET_WORDS_FILE),
            "summary": summary,
            "progress": self._progress(),
            "show_meaning": self.show_meaning,
            "completed": summary["remaining"] == 0,
            "current_word": self._current_word(),
        }

    def toggle_meaning(self) -> dict[str, Any]:
        self.show_meaning = not self.show_meaning
        return self.get_state()

    def rate_current_word(self, rating: str) -> dict[str, Any]:
        mapped_status = RATING_TO_STATUS.get(str(rating).strip())
        if not mapped_status:
            raise RuntimeError("无效的筛选结果")

        current_word = self._current_word()
        if not current_word:
            return self.get_state()

        current_word["status"] = mapped_status
        current_word["created_at"] = datetime.now().isoformat()
        self._save_words()

        if mapped_status == STATUS_MASTER:
            self._move_to_next_pending(reset_if_finished=True)
        else:
            self.current_index = min(self.current_index + 1, max(len(self.words) - 1, 0))
            self._move_to_next_pending(reset_if_finished=True)

        self.show_meaning = False
        return self.get_state()


APP = WordFilterApp()


@eel.expose
def get_state() -> dict[str, Any]:
    return APP.get_state()


@eel.expose
def toggle_meaning() -> dict[str, Any]:
    return APP.toggle_meaning()


@eel.expose
def rate_current_word(rating: str) -> dict[str, Any]:
    return APP.rate_current_word(rating)


@eel.expose
def reset_word_copy() -> dict[str, Any]:
    return APP.reset_word_copy(force=True)


def main() -> None:
    eel.init(str(WEB_DIR))
    eel.start(
        "index.html",
        size=(1180, 860),
        position=(120, 60),
        mode="default",
        port=0,
    )


if __name__ == "__main__":
    main()