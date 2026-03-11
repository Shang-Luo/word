# reset.py

`tool/reset/reset.py` 用于重置应用数据，但**保留 `data/words.json` 原样不动**。

## 功能

运行脚本后，会重置以下文件：

- `data/settings.json`
- `data/progress.json`
- `data/today_word.json`
- `data/conversations.json`

不会修改的文件：

- `data/words.json`

## 使用方式

在项目根目录运行：

```powershell
python tool/reset/reset.py
```

运行完成后会输出本次保留和重置的文件名。

## 重置行为

### 1. `data/words.json`

用途：保存词库本体，是整个应用的核心数据源。

文件类型：`list[object]`

单个单词结构：

```json
{
  "id": "1",
  "word": "apple",
  "phonetic": "/ˈaep.əl/",
  "meaning": "苹果",
  "example": "\"I eat an apple every day.\"",
  "status": "new",
  "created_at": "2026-03-09T16:21:36.576578"
}
```

字段说明：

- `id`: 单词唯一 ID，字符串。
- `word`: 英文单词。
- `phonetic`: 音标。
- `meaning`: 中文释义。
- `example`: 例句。
- `status`: 学习状态。
- `created_at`: ISO 时间戳。

状态值说明：

- `new`: 新单词
- `learning`: 学习中
- `learning_1`: 1 天后复习
- `learning_2`: 2 天后复习
- `learning_4`: 4 天后复习
- `learning_7`: 7 天后复习
- `learning_14`: 14 天后复习
- `learning_30`: 30 天后复习
- `master`: 已掌握

`reset.py` 对这个文件的处理：

- 完全不修改
- 用于保留已有词库和单词学习状态

### 2. `data/settings.json`

用途：保存用户设置。

文件类型：`object`

默认结构：

```json
{
  "daily_new_count": 20,
  "review_mode": "识别模式（选择题）",
  "audio_enabled": true,
  "auto_play_audio": false,
  "font_size": "中",
  "llm_api_key": "",
  "llm_api_url": "https://api.deepseek.com",
  "llm_model": "deepseek-chat"
}
```

字段说明：

- `daily_new_count`: 每日新词数量。
- `review_mode`: 复习模式。
- `audio_enabled`: 是否启用发音。
- `auto_play_audio`: 是否自动播放发音。
- `font_size`: 字体大小。
- `llm_api_key`: LLM API 密钥。
- `llm_api_url`: LLM API 地址。
- `llm_model`: LLM 模型名称。

`reset.py` 对这个文件的处理：

- 重置为默认设置
- 清空 API Key

### 3. `data/progress.json`

用途：保存学习统计数据和最近会话摘要。

文件类型：`object`

默认结构：

```json
{
  "activity": {},
  "totals": {
    "attempts": 0,
    "correct": 0,
    "wrong": 0,
    "study_seconds": 0,
    "session_count": 0
  },
  "recent_sessions": []
}
```

字段说明：

- `activity`: 按日期聚合的学习记录，键通常是 `YYYY-MM-DD`。
- `totals`: 全局累计统计。
- `recent_sessions`: 最近会话摘要列表。

`activity` 中某一天的结构示例：

```json
{
  "2026-03-09": {
    "studied": 49,
    "attempts": 49,
    "correct": 25,
    "wrong": 24,
    "duration": 270
  }
}
```

`recent_sessions` 单项结构示例：

```json
{
  "date": "2026-03-11",
  "mode": "review",
  "correct": 34,
  "wrong": 0,
  "accuracy": 100.0,
  "duration": 204,
  "reviewed_count": 34
}
```

`reset.py` 对这个文件的处理：

- 清空所有学习统计
- 清空最近会话记录

### 4. `data/today_word.json`

用途：缓存“今日学习单词”列表。

文件类型：`object`

默认结构：

```json
{
  "updated_at": "",
  "word_ids": []
}
```

字段说明：

- `updated_at`: 今日列表生成日期。
- `word_ids`: 今天抽取出的单词 ID 列表。

`reset.py` 对这个文件的处理：

- 清空当天缓存
- 下次启动或进入学习流程时重新生成

### 5. `data/conversations.json`

用途：保存剧本页面中的历史对话。

文件类型：`list[object]`

文件整体结构示例：

```json
[
  {
    "id": "7bec355b-0514-4341-9e82-21af093d4448",
    "title": "你扮演面试官，我来自我介绍",
    "messages": [
      {
        "id": "db802b15-7930-4f71-8959-1cfe061b1374",
        "role": "assistant",
        "content": "Hello! We can practice English through a scenario conversation. Tell me the scene or start speaking in English.",
        "timestamp": "2026-03-09T20:23:45.941762"
      },
      {
        "id": "bd7671e5-0b3f-4e9a-8867-76615f42aff1",
        "role": "user",
        "content": "你扮演面试官，我来自我介绍",
        "timestamp": "2026-03-09T20:24:45.281993"
      }
    ],
    "created_at": "2026-03-09T20:23:45.941762",
    "updated_at": "2026-03-09T20:50:28.973367"
  }
]
```

字段说明：

- `id`: 对话唯一 ID。
- `title`: 对话标题。
- `messages`: 消息列表。
- `created_at`: 对话创建时间。
- `updated_at`: 对话最后更新时间。

`messages` 中单条消息结构：

```json
{
  "id": "db802b15-7930-4f71-8959-1cfe061b1374",
  "role": "assistant",
  "content": "Hello! We can practice English through a scenario conversation. Tell me the scene or start speaking in English.",
  "timestamp": "2026-03-09T20:23:45.941762"
}
```

字段说明：

- `id`: 消息唯一 ID。
- `role`: 消息角色，允许值为 `assistant`、`user`、`system`。
- `content`: 消息正文。
- `timestamp`: 消息时间。

`reset.py` 对这个文件的处理：

- 清空全部历史剧本对话
- 重置为空数组 `[]`

## 脚本设计说明

`reset.py` 的实现原则：

- 只处理 `data/` 下的 JSON 文件
- 不依赖运行 Eel 应用
- 不导入 `app.py`，避免触发应用初始化副作用
- 明确保留 `words.json`
- 其他文件不存在时会自动创建

## 适用场景

适合在这些情况下使用：

- 想保留词库，但清空学习记录
- 想重置剧本对话历史
- 想清空设置，重新配置 API
- 调试时需要回到“接近首次运行”的状态
