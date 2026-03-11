# 智能单词本

基于 Eel 的桌面单词学习系统，界面按源设计稿实现，当前包含以下页面能力：

- 主页
- 新词学习
- 复习任务
- 学习统计
- 剧本对话
- 词库管理
- 设置

这个项目采用单页前端 + Python 本地数据持久化的结构：

- Python 后端入口在 [app.py](app.py)
- 前端页面在 [web/index.html](web/index.html)、[web/app.js](web/app.js)、[web/styles.css](web/styles.css)
- 本地数据在 [data/words.json](data/words.json)、[data/settings.json](data/settings.json)、[data/progress.json](data/progress.json)、[data/today_word.json](data/today_word.json)
- 剧本会话数据保存在 [data/conversations.json](data/conversations.json)
- 审讯式单词学习模式的完整设计见 [design/interrogation_mode_design.md](design/interrogation_mode_design.md)

## 运行要求

本项目按你的要求使用系统 Python，不依赖虚拟环境。

### 依赖

- Python 3.10+
- Eel 0.18.x

安装依赖：

```powershell
pip install -r requirements.txt
```

如果你只想单独安装 Eel：

```powershell
pip install eel
```

### 启动方式

在项目根目录运行：

```powershell
python app.py
```

如果你希望明确指定系统 Python，可直接运行：

```powershell
C:\Users\Lenovo\AppData\Local\Programs\Python\Python313\python.exe app.py
```

启动后 Eel 会打开桌面窗口并加载 [web/index.html](web/index.html)。

## 项目结构

```text
word/
├─ app.py                 # Eel 后端入口与业务逻辑
├─ requirements.txt       # Python 依赖
├─ web/
│  ├─ index.html          # 页面骨架
│  ├─ app.js              # 前端渲染与 Eel 调用
│  └─ styles.css          # 页面样式
└─ data/
	 ├─ words.json          # 单词库与单词状态
	 ├─ settings.json       # 用户设置
	 ├─ progress.json       # 学习统计与会话记录
	 └─ today_word.json     # 今日学习单词列表缓存
	 └─ conversations.json  # 剧本对话历史
```

## 数据文件说明

### 单词库文件

[data/words.json](data/words.json) 保存所有单词记录。单条记录结构如下：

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

字段含义：

- id: 单词主键，字符串形式保存
- word: 英文单词
- phonetic: 音标
- meaning: 中文释义
- example: 例句
- status: 单词学习状态，重点字段
- created_at: 创建时间，ISO 格式

### 设置文件

[data/settings.json](data/settings.json) 保存用户偏好：

```json
{
	"daily_new_count": 5,
	"review_mode": "识别模式（选择题）",
	"audio_enabled": true,
	"auto_play_audio": false,
	"font_size": "中",
	"llm_api_key": "",
	"llm_api_url": "https://api.deepseek.com",
	"llm_model": "deepseek-chat"
}
```

其中 LLM 相关字段用于剧本页多轮对话：

- llm_api_key: DeepSeek 或兼容接口的 API Key
- llm_api_url: 接口基础地址或完整 chat completions 地址
- llm_model: 模型名，DeepSeek 推荐 deepseek-chat

### 进度文件

[data/progress.json](data/progress.json) 保存统计聚合数据和最近会话记录：

```json
{
	"activity": {
		"2026-03-09": {
			"studied": 49,
			"attempts": 49,
			"correct": 25,
			"wrong": 24,
			"duration": 270
		}
	},
	"totals": {
		"attempts": 49,
		"correct": 25,
		"wrong": 24,
		"study_seconds": 270,
		"session_count": 5
	},
	"recent_sessions": []
}
```

### 今日学习文件

[data/today_word.json](data/today_word.json) 用于缓存当天要学习的新词列表：

```json
{
	"updated_at": "2026-03-09",
	"word_ids": ["4", "5", "6"]
}
```

字段含义：

- updated_at: 今日学习列表最后一次生成的日期，只比较日期
- word_ids: 当天抽取出的新词 id 列表

### 剧本对话文件

[data/conversations.json](data/conversations.json) 保存剧本页的历史对话，每次发送消息时，后端会将当前对话历史完整拼接后再调用 LLM API。

## 单词状态说明

这是当前系统最核心的数据模型之一，前端页面的统计、学习队列、复习队列都依赖这个字段。

### 状态枚举

- new: 新单词
- learning: 学习中，但是还是模糊
- learning_1: 需要在学习 1 天后复习
- learning_2: 需要在学习 2 天后复习
- learning_4: 需要在学习 4 天后复习
- learning_7: 需要在学习 7 天后复习
- learning_14: 需要在学习 14 天后复习
- learning_30: 需要在学习 30 天后复习
- master: 已掌握

### 状态流转规则

系统当前实现的流转逻辑在 [app.py](app.py) 中的 start_session 与 submit_answer 方法：

