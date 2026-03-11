function renderIcon(paths, options = {}) {
  const { size = 18, strokeWidth = 2, className = "" } = options;
  const classAttr = className ? ` class="${className}"` : "";
  return `<svg${classAttr} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

const iconPaths = {
  home: `<path d="M3 9.5 12 4l9 5.5"></path><path d="M5 10v10h14V10"></path><path d="M9 20v-6h6v6"></path>`,
  study: `<path d="M12 7v14"></path><path d="M3 18V6a3 3 0 0 1 3-3h13v15"></path><path d="M3 18a3 3 0 0 0 3 3h13"></path>`,
  review: `<path d="M12 18V5"></path><path d="M15.4 7.2a3 3 0 1 0-6 0"></path><path d="M8 18h8"></path><path d="M10 22h4"></path><path d="M6.5 12.5A3.5 3.5 0 0 1 10 9h4a3.5 3.5 0 0 1 3.5 3.5"></path>`,
  stats: `<path d="M3 3v18h18"></path><path d="M7 15v-3"></path><path d="M12 15V8"></path><path d="M17 15v-6"></path>`,
  vocab: `<path d="M16 6V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-2"></path><path d="M9 2v20"></path><path d="M16 6h4v12h-4"></path>`,
  theater: `<path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 4v-4H6a2 2 0 0 1-2-2V5Z"></path><path d="M8 8h8"></path><path d="M8 11h5"></path>`,
  settings: `<path d="M12.22 2h-.44a2 2 0 0 0-1.94 1.53l-.25 1.06a2 2 0 0 1-1.51 1.45l-1.08.27a2 2 0 0 0-1.23 3.07l.57.94a2 2 0 0 1 0 2.16l-.57.94a2 2 0 0 0 1.23 3.07l1.08.27a2 2 0 0 1 1.5 1.45l.26 1.06A2 2 0 0 0 11.78 22h.44a2 2 0 0 0 1.94-1.53l.25-1.06a2 2 0 0 1 1.51-1.45l1.08-.27a2 2 0 0 0 1.23-3.07l-.57-.94a2 2 0 0 1 0-2.16l.57-.94a2 2 0 0 0-1.23-3.07l-1.08-.27a2 2 0 0 1-1.5-1.45l-.26-1.06A2 2 0 0 0 12.22 2z"></path><circle cx="12" cy="12" r="3"></circle>`,
  arrowRight: `<path d="M5 12h14"></path><path d="m13 5 7 7-7 7"></path>`,
  trendingUp: `<path d="M22 7 13.5 15.5 8.5 10.5 2 17"></path><path d="M16 7h6v6"></path>`,
  clock: `<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 3"></path>`,
  volume: `<path d="M11 5 6 9H3v6h3l5 4V5Z"></path><path d="M15.5 8.5a5 5 0 0 1 0 7"></path><path d="M18.5 5.5a9 9 0 0 1 0 13"></path>`,
  eye: `<path d="M2.06 12.35a1 1 0 0 1 0-.7C3.7 7.6 7.52 5 12 5s8.3 2.6 9.94 6.65a1 1 0 0 1 0 .7C20.3 16.4 16.48 19 12 19s-8.3-2.6-9.94-6.65Z"></path><circle cx="12" cy="12" r="3"></circle>`,
  eyeOff: `<path d="m2 2 20 20"></path><path d="M10.58 10.58a2 2 0 0 0 2.83 2.83"></path><path d="M9.88 5.09A10.94 10.94 0 0 1 12 5c4.48 0 8.3 2.6 9.94 6.65a1 1 0 0 1 0 .7 11.1 11.1 0 0 1-4.3 5.37"></path><path d="M6.61 6.61A11.07 11.07 0 0 0 2.06 11.65a1 1 0 0 0 0 .7C3.7 16.4 7.52 19 12 19c1.59 0 3.1-.33 4.45-.93"></path>`,
  checkCircle: `<circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path>`,
  xCircle: `<circle cx="12" cy="12" r="10"></circle><path d="m15 9-6 6"></path><path d="m9 9 6 6"></path>`,
  circle: `<circle cx="12" cy="12" r="10"></circle>`,
  search: `<circle cx="11" cy="11" r="7"></circle><path d="m21 21-4.3-4.3"></path>`,
  plus: `<path d="M12 5v14"></path><path d="M5 12h14"></path>`,
  trash: `<path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path>`,
  award: `<circle cx="12" cy="8" r="6"></circle><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path>`,
  calendar: `<path d="M8 2v4"></path><path d="M16 2v4"></path><rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M3 10h18"></path>`,
  palette: `<path d="M12 22a1 1 0 0 0 1-1v-1a2 2 0 0 1 2-2h1a4 4 0 0 0 0-8h-.35a6.5 6.5 0 1 0-3.65 12Z"></path><circle cx="6.5" cy="11.5" r="1"></circle><circle cx="9.5" cy="7.5" r="1"></circle><circle cx="14.5" cy="7.5" r="1"></circle><circle cx="17.5" cy="11.5" r="1"></circle>`,
  send: `<path d="m22 2-7 20-4-9-9-4Z"></path><path d="M22 2 11 13"></path>`,
};

