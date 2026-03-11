# 单词筛选工具

这个工具会调用 `tool/word_push/word_push.py` 重新生成并使用 `tool/filter/data/word_copy.json`，用于在正式学习前做一次快速预筛选。

状态映射如下：

- `认识` -> `master`，表示这个词暂时不需要再学习
- `模糊` -> `learning`，表示这个词还需要继续学习
- `不认识` -> `new`，表示这个词保持为新词

## 运行

在项目根目录执行：

```bash
python tool/filter/filter.py
```

## 说明

- 工具默认只操作 `tool/filter/data/word_copy.json`
- 如果 `word_copy.json` 不存在，启动时会调用 `tool/word_push/word_push.py` 生成副本
- 页面里的“重新复制源词库”会重新调用词库导入脚本覆盖当前副本