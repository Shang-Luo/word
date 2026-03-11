# Excel 转 JSON 工具说明

本文档说明 [word_push.py](tool/word_push.py) 的用途、输入的 xlsx 文件格式要求、输出的 JSON 数据格式，以及导入过程中的字段映射规则。

## 1. 工具用途

[word_push.py](tool/word_push.py) 用来把项目根目录下的 Excel 单词表转换成应用可直接使用的 JSON 文件。

当前默认约定：

- 输入文件是 [words.xlsx](words.xlsx)
- 输出文件通常是 [data/words.json](data/words.json)

这个脚本的目标不是生成任意 JSON，而是生成和当前单词本应用一致的数据结构，这样转换结果可以直接被 [app.py](app.py) 读取。

## 2. 为什么使用 xlsx

xlsx 是 Microsoft Excel 的标准工作簿格式，本质上不是单个纯文本文件，而是一个压缩包，里面包含多份 XML 文件。

例如一个标准 xlsx 文件内部通常包含：

- workbook.xml：工作簿信息
- worksheets/sheet1.xml：工作表数据
- sharedStrings.xml：共享字符串池
- styles.xml：样式信息

这也是为什么 [word_push.py](tool/word_push.py) 可以不依赖第三方库，直接通过 Python 标准库读取 xlsx 内容。

## 3. 当前 xlsx 表格格式要求

脚本当前支持读取第一张工作表，或者通过命令行参数指定工作表名称。

你当前的 [words.xlsx](words.xlsx) 实际表头结构是：

- 序号
- 单词
- 音标
- 释义

脚本会自动读取首行作为表头，再按表头名字映射字段。

### 3.1 最低要求

至少要有下面两列：

- 单词
- 释义

如果缺少这两列，脚本会报错并停止。

### 3.2 推荐表头

脚本支持以下表头别名：

#### id 字段别名

- id
- 序号
- 编号
- index

#### word 字段别名

- word
- 单词
- 词汇
- 英文

#### phonetic 字段别名

- phonetic
- 音标
- 发音

#### meaning 字段别名

- meaning
- 释义
- 中文
- 词义
- 解释

#### example 字段别名

- example
- 例句
- 示例

#### status 字段别名

- status
- 状态

#### created_at 字段别名

- created_at
- 创建时间
- 导入时间

### 3.3 你的当前 Excel 示例

表格大致是这样：

| 序号 | 单词 | 音标 | 释义 |
| --- | --- | --- | --- |
| 1 | abandon | /əˈbændən/ | v. 遗弃；离开；放弃 |
| 2 | ability | /əˈbɪləti/ | n. 能力，能耐；才能 |
| 3 | able | /ˈeɪbl/ | adj. 能；有能力的 |

## 4. xlsx 到 JSON 的字段映射

脚本在读取每一行后，会转换成应用内部单词对象。

映射规则如下：

- Excel 的 序号 对应 JSON 的 id
- Excel 的 单词 对应 JSON 的 word
- Excel 的 音标 对应 JSON 的 phonetic
- Excel 的 释义 对应 JSON 的 meaning
- Excel 的 例句 对应 JSON 的 example
- Excel 的 状态 对应 JSON 的 status
- Excel 的 创建时间 对应 JSON 的 created_at

如果某些列不存在，会使用默认值。

### 4.1 默认值规则

如果 Excel 中没有对应列，脚本会这样处理：

- 没有 id：按行号自动生成字符串 id，例如 "1"、"2"、"3"
- 没有 phonetic：写入空字符串
- 没有 example：写入空字符串
- 没有 status：默认写入 "new"
- 没有 created_at：默认写入导入时的当前时间

## 5. JSON 格式说明

输出文件是一个 JSON 数组。数组中的每一项都是一个单词对象。

当前项目要求的单词对象结构如下：

```json
[
  {
    "id": "1",
    "word": "abandon",
    "phonetic": "/əˈbændən/",
    "meaning": "v. 遗弃；离开；放弃；终止；陷入n. 放任，狂热",
    "example": "",
    "status": "new",
    "created_at": "2026-03-09T16:58:35.790904"
  }
]
```

### 5.1 JSON 字段含义

#### id

单词唯一标识，当前项目中用字符串保存。

示例：

```json
"id": "1"
```

#### word

英文单词本体。

示例：

```json
"word": "abandon"
```

#### phonetic

单词音标。

示例：

```json
"phonetic": "/əˈbændən/"
```

#### meaning