const icons = {
  home: (size = 18, className = "") => renderIcon(iconPaths.home, { size, className }),
  study: (size = 18, className = "") => renderIcon(iconPaths.study, { size, className }),
  review: (size = 18, className = "") => renderIcon(iconPaths.review, { size, className }),
  stats: (size = 18, className = "") => renderIcon(iconPaths.stats, { size, className }),
  vocab: (size = 18, className = "") => renderIcon(iconPaths.vocab, { size, className }),
  theater: (size = 18, className = "") => renderIcon(iconPaths.theater, { size, className }),
  settings: (size = 18, className = "") => renderIcon(iconPaths.settings, { size, className }),
  arrowRight: (size = 18, className = "") => renderIcon(iconPaths.arrowRight, { size, className }),
  trendingUp: (size = 18, className = "") => renderIcon(iconPaths.trendingUp, { size, className }),
  clock: (size = 18, className = "") => renderIcon(iconPaths.clock, { size, className }),
  volume: (size = 16, className = "") => renderIcon(iconPaths.volume, { size, className }),
  eye: (size = 18, className = "") => renderIcon(iconPaths.eye, { size, className }),
  eyeOff: (size = 18, className = "") => renderIcon(iconPaths.eyeOff, { size, className }),
  checkCircle: (size = 24, className = "") => renderIcon(iconPaths.checkCircle, { size, className }),
  xCircle: (size = 24, className = "") => renderIcon(iconPaths.xCircle, { size, className }),
  circle: (size = 24, className = "") => renderIcon(iconPaths.circle, { size, className }),
  search: (size = 18, className = "") => renderIcon(iconPaths.search, { size, className }),
  plus: (size = 18, className = "") => renderIcon(iconPaths.plus, { size, className }),
  trash: (size = 18, className = "") => renderIcon(iconPaths.trash, { size, className }),
  award: (size = 18, className = "") => renderIcon(iconPaths.award, { size, className }),
  calendar: (size = 18, className = "") => renderIcon(iconPaths.calendar, { size, className }),
  palette: (size = 18, className = "") => renderIcon(iconPaths.palette, { size, className }),
  send: (size = 18, className = "") => renderIcon(iconPaths.send, { size, className }),
};

const navItems = [
  { key: "home", label: "主页", icon: icons.home },
  { key: "study", label: "学习", icon: icons.study },
  { key: "review", label: "复习", icon: icons.review },
  { key: "stats", label: "统计", icon: icons.stats },
  { key: "theater", label: "剧本", icon: icons.theater },
  { key: "vocabulary", label: "词库", icon: icons.vocab },
  { key: "settings", label: "设置", icon: icons.settings },
];

const WORDS_PER_PAGE = 20;

const STATUS_LABELS = {
  new: "新单词",
  learning: "学习中",
  learning_1: "1天后复习",
  learning_2: "2天后复习",
  learning_4: "4天后复习",
  learning_7: "7天后复习",
  learning_14: "14天后复习",
  learning_30: "30天后复习",
  master: "已掌握",
};

const STATUS_FILTERS = [
  { value: "all", label: "全部" },
  { value: "new", label: STATUS_LABELS.new },
  { value: "learning", label: STATUS_LABELS.learning },
  { value: "learning_1", label: STATUS_LABELS.learning_1 },
  { value: "learning_2", label: STATUS_LABELS.learning_2 },
  { value: "learning_4", label: STATUS_LABELS.learning_4 },
  { value: "learning_7", label: STATUS_LABELS.learning_7 },
  { value: "learning_14", label: STATUS_LABELS.learning_14 },
  { value: "learning_30", label: STATUS_LABELS.learning_30 },
  { value: "master", label: STATUS_LABELS.master },
];

const state = {
  currentView: "home",
  appData: null,
  session: null,
  vocabularyFilter: "all",
  searchQuery: "",
  vocabularyPage: 1,
  activeConversationId: null,
  theaterDraft: "",
  theaterSending: false,
  theaterSidebarTab: "conversations",
};

const root = document.getElementById("app");
const navRoot = document.getElementById("sidebar-nav");
const modal = document.getElementById("modal-backdrop");

function speak(text) {
  if (!window.speechSynthesis || !text) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function renderNav() {
  navRoot.innerHTML = navItems
    .map(
      (item) => `
        <button class="nav-item ${state.currentView === item.key ? "active" : ""}" data-view="${item.key}" type="button">
          <span class="nav-icon">${item.icon()}</span>
          <span>${item.label}</span>
        </button>
      `,
    )
    .join("");
}

function formatStatus(status) {
  return STATUS_LABELS[status] || "未知状态";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatChatText(value) {
  return escapeHtml(value).replace(/\n/g, "<br>");
}

function formatDateLabel(value) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("zh-CN");
}

function formatTimeLabel(value) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
}