- 新增单词时，状态固定为 new
- 开始学习时，系统会读取 [data/today_word.json](data/today_word.json)
- 如果当前日期和 updated_at 不同，则从 status = new 的单词中按 daily_new_count 抽取前 N 个并刷新 today_word.json
- 开始复习时，系统会遍历所有处于 learning / learning_1 / learning_2 / learning_4 / learning_7 / learning_14 / learning_30 状态的单词
- 复习是否到期只比较日期，判断规则为 当前日期 - created_at 对应的日期 >= 该状态要求的天数
- 学习模式提交答案时：
	- rating = known，单词状态更新为 learning_1，并更新 created_at
	- rating = fuzzy，单词状态更新为 learning，并在当前展示列表后追加两次该单词
	- rating = unknown，单词状态保持 new
- 复习模式提交答案时：
	- rating = known，单词状态推进到下一复习阶段，learning_30 之后进入 master，并更新 created_at
	- rating = fuzzy，单词状态回到 learning，并更新 created_at
	- rating = unknown，单词状态回到 learning，并更新 created_at

可用一个简单状态机表示：

```text
new --(known)--> learning_1
new --(fuzzy)--> learning
new --(unknown)--> new
learning --(known)--> learning_1
learning_1 --(known)--> learning_2
learning_2 --(known)--> learning_4
learning_4 --(known)--> learning_7
learning_7 --(known)--> learning_14
learning_14 --(known)--> learning_30
learning_30 --(known)--> master
任意复习阶段 --(fuzzy/unknown)--> learning
```

## Eel 暴露接口

后端通过 [app.py](app.py) 中的 @eel.expose 对前端暴露接口。当前可用接口如下：

### 1. get_app_state()

作用：获取整个应用当前状态，包含主页、统计、词库、设置、当前会话。

前端调用：

```javascript
const state = await eel.get_app_state()();
```

返回结构概要：

```json
{
	"dashboard": {
		"new_task_count": 5,
		"review_task_count": 3,
		"progress": {
			"current": 10,
			"total": 25,
			"percent": 40.0
		},
		"accuracy": 72.5,
		"study_minutes": 12
	},
	"stats": {
		"cards": {
			"total_words": 25,
			"learned_words": 18,
			"mastered_words": 10,
			"study_minutes": 12
		},
		"study_trend": [],
		"accuracy_trend": [],
		"heatmap": []
	},
	"vocabulary": {
		"summary": {
			"total": 25,
			"new": 7,
			"learning": 2,
			"learning_1": 2,
			"learning_2": 2,
			"learning_4": 1,
			"learning_7": 1,
			"learning_14": 0,
			"learning_30": 0,
			"review": 8,
			"master": 10
		},
		"words": []
	},
	"settings": {
		"daily_new_count": 5,
		"review_mode": "识别模式（选择题）",
		"audio_enabled": true,
		"auto_play_audio": false,
		"font_size": "中"
	},
	"active_session": null
}
```

### 2. start_session(mode)

作用：启动一次学习或复习会话。

参数：

- mode = study: 从 [data/today_word.json](data/today_word.json) 读取当天学习列表；若日期已变化则重新从 status = new 中抽取 daily_new_count 个
- mode = review: 从所有到期的复习状态单词中构建复习队列

前端调用：

```javascript
const session = await eel.start_session("study")();
const reviewSession = await eel.start_session("review")();
```

返回结构：

```json
{
	"id": "uuid",
	"mode": "study",
	"queue": [
		{
			"id": "1",
			"word": "apple",
			"phonetic": "/ˈaep.əl/",
			"meaning": "苹果",
			"example": "\"I eat an apple every day.\"",
			"status": "new"
		}
	],
	"index": 0,
	"show_meaning": false,
	"correct": 0,
	"wrong": 0,
	"answers": [],
	"started_at": 1741500000.0,
	"completed": false,
	"summary": null
}
```

### 3. submit_answer(rating)

作用：提交当前单词答题结果，并更新单词状态、统计数据和当前会话。

参数：

- rating = known
- rating = fuzzy
- rating = unknown

前端调用：

```javascript
await eel.submit_answer("known")();
await eel.submit_answer("fuzzy")();
await eel.submit_answer("unknown")();
```

状态更新规则：

- 学习模式：
	- known -> learning_1，并更新 created_at
	- fuzzy -> learning，并在当前会话后追加两次该单词
	- unknown -> new
- 复习模式：
	- known -> 推进到下一复习阶段，最终进入 master，并更新 created_at
	- fuzzy -> learning，并更新 created_at
	- unknown -> learning，并更新 created_at

同时还会更新：

- data/words.json 中的单词状态
- data/progress.json 中 activity 与 totals 统计
- active_session 中的 correct、wrong、answers、index

如果本次答题后会话结束，返回结果中会带 summary：

```json
{
	"completed": true,
	"summary": {
		"mode": "review",
		"correct": 7,
		"wrong": 3,
		"accuracy": 70.0,
		"duration": 60,
		"reviewed_count": 10
	}
}
```