中文释义或词性加释义内容。

示例：

```json
"meaning": "v. 遗弃；离开；放弃"
```

#### example

例句。你的当前 Excel 没有这一列，所以默认是空字符串。

示例：

```json
"example": ""
```

#### status

单词学习状态。当前项目中最重要的状态字段之一。

允许值通常是：

- new：新词
- learning：学习中
- mastered：已掌握

你的导入脚本默认写入：

```json
"status": "new"
```

#### created_at

创建时间，使用 ISO 时间格式。

示例：

```json
"created_at": "2026-03-09T16:58:35.790904"
```

## 6. 为什么输出 JSON 数组

当前应用在 [app.py](app.py) 中是一次性读取整个 [data/words.json](data/words.json) 文件：

- 启动时加载整个词库
- 学习时按状态筛选单词
- 答题后修改状态并整文件写回

因此输出 JSON 数组最直接，也和当前后端代码完全一致。

## 7. 与应用状态系统的关系

导入出来的 JSON 不只是一个普通词表，它会直接参与应用的学习逻辑。

尤其下面这个字段非常关键：

- status

因为 [app.py](app.py) 的学习逻辑是按状态筛选的：

- study 模式读取 status = new
- review 模式读取 status = learning
- 提交 known 后改成 mastered
- 提交 fuzzy 或 unknown 后改成 learning

所以如果你手动修改 JSON，必须保证 status 值合法。

## 8. 命令行用法

### 8.1 使用默认路径

在项目根目录执行：

```powershell
python tool/word_push.py
```

默认等价于：

```powershell
python tool/word_push.py --input words.xlsx --output data/words.json
```

### 8.2 导出到临时文件

如果你不想直接覆盖正式词库，可以先导出到别的文件：

```powershell
python tool/word_push.py --input words.xlsx --output data/words.preview.json
```

### 8.3 指定工作表

如果 Excel 有多个 sheet，可以显式指定：

```powershell
python tool/word_push.py --input words.xlsx --sheet Sheet1 --output data/words.json
```

## 9. 导入流程建议

推荐按这个顺序操作：

1. 先准备好 [words.xlsx](words.xlsx)
2. 确认表头包含 单词 和 释义
3. 先导出到临时文件，例如 data/words.preview.json
4. 抽样检查几条记录字段是否正确
5. 确认无误后再覆盖 [data/words.json](data/words.json)

## 10. 常见问题

### 10.1 为什么导入后 example 都是空的

因为你当前的 Excel 只有四列：

- 序号
- 单词
- 音标
- 释义

没有例句列，所以脚本会把 example 设为空字符串。

### 10.2 为什么 status 都是 new

因为 Excel 当前没有状态列，脚本会统一给默认值 new。

### 10.3 为什么 created_at 都一样

因为如果 Excel 没有创建时间列，脚本会用本次导入时间作为默认值，所以同一次导入生成的记录时间会一致。

### 10.4 如果 Excel 有重复单词怎么办

当前脚本不会自动去重，会按原始行全部导出。如果后续需要，可以在脚本里增加：

- 按 word 去重
- 保留第一条或最后一条
- 输出重复项报告

### 10.5 如果表头名字不完全一致怎么办

可以优先使用脚本已支持的别名。如果表头超出当前别名范围，可以扩展 [word_push.py](tool/word_push.py) 中的 HEADER_ALIASES。

## 11. 当前脚本特性

目前 [word_push.py](tool/word_push.py) 的特点如下：

- 不依赖 openpyxl、pandas 等第三方库
- 直接解析标准 xlsx 文件
- 能识别常见中文表头和英文表头
- 输出与当前项目兼容的 JSON 结构
- 适合一次性导入大批量单词

## 12. 后续可扩展方向

如果后面你还要继续增强这个导入工具，可以考虑增加这些能力：

1. 导入前按单词去重
2. 自动清洗多余空格和异常字符
3. 输出导入统计信息，例如总数、空行数、重复数
4. 支持把例句列一并导入
5. 支持增量导入而不是全量覆盖
6. 支持导入前校验 status 是否合法

## 13. 总结

[word_push.py](tool/word_push.py) 的本质是一个格式转换器：

- 输入是结构化的 Excel xlsx 词表
- 输出是当前单词本应用可直接读取的 JSON 数组

对于你当前这份 [words.xlsx](words.xlsx)，脚本会把四列表格稳定转换成应用要求的七字段单词对象，其中缺失字段通过默认值补齐。