function getActiveConversation() {
  const conversations = state.appData?.conversations || [];
  if (!conversations.length) {
    state.activeConversationId = null;
    return null;
  }

  const current = conversations.find((item) => item.id === state.activeConversationId) || conversations[0];
  state.activeConversationId = current.id;
  return current;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getTodayRequirementWords() {
  return state.appData?.today_requirement_words || [];
}

function getConversationCorpus(conversation, includeDraft = true) {
  const parts = [];
  if (conversation?.messages?.length) {
    parts.push(...conversation.messages.map((message) => message.content || ""));
  }
  if (includeDraft && state.theaterDraft.trim()) {
    parts.push(state.theaterDraft.trim());
  }
  return parts.join("\n");
}

function getMatchedRequirementWords(text) {
  const content = String(text || "");
  const lowerContent = content.toLowerCase();
  return getTodayRequirementWords().filter((word) => {
    const candidate = String(word.word || "").trim();
    if (!candidate) return false;
    const pattern = new RegExp(`(^|[^a-zA-Z])${escapeRegExp(candidate.toLowerCase())}([^a-zA-Z]|$)`);
    return pattern.test(lowerContent);
  });
}

function getUsedRequirementWordIds(conversation) {
  return new Set(getMatchedRequirementWords(getConversationCorpus(conversation)).map((word) => word.id));
}

function buildTheaterWordStatusMarkup() {
  const todayWords = getTodayRequirementWords();
  const matchedDraftWords = getMatchedRequirementWords(state.theaterDraft);
  const hasMatchedDraftWord = matchedDraftWords.length > 0;

  if (!todayWords.length) {
    return {
      html: "今日暂无可用单词，请先到学习页生成今日学习列表。",
      isValid: false,
      isEmpty: true,
    };
  }

  if (!hasMatchedDraftWord) {
    return {
      html: "当前输入未包含今日学习单词，发送前请至少加入一个。",
      isValid: false,
      isEmpty: false,
    };
  }

  return {
    html: `已匹配单词：${matchedDraftWords.map((word) => `<span class="theater-inline-word used">${escapeHtml(word.word)}</span>`).join("")}`,
    isValid: true,
    isEmpty: false,
  };
}

function updateTheaterRequirementState() {
  const currentConversation = getActiveConversation();
  const usedWordIds = getUsedRequirementWordIds(currentConversation);
  const status = buildTheaterWordStatusMarkup();
  const statusNode = document.getElementById("theater-word-status");
  const sendButton = document.querySelector("[data-action='send-message']");
  const requirementList = document.querySelector(".theater-requirement-list");

  if (statusNode) {
    statusNode.innerHTML = status.html;
    statusNode.classList.toggle("valid", status.isValid);
    statusNode.classList.toggle("invalid", !status.isValid);
    statusNode.classList.toggle("empty", status.isEmpty);
  }

  document.querySelectorAll("[data-requirement-word]").forEach((node) => {
    const isUsed = usedWordIds.has(node.dataset.requirementWord);
    node.classList.toggle("used", isUsed);
    node.classList.toggle("unused", !isUsed);
  });

  if (requirementList) {
    const items = Array.from(requirementList.querySelectorAll("[data-requirement-word]"));
    items
      .sort((left, right) => Number(left.classList.contains("used")) - Number(right.classList.contains("used")))
      .forEach((item) => requirementList.appendChild(item));
  }

  if (sendButton) {
    const hasApiKey = Boolean((state.appData.settings.llm_api_key || "").trim());
    sendButton.disabled = state.theaterSending || !hasApiKey || !status.isValid || status.isEmpty;
  }
}

function scrollToTheaterBottom() {
  const container = document.getElementById("theater-scroll-area");
  if (container) {
    container.scrollTop = container.scrollHeight;
  }
}

function statusChipClass(status) {
  if (status === "master") return "master";
  if (status === "new") return "new";
  return "review";
}

function buildPaginationPages(totalPages, currentPage) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) {
    pages.push("ellipsis-left");
  }

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  if (end < totalPages - 1) {
    pages.push("ellipsis-right");
  }

  pages.push(totalPages);
  return pages;
}

function chartSvg(data, color, maxValue = null) {
  const width = 480;
  const height = 240;
  const padding = 28;
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;
  const maximum = maxValue ?? Math.max(...data.map((item) => item.value), 4);
  const stepX = data.length > 1 ? innerWidth / (data.length - 1) : innerWidth;
  const points = data
    .map((item, index) => {
      const x = padding + stepX * index;
      const ratio = maximum === 0 ? 0 : item.value / maximum;
      const y = padding + innerHeight - ratio * innerHeight;
      return { x, y, label: item.label, value: item.value };
    });
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");
  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((ratio) => {
      const y = padding + ratio * innerHeight;
      return `<line x1="${padding}" y1="${y}" x2="${width - padding}" y2="${y}" stroke="#d7dbe3" stroke-dasharray="4 4"></line>`;
    })
    .join("");
  const verticals = points
    .map((point) => `<line x1="${point.x}" y1="${padding}" x2="${point.x}" y2="${height - padding}" stroke="#eceef3" stroke-dasharray="4 4"></line>`)
    .join("");
  const labels = points
    .map((point) => `<text x="${point.x}" y="${height - 12}" text-anchor="middle" fill="#64748b" font-size="11">${point.label}</text>`)
    .join("");
  const dots = points
    .map((point) => `<circle cx="${point.x}" cy="${point.y}" r="3.2" fill="#fff" stroke="${color}" stroke-width="2"></circle>`)
    .join("");

  return `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="260" preserveAspectRatio="none">
      ${gridLines}
      ${verticals}
      <path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"></path>
      ${dots}
      ${labels}
    </svg>
  `;
}

function renderHome() {
  const dashboard = state.appData.dashboard;
  return `
    <section class="page home-page">
      <div class="page-header">
        <h2>今日学习</h2>
        <p>坚持每天学习，词汇量稳步提升</p>
      </div>
      <div class="dashboard-panels">
        <div class="hero-card stat-card blue">
          <div>
            <div class="hero-tag">${icons.study()}<span>新词学习</span></div>
            <div class="hero-number">${dashboard.new_task_count}</div>
            <div class="hero-sub">个新单词待学习</div>
            <button class="hero-button" type="button" data-action="start-study">开始学习 ${icons.arrowRight(16, "inline-icon")}</button>
          </div>
          <div class="hero-watermark">${icons.study(64)}</div>
        </div>
        <div class="hero-card stat-card purple">
          <div>
            <div class="hero-tag">${icons.review()}<span>复习任务</span></div>
            <div class="hero-number">${dashboard.review_task_count}</div>
            <div class="hero-sub">个单词需要复习</div>
            <button class="hero-button" type="button" data-action="start-review">开始复习 ${icons.arrowRight(16, "inline-icon")}</button>
          </div>
          <div class="hero-watermark">${icons.review(64)}</div>
        </div>
      </div>

      <div class="panel progress-panel">
        <div class="panel-title">${icons.trendingUp()}<span>学习进度</span></div>
        <div class="progress-row">
          <span>总体进度</span>
          <span>${dashboard.progress.current} / ${dashboard.progress.total} 词</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${dashboard.progress.percent}%"></div></div>
        <div class="progress-caption">${dashboard.progress.percent}% 完成</div>
        <div class="summary-grid">
          <div class="summary-card green">
            <div class="summary-label">平均正确率</div>
            <div class="summary-value">${dashboard.accuracy}%</div>
          </div>
          <div class="summary-card orange">
            <div class="summary-label with-icon">${icons.clock(16)}<span>累计学习时长</span></div>
            <div class="summary-value">${dashboard.study_minutes} 分钟</div>
          </div>
        </div>
      </div>

      <div class="quick-links">
        <button class="panel quick-link" type="button" data-view-link="vocabulary">
          <span class="badge-icon slate-soft">${icons.study(22)}</span>
          <span>
            <div class="quick-link-title">词库管理</div>
            <div class="quick-link-sub">查看和管理单词</div>
          </span>
        </button>
        <button class="panel quick-link" type="button" data-view-link="stats">
          <span class="badge-icon pink-soft">${icons.trendingUp(22)}</span>
          <span>
            <div class="quick-link-title">学习统计</div>
            <div class="quick-link-sub">查看学习数据</div>
          </span>
        </button>
        <button class="panel quick-link" type="button" data-view-link="settings">
          <span class="badge-icon orange-soft">${icons.settings(22)}</span>
          <span>
            <div class="quick-link-title">设置</div>
            <div class="quick-link-sub">自定义学习计划</div>
          </span>
        </button>
      </div>
    </section>
  `;
}

