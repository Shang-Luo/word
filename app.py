from __future__ import annotations

import json
import math
import time
import urllib.error
import urllib.request
import uuid
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Any

import eel


BASE_DIR = Path(__file__).resolve().parent
WEB_DIR = BASE_DIR / "web"
DATA_DIR = BASE_DIR / "data"
WORDS_FILE = DATA_DIR / "words.json"
SETTINGS_FILE = DATA_DIR / "settings.json"
PROGRESS_FILE = DATA_DIR / "progress.json"
TODAY_WORD_FILE = DATA_DIR / "today_word.json"
CONVERSATIONS_FILE = DATA_DIR / "conversations.json"

STATUS_NEW = "new"
STATUS_LEARNING = "learning"
STATUS_LEARNING_1 = "learning_1"
STATUS_LEARNING_2 = "learning_2"
STATUS_LEARNING_4 = "learning_4"
STATUS_LEARNING_7 = "learning_7"
STATUS_LEARNING_14 = "learning_14"
STATUS_LEARNING_30 = "learning_30"
STATUS_MASTER = "master"

REVIEW_SEQUENCE = [
    STATUS_LEARNING,
    STATUS_LEARNING_1,
    STATUS_LEARNING_2,
    STATUS_LEARNING_4,
    STATUS_LEARNING_7,
    STATUS_LEARNING_14,
    STATUS_LEARNING_30,
    STATUS_MASTER,
]

REVIEW_INTERVALS = {
    STATUS_LEARNING: 0,
    STATUS_LEARNING_1: 1,
    STATUS_LEARNING_2: 2,
    STATUS_LEARNING_4: 4,
    STATUS_LEARNING_7: 7,
    STATUS_LEARNING_14: 14,
    STATUS_LEARNING_30: 30,
}

VALID_STATUSES = {STATUS_NEW, *REVIEW_SEQUENCE}


DEFAULT_SETTINGS = {
    "daily_new_count": 20,
    "review_mode": "识别模式（选择题）",
    "audio_enabled": True,
    "auto_play_audio": False,
    "font_size": "中",
    "llm_api_key": "",
    "llm_api_url": "https://api.deepseek.com",
    "llm_model": "deepseek-chat",
}

DEFAULT_CONVERSATIONS: list[dict[str, Any]] = []
DEFAULT_SYSTEM_PROMPT = (
    "你是一名英语剧本对话助手。"
    "请使用自然、简洁、鼓励练习的英语与用户对话；"
    "当用户出现任何语法或用词问题时，先自然回应，再给出一句简短纠正或更地道表达。"
    "在对话后给出建议,格式为：\n\nAnd i have a little bit suggestion:\nxxxx（用英文给出对话建议）"
)


