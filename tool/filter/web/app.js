const state = {
  data: null,
  loading: false,
};

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function refreshState() {
  state.loading = true;
  render();
  state.data = await eel.get_state()();
  state.loading = false;
  render();
}

async function toggleMeaning() {
  state.data = await eel.toggle_meaning()();
  render();
}

async function rateWord(rating) {
  state.loading = true;
  render();
  state.data = await eel.rate_current_word(rating)();
  state.loading = false;
  render();
}

async function resetWordCopy() {
  const confirmed = window.confirm("这会调用 tool/word_push/word_push.py 重新生成 tool/filter/data/word_copy.json，继续吗？");
  if (!confirmed) {
    return;
  }
  state.loading = true;
  render();
  state.data = await eel.reset_word_copy()();
  state.loading = false;
  render();
}

function renderSummaryCard(label, value, tone) {
  return `
    <div class="summary-card ${tone}">
      <div class="summary-label">${label}</div>
      <div class="summary-value">${value}</div>
    </div>
  `;
}

function renderCompleted(data) {
  return `
    <main class="layout">
      <section class="hero-panel done-panel">
        <div class="done-badge">筛选完成</div>
        <h1>word_copy.json 中暂时没有待筛选单词</h1>
        <p>所有单词都已经被标记为“认识”，也就是 master 状态，不会再作为待学习词出现。</p>
        <div class="summary-grid">
          ${renderSummaryCard("总词数", data.summary.total, "neutral")}
          ${renderSummaryCard("已认识", data.summary.known, "success")}
          ${renderSummaryCard("模糊", data.summary.fuzzy, "warn")}
          ${renderSummaryCard("不认识", data.summary.unknown, "danger")}
        </div>
        <button class="ghost-button" data-action="reset-copy">重新复制源词库</button>
      </section>
    </main>
  `;
}

function renderApp() {
  if (!state.data) {
    return `
      <main class="layout">
        <section class="hero-panel">
          <h1>正在加载单词筛选工具</h1>
        </section>
      </main>
    `;
  }

  const data = state.data;
  const word = data.current_word;

  if (data.completed || !word) {
    return renderCompleted(data);
  }

  return `
    <main class="layout">
      <section class="hero-panel">
        <div class="hero-head">
          <div>
            <div class="eyebrow">Eel 单词筛选系统</div>
            <h1>按“认识 / 模糊 / 不认识”给词库做预筛选</h1>
            <p>当前工具直接操作 tool/filter/data/word_copy.json。重置时会调用 tool/word_push/word_push.py 重新生成副本。</p>
          </div>
          <button class="ghost-button" data-action="reset-copy">重新复制源词库</button>
        </div>

        <div class="file-bar">
          <span>重置脚本：${escapeHtml(data.source_file)}</span>
          <span>副本文件：${escapeHtml(data.target_file)}</span>
        </div>

        <div class="summary-grid">
          ${renderSummaryCard("总词数", data.summary.total, "neutral")}
          ${renderSummaryCard("已认识", data.summary.known, "success")}
          ${renderSummaryCard("模糊", data.summary.fuzzy, "warn")}
          ${renderSummaryCard("不认识", data.summary.unknown, "danger")}
        </div>

        <div class="progress-shell">
          <div class="progress-meta">
            <span>已处理 ${data.progress.reviewed} / ${data.summary.total}</span>
            <span>剩余 ${data.summary.remaining}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${data.progress.percent}%"></div>
          </div>
        </div>
      </section>

      <section class="card-panel">
        <div class="word-card">
          <div class="word-main">${escapeHtml(word.word)}</div>
          <div class="word-phonetic">${escapeHtml(word.phonetic || "暂无音标")}</div>
          <button class="meaning-toggle" data-action="toggle-meaning">
            ${data.show_meaning ? "隐藏释义与例句" : "显示释义与例句"}
          </button>
          ${data.show_meaning ? `
            <div class="meaning-box">
              <div><strong>释义：</strong>${escapeHtml(word.meaning || "暂无释义")}</div>
              <div class="example-line"><strong>例句：</strong>${escapeHtml(word.example || "暂无例句")}</div>
            </div>
          ` : ""}
        </div>

        <div class="legend-row">
          <div><span class="dot success"></span>认识 = 标记为 master，不再需要学习</div>
          <div><span class="dot warn"></span>模糊 = 标记为 learning，后续仍可学习</div>
          <div><span class="dot danger"></span>不认识 = 保持 new，仍是新词</div>
        </div>

        <div class="action-grid">
          <button class="answer-button success" data-rate="known" ${state.loading ? "disabled" : ""}>认识</button>
          <button class="answer-button warn" data-rate="fuzzy" ${state.loading ? "disabled" : ""}>模糊</button>
          <button class="answer-button danger" data-rate="unknown" ${state.loading ? "disabled" : ""}>不认识</button>
        </div>
      </section>
    </main>
  `;
}

function bindEvents() {
  document.querySelector("[data-action='toggle-meaning']")?.addEventListener("click", toggleMeaning);
  document.querySelector("[data-action='reset-copy']")?.addEventListener("click", resetWordCopy);
  document.querySelectorAll("[data-rate]").forEach((button) => {
    button.addEventListener("click", () => rateWord(button.dataset.rate));
  });
}

function render() {
  const root = document.getElementById("app");
  root.innerHTML = renderApp();
  bindEvents();
}

refreshState();