function renderStudyOrReview() {
  const session = state.session;
  const total = session.queue.length;

  if (!total || session.completed) {
    return renderCompletion();
  }

  const current = session.queue[session.index];
  const progress = Math.min(100, (session.index / total) * 100);
  const title = session.mode === "review" ? "复习任务" : "新词学习";

  return `
    <section class="page study-page">
      <div class="study-wrap">
        <div class="study-header">
          <div>
            <div class="page-header">
              <h2>${title}</h2>
            </div>
            <div class="study-progress-track"><div class="study-progress-fill" style="width:${progress}%"></div></div>
          </div>
          <div>${Math.min(session.index + 1, total)} / ${total}</div>
        </div>

        <div class="panel flash-card">
          <div class="flash-word">${current.word}</div>
          <div class="flash-phonetic">${current.phonetic}</div>
          <button class="meaning-toggle" type="button" data-action="toggle-meaning">${session.show_meaning ? icons.eyeOff(18, "inline-icon") : icons.eye(18, "inline-icon")} ${session.show_meaning ? "点击隐藏释义" : "点击查看释义"}</button>
          ${session.show_meaning ? `<div class="meaning-panel"><div><strong>释义：</strong>${current.meaning}</div><div style="margin-top:10px;"><strong>例句：</strong>${current.example}</div></div>` : ""}
        </div>

        <div class="study-actions">
          <button class="secondary-button" type="button" data-action="pronounce">${icons.volume(18, "inline-icon")} 发音</button>
          <button class="secondary-button" type="button" data-action="toggle-meaning">${session.show_meaning ? icons.eyeOff(18, "inline-icon") : icons.eye(18, "inline-icon")} ${session.show_meaning ? "隐藏例句" : "查看例句"}</button>
        </div>

        <div class="answer-actions">
          <button class="answer-button danger" type="button" data-rate="unknown"><span class="answer-icon danger">${icons.xCircle(22)}</span><span>不认识</span></button>
          <button class="answer-button warn" type="button" data-rate="fuzzy"><span class="answer-icon warn">${icons.circle(22)}</span><span>模糊</span></button>
          <button class="answer-button success" type="button" data-rate="known"><span class="answer-icon success">${icons.checkCircle(22)}</span><span>认识</span></button>
        </div>
      </div>
    </section>
  `;
}

function renderCompletion() {
  const summary = state.session?.summary || {
    correct: 0,
    wrong: 0,
    accuracy: 0,
    duration: 0,
    reviewed_count: 0,
  };
  const isReviewMode = state.session?.mode === "review";
  const title = isReviewMode ? "复习完成!" : "学习完成!";
  const subtitle = isReviewMode ? "今天的复习任务已完成" : "当前新词学习已完成";

  return `
    <section class="page completion-page">
      <div class="completion-card panel">
        <div class="completion-icon">${icons.checkCircle(38)}</div>
        <div class="completion-title">${title}</div>
        <div class="completion-sub">${subtitle}</div>

        <div class="completion-score">
          <div class="score-box good">
            <div>答对</div>
            <div class="score-number" style="color:#16a34a;">${summary.correct}</div>
          </div>
          <div class="score-box bad">
            <div>答错</div>
            <div class="score-number" style="color:#ef4444;">${summary.wrong}</div>
          </div>
        </div>

        <div class="completion-stats">
          <div class="completion-stat"><span>正确率</span><strong>${summary.accuracy}%</strong></div>
          <div class="completion-stat"><span>用时</span><strong>${summary.duration} 秒</strong></div>
          <div class="completion-stat"><span>复习单词数</span><strong>${summary.reviewed_count} 个</strong></div>
        </div>

        <div class="completion-actions">
          <button class="primary-button" type="button" data-action="continue-review">${isReviewMode ? "继续复习" : "继续学习"}</button>
          <button class="outline-button secondary-button" type="button" data-view-link="home">返回主页</button>
        </div>
      </div>
    </section>
  `;
}