def build_default_words() -> list[dict[str, Any]]:
    raw_words = [
        ("apple", "/ˈaep.əl/", "苹果", '"I eat an apple every day."'),
        ("book", "/bʊk/", "书", '"She is reading a book."'),
        ("computer", "/kəmˈpjuː.tər/", "电脑", '"He works on his computer all day."'),
        ("dog", "/dɒɡ/", "狗", '"The dog is playing in the yard."'),
        ("elephant", "/ˈel.ɪ.fənt/", "大象", '"The elephant drinks a lot of water."'),
        ("flower", "/ˈflaʊ.ər/", "花", '"This flower smells sweet."'),
        ("garden", "/ˈɡɑːr.dən/", "花园", '"My grandmother grows tomatoes in the garden."'),
        ("house", "/haʊs/", "房子", '"Their house is near the river."'),
        ("island", "/ˈaɪ.lənd/", "岛屿", '"We spent two days on a quiet island."'),
        ("jacket", "/ˈdʒæk.ɪt/", "夹克", '"Put on your jacket before going outside."'),
        ("kitchen", "/ˈkɪtʃ.ən/", "厨房", '"Breakfast is ready in the kitchen."'),
        ("language", "/ˈlæŋ.ɡwɪdʒ/", "语言", '"Learning a new language takes practice."'),
        ("mountain", "/ˈmaʊn.tən/", "山", '"Snow covered the top of the mountain."'),
        ("notebook", "/ˈnəʊt.bʊk/", "笔记本", '"She wrote the idea in her notebook."'),
        ("orange", "/ˈɒr.ɪndʒ/", "橙子", '"He peeled an orange after lunch."'),
        ("pencil", "/ˈpen.səl/", "铅笔", '"Use a pencil to draw the outline."'),
        ("quiet", "/ˈkwaɪ.ət/", "安静的", '"The library is a quiet place to study."'),
        ("river", "/ˈrɪv.ər/", "河流", '"A wooden bridge crosses the river."'),
        ("school", "/skuːl/", "学校", '"The school starts at eight every morning."'),
        ("travel", "/ˈtræv.əl/", "旅行", '"They love to travel in summer."'),
        ("umbrella", "/ʌmˈbrel.ə/", "雨伞", '"Take an umbrella because it may rain."'),
        ("village", "/ˈvɪl.ɪdʒ/", "村庄", '"The village becomes lively during festivals."'),
        ("window", "/ˈwɪn.dəʊ/", "窗户", '"Please open the window for fresh air."'),
        ("yellow", "/ˈjel.əʊ/", "黄色的", '"She wore a yellow dress today."'),
        ("zebra", "/ˈzeb.rə/", "斑马", '"A zebra has black and white stripes."'),
    ]
    return [
        {
            "id": str(index + 1),
            "word": word,
            "phonetic": phonetic,
            "meaning": meaning,
            "example": example,
            "status": "new",
            "created_at": datetime.now().isoformat(),
        }
        for index, (word, phonetic, meaning, example) in enumerate(raw_words)
    ]