### 4. toggle_meaning()

作用：切换当前会话中是否显示释义。

前端调用：

```javascript
const session = await eel.toggle_meaning()();
```

返回值：更新后的 active_session。

### 5. save_settings(new_settings)

作用：保存用户设置。

前端调用：

```javascript
await eel.save_settings({
	daily_new_count: 20,
	review_mode: "识别模式（选择题）",
	audio_enabled: true,
	auto_play_audio: false,
	font_size: "中"
})();
```

返回值：更新后的 settings。

### 6. add_word(payload)

作用：新增单词，新增后默认状态为 new。

前端调用：

```javascript
await eel.add_word({
	word: "apple",
	phonetic: "/ˈaep.əl/",
	meaning: "苹果",
	example: "I eat an apple every day."
})();
```

返回值：更新后的 vocabulary 数据。

### 7. delete_word(word_id)

作用：删除指定单词。

前端调用：

```javascript
await eel.delete_word("12")();
```

返回值：更新后的 vocabulary 数据。

## 重点：单词状态数据接口

如果你的前端、脚本、测试或后续外部系统要重点拿“单词状态数据”，当前推荐使用下面两个入口。

### 接口一：get_app_state() -> vocabulary

这是当前最完整、最稳定的状态读取入口。

前端调用：

```javascript
const state = await eel.get_app_state()();
const vocabulary = state.vocabulary;

console.log(vocabulary.summary);
console.log(vocabulary.words);
```

关键返回结构：

```json
{
	"summary": {
		"total": 25,
		"new": 7,
		"learning": 8,
		"master": 10,
		"review": 8
	},
	"words": [
		{
			"id": "1",
			"word": "apple",
			"phonetic": "/ˈaep.əl/",
			"meaning": "苹果",
			"example": "\"I eat an apple every day.\"",
			"status": "master"
		}
	]
}
```

适用场景：

- 词库页显示全部单词与状态
- 首页统计待学习与待复习数量
- 状态筛选
- 调试本地数据是否正确落盘

### 接口二：submit_answer(rating)

这是当前最直接的状态写入接口。

调用后不仅会返回更新后的会话，还会同步修改单词状态。也就是说，如果你想观察状态变化，这是最重要的写接口。

示例：

```javascript
await eel.start_session("study")();
await eel.submit_answer("known")();

const latest = await eel.get_app_state()();
console.log(latest.vocabulary.words[0].status);
```

### 状态读取建议

如果你只是想读取状态，不要直接自己推导，优先使用：

- state.vocabulary.summary
- state.vocabulary.words[].status
- state.dashboard.new_task_count
- state.dashboard.review_task_count

它们已经是后端聚合好的结果。

### 当前没有单独暴露的接口

当前版本没有单独的这些接口：

- get_word_status(word_id)
- list_words_by_status(status)
- update_word_status(word_id, status)

原因是当前前端只需要通过 get_app_state() 读取整体状态，通过 submit_answer() 驱动状态变化，现有接口已经够用。

如果后续你要给第三方页面、自动化脚本或者测试平台对接，建议新增以下接口：

```python
@eel.expose
def list_words_by_status(status: str) -> list[dict[str, Any]]:
		return [word for word in APP.words if word["status"] == status]

@eel.expose
def update_word_status(word_id: str, status: str) -> dict[str, Any]:
		...
```

## 前端调用示例

### 获取所有状态统计

```javascript
const state = await eel.get_app_state()();

const total = state.vocabulary.summary.total;
const newCount = state.vocabulary.summary.new;
const reviewCount = state.vocabulary.summary.review;
const masteredCount = state.vocabulary.summary.master;
```

### 按状态筛选单词

```javascript
const state = await eel.get_app_state()();

const learningWords = state.vocabulary.words.filter((item) => item.status === "learning");
const masteredWords = state.vocabulary.words.filter((item) => item.status === "master");
```

### 学习后刷新状态

```javascript
await eel.start_session("study")();
await eel.submit_answer("unknown")();

const state = await eel.get_app_state()();
console.log(state.vocabulary.summary.learning);
```

## 注意事项

- 单词状态更新以 [app.py](app.py) 为准，前端不要自行改写本地 JSON
- learning 表示模糊状态，会在复习中按当天可复习处理
- delete_word 只删除单词，不会回滚历史统计
- 当前 review_mode 设置项已经保存，但复习逻辑尚未完全按“识别模式 / 拼写模式 / 混合模式”分流实现
- active_session 仅保存当前会话，不是完整历史，会话历史在 progress.json 的 recent_sessions 中

## 后续扩展建议

如果你后面要继续扩展，优先级建议如下：

1. 新增单独的单词状态查询接口，方便测试和外部脚本调用。
2. 给单词状态流转增加更细粒度规则，例如 fuzzy 单独保留为弱掌握状态。
3. 基于 recent_sessions 增加更完整的历史记录页面。