function renderStats() {
  const stats = state.appData.stats;
  return `
    <section class="page stats-page">
      <div class="page-header">
        <h2>学习统计</h2>
        <p>查看你的学习进度和表现</p>
      </div>

      <div class="grid-4">
        <div class="stat-card"><div><div class="meta">总词汇量</div><div class="value">${stats.cards.total_words}</div></div><div class="badge-icon blue-soft">${icons.study(22)}</div></div>
        <div class="stat-card"><div><div class="meta">已学习</div><div class="value">${stats.cards.learned_words}</div></div><div class="badge-icon green-soft">${icons.trendingUp(22)}</div></div>
        <div class="stat-card"><div><div class="meta">已掌握</div><div class="value">${stats.cards.mastered_words}</div></div><div class="badge-icon purple-soft">${icons.award(22)}</div></div>
        <div class="stat-card"><div><div class="meta">学习时长</div><div class="value">${stats.cards.study_minutes}m</div></div><div class="badge-icon orange-soft">${icons.clock(22)}</div></div>
      </div>

      <div class="two-column">
        <div class="panel">
          <div class="panel-title">近7天学习趋势</div>
          <div class="chart-box">${chartSvg(stats.study_trend, "#2563eb")}</div>
        </div>
        <div class="panel">
          <div class="panel-title">近7天正确率</div>
          <div class="chart-box">${chartSvg(stats.accuracy_trend, "#16a34a", 100)}</div>
        </div>
      </div>

      <div class="panel" style="margin-top:26px;">
          <div class="panel-title">${icons.calendar()}<span>学习热力图（最近30天）</span></div>
        <div class="heatmap-grid">
          ${stats.heatmap
            .map((item) => `<div class="heatmap-cell level-${item.level}" title="${item.date}: ${item.value}">${item.day}</div>`)
            .join("")}
        </div>
      </div>
    </section>
  `;
}

function renderVocabulary() {
  const vocabulary = state.appData.vocabulary;
  const query = state.searchQuery.trim().toLowerCase();
  const filteredWords = vocabulary.words.filter((item) => {
    const matchesQuery = !query || [item.word, item.meaning, item.example].join(" ").toLowerCase().includes(query);
    const matchesFilter = state.vocabularyFilter === "all" || item.status === state.vocabularyFilter;
    return matchesQuery && matchesFilter;
  });
  const totalPages = Math.max(1, Math.ceil(filteredWords.length / WORDS_PER_PAGE));
  const currentPage = Math.min(state.vocabularyPage, totalPages);
  state.vocabularyPage = currentPage;
  const startIndex = (currentPage - 1) * WORDS_PER_PAGE;
  const words = filteredWords.slice(startIndex, startIndex + WORDS_PER_PAGE);
  const paginationPages = buildPaginationPages(totalPages, currentPage);

  return `
    <section class="page vocab-page">
      <div class="page-header">
        <h2>词库管理</h2>
        <p>查看和管理你的单词库</p>
      </div>

      <div class="toolbar">
        <div class="search-field">
          <span class="search-icon">${icons.search(18)}</span>
          <input id="search-word" placeholder="搜索单词..." value="${state.searchQuery}" />
        </div>
        <select id="filter-status">
          ${STATUS_FILTERS.map(
            (option) => `<option value="${option.value}" ${state.vocabularyFilter === option.value ? "selected" : ""}>${option.label}</option>`,
          ).join("")}
        </select>
        <button class="primary-button" type="button" data-action="open-modal">${icons.plus(16, "inline-icon")} 添加单词</button>
      </div>

      <div class="stats-strip">
        <div class="stat-card stats-pill"><div class="top" style="color:#2563eb;">${vocabulary.summary.total}</div><div class="caption">总词汇量</div></div>
        <div class="stat-card stats-pill"><div class="top">${vocabulary.summary.new}</div><div class="caption">新单词</div></div>
        <div class="stat-card stats-pill"><div class="top" style="color:#d97706;">${vocabulary.summary.review}</div><div class="caption">复习阶段</div></div>
        <div class="stat-card stats-pill"><div class="top" style="color:#16a34a;">${vocabulary.summary.master}</div><div class="caption">已掌握</div></div>
      </div>

      <div class="word-list">
        ${words.length
          ? words
              .map(
                (item) => `
              <div class="word-card">
                <div>
                  <div class="word-title-row">
                    <div class="word-title">${item.word}</div>
                    <button class="icon-button" type="button" data-pronounce="${item.word}">${icons.volume(16)}</button>
                    <span class="phonetic">${item.phonetic}</span>
                    <span class="status-chip ${statusChipClass(item.status)}">${formatStatus(item.status)}</span>
                  </div>
                  <div class="word-meaning">${item.meaning}</div>
                  <div class="word-example">${item.example}</div>
                </div>
                <button class="danger-link" type="button" data-delete="${item.id}">${icons.trash(18)}</button>
              </div>
            `,
              )
              .join("")
          : `<div class="panel empty-state">没有匹配的单词</div>`}
      </div>

      <div class="pagination-bar ${filteredWords.length ? "" : "hidden"}">
        <div class="pagination-summary">第 ${currentPage} / ${totalPages} 页，共 ${filteredWords.length} 个单词</div>
        <div class="pagination-actions">
          <button class="pagination-button" type="button" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>上一页</button>
          ${paginationPages
            .map((page) => {
              if (typeof page !== "number") {
                return `<span class="pagination-ellipsis">...</span>`;
              }

              return `<button class="pagination-button ${page === currentPage ? "active" : ""}" type="button" data-page="${page}">${page}</button>`;
            })
            .join("")}
          <button class="pagination-button" type="button" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>下一页</button>
        </div>
      </div>
    </section>
  `;
}