DEFAULT_PROGRESS = {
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


DEFAULT_TODAY_WORDS = {
    "updated_at": "",
    "word_ids": [],
}


class WordStudyApp:
    def __init__(self) -> None:
        DATA_DIR.mkdir(exist_ok=True)
        self.words = [self._normalize_word(word) for word in self._load_json(WORDS_FILE, build_default_words())]
        self.settings = self._normalize_settings(self._load_json(SETTINGS_FILE, DEFAULT_SETTINGS))
        self.progress = self._load_json(PROGRESS_FILE, DEFAULT_PROGRESS)
        self.today_words = self._normalize_today_words(self._load_json(TODAY_WORD_FILE, DEFAULT_TODAY_WORDS))
        self.conversations = [
            self._normalize_conversation(conversation)
            for conversation in self._load_json(CONVERSATIONS_FILE, DEFAULT_CONVERSATIONS)
        ]
        self._sort_conversations()
        self.current_session: dict[str, Any] | None = None
        self._persist_all()

    def _load_json(self, path: Path, default_value: Any) -> Any:
        if not path.exists():
            path.write_text(json.dumps(default_value, ensure_ascii=False, indent=2), encoding="utf-8")
            return default_value
        with path.open("r", encoding="utf-8") as file:
            return json.load(file)

    def _persist_all(self) -> None:
        WORDS_FILE.write_text(json.dumps(self.words, ensure_ascii=False, indent=2), encoding="utf-8")
        SETTINGS_FILE.write_text(json.dumps(self.settings, ensure_ascii=False, indent=2), encoding="utf-8")
        PROGRESS_FILE.write_text(json.dumps(self.progress, ensure_ascii=False, indent=2), encoding="utf-8")
        TODAY_WORD_FILE.write_text(json.dumps(self.today_words, ensure_ascii=False, indent=2), encoding="utf-8")
        CONVERSATIONS_FILE.write_text(json.dumps(self.conversations, ensure_ascii=False, indent=2), encoding="utf-8")

    def _normalize_settings(self, settings: dict[str, Any]) -> dict[str, Any]:
        normalized = dict(DEFAULT_SETTINGS)
        normalized.update(settings or {})

        try:
            daily_new_count = int(normalized.get("daily_new_count", DEFAULT_SETTINGS["daily_new_count"]))
        except (TypeError, ValueError):
            daily_new_count = DEFAULT_SETTINGS["daily_new_count"]

        normalized["daily_new_count"] = max(5, min(50, daily_new_count))
        normalized["review_mode"] = str(normalized.get("review_mode", DEFAULT_SETTINGS["review_mode"])).strip() or DEFAULT_SETTINGS["review_mode"]
        normalized["audio_enabled"] = bool(normalized.get("audio_enabled", DEFAULT_SETTINGS["audio_enabled"]))
        normalized["auto_play_audio"] = bool(normalized.get("auto_play_audio", DEFAULT_SETTINGS["auto_play_audio"]))
        normalized["font_size"] = str(normalized.get("font_size", DEFAULT_SETTINGS["font_size"])).strip() or DEFAULT_SETTINGS["font_size"]
        normalized["llm_api_key"] = str(normalized.get("llm_api_key", DEFAULT_SETTINGS["llm_api_key"])).strip()
        normalized["llm_api_url"] = str(normalized.get("llm_api_url", DEFAULT_SETTINGS["llm_api_url"])).strip() or DEFAULT_SETTINGS["llm_api_url"]
        normalized["llm_model"] = str(normalized.get("llm_model", DEFAULT_SETTINGS["llm_model"])).strip() or DEFAULT_SETTINGS["llm_model"]
        return normalized

    def _normalize_word(self, word: dict[str, Any]) -> dict[str, Any]:
        normalized = dict(word)
        status = str(normalized.get("status", STATUS_NEW)).strip() or STATUS_NEW
        if status == "mastered":
            status = STATUS_MASTER
        if status not in VALID_STATUSES:
            status = STATUS_NEW

        normalized["id"] = str(normalized.get("id", "")).strip()
        normalized["word"] = str(normalized.get("word", "")).strip()
        normalized["phonetic"] = str(normalized.get("phonetic", "")).strip()
        normalized["meaning"] = str(normalized.get("meaning", "")).strip()
        normalized["example"] = str(normalized.get("example", "")).strip()
        normalized["status"] = status
        normalized["created_at"] = str(normalized.get("created_at", datetime.now().isoformat())).strip() or datetime.now().isoformat()
        return normalized

    def _normalize_today_words(self, payload: dict[str, Any]) -> dict[str, Any]:
        updated_at = str(payload.get("updated_at", "")).strip()
        word_ids = [str(word_id) for word_id in payload.get("word_ids", []) if str(word_id).strip()]
        return {
            "updated_at": updated_at,
            "word_ids": word_ids,
        }

    def _normalize_message(self, message: dict[str, Any]) -> dict[str, Any]:
        role = str(message.get("role", "assistant")).strip() or "assistant"
        if role not in {"system", "user", "assistant"}:
            role = "assistant"

        return {
            "id": str(message.get("id", str(uuid.uuid4()))).strip() or str(uuid.uuid4()),
            "role": role,
            "content": str(message.get("content", "")).strip(),
            "timestamp": str(message.get("timestamp", datetime.now().isoformat())).strip() or datetime.now().isoformat(),
        }

    def _normalize_conversation(self, conversation: dict[str, Any]) -> dict[str, Any]:
        created_at = str(conversation.get("created_at", datetime.now().isoformat())).strip() or datetime.now().isoformat()
        updated_at = str(conversation.get("updated_at", created_at)).strip() or created_at
        messages = [
            self._normalize_message(message)
            for message in conversation.get("messages", [])
            if isinstance(message, dict)
        ]
        return {
            "id": str(conversation.get("id", str(uuid.uuid4()))).strip() or str(uuid.uuid4()),
            "title": str(conversation.get("title", "新对话")).strip() or "新对话",
            "messages": messages,
            "created_at": created_at,
            "updated_at": updated_at,
        }

    def _conversation_sort_key(self, conversation: dict[str, Any]) -> datetime:
        timestamp = str(conversation.get("updated_at", "")).strip()
        try:
            return datetime.fromisoformat(timestamp)
        except ValueError:
            return datetime.min

    def _sort_conversations(self) -> None:
        self.conversations.sort(key=self._conversation_sort_key, reverse=True)

    def _today(self) -> str:
        return datetime.now().strftime("%Y-%m-%d")

    def _now_iso(self) -> str:
        return datetime.now().isoformat()

    def _today_date(self) -> date:
        return datetime.now().date()

    def _date_label(self, day: datetime) -> str:
        return f"{day.month}月{day.day}日"

    def _recent_days(self, count: int) -> list[datetime]:
        today = datetime.now()
        return [today - timedelta(days=offset) for offset in reversed(range(count))]

    def _today_activity(self) -> dict[str, Any]:
        today = self._today()
        activity = self.progress.setdefault("activity", {})
        if today not in activity:
            activity[today] = {
                "studied": 0,
                "attempts": 0,
                "correct": 0,
                "wrong": 0,
                "duration": 0,
            }
        return activity[today]

    def _words_by_status(self, status: str) -> list[dict[str, Any]]:
        return [word for word in self.words if word["status"] == status]

    def _status_count(self, status: str) -> int:
        return len(self._words_by_status(status))

    def _review_words(self) -> list[dict[str, Any]]:
        today = self._today_date()
        review_words = []
        for word in self.words:
            interval = REVIEW_INTERVALS.get(word["status"])
            if interval is None:
                continue
            learned_date = self._date_from_iso(word.get("created_at", ""))
            if (today - learned_date).days >= interval:
                review_words.append(word)
        return review_words

    def _build_review_queue(self) -> list[dict[str, Any]]:
        return self._review_words()

    def _word_map(self) -> dict[str, dict[str, Any]]:
        return {word["id"]: word for word in self.words}

    def _refresh_today_words(self) -> None:
        today = self._today()
        word_map = self._word_map()
        cached_ids = [word_id for word_id in self.today_words.get("word_ids", []) if word_id in word_map]
        should_refresh = self.today_words.get("updated_at") != today
        previous_state = dict(self.today_words)

        if should_refresh:
            limit = int(self.settings.get("daily_new_count", 20))
            cached_ids = [word["id"] for word in self._words_by_status(STATUS_NEW)[:limit]]

        self.today_words = {
            "updated_at": today,
            "word_ids": cached_ids,
        }

        if self.today_words != previous_state:
            self._persist_all()

    def _today_study_words(self) -> list[dict[str, Any]]:
        self._refresh_today_words()
        word_map = self._word_map()
        return [
            word_map[word_id]
            for word_id in self.today_words.get("word_ids", [])
            if word_id in word_map and word_map[word_id]["status"] == STATUS_NEW
        ]

    def _today_requirement_words(self) -> list[dict[str, Any]]:
        self._refresh_today_words()
        word_map = self._word_map()
        return [
            self._snapshot_word(word_map[word_id])
            for word_id in self.today_words.get("word_ids", [])
            if word_id in word_map
        ]

    def _date_from_iso(self, value: str) -> date:
        text = str(value).strip()
        if not text:
            return self._today_date()
        try:
            return datetime.fromisoformat(text).date()
        except ValueError:
            try:
                return datetime.strptime(text[:10], "%Y-%m-%d").date()
            except ValueError:
                return self._today_date()

    def _mark_review_anchor(self, word: dict[str, Any]) -> None:
        word["created_at"] = datetime.now().isoformat()

    def _next_review_status(self, status: str) -> str:
        if status not in REVIEW_SEQUENCE:
            return STATUS_LEARNING_1
        current_index = REVIEW_SEQUENCE.index(status)
        if current_index >= len(REVIEW_SEQUENCE) - 1:
            return STATUS_MASTER
        return REVIEW_SEQUENCE[current_index + 1]

    def _insert_repeated_word(self, queue: list[dict[str, Any]], index: int, word: dict[str, Any], repeat_count: int = 2) -> None:
        if repeat_count <= 0:
            return

        queue_length = len(queue)
        insertion_points = []
        spacing = 3

        for repeat_index in range(repeat_count):
            target_index = index + 1 + spacing * (repeat_index + 1)
            insertion_points.append(min(queue_length + len(insertion_points), target_index))

        for insert_at in reversed(insertion_points):
            queue.insert(insert_at, self._snapshot_word(word))

    def _accuracy(self, correct: int, attempts: int) -> float:
        if attempts <= 0:
            return 0.0
        return round((correct / attempts) * 100, 1)

    def _session_duration(self, started_at: float, answered_count: int) -> int:
        actual_seconds = int(time.time() - started_at)
        return max(actual_seconds, answered_count * 6)

    def _snapshot_word(self, word: dict[str, Any]) -> dict[str, Any]:
        return {
            "id": word["id"],
            "word": word["word"],
            "phonetic": word["phonetic"],
            "meaning": word["meaning"],
            "example": word["example"],
            "status": word["status"],
            "created_at": word["created_at"],
        }

    def _build_conversation_title(self, content: str, count: int) -> str:
        snippet = " ".join(content.strip().split())
        if not snippet:
            return f"对话 {count}"
        return f"{snippet[:18]}..." if len(snippet) > 18 else snippet

    def _find_conversation(self, conversation_id: str) -> dict[str, Any]:
        for conversation in self.conversations:
            if conversation["id"] == conversation_id:
                return conversation
        raise RuntimeError("对话不存在")

    def _chat_api_url(self) -> str:
        raw_url = str(self.settings.get("llm_api_url", DEFAULT_SETTINGS["llm_api_url"])).strip() or DEFAULT_SETTINGS["llm_api_url"]
        if raw_url.endswith("/chat/completions"):
            return raw_url
        if raw_url.endswith("/v1"):
            return f"{raw_url}/chat/completions"
        return f"{raw_url.rstrip('/')}/chat/completions"

    def _build_chat_messages(self, history: list[dict[str, Any]], user_content: str) -> list[dict[str, str]]:
        messages: list[dict[str, str]] = [{"role": "system", "content": DEFAULT_SYSTEM_PROMPT}]
        for message in history:
            role = str(message.get("role", "")).strip()
            content = str(message.get("content", "")).strip()
            if role in {"user", "assistant"} and content:
                messages.append({"role": role, "content": content})
        messages.append({"role": "user", "content": user_content})
        return messages

    def _request_chat_completion(self, messages: list[dict[str, str]]) -> str:
        api_key = str(self.settings.get("llm_api_key", "")).strip()
        if not api_key:
            raise RuntimeError("请先在设置中配置 LLM API Key")

        payload = {
            "model": self.settings.get("llm_model", DEFAULT_SETTINGS["llm_model"]),
            "messages": messages,
            "temperature": 0.7,
        }
        request = urllib.request.Request(
            self._chat_api_url(),
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}",
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(request, timeout=90) as response:
                response_body = response.read().decode("utf-8")
        except urllib.error.HTTPError as error:
            error_body = error.read().decode("utf-8", errors="ignore")
            try:
                payload = json.loads(error_body)
                message = payload.get("error", {}).get("message") or f"API 请求失败: {error.code}"
            except json.JSONDecodeError:
                message = error_body.strip() or f"API 请求失败: {error.code}"
            raise RuntimeError(message) from error
        except urllib.error.URLError as error:
            raise RuntimeError("无法连接到 LLM API，请检查网络或接口地址") from error

        try:
            payload = json.loads(response_body)
        except json.JSONDecodeError as error:
            raise RuntimeError("LLM API 返回了无法解析的数据") from error

        content = payload.get("choices", [{}])[0].get("message", {}).get("content", "")
        if not isinstance(content, str) or not content.strip():
            raise RuntimeError("LLM API 未返回有效回复")
        return content.strip()

    def _stats_payload(self) -> dict[str, Any]:
        total_words = len(self.words)
        mastered_count = len(self._words_by_status(STATUS_MASTER))
        learned_count = total_words - len(self._words_by_status(STATUS_NEW))
        totals = self.progress["totals"]
        recent_days = self._recent_days(7)
        activity = self.progress["activity"]

        study_trend = []
        accuracy_trend = []
        for day in recent_days:
            key = day.strftime("%Y-%m-%d")
            day_activity = activity.get(key, {})
            study_trend.append(
                {
                    "label": self._date_label(day),
                    "value": day_activity.get("studied", 0),
                }
            )
            accuracy_trend.append(
                {
                    "label": self._date_label(day),
                    "value": self._accuracy(day_activity.get("correct", 0), day_activity.get("attempts", 0)),
                }
            )

        heatmap_days = self._recent_days(30)
        heatmap = []
        for day in heatmap_days:
            key = day.strftime("%Y-%m-%d")
            value = activity.get(key, {}).get("studied", 0)
            heatmap.append(
                {
                    "date": key,
                    "day": day.day,
                    "value": value,
                    "level": min(4, value) if value else 0,
                }
            )

        return {
            "cards": {
                "total_words": total_words,
                "learned_words": learned_count,
                "mastered_words": mastered_count,
                "study_minutes": math.floor(totals.get("study_seconds", 0) / 60),
            },
            "study_trend": study_trend,
            "accuracy_trend": accuracy_trend,
            "heatmap": heatmap,
        }

    def _dashboard_payload(self) -> dict[str, Any]:
        total_words = len(self.words)
        mastered_count = len(self._words_by_status(STATUS_MASTER))
        totals = self.progress["totals"]
        review_count = len(self._review_words())
        available_new = len(self._today_study_words())
        progress_percent = round((mastered_count / total_words) * 100, 1) if total_words else 0
        accuracy = self._accuracy(totals.get("correct", 0), totals.get("attempts", 0))

        return {
            "new_task_count": available_new,
            "review_task_count": review_count,
            "progress": {
                "current": mastered_count,
                "total": total_words,
                "percent": progress_percent,
            },
            "accuracy": accuracy,
            "study_minutes": math.floor(totals.get("study_seconds", 0) / 60),
        }

    def _vocabulary_payload(self) -> dict[str, Any]:
        total_words = len(self.words)
        status_summary = {status: self._status_count(status) for status in [STATUS_NEW, *REVIEW_SEQUENCE]}
        review_count = sum(status_summary[status] for status in REVIEW_INTERVALS)

        return {
            "summary": {
                "total": total_words,
                **status_summary,
                "review": review_count,
                "mastered": status_summary[STATUS_MASTER],
            },
            "words": [self._snapshot_word(word) for word in self.words],
        }

    def get_full_state(self) -> dict[str, Any]:
        return {
            "dashboard": self._dashboard_payload(),
            "stats": self._stats_payload(),
            "vocabulary": self._vocabulary_payload(),
            "today_requirement_words": self._today_requirement_words(),
            "settings": self.settings,
            "conversations": self.conversations,
            "active_session": self.current_session,
        }

    def start_session(self, mode: str) -> dict[str, Any]:
        if mode == "study":
            queue = self._today_study_words()
        else:
            queue = self._build_review_queue()

        session_id = str(uuid.uuid4())
        self.current_session = {
            "id": session_id,
            "mode": mode,
            "queue": [self._snapshot_word(word) for word in queue],
            "index": 0,
            "show_meaning": False,
            "correct": 0,
            "wrong": 0,
            "answers": [],
            "started_at": time.time(),
            "completed": len(queue) == 0,
            "summary": None,
        }
        return self.current_session

    def _complete_session(self) -> dict[str, Any]:
        if not self.current_session:
            raise RuntimeError("No active session")

        answered_count = len(self.current_session["answers"])
        duration = self._session_duration(self.current_session["started_at"], answered_count)
        attempts = self.current_session["correct"] + self.current_session["wrong"]
        accuracy = self._accuracy(self.current_session["correct"], attempts)

        summary = {
            "mode": self.current_session["mode"],
            "correct": self.current_session["correct"],
            "wrong": self.current_session["wrong"],
            "accuracy": accuracy,
            "duration": duration,
            "reviewed_count": answered_count,
        }
        self.current_session["completed"] = True
        self.current_session["summary"] = summary

        activity = self._today_activity()
        activity["duration"] += duration

        totals = self.progress["totals"]
        totals["study_seconds"] += duration
        totals["session_count"] += 1

        self.progress["recent_sessions"] = ([
            {
                "date": self._today(),
                **summary,
            }
        ] + self.progress.get("recent_sessions", []))[:10]

        self._persist_all()
        return self.current_session

    def submit_answer(self, rating: str) -> dict[str, Any]:
        if not self.current_session or self.current_session["completed"]:
            raise RuntimeError("No active session")

        index = self.current_session["index"]
        queue = self.current_session["queue"]
        if index >= len(queue):
            return self._complete_session()

        current_word = queue[index]
        word = next(item for item in self.words if item["id"] == current_word["id"])
        is_correct = rating == "known"

        if self.current_session["mode"] == "study":
            if rating == "known":
                word["status"] = STATUS_LEARNING_1
                self._mark_review_anchor(word)
                self.current_session["correct"] += 1
            elif rating == "fuzzy":
                word["status"] = STATUS_LEARNING
                self.current_session["wrong"] += 1
                self._insert_repeated_word(queue, index, word)
            else:
                word["status"] = STATUS_NEW
                self.current_session["wrong"] += 1
        else:
            if rating == "known":
                word["status"] = self._next_review_status(word["status"])
                self._mark_review_anchor(word)
                self.current_session["correct"] += 1
            elif rating == "fuzzy":
                word["status"] = STATUS_LEARNING
                self._mark_review_anchor(word)
                self.current_session["wrong"] += 1
            else:
                word["status"] = STATUS_LEARNING
                self._mark_review_anchor(word)
                self.current_session["wrong"] += 1

        activity = self._today_activity()
        activity["studied"] += 1
        activity["attempts"] += 1
        self.progress["totals"]["attempts"] += 1

        if is_correct:
            activity["correct"] += 1
            self.progress["totals"]["correct"] += 1
        else:
            activity["wrong"] += 1
            self.progress["totals"]["wrong"] += 1

        self.current_session["answers"].append(
            {
                "word_id": word["id"],
                "rating": rating,
                "status": word["status"],
            }
        )
        self.current_session["index"] += 1
        self.current_session["show_meaning"] = False

        self._persist_all()

        if self.current_session["index"] >= len(queue):
            return self._complete_session()
        return self.current_session

    def toggle_meaning(self) -> dict[str, Any]:
        if not self.current_session:
            raise RuntimeError("No active session")
        self.current_session["show_meaning"] = not self.current_session["show_meaning"]
        return self.current_session

    def save_settings(self, new_settings: dict[str, Any]) -> dict[str, Any]:
        self.settings = self._normalize_settings({**self.settings, **new_settings})
        self._persist_all()
        return self.settings

    def create_conversation(self, title: str = "") -> dict[str, Any]:
        now = self._now_iso()
        conversation = {
            "id": str(uuid.uuid4()),
            "title": title.strip() or f"对话 {len(self.conversations) + 1}",
            "messages": [
                {
                    "id": str(uuid.uuid4()),
                    "role": "assistant",
                    "content": "Hello! We can practice English through a scenario conversation. Tell me the scene or start speaking in English.",
                    "timestamp": now,
                }
            ],
            "created_at": now,
            "updated_at": now,
        }
        self.conversations.append(self._normalize_conversation(conversation))
        self._sort_conversations()
        self._persist_all()
        return self.conversations[0]

    def delete_conversation(self, conversation_id: str) -> dict[str, Any]:
        self.conversations = [conversation for conversation in self.conversations if conversation["id"] != conversation_id]
        self._sort_conversations()
        self._persist_all()
        return {"items": self.conversations}

    def send_conversation_message(self, conversation_id: str, content: str) -> dict[str, Any]:
        message_content = str(content).strip()
        if not message_content:
            raise RuntimeError("消息内容不能为空")

        conversation = self._find_conversation(conversation_id)
        now = self._now_iso()
        reply = self._request_chat_completion(self._build_chat_messages(conversation["messages"], message_content))

        conversation["messages"].append(
            {
                "id": str(uuid.uuid4()),
                "role": "user",
                "content": message_content,
                "timestamp": now,
            }
        )
        conversation["messages"].append(
            {
                "id": str(uuid.uuid4()),
                "role": "assistant",
                "content": reply,
                "timestamp": self._now_iso(),
            }
        )
        if conversation["title"].startswith("对话 ") and len(conversation["messages"]) <= 3:
            conversation["title"] = self._build_conversation_title(message_content, len(self.conversations))
        conversation["updated_at"] = self._now_iso()
        self._sort_conversations()
        self._persist_all()
        return conversation

    def add_word(self, payload: dict[str, str]) -> dict[str, Any]:
        next_id = max((int(item["id"]) for item in self.words), default=0) + 1
        word = {
            "id": str(next_id),
            "word": payload["word"].strip(),
            "phonetic": payload["phonetic"].strip(),
            "meaning": payload["meaning"].strip(),
            "example": payload["example"].strip(),
            "status": STATUS_NEW,
            "created_at": datetime.now().isoformat(),
        }
        self.words.append(word)
        self.words.sort(key=lambda item: item["word"].lower())
        self._persist_all()
        return self._vocabulary_payload()

    def delete_word(self, word_id: str) -> dict[str, Any]:
        self.words = [word for word in self.words if word["id"] != word_id]
        self.today_words["word_ids"] = [item for item in self.today_words.get("word_ids", []) if item != word_id]
        if self.current_session:
            self.current_session["queue"] = [item for item in self.current_session["queue"] if item["id"] != word_id]
        self._persist_all()
        return self._vocabulary_payload()


APP = WordStudyApp()


@eel.expose
def get_app_state() -> dict[str, Any]:
    return APP.get_full_state()


@eel.expose
def start_session(mode: str) -> dict[str, Any]:
    return APP.start_session(mode)


@eel.expose
def submit_answer(rating: str) -> dict[str, Any]:
    return APP.submit_answer(rating)


@eel.expose
def toggle_meaning() -> dict[str, Any]:
    return APP.toggle_meaning()


@eel.expose
def save_settings(new_settings: dict[str, Any]) -> dict[str, Any]:
    return APP.save_settings(new_settings)


@eel.expose
def create_conversation(title: str = "") -> dict[str, Any]:
    return APP.create_conversation(title)


@eel.expose
def delete_conversation(conversation_id: str) -> dict[str, Any]:
    return APP.delete_conversation(conversation_id)


@eel.expose
def send_conversation_message(conversation_id: str, content: str) -> dict[str, Any]:
    return APP.send_conversation_message(conversation_id, content)


@eel.expose
def add_word(payload: dict[str, str]) -> dict[str, Any]:
    return APP.add_word(payload)


@eel.expose
def delete_word(word_id: str) -> dict[str, Any]:
    return APP.delete_word(word_id)


def main() -> None:
    eel.init(str(WEB_DIR))
    eel.start(
        "index.html",
        size=(1280, 800),
        position=(120, 60),
        mode="default",
        port=0,
    )


if __name__ == "__main__":
    main()