function renderTheater() {
  const conversations = state.appData.conversations || [];
  const currentConversation = getActiveConversation();
  const hasApiKey = Boolean((state.appData.settings.llm_api_key || "").trim());
  const todayWords = getTodayRequirementWords();
  const usedWordIds = getUsedRequirementWordIds(currentConversation);
  const sortedTodayWords = [...todayWords].sort((left, right) => Number(usedWordIds.has(left.id)) - Number(usedWordIds.has(right.id)));
  const status = buildTheaterWordStatusMarkup();

  return `
    <section class="page theater-page">
      <div class="theater-shell">
        <aside class="theater-sidebar panel">
          <div class="theater-sidebar-header">
            <div class="theater-sidebar-tabs">
              <button class="theater-sidebar-tab ${state.theaterSidebarTab === "conversations" ? "active" : ""}" type="button" data-theater-tab="conversations">剧本对话</button>
              <button class="theater-sidebar-tab ${state.theaterSidebarTab === "requirements" ? "active" : ""}" type="button" data-theater-tab="requirements">单词要求</button>
            </div>
            ${state.theaterSidebarTab === "conversations"
              ? `
                <div>
                  <div class="panel-title">${icons.theater()}<span>剧本对话</span></div>
                  <div class="theater-sidebar-sub">保留完整上下文，支持多轮场景聊天</div>
                </div>
                <button class="primary-button theater-create-button" type="button" data-action="create-conversation">${icons.plus(16, "inline-icon")} 新建对话</button>
              `
              : `
                <div>
                  <div class="panel-title">${icons.study()}<span>今日学习单词</span></div>
                  <div class="theater-sidebar-sub">灰色表示未使用，绿色表示已在当前对话或输入框中匹配。</div>
                </div>
              `}
          </div>

          ${state.theaterSidebarTab === "conversations"
            ? `
              <div class="theater-conversation-list">
                ${conversations.length
                  ? conversations
                      .map(
                        (conversation) => `
                          <button class="theater-conversation-item ${currentConversation?.id === conversation.id ? "active" : ""}" type="button" data-select-conversation="${conversation.id}">
                            <span class="theater-conversation-main">
                              <span class="theater-conversation-title">${escapeHtml(conversation.title)}</span>
                              <span class="theater-conversation-meta">${conversation.messages.length} 条消息 · ${formatDateLabel(conversation.updated_at)}</span>
                            </span>
                            <span class="theater-conversation-actions">
                              <span class="theater-conversation-icon">${icons.theater(16)}</span>
                              <span class="icon-button danger-link" data-delete-conversation="${conversation.id}">${icons.trash(16)}</span>
                            </span>
                          </button>
                        `,
                      )
                      .join("")
                  : `<div class="theater-empty-list">还没有剧本对话，先创建一个新会话。</div>`}
              </div>
            `
            : `
              <div class="theater-requirement-list">
                ${sortedTodayWords.length
                  ? sortedTodayWords
                      .map(
                        (word) => `
                          <div class="theater-requirement-item ${usedWordIds.has(word.id) ? "used" : "unused"}" data-requirement-word="${word.id}">
                            <div class="theater-requirement-word">${escapeHtml(word.word)}</div>
                            <div class="theater-requirement-meta">${escapeHtml(word.meaning || "")}</div>
                          </div>
                        `,
                      )
                      .join("")
                  : `<div class="theater-empty-list">今日还没有学习单词，请先到学习页生成今日学习列表。</div>`}
              </div>
            `}

          <div class="theater-sidebar-tip ${hasApiKey ? "hidden" : ""}">
            <div class="theater-tip-title">未配置 API</div>
            <div class="theater-tip-text">当前无法发送真实对话，请先到设置中填写 DeepSeek 或兼容接口信息。</div>
          </div>
        </aside>

        <div class="theater-main panel">
          ${currentConversation
            ? `
              <div class="theater-scroll-area" id="theater-scroll-area">
                <div class="theater-header">
                  <div>
                    <h2>${escapeHtml(currentConversation.title)}</h2>
                    <p>创建于 ${formatDateLabel(currentConversation.created_at)}，每次请求都会附带完整历史消息。</p>
                  </div>
                  <button class="outline-button secondary-button" type="button" data-view-link="settings">LLM 设置</button>
                </div>

                <div class="theater-messages" id="theater-messages">
                  ${currentConversation.messages
                    .map(
                      (message) => `
                        <div class="theater-message-row ${message.role === "user" ? "user" : "assistant"}">
                          <div class="theater-message-bubble ${message.role === "user" ? "user" : "assistant"}">
                            <div class="theater-message-role">${message.role === "user" ? "你" : "AI 剧本助手"}</div>
                            <div class="theater-message-text">${formatChatText(message.content)}</div>
                            <div class="theater-message-time">${formatTimeLabel(message.timestamp)}</div>
                          </div>
                        </div>
                      `,
                    )
                    .join("")}
                  ${state.theaterSending ? `
                    <div class="theater-message-row assistant">
                      <div class="theater-message-bubble assistant theater-message-loading">
                        <div class="theater-message-role">AI 剧本助手</div>
                        <div class="theater-typing-dots"><span></span><span></span><span></span></div>
                      </div>
                    </div>
                  ` : ""}
                </div>
              </div>

              <div class="theater-input-area">
                <div class="theater-input-hint">建议输入场景设定、角色要求或直接开始英文对话。每次发送必须包含至少一个今日学习单词。</div>
                <div class="theater-word-status ${status.isValid ? "valid" : "invalid"} ${status.isEmpty ? "empty" : ""}" id="theater-word-status">
                  ${status.html}
                </div>
                <div class="theater-input-row">
                  <textarea id="theater-input" rows="4" placeholder="例如：你扮演面试官，我来练习英文自我介绍。">${escapeHtml(state.theaterDraft)}</textarea>
                  <button class="primary-button theater-send-button" type="button" data-action="send-message" ${state.theaterSending || !hasApiKey || !status.isValid || status.isEmpty ? "disabled" : ""}>
                    ${icons.send(16, "inline-icon")} ${state.theaterSending ? "发送中..." : "发送"}
                  </button>
                </div>
              </div>
            `
            : `
              <div class="theater-empty-state">
                <div class="completion-icon">${icons.theater(30)}</div>
                <div class="completion-title">创建一个新的剧本会话</div>
                <div class="completion-sub">你可以设定场景、角色身份和对话目标，系统会保留完整上下文进行多轮对话。</div>
                <button class="primary-button" type="button" data-action="create-conversation">${icons.plus(16, "inline-icon")} 新建对话</button>
              </div>
            `}
        </div>
      </div>
    </section>
  `;
}

function renderSettings() {
  const settings = state.appData.settings;
  const previewClass = settings.font_size === "小" ? "small" : settings.font_size === "大" ? "large" : "medium";

  return `
    <section class="page settings-page">
      <div class="page-header">
        <h2>设置</h2>
        <p>自定义你的学习体验</p>
      </div>

      <div class="settings-stack">
        <div class="setting-card">
          <div class="setting-title">${icons.study()}<span>学习设置</span></div>
          <div class="setting-control">
            <div>每日新词数量</div>
            <div class="setting-row">
              <input id="daily-count" type="range" min="5" max="50" step="5" value="${settings.daily_new_count}" />
              <strong style="font-size:38px;color:#2563eb;">${settings.daily_new_count}</strong>
            </div>
            <div class="setting-description">建议根据自己的时间安排设置合适的数量</div>
          </div>
          <div class="setting-control">
            <div>复习模式</div>
            <select id="review-mode">
              <option ${settings.review_mode === "识别模式（选择题）" ? "selected" : ""}>识别模式（选择题）</option>
              <option ${settings.review_mode === "拼写模式" ? "selected" : ""}>拼写模式</option>
              <option ${settings.review_mode === "混合模式" ? "selected" : ""}>混合模式</option>
            </select>
            <div class="setting-description">通过中文释义选择正确的英文单词</div>
          </div>
        </div>

        <div class="setting-card">
          <div class="setting-title">${icons.volume(18)}<span>音频设置</span></div>
          <div class="setting-row">
            <div>
              <div>启用发音</div>
              <div class="setting-description">允许播放单词发音</div>
            </div>
            <label class="switch">
              <input id="audio-enabled" type="checkbox" ${settings.audio_enabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="setting-row">
            <div>
              <div>自动播放</div>
              <div class="setting-description">显示单词时自动播放发音</div>
            </div>
            <label class="switch">
              <input id="auto-play" type="checkbox" ${settings.auto_play_audio ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
        </div>

        <div class="setting-card">
          <div class="setting-title">${icons.palette()}<span>显示设置</span></div>
          <div class="setting-control">
            <div>字体大小</div>
            <select id="font-size">
              <option ${settings.font_size === "小" ? "selected" : ""}>小</option>
              <option ${settings.font_size === "中" ? "selected" : ""}>中</option>
              <option ${settings.font_size === "大" ? "selected" : ""}>大</option>
            </select>
          </div>
          <div class="preview-card ${previewClass}">
            <div style="font-weight:800;">Example</div>
            <div style="margin-top:8px;font-size:18px;color:#64748b;">单词卡片预览</div>
          </div>
        </div>

        <div class="setting-card">
          <div class="setting-title">${icons.theater()}<span>LLM API 设置</span></div>
          <div class="api-tip-card">
            <strong>DeepSeek /chat/completions</strong>
            <span>服务端不保留上下文，剧本页会在每次请求时拼接全部历史对话后再发送。</span>
          </div>
          <div class="setting-control">
            <div>API 地址</div>
            <input class="api-setting-input" id="llm-api-url" value="${escapeHtml(settings.llm_api_url || "")}" placeholder="https://api.deepseek.com 或完整 /chat/completions 地址" />
            <div class="setting-description">默认按 DeepSeek 兼容接口处理；如果填写的是基础地址，系统会自动补全 /chat/completions。</div>
          </div>
          <div class="setting-control">
            <div>API Key</div>
            <input class="api-setting-input" id="llm-api-key" type="password" value="${escapeHtml(settings.llm_api_key || "")}" placeholder="sk-..." />
            <div class="setting-description">密钥保存在本地 settings.json 中，仅本机 Eel 应用使用。</div>
          </div>
          <div class="setting-control">
            <div>模型名称</div>
            <input class="api-setting-input" id="llm-model" value="${escapeHtml(settings.llm_model || "")}" placeholder="deepseek-chat" />
            <div class="setting-description">DeepSeek 推荐使用 deepseek-chat，也兼容其他 OpenAI 风格 Chat Completions 模型。</div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderPage() {
  if (!state.appData) {
    root.innerHTML = `<div class="page"><div class="panel empty-state">加载中...</div></div>`;
    return;
  }

  if (state.currentView === "study" || state.currentView === "review") {
    root.innerHTML = renderStudyOrReview();
  } else if (state.currentView === "stats") {
    root.innerHTML = renderStats();
  } else if (state.currentView === "theater") {
    root.innerHTML = renderTheater();
  } else if (state.currentView === "vocabulary") {
    root.innerHTML = renderVocabulary();
  } else if (state.currentView === "settings") {
    root.innerHTML = renderSettings();
  } else {
    root.innerHTML = renderHome();
  }

  renderNav();
  bindPageEvents();
  if (state.currentView === "theater") {
    window.requestAnimationFrame(scrollToTheaterBottom);
  }
}

async function refreshState() {
  state.appData = await eel.get_app_state()();
  if (state.appData.active_session && !state.session) {
    state.session = state.appData.active_session;
  }
  if (state.currentView === "theater") {
    getActiveConversation();
  }
  renderPage();
}

async function beginSession(mode) {
  state.session = await eel.start_session(mode)();
  state.currentView = mode;
  renderPage();

  const currentWord = state.session?.queue?.[state.session.index];
  if (currentWord && state.appData.settings.audio_enabled && state.appData.settings.auto_play_audio) {
    speak(currentWord.word);
  }
}

async function submitAnswer(rating) {
  state.session = await eel.submit_answer(rating)();
  await refreshState();
  if (!state.session.completed) {
    renderPage();
  } else {
    state.currentView = state.session.mode;
    renderPage();
  }
}

async function saveSettings() {
  const payload = {
    daily_new_count: Number(document.getElementById("daily-count").value),
    review_mode: document.getElementById("review-mode").value,
    audio_enabled: document.getElementById("audio-enabled").checked,
    auto_play_audio: document.getElementById("auto-play").checked,
    font_size: document.getElementById("font-size").value,
    llm_api_url: document.getElementById("llm-api-url")?.value || "",
    llm_api_key: document.getElementById("llm-api-key")?.value || "",
    llm_model: document.getElementById("llm-model")?.value || "",
  };
  await eel.save_settings(payload)();
  await refreshState();
}

async function createConversation() {
  const conversation = await eel.create_conversation()();
  state.activeConversationId = conversation.id;
  state.currentView = "theater";
  state.theaterDraft = "";
  await refreshState();
}

async function sendConversationMessage() {
  const content = state.theaterDraft.trim();
  if (!content || state.theaterSending) {
    return;
  }

  const todayWords = getTodayRequirementWords();
  if (!todayWords.length) {
    alert("今日暂无学习单词，请先到学习页生成今日学习列表");
    return;
  }

  const matchedWords = getMatchedRequirementWords(content);
  if (!matchedWords.length) {
    alert("发送内容必须包含至少一个今日学习单词");
    return;
  }

  if (!(state.appData.settings.llm_api_key || "").trim()) {
    alert("请先在设置中配置 LLM API 信息");
    state.currentView = "settings";
    renderPage();
    return;
  }

  if (!state.activeConversationId) {
    await createConversation();
  }

  const pendingContent = content;
  state.theaterDraft = "";
  state.theaterSending = true;
  renderPage();

  try {
    const conversation = await eel.send_conversation_message(state.activeConversationId, pendingContent)();
    state.activeConversationId = conversation.id;
    await refreshState();
  } catch (error) {
    state.theaterDraft = pendingContent;
    alert(error?.message || "消息发送失败");
  } finally {
    state.theaterSending = false;
    renderPage();
  }
}

function bindPageEvents() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      state.currentView = button.dataset.view;
      if (state.currentView === "study" || state.currentView === "review") {
        beginSession(state.currentView);
      } else {
        renderPage();
      }
    });
  });

  document.querySelectorAll("[data-view-link]").forEach((button) => {
    button.addEventListener("click", async () => {
      state.currentView = button.dataset.viewLink;
      if (state.currentView === "study" || state.currentView === "review") {
        await beginSession(state.currentView);
      } else {
        renderPage();
      }
    });
  });

  document.querySelector("[data-action='start-study']")?.addEventListener("click", () => beginSession("study"));
  document.querySelector("[data-action='start-review']")?.addEventListener("click", () => beginSession("review"));
  document.querySelector("[data-action='continue-review']")?.addEventListener("click", () => beginSession(state.session?.mode || "review"));
  document.querySelectorAll("[data-rate]").forEach((button) => {
    button.addEventListener("click", () => submitAnswer(button.dataset.rate));
  });

  document.querySelectorAll("[data-action='toggle-meaning']").forEach((button) => {
    button.addEventListener("click", async () => {
      state.session = await eel.toggle_meaning()();
      renderPage();
    });
  });

  document.querySelector("[data-action='pronounce']")?.addEventListener("click", () => {
    const currentWord = state.session?.queue?.[state.session.index];
    if (currentWord) speak(currentWord.word);
  });

  document.querySelectorAll("[data-pronounce]").forEach((button) => {
    button.addEventListener("click", () => speak(button.dataset.pronounce));
  });

  document.getElementById("search-word")?.addEventListener("input", (event) => {
    state.searchQuery = event.target.value;
    state.vocabularyPage = 1;
    renderPage();
  });

  document.getElementById("filter-status")?.addEventListener("change", (event) => {
    state.vocabularyFilter = event.target.value;
    state.vocabularyPage = 1;
    renderPage();
  });

  document.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      const page = Number(button.dataset.page);
      if (!Number.isNaN(page) && page > 0 && page !== state.vocabularyPage) {
        state.vocabularyPage = page;
        renderPage();
      }
    });
  });

  document.querySelector("[data-action='open-modal']")?.addEventListener("click", () => {
    modal.classList.remove("hidden");
  });

  document.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", async () => {
      await eel.delete_word(button.dataset.delete)();
      await refreshState();
      state.vocabularyPage = 1;
      state.currentView = "vocabulary";
      renderPage();
    });
  });

  document.querySelector("[data-action='create-conversation']")?.addEventListener("click", createConversation);

  document.querySelectorAll("[data-select-conversation]").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeConversationId = button.dataset.selectConversation;
      renderPage();
    });
  });

  document.querySelectorAll("[data-delete-conversation]").forEach((button) => {
    button.addEventListener("click", async (event) => {
      event.stopPropagation();
      const conversationId = button.dataset.deleteConversation;
      if (!conversationId || !window.confirm("确定删除这个剧本对话吗？")) {
        return;
      }
      await eel.delete_conversation(conversationId)();
      if (state.activeConversationId === conversationId) {
        state.activeConversationId = null;
      }
      await refreshState();
    });
  });

  document.querySelectorAll("[data-theater-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      state.theaterSidebarTab = button.dataset.theaterTab;
      renderPage();
    });
  });

  document.getElementById("theater-input")?.addEventListener("input", (event) => {
    state.theaterDraft = event.target.value;
    updateTheaterRequirementState();
  });

  document.getElementById("theater-input")?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendConversationMessage();
    }
  });

  document.querySelector("[data-action='send-message']")?.addEventListener("click", sendConversationMessage);

  ["daily-count", "review-mode", "audio-enabled", "auto-play", "font-size", "llm-api-url", "llm-api-key", "llm-model"].forEach((id) => {
    document.getElementById(id)?.addEventListener("change", saveSettings);
    document.getElementById(id)?.addEventListener("input", saveSettings);
  });
}

document.getElementById("close-modal").addEventListener("click", () => {
  modal.classList.add("hidden");
});

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    modal.classList.add("hidden");
  }
});

document.getElementById("word-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(event.target);
  const payload = Object.fromEntries(formData.entries());
  await eel.add_word(payload)();
  event.target.reset();
  modal.classList.add("hidden");
  await refreshState();
  state.vocabularyPage = 1;
  state.currentView = "vocabulary";
  renderPage();
});

refreshState();