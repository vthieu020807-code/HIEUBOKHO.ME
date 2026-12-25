(function () {
  "use strict";

  const STORAGE_KEY = "maritime_english_progress_v1";

  // 6 Core skills required for 6/6 Lesson Completion & Sequential Unlocking
  const SKILLS = [
    { key: "vocab", label: "Từ vựng", icon: "📚" },
    { key: "reading", label: "Đọc hiểu", icon: "📖" },
    { key: "listening", label: "Nghe hiểu", icon: "🎧" },
    { key: "speaking", label: "Nói", icon: "🗣️" },
    { key: "writing", label: "Viết", icon: "✍️" },
    { key: "oral", label: "Vấn đáp", icon: "🎓", extraClass: "tab-oral" }
  ];

  // All 7 tabs displayed in Lesson View (6 core + 1 bonus interactive diagram/document tab)
  const LESSON_TABS = [
    ...SKILLS,
    { key: "visual", label: "Sơ đồ & Chứng từ", icon: "📐", bonus: true, extraClass: "tab-visual" }
  ];

  const LESSONS = [...(window.LESSONS_1_4 || []), ...(window.LESSONS_5_8 || [])];
  const EXAM_SETS = window.EXAM_LISTENING_Q4 || [];
  const CLAIMS_VOCAB = window.CLAIMS_VOCAB || [];

  // Prepend low-specificity defensive helper styles before styles.css so Dark/Light modes always shine
  injectCoreHelperStyles();

  // Application State
  let progress = loadProgress();
  let currentView = "dashboard"; // "dashboard" | "exam-listening" | "lesson" | "my-vocab" | "vocab-quiz" | "mock-exam"
  let currentLessonId = 1;
  let currentSkill = "vocab";
  let currentExamTab = "set-1"; // "set-1".."set-8" | "claims-vocab"
  let claimsSearch = "";
  let examAudioRate = 1;
  let customAudioObjectUrl = "";

  // Vocab state
  let vocabMode = "list"; // "list" | "flashcard" | "match"
  let vocabFilter = "all"; // "all" | "expression" | "slide" | "missed" | "bookmarked"
  let vocabSearch = "";
  let flashcardIdx = 0;
  let flashcardFlipped = false;

  // My Vocab Notes state
  let myVocabLessonFilter = "all";
  let myVocabSearch = "";
  let myVocabMode = "list"; // "list" | "flashcard" | "match"
  let myVocabFcIdx = 0;
  let myVocabFcFlipped = false;

  // Speed Match Mini-game runtime state
  let matchGame = {
    contextKey: "",
    tiles: [],
    selectedId: null,
    matchedPairs: 0,
    totalPairs: 0,
    combo: 0,
    maxCombo: 0,
    attempts: 0,
    elapsedSec: 0,
    timerId: null,
    locked: false,
    completed: false
  };

  // Roleplay & Oral Viva runtime state
  let roleplayState = {}; // keyed by `${lessonId}-${dIdx}` -> { mutedSpeaker: "", hideText: false }
  let roleplayPauseTimer = null;
  let lastRandomVivaIdx = -1;

  // Reading term highlight cache & active popover
  const lessonTermMatcherCache = {};
  let activePopoverEl = null;

  // Audio / Speech state
  let ttsRate = 1;
  let activeRecognition = null;
  let dialoguePlayToken = 0;

  // Vocab Quiz runtime state (not persisted)
  const DAILY_VQ_QUOTA = 6;
  let vqCurrentIdx = 0;
  let vqWordState = {};

  // DOM References
  const sidebarEl = document.getElementById("sidebar");
  const backdropEl = document.getElementById("sidebar-backdrop");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const lessonNavList = document.getElementById("lesson-nav-list");
  const mainContent = document.getElementById("main-content");
  const breadcrumbEl = document.getElementById("topbar-breadcrumb");
  const overallPctEl = document.getElementById("overall-progress-pct");
  const overallBarEl = document.getElementById("overall-progress-bar");
  const unlockedCountEl = document.getElementById("unlocked-count-label");
  const savedNotesBadgeEl = document.getElementById("saved-notes-badge");
  const vqNavBadgeEl = document.getElementById("vq-nav-badge");
  const mbnNotesBadgeEl = document.getElementById("mbn-notes-badge");
  const mobileBottomNav = document.getElementById("mobile-bottom-nav");
  const resetProgressBtn = document.getElementById("reset-progress-btn");
  const ttsRateSelect = document.getElementById("tts-rate");
  const stopAudioBtn = document.getElementById("stop-audio-btn");
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const streakCountEl = document.getElementById("streak-count");
  const streakPillEl = document.getElementById("streak-pill");
  const openSearchBtn = document.getElementById("open-search-btn");
  const searchModalEl = document.getElementById("search-modal");
  const toastEl = document.getElementById("toast");

  // ---------- Defensive Scoped Helper CSS ----------
  function injectCoreHelperStyles() {
    if (document.getElementById("me-core-app-css")) return;
    const style = document.createElement("style");
    style.id = "me-core-app-css";
    style.textContent = `
      :root {
        --bg-card: #ffffff;
        --bg-subtle: #f8fafc;
        --bg-elevated: #ffffff;
        --text-primary: #0f172a;
        --text-secondary: #334155;
        --text-muted: #64748b;
        --border-color: #e2e8f0;
        --accent: #0284c7;
        --accent-soft: rgba(14, 165, 233, 0.12);
      }
      body.dark, [data-theme="dark"] {
        --bg-card: #0f2137;
        --bg-subtle: #091728;
        --bg-elevated: #142a46;
        --text-primary: #f1f5f9;
        --text-secondary: #cbd5e1;
        --text-muted: #94a3b8;
        --border-color: rgba(148, 163, 184, 0.22);
        --accent: #38bdf8;
        --accent-soft: rgba(56, 189, 248, 0.15);
      }
      .stats-bento-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
        gap: 14px;
        margin-bottom: 24px;
      }
      .stat-bento-card {
        background: var(--bg-card);
        border: 1px solid var(--border-color);
        border-radius: 14px;
        padding: 16px 18px;
        cursor: pointer;
        transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .stat-bento-card:hover {
        transform: translateY(-2px);
        border-color: var(--accent);
      }
      .mode-switch-pill {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 7px 14px;
        border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.28);
        background: rgba(255,255,255,0.12);
        color: #ffffff;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .mode-switch-pill:hover {
        background: rgba(255,255,255,0.2);
      }
      .xp-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 12px;
        border-radius: 999px;
        background: rgba(245, 158, 11, 0.22);
        border: 1px solid rgba(251, 191, 36, 0.45);
        color: #fde68a;
        font-size: 12.5px;
        font-weight: 800;
      }
      .lesson-switcher-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 14px;
        padding-bottom: 12px;
        border-bottom: 1px solid var(--border-color);
      }
      .lesson-quick-select {
        padding: 6px 12px;
        border-radius: 9px;
        border: 1px solid var(--border-color);
        background: var(--bg-subtle);
        color: var(--text-primary);
        font-family: inherit;
        font-size: 13px;
        font-weight: 700;
        max-width: 100%;
      }
      .inline-term-highlight {
        border-bottom: 2px dotted var(--accent);
        color: inherit;
        background: var(--accent-soft);
        padding: 0 3px;
        border-radius: 4px;
        cursor: pointer;
        transition: background 0.15s ease;
      }
      .inline-term-highlight:hover {
        background: rgba(14, 165, 233, 0.28);
      }
      .term-popover {
        position: fixed;
        z-index: 85;
        width: min(340px, calc(100vw - 24px));
        background: var(--bg-elevated, var(--bg-card));
        color: var(--text-primary);
        border: 1px solid var(--border-color);
        border-radius: 14px;
        padding: 14px 16px;
        box-shadow: 0 14px 34px rgba(2, 8, 23, 0.28);
        animation: mePopIn 0.14s ease-out;
      }
      @keyframes mePopIn {
        from { opacity: 0; transform: translateY(5px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .mini-game-board {
        background: var(--bg-subtle);
        border: 1px solid var(--border-color);
        border-radius: 16px;
        padding: 18px;
        margin-bottom: 16px;
      }
      .match-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
        gap: 10px;
        margin-top: 14px;
      }
      .match-tile {
        min-height: 76px;
        padding: 12px;
        border-radius: 12px;
        border: 1.5px solid var(--border-color);
        background: var(--bg-card);
        color: var(--text-primary);
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 700;
        text-align: center;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: all 0.15s ease;
      }
      .match-tile:hover:not(.matched) {
        border-color: var(--accent);
        transform: translateY(-1px);
      }
      .match-tile.selected {
        border-color: var(--accent);
        background: var(--accent-soft);
        box-shadow: 0 0 0 2px var(--accent);
      }
      .match-tile.matched {
        border-color: var(--emerald-600, #059669);
        background: rgba(16, 185, 129, 0.15);
        color: var(--emerald-600, #059669);
        opacity: 0.65;
        cursor: default;
      }
      .match-tile.wrong {
        border-color: var(--rose-600, #e11d48);
        background: rgba(225, 29, 72, 0.14);
        animation: meShake 0.32s ease;
      }
      @keyframes meShake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
      }
      .pin-btn.is-pinned {
        background: rgba(245, 158, 11, 0.2);
        border-color: rgba(245, 158, 11, 0.5);
        color: var(--gold-500, #d97706);
      }
      .roleplay-toolbar {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        padding: 10px 12px;
        margin-bottom: 12px;
        border-radius: 10px;
        background: var(--bg-subtle);
        border: 1px solid var(--border-color);
        font-size: 12.5px;
      }
      .dialogue-line.roleplay-own {
        border: 1px dashed var(--accent);
      }
      .dialogue-line.roleplay-blur .dialogue-text {
        filter: blur(5px);
        user-select: none;
        transition: filter 0.2s ease;
      }
      .dialogue-line.roleplay-blur:hover .dialogue-text {
        filter: none;
      }
      .word-diff-wrap {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin-top: 8px;
      }
      .word-diff-token {
        padding: 2px 8px;
        border-radius: 6px;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        border: 1px solid transparent;
      }
      .word-diff-token.is-hit {
        background: rgba(16, 185, 129, 0.16);
        border-color: rgba(16, 185, 129, 0.4);
        color: var(--emerald-600, #059669);
      }
      .word-diff-token.is-miss {
        background: rgba(225, 29, 72, 0.13);
        border-color: rgba(225, 29, 72, 0.35);
        color: var(--rose-600, #e11d48);
      }
      .oral-card.viva-spotlight {
        box-shadow: 0 0 0 3px var(--gold-500, #d97706), var(--shadow-md);
      }
      .q4-tip-banner {
        background: var(--bg-subtle);
        border: 1px solid var(--border-color);
        border-left: 4px solid var(--accent);
        border-radius: 12px;
        padding: 14px 16px;
        margin-bottom: 16px;
        color: var(--text-primary);
        font-size: 13.5px;
      }
      .hint-callout {
        margin-top: 8px;
        padding: 8px 12px;
        border-radius: 8px;
        background: var(--accent-soft);
        border: 1px dashed var(--accent);
        color: var(--text-primary);
        font-size: 12.5px;
        font-family: 'JetBrains Mono', monospace;
        display: none;
      }
      .hint-callout.open {
        display: block;
      }
      .confetti-piece {
        position: fixed;
        top: -14px;
        width: 10px;
        height: 16px;
        border-radius: 3px;
        z-index: 95;
        pointer-events: none;
        animation: meConfettiFall linear forwards;
      }
      @keyframes meConfettiFall {
        0% { transform: translateY(0) rotate(0deg); opacity: 1; }
        100% { transform: translateY(102vh) rotate(680deg); opacity: 0; }
      }
    `;
    document.head.insertBefore(style, document.head.firstChild);
  }

  // ---------- Date, Streak & XP Helpers ----------
  function formatDateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getTodayKey() {
    return formatDateKey(new Date());
  }

  function getYesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return formatDateKey(d);
  }

  function getEffectiveStreak() {
    if (!progress.streak || typeof progress.streak !== "object") {
      return 0;
    }
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    if (progress.streak.lastDate === today || progress.streak.lastDate === yesterday) {
      return Math.max(0, Number(progress.streak.count) || 0);
    }
    return 0;
  }

  function touchStreak(shouldSave = true) {
    if (!progress.streak || typeof progress.streak !== "object") {
      progress.streak = { count: 0, lastDate: "" };
    }
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    if (progress.streak.lastDate === today) {
      if (!progress.streak.count || progress.streak.count < 1) {
        progress.streak.count = 1;
      }
    } else if (progress.streak.lastDate === yesterday) {
      progress.streak.count = Math.max(1, (Number(progress.streak.count) || 0) + 1);
      progress.streak.lastDate = today;
    } else {
      progress.streak.count = 1;
      progress.streak.lastDate = today;
    }
    if (shouldSave) {
      saveProgress();
    }
    updateTopbarStats();
    return progress.streak.count;
  }

  function awardXp(amount) {
    const gain = Math.max(0, Math.round(Number(amount) || 0));
    progress.xp = Math.max(0, (Number(progress.xp) || 0) + gain);
    touchStreak(false);
    saveProgress();
    updateTopbarStats();
    updateSidebarAndProgress();
    return progress.xp;
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    progress.theme = isDark ? "dark" : "light";
    document.body.classList.toggle("dark", isDark);
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    if (themeToggleBtn) {
      themeToggleBtn.textContent = isDark ? "☀️" : "🌙";
      themeToggleBtn.setAttribute(
        "title",
        isDark ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Ban đêm"
      );
    }
  }

  function updateTopbarStats() {
    const streakVal = getEffectiveStreak();
    if (streakCountEl) {
      streakCountEl.textContent = String(streakVal);
    }
    if (streakPillEl) {
      streakPillEl.title = `Chuỗi ngày học: ${streakVal} ngày • Kinh nghiệm: ${progress.xp || 0} XP`;
    }
  }

  function launchConfetti() {
    const colors = ["#0ea5e9", "#10b981", "#f59e0b", "#38bdf8", "#fb7185", "#a78bfa"];
    const frag = document.createDocumentFragment();
    const pieces = [];
    for (let i = 0; i < 28; i++) {
      const el = document.createElement("div");
      el.className = "confetti-piece";
      el.style.left = `${Math.random() * 98}vw`;
      el.style.background = colors[i % colors.length];
      el.style.animationDuration = `${1.4 + Math.random() * 1.1}s`;
      el.style.animationDelay = `${Math.random() * 0.25}s`;
      frag.appendChild(el);
      pieces.push(el);
    }
    document.body.appendChild(frag);
    setTimeout(() => {
      pieces.forEach((p) => p.remove());
    }, 2700);
  }

  // ---------- Progress Persistence & Sequential Unlocking ----------
  function defaultVocabQuiz() {
    const passedByLesson = {};
    LESSONS.forEach((l) => {
      passedByLesson[l.id] = [];
    });
    return { activeLessonId: 1, passedByLesson, dailyByLesson: {} };
  }

  function defaultProgress() {
    const lessons = {};
    LESSONS.forEach((l) => {
      lessons[l.id] = {
        vocab: false,
        reading: false,
        listening: false,
        speaking: false,
        writing: false,
        oral: false
      };
    });
    return {
      lessons,
      examDone: {},
      savedNotes: [],
      userTranslations: {},
      userWritings: {},
      vocabQuiz: defaultVocabQuiz(),
      theme: "light",
      xp: 0,
      streak: { count: 0, lastDate: "" },
      studyMode: "sequential",
      mockExamBest: { score: 0, total: 0, date: "" }
    };
  }

  function normalizeLoadedProgress(parsed) {
    const base = defaultProgress();
    if (!parsed || typeof parsed !== "object") return base;

    if (parsed.lessons && typeof parsed.lessons === "object") {
      LESSONS.forEach((l) => {
        if (parsed.lessons[l.id] && typeof parsed.lessons[l.id] === "object") {
          SKILLS.forEach((s) => {
            base.lessons[l.id][s.key] = !!parsed.lessons[l.id][s.key];
          });
        }
      });
    }
    if (parsed.examDone && typeof parsed.examDone === "object") {
      base.examDone = { ...parsed.examDone };
    }
    if (Array.isArray(parsed.savedNotes)) {
      base.savedNotes = parsed.savedNotes;
    }
    if (parsed.userTranslations && typeof parsed.userTranslations === "object") {
      base.userTranslations = { ...parsed.userTranslations };
    }
    if (parsed.userWritings && typeof parsed.userWritings === "object") {
      base.userWritings = { ...parsed.userWritings };
    }
    if (parsed.vocabQuiz && typeof parsed.vocabQuiz === "object") {
      base.vocabQuiz.activeLessonId = Number(parsed.vocabQuiz.activeLessonId) || 1;
      if (parsed.vocabQuiz.passedByLesson && typeof parsed.vocabQuiz.passedByLesson === "object") {
        LESSONS.forEach((l) => {
          if (Array.isArray(parsed.vocabQuiz.passedByLesson[l.id])) {
            base.vocabQuiz.passedByLesson[l.id] = parsed.vocabQuiz.passedByLesson[l.id];
          }
        });
      }
      if (parsed.vocabQuiz.dailyByLesson && typeof parsed.vocabQuiz.dailyByLesson === "object") {
        base.vocabQuiz.dailyByLesson = parsed.vocabQuiz.dailyByLesson;
      }
    }

    base.theme = parsed.theme === "dark" ? "dark" : "light";
    base.studyMode = parsed.studyMode === "free" ? "free" : "sequential";

    if (parsed.streak && typeof parsed.streak === "object") {
      base.streak = {
        count: Math.max(0, Number(parsed.streak.count) || 0),
        lastDate: String(parsed.streak.lastDate || "")
      };
    }

    if (parsed.mockExamBest && typeof parsed.mockExamBest === "object") {
      base.mockExamBest = {
        score: Math.max(0, Number(parsed.mockExamBest.score) || 0),
        total: Math.max(0, Number(parsed.mockExamBest.total) || 0),
        date: String(parsed.mockExamBest.date || "")
      };
    }

    if (typeof parsed.xp === "number" && !Number.isNaN(parsed.xp)) {
      base.xp = Math.max(0, Math.round(parsed.xp));
    } else {
      // Backfill XP for existing v1 learners upgrading seamlessly
      let derivedXp = 0;
      LESSONS.forEach((l) => {
        SKILLS.forEach((s) => {
          if (base.lessons[l.id][s.key]) derivedXp += 25;
        });
        derivedXp += (base.vocabQuiz.passedByLesson[l.id] || []).length * 10;
      });
      derivedXp += Object.values(base.examDone).filter(Boolean).length * 20;
      base.xp = derivedXp;
    }

    return base;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      return normalizeLoadedProgress(JSON.parse(raw));
    } catch {
      return defaultProgress();
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }

  function getLessonDoneCount(lessonId) {
    const st = progress.lessons[lessonId] || {};
    return SKILLS.reduce((acc, s) => acc + (st[s.key] ? 1 : 0), 0);
  }

  function isLessonCompleted(lessonId) {
    return getLessonDoneCount(lessonId) === SKILLS.length;
  }

  function isLessonSequentiallyUnlocked(lessonId) {
    if (lessonId <= 1) return true;
    return isLessonCompleted(lessonId - 1);
  }

  function isLessonUnlocked(lessonId) {
    if (progress.studyMode === "free") return true;
    return isLessonSequentiallyUnlocked(lessonId);
  }

  function getUnlockedCount() {
    return LESSONS.filter((l) => isLessonUnlocked(l.id)).length;
  }

  function getTotalMasteredVqWords() {
    if (!progress.vocabQuiz || !progress.vocabQuiz.passedByLesson) return 0;
    return LESSONS.reduce((sum, l) => sum + getVqPassedSet(l.id).size, 0);
  }

  function syncOpenLessonDom(lessonId, skillKey) {
    if (currentView !== "lesson" || currentLessonId !== lessonId || !mainContent) return;
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (!lesson) return;

    const doneCnt = getLessonDoneCount(lessonId);
    const completed = isLessonCompleted(lessonId);
    const isSkillDone = !!(progress.lessons[lessonId] && progress.lessons[lessonId][skillKey]);

    if (breadcrumbEl) {
      breadcrumbEl.textContent = `Lesson ${lesson.number}: ${lesson.title} (${doneCnt}/6 kỹ năng)`;
    }

    const headerBadge = mainContent.querySelector(".lesson-header .lesson-badge");
    if (headerBadge) {
      headerBadge.textContent = `LESSON ${lesson.number} • ${doneCnt}/6 KỸ NĂNG CỐT LÕI`;
      headerBadge.classList.toggle("done", completed);
    }

    const tabBtn = mainContent.querySelector(`.skill-tab[data-skill="${skillKey}"]`);
    if (tabBtn) {
      tabBtn.classList.toggle("skill-done", isSkillDone);
      const existingCheck = tabBtn.querySelector(".tab-check");
      if (isSkillDone && !existingCheck) {
        const chk = document.createElement("span");
        chk.className = "tab-check";
        chk.textContent = "✓";
        tabBtn.appendChild(chk);
      } else if (!isSkillDone && existingCheck) {
        existingCheck.remove();
      }
    }

    if (currentSkill === skillKey) {
      const completeBar = mainContent.querySelector(".skill-complete-bar");
      if (completeBar) {
        completeBar.classList.toggle("is-done", isSkillDone);
        const strongEl = completeBar.querySelector("strong");
        if (strongEl) {
          strongEl.textContent = isSkillDone
            ? "✅ Bạn đã hoàn thành phần này"
            : "📌 Xác nhận hoàn thành kỹ năng";
        }
      }
      const toggleBtn = document.getElementById("toggle-skill-complete-btn");
      if (toggleBtn) {
        toggleBtn.className = `${isSkillDone ? "btn-ghost" : "btn-success"} btn-sm`;
        toggleBtn.textContent = isSkillDone
          ? "↺ Bỏ đánh dấu"
          : "✓ Đánh dấu hoàn thành (+25 XP)";
      }
    }

    const quickSelect = document.getElementById("lesson-quick-select");
    if (quickSelect) {
      quickSelect.innerHTML = LESSONS.map((l) => {
        const u = isLessonUnlocked(l.id);
        const c = isLessonCompleted(l.id);
        const cnt = getLessonDoneCount(l.id);
        const status = !u ? "🔒" : c ? "✅" : `(${cnt}/6)`;
        return `<option value="${l.id}" ${l.id === lesson.id ? "selected" : ""} ${!u ? "disabled" : ""}>Lesson ${l.number}: ${escapeHtml(l.title)} ${status}</option>`;
      }).join("");
    }

    const nextId = lesson.id < LESSONS.length ? lesson.id + 1 : null;
    const canNext = !!(nextId && isLessonUnlocked(nextId));
    const nextNavBtn = document.getElementById("next-lesson-nav-btn");
    if (nextNavBtn) {
      nextNavBtn.disabled = !canNext;
      nextNavBtn.style.opacity = canNext ? "" : "0.45";
      nextNavBtn.style.cursor = canNext ? "" : "not-allowed";
    }

    const lessonHeader = mainContent.querySelector(".lesson-header");
    const existingBanner =
      lessonHeader && lessonHeader.previousElementSibling && lessonHeader.previousElementSibling.classList.contains("lesson-unlock-banner")
        ? lessonHeader.previousElementSibling
        : null;

    if (completed && lessonHeader && !existingBanner) {
      const banner = document.createElement("div");
      banner.className = "lesson-unlock-banner";
      banner.innerHTML = `
        <div>
          <h3>🎉 Chúc mừng! Bạn đã hoàn thành đủ 6/6 kỹ năng Lesson ${lesson.number}: ${escapeHtml(lesson.title)}</h3>
          <p>${
            lesson.id < LESSONS.length
              ? `Lesson ${lesson.id + 1} đã được mở khóa và tiến độ đã lưu tự động.`
              : `Bạn đã chinh phục trọn vẹn cả 8 chủ đề Tiếng Anh Hàng Hải!`
          }</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${
            lesson.id < LESSONS.length
              ? `<button class="btn-primary btn-sm" type="button" id="go-next-lesson-btn">Mở Lesson ${lesson.id + 1} →</button>`
              : `<button class="btn-primary btn-sm" type="button" id="go-mock-from-banner">🏆 Thi thử Tổng hợp →</button>`
          }
        </div>
      `;
      mainContent.insertBefore(banner, lessonHeader);
      const nextBannerBtn = document.getElementById("go-next-lesson-btn");
      if (nextBannerBtn) nextBannerBtn.addEventListener("click", () => openLesson(lesson.id + 1));
      const mockBannerBtn = document.getElementById("go-mock-from-banner");
      if (mockBannerBtn) mockBannerBtn.addEventListener("click", openMockExam);
    } else if (!completed && existingBanner) {
      existingBanner.remove();
    }
  }

  function markSkillDone(lessonId, skillKey, silent = false) {
    if (!progress.lessons[lessonId] || !SKILLS.some((s) => s.key === skillKey)) return;
    const wasCompleted = isLessonCompleted(lessonId);
    const alreadyDone = !!progress.lessons[lessonId][skillKey];
    progress.lessons[lessonId][skillKey] = true;

    if (!alreadyDone) {
      progress.xp = Math.max(0, (Number(progress.xp) || 0) + 25);
    }
    touchStreak(false);
    saveProgress();
    updateSidebarAndProgress();
    updateTopbarStats();
    syncOpenLessonDom(lessonId, skillKey);

    const nowCompleted = isLessonCompleted(lessonId);
    if (!wasCompleted && nowCompleted) {
      launchConfetti();
      if (lessonId < LESSONS.length) {
        showToast(`🎉 Hoàn thành Lesson ${lessonId} (+25 XP)! Đã mở khóa Lesson ${lessonId + 1}!`);
      } else {
        showToast("🏆 Xuất sắc! Bạn đã chinh phục trọn vẹn cả 8 Lesson Hàng Hải!");
      }
    } else if (!alreadyDone && !silent) {
      const skillObj = SKILLS.find((s) => s.key === skillKey);
      showToast(`✅ Đã lưu tiến độ (+25 XP): Lesson ${lessonId} — ${skillObj ? skillObj.label : skillKey}`);
    }
  }

  function toggleSkillDone(lessonId, skillKey) {
    if (!progress.lessons[lessonId]) return;
    if (progress.lessons[lessonId][skillKey]) {
      progress.lessons[lessonId][skillKey] = false;
      saveProgress();
      updateSidebarAndProgress();
      renderCurrentView();
      showToast("Đã bỏ đánh dấu hoàn thành phần này.");
    } else {
      markSkillDone(lessonId, skillKey);
      renderCurrentView();
    }
  }

  // Export & Import JSON Backup
  function exportProgressJson() {
    try {
      const payload = JSON.stringify(progress, null, 2);
      const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `maritime-english-progress-${getTodayKey()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("💾 Đã tải xuống file sao lưu tiến độ (.json)!");
    } catch {
      showToast("❌ Không thể xuất file sao lưu.");
    }
  }

  function importProgressJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        if (!parsed || typeof parsed !== "object" || (!parsed.lessons && !parsed.vocabQuiz && !parsed.savedNotes)) {
          showToast("❌ File JSON không đúng định dạng tiến độ Maritime English!");
          return;
        }
        progress = normalizeLoadedProgress(parsed);
        saveProgress();
        applyTheme(progress.theme);
        updateTopbarStats();
        updateSidebarAndProgress();
        renderCurrentView();
        showToast("✅ Đã khôi phục tiến độ học tập thành công!");
      } catch {
        showToast("❌ Không thể đọc file JSON. Vui lòng kiểm tra lại file!");
      }
    };
    reader.readAsText(file);
  }

  // ---------- Cleanup, Toast & Speech Utilities ----------
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3300);
  }

  function clearMatchGameTimer() {
    if (matchGame.timerId) {
      clearInterval(matchGame.timerId);
      matchGame.timerId = null;
    }
  }

  function closeTermPopover() {
    if (activePopoverEl) {
      activePopoverEl.remove();
      activePopoverEl = null;
    }
  }

  function cleanupTransientUi() {
    stopSpeaking();
    clearMatchGameTimer();
    closeTermPopover();
  }

  function stopSpeaking() {
    dialoguePlayToken++;
    if (roleplayPauseTimer) {
      clearTimeout(roleplayPauseTimer);
      roleplayPauseTimer = null;
    }
    if (activeRecognition) {
      try {
        activeRecognition.stop();
      } catch {}
      activeRecognition = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    document.querySelectorAll(".dialogue-line.speaking-active").forEach((el) => {
      el.classList.remove("speaking-active");
    });
    document.querySelectorAll(".roleplay-turn-badge").forEach((el) => el.remove());
  }

  function setTtsRate(rate) {
    const num = Number(rate) || 1;
    ttsRate = num;
    if (ttsRateSelect && String(ttsRateSelect.value) !== String(num)) {
      ttsRateSelect.value = String(num);
    }
  }

  function speakText(text, onEnd) {
    if (!text) {
      if (onEnd) onEnd();
      return;
    }
    if (!("speechSynthesis" in window)) {
      showToast("Trình duyệt không hỗ trợ đọc giọng nói (TTS).");
      if (onEnd) onEnd();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text));
    utter.lang = "en-GB";
    utter.rate = ttsRate;
    const voices = window.speechSynthesis.getVoices();
    const enVoice =
      voices.find((v) => v.lang && v.lang.startsWith("en-GB")) ||
      voices.find((v) => v.lang && v.lang.startsWith("en-US")) ||
      voices.find((v) => v.lang && v.lang.startsWith("en"));
    if (enVoice) utter.voice = enVoice;
    if (onEnd) {
      utter.onend = onEnd;
      utter.onerror = onEnd;
    }
    window.speechSynthesis.speak(utter);
  }

  function playDialogueSequence(lines, cardId, mutedSpeaker = "") {
    stopSpeaking();
    const token = ++dialoguePlayToken;
    let idx = 0;

    function next() {
      if (token !== dialoguePlayToken) return;
      document.querySelectorAll(`#${cardId} .dialogue-line`).forEach((el) => el.classList.remove("speaking-active"));
      document.querySelectorAll(`#${cardId} .roleplay-turn-badge`).forEach((el) => el.remove());

      if (idx >= lines.length) return;
      const lineObj = lines[idx];
      const lineEl = document.querySelector(`#${cardId} .dialogue-line[data-line="${idx}"]`);
      if (lineEl) {
        lineEl.classList.add("speaking-active");
        lineEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      idx++;

      if (mutedSpeaker && lineObj.speaker === mutedSpeaker) {
        if (lineEl) {
          const textBox = lineEl.querySelector(".dialogue-text");
          if (textBox) {
            const badge = document.createElement("div");
            badge.className = "roleplay-turn-badge";
            badge.style.cssText = "margin-top:6px;font-size:12px;font-weight:800;color:var(--accent);";
            badge.textContent = `🎙️ Lượt của bạn (${mutedSpeaker}) — Hãy đọc to câu này!`;
            textBox.appendChild(badge);
          }
        }
        const wordCount = String(lineObj.text || "").trim().split(/\s+/).filter(Boolean).length;
        const pauseMs = Math.min(8500, Math.max(2600, Math.round((wordCount * 460) / ttsRate)));
        roleplayPauseTimer = setTimeout(next, pauseMs);
      } else {
        speakText(lineObj.text, next);
      }
    }
    next();
  }

  function tokenizeNormWords(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[’'`]/g, "'")
      .replace(/[^a-z0-9'\s-]/g, " ")
      .split(/\s+/)
      .map((w) => w.replace(/^'+|'+$/g, ""))
      .filter(Boolean);
  }

  function calcWordMatch(target, actual) {
    const tWords = tokenizeNormWords(target);
    const aSet = new Set(tokenizeNormWords(actual));
    if (!tWords.length) return 0;
    let hits = 0;
    tWords.forEach((w) => {
      if (aSet.has(w) || (w.includes("-") && w.split("-").every((p) => aSet.has(p)))) {
        hits++;
      }
    });
    return Math.round((hits / tWords.length) * 100);
  }

  function renderSpeechEvaluation(targetText, saidText, resultEl, options = {}) {
    const score = calcWordMatch(targetText, saidText);
    const aSet = new Set(tokenizeNormWords(saidText));
    const saidLower = String(saidText || "").toLowerCase();
    const displayTokens = String(targetText || "").trim().split(/\s+/).filter(Boolean);

    const diffHtml = displayTokens
      .map((rawTok) => {
        const clean = tokenizeNormWords(rawTok)[0] || "";
        const hit =
          !clean ||
          aSet.has(clean) ||
          (clean.includes("-") && clean.split("-").every((p) => aSet.has(p)));
        return `<span class="word-diff-token ${hit ? "is-hit" : "is-miss"}" data-diff-speak="${escapeHtml(clean || rawTok)}" title="Nhấn để nghe phát âm từ này">${hit ? "✓" : "✗"} ${escapeHtml(rawTok)}</span>`;
      })
      .join("");

    let kwHtml = "";
    let kwHits = 0;
    const keywords = Array.isArray(options.keywords) ? options.keywords : [];
    if (keywords.length) {
      const kwPills = keywords
        .map((kw) => {
          const cleanKw = kw.toLowerCase().replace(/^'+|'+$/g, "");
          const hit = saidLower.includes(cleanKw);
          if (hit) kwHits++;
          return `<span class="kw-pill ${hit ? "hit" : ""}">${hit ? "✅" : "📝"} ${escapeHtml(kw)}</span>`;
        })
        .join("");
      kwHtml = `
        <div style="margin-top:10px;">
          <div style="font-size:12px;font-weight:700;color:var(--text-secondary);">Đánh giá từ khóa trọng tâm (${kwHits}/${keywords.length}):</div>
          <div class="keyword-pills" style="margin:6px 0 0;">${kwPills}</div>
        </div>
      `;
      if (options.cardKeywordsWrap) {
        options.cardKeywordsWrap.querySelectorAll(".kw-pill").forEach((pill, idx) => {
          const kw = keywords[idx] || pill.textContent;
          const cleanKw = kw.toLowerCase().replace(/^'+|'+$/g, "");
          pill.classList.toggle("hit", saidLower.includes(cleanKw));
        });
      }
    }

    const scoreColor =
      score >= 70
        ? "var(--emerald-600, #059669)"
        : score >= 40
          ? "var(--gold-500, #d97706)"
          : "var(--rose-600, #e11d48)";

    resultEl.innerHTML = `
      <div style="color:var(--text-primary);"><strong>Câu trả lời nhận được:</strong> "${escapeHtml(saidText)}"</div>
      <div style="margin-top:5px;color:${scoreColor};font-weight:800;">
        Độ khớp từ vựng: ${score}% ${score >= 75 ? "🌟 Phát âm rất tốt!" : score >= 45 ? "👍 Khá ổn, chú ý các từ màu đỏ!" : "💪 Hãy bấm vào các từ màu đỏ để nghe lại và thử lần nữa!"}
      </div>
      <div style="margin-top:6px;font-size:12px;color:var(--text-muted);">So khớp từng từ (bấm vào từ bất kỳ để nghe chuẩn):</div>
      <div class="word-diff-wrap">${diffHtml}</div>
      ${kwHtml}
    `;

    resultEl.querySelectorAll("[data-diff-speak]").forEach((tok) => {
      tok.addEventListener("click", () => speakText(tok.dataset.diffSpeak));
    });

    awardXp(10);
    if (options.onDone) options.onDone(saidText, score, kwHits);
  }

  function renderSpeechFallbackInput(targetText, resultEl, options = {}, reasonHtml = "") {
    const uid = `sim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    resultEl.innerHTML = `
      ${reasonHtml}
      <div style="margin-top:8px;padding:10px 12px;border-radius:10px;background:var(--bg-card);border:1px solid var(--border-color);">
        <div style="font-size:12.5px;font-weight:700;color:var(--text-primary);margin-bottom:6px;">
          ⌨️ Chế độ Tự đọc &amp; Kiểm tra văn bản (khi không dùng Micro):
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input type="text" class="vocab-search" id="${uid}-inp" style="flex:1;min-width:200px;" placeholder="Hãy đọc to thành tiếng rồi gõ câu trả lời tiếng Anh của bạn..." autocomplete="off" />
          <button type="button" class="btn-primary btn-sm" id="${uid}-btn">✓ Chấm độ khớp</button>
        </div>
      </div>
    `;
    const inp = document.getElementById(`${uid}-inp`);
    const btn = document.getElementById(`${uid}-btn`);
    const submitSim = () => {
      const val = (inp ? inp.value : "").trim();
      if (!val) {
        showToast("Hãy nhập câu tiếng Anh bạn vừa đọc để kiểm tra!");
        if (inp) inp.focus();
        return;
      }
      renderSpeechEvaluation(targetText, val, resultEl, options);
    };
    if (btn) btn.addEventListener("click", submitSim);
    if (inp) {
      inp.focus();
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          submitSim();
        }
      });
    }
  }

  function startSpeechRecognition(targetText, resultEl, onDone, extraOptions = {}) {
    const options = { ...extraOptions, onDone };
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      renderSpeechFallbackInput(
        targetText,
        resultEl,
        options,
        `<div style="color:var(--gold-500, #d97706);font-size:13px;font-weight:600;">⚠️ Trình duyệt hiện tại không hỗ trợ Web Speech API (Micro). Bạn có thể luyện nói to và chấm từ khóa bằng khung bên dưới:</div>`
      );
      return;
    }

    stopSpeaking();
    const rec = new SR();
    activeRecognition = rec;
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    const simBtnId = `use-sim-${Date.now()}`;
    resultEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
        <span style="color:var(--accent);font-weight:700;">🎙️ <em>Đang nghe... Hãy đọc to câu tiếng Anh của bạn!</em></span>
        <button type="button" class="btn-ghost btn-sm" id="${simBtnId}">⌨️ Chuyển sang tự gõ</button>
      </div>
    `;
    const switchBtn = document.getElementById(simBtnId);
    if (switchBtn) {
      switchBtn.addEventListener("click", () => {
        try {
          rec.stop();
        } catch {}
        activeRecognition = null;
        renderSpeechFallbackInput(targetText, resultEl, options);
      });
    }

    rec.onresult = (e) => {
      activeRecognition = null;
      const said = e.results[0][0].transcript;
      renderSpeechEvaluation(targetText, said, resultEl, options);
    };
    rec.onerror = (e) => {
      activeRecognition = null;
      if (e.error === "aborted") return;
      renderSpeechFallbackInput(
        targetText,
        resultEl,
        options,
        `<div style="color:var(--rose-600, #e11d48);font-size:13px;font-weight:600;">🎙️ Không thu được giọng nói (${escapeHtml(e.error)}). Hãy kiểm tra quyền Micro hoặc dùng chế độ tự gõ bên dưới:</div>`
      );
    };
    try {
      rec.start();
    } catch {
      renderSpeechFallbackInput(targetText, resultEl, options);
    }
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeAnswer(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[.,!?;:'"’`]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function maskHintPhrase(ans) {
    return String(ans || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => {
        if (word.length <= 1) return word;
        if (word.length <= 3) return word[0] + "_".repeat(word.length - 1);
        return word[0] + "_".repeat(word.length - 2) + word[word.length - 1];
      })
      .join("  ");
  }

  // ---------- Sidebar & View Navigation ----------
  function updateSidebarAndProgress() {
    const totalSkills = LESSONS.length * SKILLS.length;
    const doneSkills = LESSONS.reduce((sum, l) => sum + getLessonDoneCount(l.id), 0);
    const pct = totalSkills ? Math.round((doneSkills / totalSkills) * 100) : 0;

    if (overallPctEl) overallPctEl.textContent = `${pct}%`;
    if (overallBarEl) overallBarEl.style.width = `${pct}%`;
    if (unlockedCountEl) {
      unlockedCountEl.textContent =
        progress.studyMode === "free"
          ? `Ôn tập tự do: ${LESSONS.length}/${LESSONS.length} bài`
          : `Đã mở khóa: ${getUnlockedCount()}/${LESSONS.length} bài`;
    }
    const notesCount = (progress.savedNotes || []).length;
    if (savedNotesBadgeEl) {
      savedNotesBadgeEl.textContent = String(notesCount);
    }
    if (vqNavBadgeEl) {
      const activeVqLesson = getHighestUnlockedVqLesson();
      vqNavBadgeEl.textContent = `L${activeVqLesson}`;
    }
    if (mbnNotesBadgeEl) {
      mbnNotesBadgeEl.textContent = String(notesCount);
      mbnNotesBadgeEl.classList.toggle("is-zero", notesCount === 0);
    }
    if (mobileBottomNav) {
      mobileBottomNav.querySelectorAll(".mbn-item[data-mbn]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mbn === currentView);
      });
    }

    document.querySelectorAll(".sidebar .nav-item[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === currentView);
    });

    if (lessonNavList) {
      lessonNavList.innerHTML = LESSONS.map((l) => {
        const unlocked = isLessonUnlocked(l.id);
        const completed = isLessonCompleted(l.id);
        const doneCnt = getLessonDoneCount(l.id);
        const isActive = currentView === "lesson" && currentLessonId === l.id;
        const badge = !unlocked
          ? `<span class="nav-status-badge" title="Hoàn thành Lesson ${l.id - 1} để mở khóa">🔒</span>`
          : completed
            ? `<span class="nav-status-badge" title="Đã hoàn thành 6/6">✅</span>`
            : `<span class="nav-status-badge" style="color:#38bdf8">${doneCnt}/6</span>`;

        return `
          <button class="nav-item ${isActive ? "active" : ""} ${!unlocked ? "locked" : ""}" type="button" data-lesson="${l.id}">
            <span class="nav-icon">${l.icon}</span>
            <span class="nav-text">Lesson ${l.number}: ${escapeHtml(l.title)}</span>
            ${badge}
          </button>
        `;
      }).join("");

      lessonNavList.querySelectorAll(".nav-item[data-lesson]").forEach((btn) => {
        btn.addEventListener("click", () => {
          openLesson(Number(btn.dataset.lesson));
        });
      });
    }
  }

  function closeMobileMenu() {
    if (sidebarEl) sidebarEl.classList.remove("open");
    if (backdropEl) backdropEl.classList.remove("open");
  }

  function openLesson(lessonId, skill = "vocab") {
    const targetId = Number(lessonId) || 1;
    if (!isLessonUnlocked(targetId)) {
      showToast(`🔒 Bạn cần hoàn thành đủ 6 kỹ năng của Lesson ${targetId - 1} để mở khóa Lesson ${targetId} (hoặc bật Chế độ Ôn tập tự do trên Bảng điều khiển)!`);
      return;
    }
    cleanupTransientUi();
    currentView = "lesson";
    currentLessonId = targetId;
    currentSkill = LESSON_TABS.some((t) => t.key === skill) ? skill : "vocab";
    vocabFilter = "all";
    vocabSearch = "";
    flashcardIdx = 0;
    flashcardFlipped = false;
    closeMobileMenu();
    updateSidebarAndProgress();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openDashboard() {
    cleanupTransientUi();
    currentView = "dashboard";
    closeMobileMenu();
    updateSidebarAndProgress();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openExamListening(setId) {
    cleanupTransientUi();
    if (setId === "claims-vocab" || setId === "claims") {
      currentExamTab = "claims-vocab";
    } else if (setId != null && setId !== "") {
      const num = Number(String(setId).replace(/^set-/i, ""));
      if (num && EXAM_SETS.some((s) => s.id === num)) {
        currentExamTab = `set-${num}`;
      }
    }
    currentView = "exam-listening";
    closeMobileMenu();
    updateSidebarAndProgress();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openMyVocab() {
    cleanupTransientUi();
    currentView = "my-vocab";
    closeMobileMenu();
    updateSidebarAndProgress();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openVocabQuiz(lessonId) {
    cleanupTransientUi();
    if (!progress.vocabQuiz) progress.vocabQuiz = defaultVocabQuiz();
    const targetId = Number(lessonId) || progress.vocabQuiz.activeLessonId || 1;
    if (!isVqLessonUnlocked(targetId)) {
      showToast(`🔒 Bạn cần dò hết 100% từ vựng của Lesson ${targetId - 1} để mở khóa Lesson ${targetId} trong mục Dò từ!`);
      return;
    }
    progress.vocabQuiz.activeLessonId = targetId;
    saveProgress();
    currentView = "vocab-quiz";
    vqCurrentIdx = 0;
    closeMobileMenu();
    updateSidebarAndProgress();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openMockExam() {
    cleanupTransientUi();
    currentView = "mock-exam";
    closeMobileMenu();
    updateSidebarAndProgress();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrentView() {
    closeTermPopover();
    if (currentView === "dashboard") {
      renderDashboard();
    } else if (currentView === "exam-listening") {
      renderExamListening();
    } else if (currentView === "my-vocab") {
      renderMyVocabView();
    } else if (currentView === "vocab-quiz") {
      renderVocabQuizView();
    } else if (currentView === "mock-exam") {
      renderMockExam();
    } else {
      renderLessonView();
    }
  }

  // ---------- Dedicated Daily Vocab Quiz (6 words/day) ----------
  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getVqPassedSet(lessonId) {
    if (!progress.vocabQuiz) progress.vocabQuiz = defaultVocabQuiz();
    return new Set(progress.vocabQuiz.passedByLesson[lessonId] || []);
  }

  function isVqLessonComplete(lessonId) {
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (!lesson || !lesson.vocab.length) return false;
    return getVqPassedSet(lessonId).size >= lesson.vocab.length;
  }

  function isVqLessonUnlocked(lessonId) {
    if (progress.studyMode === "free") return true;
    if (lessonId <= 1) return true;
    return isVqLessonComplete(lessonId - 1);
  }

  function getHighestUnlockedVqLesson() {
    let highest = 1;
    LESSONS.forEach((l) => {
      if (l.id <= 1 || isVqLessonComplete(l.id - 1)) highest = l.id;
    });
    return highest;
  }

  function ensureDailyVqBatch(lessonId, forceNewExtraBatch = false) {
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (!lesson) return null;
    if (!progress.vocabQuiz) progress.vocabQuiz = defaultVocabQuiz();
    const today = getTodayKey();
    const passedSet = getVqPassedSet(lessonId);
    const remaining = lesson.vocab.filter((v) => !passedSet.has(v.term));
    let session = progress.vocabQuiz.dailyByLesson[lessonId];

    if (forceNewExtraBatch || !session || session.date !== today) {
      const picked = shuffleArray(remaining)
        .slice(0, DAILY_VQ_QUOTA)
        .map((v) => v.term);
      session = {
        date: today,
        batch: picked,
        passedToday: [],
        roundsToday: session && session.date === today ? (session.roundsToday || 1) + 1 : 1
      };
      progress.vocabQuiz.dailyByLesson[lessonId] = session;
      saveProgress();
    }
    return session;
  }

  function buildVqOptions(lesson, wordObj) {
    const allVocab = LESSONS.flatMap((l) => l.vocab);
    const sameLessonOthers = lesson.vocab.filter((v) => v.term !== wordObj.term);
    const fallbackOthers = allVocab.filter((v) => v.term !== wordObj.term);

    const ipaPool = shuffleArray(sameLessonOthers.concat(fallbackOthers))
      .map((v) => v.ipa)
      .filter((ipa) => ipa && ipa !== wordObj.ipa);
    const uniqueIpas = [];
    for (const ipa of ipaPool) {
      if (!uniqueIpas.includes(ipa)) uniqueIpas.push(ipa);
      if (uniqueIpas.length === 3) break;
    }
    const ipaOpts = shuffleArray([wordObj.ipa || "/—/", ...uniqueIpas]);

    const meaningPool = shuffleArray(sameLessonOthers.concat(fallbackOthers))
      .map((v) => v.meaning)
      .filter((m) => m && m !== wordObj.meaning);
    const uniqueMeanings = [];
    for (const m of meaningPool) {
      if (!uniqueMeanings.includes(m)) uniqueMeanings.push(m);
      if (uniqueMeanings.length === 3) break;
    }
    const meaningOpts = shuffleArray([wordObj.meaning, ...uniqueMeanings]);

    return { ipaOpts, meaningOpts };
  }

  function getOrInitWordState(lesson, wordObj) {
    const key = `${lesson.id}::${wordObj.term}`;
    if (!vqWordState[key]) {
      const { ipaOpts, meaningOpts } = buildVqOptions(lesson, wordObj);
      vqWordState[key] = {
        step: 1,
        selIpa: null,
        selMeaning: null,
        ipaOpts,
        meaningOpts,
        step1Error: "",
        spellValue: "",
        spellError: ""
      };
    }
    return vqWordState[key];
  }

  function isSpellingMatch(input, targetTerm) {
    const clean = (s) =>
      String(s || "")
        .toLowerCase()
        .replace(/[’'`]/g, "'")
        .replace(/\s+/g, " ")
        .trim();
    const got = clean(input);
    if (!got) return false;
    const exact = clean(targetTerm);
    if (got === exact) return true;
    const parts = exact
      .split("=")
      .map((p) => clean(p.replace(/\(.*?\)/g, "")))
      .filter(Boolean);
    if (parts.some((p) => p === got)) return true;
    if (parts.some((p) => p.replace(/^to\s+/, "") === got.replace(/^to\s+/, ""))) return true;
    if (parts.some((p) => p.replace(/^'/, "") === got.replace(/^'/, ""))) return true;
    return false;
  }

  function renderVocabQuizView() {
    if (!progress.vocabQuiz) progress.vocabQuiz = defaultVocabQuiz();
    let lessonId = progress.vocabQuiz.activeLessonId || 1;
    if (!isVqLessonUnlocked(lessonId)) {
      lessonId = getHighestUnlockedVqLesson();
      progress.vocabQuiz.activeLessonId = lessonId;
      saveProgress();
    }

    const lesson = LESSONS.find((l) => l.id === lessonId) || LESSONS[0];
    const totalWords = lesson.vocab.length;
    const passedSet = getVqPassedSet(lesson.id);
    const passedCount = passedSet.size;
    const remainingCount = Math.max(0, totalWords - passedCount);
    const lessonPct = totalWords ? Math.round((passedCount / totalWords) * 100) : 0;
    const lessonDone = isVqLessonComplete(lesson.id);

    if (breadcrumbEl) {
      breadcrumbEl.textContent = `Dò từ vựng (6 từ/ngày) — Lesson ${lesson.number}: ${lesson.title}`;
    }

    const session = lessonDone ? null : ensureDailyVqBatch(lesson.id, false);
    const batch = session ? session.batch : [];
    const passedTodaySet = new Set(session ? session.passedToday : []);
    const batchDone = !lessonDone && batch.length > 0 && batch.every((t) => passedTodaySet.has(t));

    if (!lessonDone && !batchDone && batch.length) {
      if (vqCurrentIdx >= batch.length || passedTodaySet.has(batch[vqCurrentIdx])) {
        const firstPending = batch.findIndex((t) => !passedTodaySet.has(t));
        vqCurrentIdx = firstPending >= 0 ? firstPending : 0;
      }
    }

    const daysLeft = Math.ceil(remainingCount / DAILY_VQ_QUOTA);

    let quizBodyHtml = "";
    if (lessonDone) {
      const hasNext = lesson.id < LESSONS.length;
      quizBodyHtml = `
        <div class="lesson-unlock-banner" style="margin-bottom:0;">
          <div>
            <h3>🏆 Tuyệt vời! Bạn đã dò hết ${totalWords}/${totalWords} từ của Lesson ${lesson.number}!</h3>
            <p>${
              hasNext
                ? `Lesson ${lesson.number + 1} đã được mở khóa trong mục Dò từ vựng. Hãy tiếp tục chinh phục bài mới!`
                : `Bạn đã dò thuộc toàn bộ từ vựng của cả 8 Lesson Tiếng Anh Hàng Hải!`
            }</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${
              hasNext
                ? `<button class="btn-primary" type="button" id="vq-next-lesson-btn">Sang dò Lesson ${lesson.number + 1} →</button>`
                : ""
            }
            <button class="btn-ghost btn-sm" type="button" id="vq-reset-lesson-btn">↺ Dò lại Lesson ${lesson.number}</button>
          </div>
        </div>
      `;
    } else if (batchDone) {
      quizBodyHtml = `
        <div class="vq-question-card" style="text-align:center;padding:28px 20px;">
          <div style="font-size:42px;margin-bottom:8px;">🎉</div>
          <h3 style="font-size:19px;color:var(--text-primary);margin-bottom:6px;">
            Hoàn thành mục tiêu ${batch.length}/${batch.length} từ hôm nay (${getTodayKey()})!
          </h3>
          <p style="font-size:14px;color:var(--text-secondary);max-width:540px;margin:0 auto 18px;">
            Bạn đã dò thuộc <strong>${passedCount}/${totalWords} từ</strong> của Lesson ${lesson.number}.
            Còn lại <strong>${remainingCount} từ</strong> (khoảng ${daysLeft} đợt nữa sẽ hoàn thành 100% để mở khóa Lesson ${Math.min(LESSONS.length, lesson.number + 1)}).
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn-primary" type="button" id="vq-extra-batch-btn">⚡ Dò thêm 6 từ nữa ngay hôm nay</button>
            <button class="btn-ghost" type="button" id="vq-goto-notes-btn">📝 Xem Sổ từ vựng của tôi</button>
          </div>
        </div>
      `;
    } else if (batch.length) {
      const currentTerm = batch[vqCurrentIdx];
      const wordObj = lesson.vocab.find((v) => v.term === currentTerm) || lesson.vocab[0];
      const ws = getOrInitWordState(lesson, wordObj);
      const isPassedCurrent = passedTodaySet.has(wordObj.term);
      const savedNow = isTermSaved(lesson.id, wordObj.term);

      quizBodyHtml = `
        <div class="vq-question-card">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <strong style="color:var(--text-primary);font-size:14px;">📅 Đợt dò hôm nay (${passedTodaySet.size}/${batch.length} từ đã đạt)</strong>
            <button class="btn-ghost btn-sm pin-btn ${savedNow ? "is-pinned" : ""}" type="button" id="vq-pin-word-btn">
              ${savedNow ? "📌 Đã lưu sổ" : "📌 Lưu sổ"}
            </button>
          </div>

          <div class="vq-word-dots">
            ${batch
              .map((t, idx) => {
                const isDone = passedTodaySet.has(t);
                const isCur = idx === vqCurrentIdx;
                return `<button class="vq-dot ${isDone ? "passed" : ""} ${isCur ? "current" : ""}" type="button" data-vq-dot="${idx}" title="Từ ${idx + 1}/${batch.length}">
                  ${isDone ? "✓" : idx + 1}
                </button>`;
              })
              .join("")}
          </div>

          ${
            ws.step === 1
              ? `
            <div style="background:var(--accent-soft);border:1px solid var(--border-color);border-radius:14px;padding:18px;margin-bottom:16px;text-align:center;">
              <div style="font-size:11.5px;font-weight:800;color:var(--accent);text-transform:uppercase;letter-spacing:0.06em;">
                BƯỚC 1/2 • KIỂM TRA PHIÊN ÂM IPA &amp; NGHĨA TIẾNG VIỆT
              </div>
              <div style="font-size:24px;font-weight:800;color:var(--text-primary);margin:8px 0;">
                ${escapeHtml(wordObj.term)}
              </div>
              <button class="btn-primary btn-sm" type="button" id="vq-speak-btn">🔊 Nghe phát âm</button>
            </div>

            <div class="vq-section-box">
              <div class="vq-section-title">
                <span>1. Chọn phiên âm IPA đúng của từ trên:</span>
                <span style="font-size:11.5px;color:var(--text-muted)">IPA</span>
              </div>
              <div class="vq-choices-grid">
                ${ws.ipaOpts
                  .map(
                    (ipa, i) => `
                  <button class="vq-choice-btn ipa-choice ${ws.selIpa === ipa ? "selected" : ""}" type="button" data-pick-ipa="${i}">
                    ${escapeHtml(ipa)}
                  </button>
                `
                  )
                  .join("")}
              </div>
            </div>

            <div class="vq-section-box">
              <div class="vq-section-title">
                <span>2. Chọn nghĩa tiếng Việt đúng:</span>
                <span style="font-size:11.5px;color:var(--text-muted)">Nghĩa</span>
              </div>
              <div class="vq-choices-grid">
                ${ws.meaningOpts
                  .map(
                    (m, i) => `
                  <button class="vq-choice-btn ${ws.selMeaning === m ? "selected" : ""}" type="button" data-pick-meaning="${i}">
                    ${escapeHtml(m)}
                  </button>
                `
                  )
                  .join("")}
              </div>
            </div>

            ${ws.step1Error ? `<div style="color:var(--rose-600, #e11d48);font-size:13.5px;font-weight:700;margin-bottom:12px;">❌ ${escapeHtml(ws.step1Error)}</div>` : ""}

            <button class="btn-primary" type="button" id="vq-check-step1-btn" style="width:100%;">
              ✓ Kiểm tra IPA &amp; Nghĩa → Sang Bước 2 (Gõ từ vựng)
            </button>
          `
              : `
            <div style="background:rgba(16, 185, 129, 0.12);border:1px solid rgba(16, 185, 129, 0.38);border-radius:14px;padding:18px;margin-bottom:16px;text-align:center;">
              <div style="font-size:11.5px;font-weight:800;color:var(--emerald-600, #059669);text-transform:uppercase;letter-spacing:0.06em;">
                BƯỚC 2/2 • GÕ LẠI TỪ VỰNG TIẾNG ANH (ĐÃ ẨN TỪ GỐC)
              </div>
              <div style="font-size:19px;font-weight:800;color:var(--text-primary);margin:8px 0 4px;">
                ${escapeHtml(wordObj.meaning)}
              </div>
              ${wordObj.ipa ? `<div class="vocab-ipa" style="margin-bottom:10px;">${escapeHtml(wordObj.ipa)}</div>` : ""}
              <div>
                <button class="btn-primary btn-sm" type="button" id="vq-speak-btn">🔊 Nghe lại phát âm</button>
              </div>
            </div>

            <div class="vq-section-box">
              <div class="vq-section-title">
                <span>3. Gõ chính xác từ / cụm từ tiếng Anh tương ứng:</span>
                <span style="font-size:11.5px;color:var(--text-muted)">Gợi ý: ${escapeHtml(wordObj.term.charAt(0))}... (${wordObj.term.length} ký tự)</span>
              </div>
              <input
                type="text"
                class="vq-spell-input ${ws.spellError ? "is-wrong" : ""}"
                id="vq-spell-input"
                value="${escapeHtml(ws.spellValue || "")}"
                placeholder="Gõ từ tiếng Anh tại đây..."
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
              />
              ${ws.spellError ? `<div style="color:var(--rose-600, #e11d48);font-size:13px;font-weight:700;margin-top:8px;">❌ ${escapeHtml(ws.spellError)}</div>` : ""}
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn-success" type="button" id="vq-check-step2-btn" style="flex:1;">
                ✓ Xác nhận từ vựng ${isPassedCurrent ? "(Đã đạt)" : ""}
              </button>
              <button class="btn-ghost btn-sm" type="button" id="vq-show-spell-hint-btn">👁 Xem đáp án</button>
            </div>
          `
          }
        </div>
      `;
    }

    mainContent.innerHTML = `
      <div class="panel">
        <div class="panel-title">🎯 Dò từ vựng, Phiên âm IPA &amp; Nghĩa (6 từ ngẫu nhiên / ngày)</div>
        <div class="panel-sub">
          Mục kiểm tra độc lập cho từng Lesson. Mỗi ngày hệ thống bốc ngẫu nhiên <strong>6 từ chưa thuộc</strong> — kiểm tra đủ <strong>IPA + Nghĩa + Gõ chính tả</strong> (+10 XP/từ). Khi dò hết 100% từ của Lesson hiện tại sẽ mở khóa Lesson tiếp theo!
        </div>

        <div class="vq-lesson-strip">
          ${LESSONS.map((l) => {
            const unlocked = isVqLessonUnlocked(l.id);
            const done = isVqLessonComplete(l.id);
            const cnt = getVqPassedSet(l.id).size;
            const tot = l.vocab.length;
            const active = l.id === lesson.id;
            return `
              <button class="vq-lesson-pill ${active ? "active" : ""} ${done ? "done" : ""} ${!unlocked ? "locked" : ""}" type="button" data-vq-lesson="${l.id}">
                <span>${!unlocked ? "🔒" : done ? "✅" : l.icon}</span>
                <span>L${l.number} (${cnt}/${tot})</span>
              </button>
            `;
          }).join("")}
        </div>

        <div class="vq-progress-card">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
            <div>
              <div style="font-size:12px;color:#93c5fd;font-weight:700;">LESSON ${lesson.number} • ${escapeHtml(lesson.titleVi.toUpperCase())}</div>
              <h2 style="font-size:19px;font-weight:800;margin-top:2px;">${lesson.icon} ${escapeHtml(lesson.title)}</h2>
            </div>
            <div style="font-size:22px;font-weight:800;color:#38bdf8;">${lessonPct}%</div>
          </div>
          <div class="progress-bar-track" style="margin-top:12px;height:9px;">
            <div class="progress-bar-fill" style="width:${lessonPct}%"></div>
          </div>
          <div class="vq-progress-meta">
            <span class="vq-stat-chip">✅ Đã dò thuộc: ${passedCount}/${totalWords} từ</span>
            <span class="vq-stat-chip">⏳ Còn lại: ${remainingCount} từ</span>
            <span class="vq-stat-chip">📅 Chỉ tiêu: 6 từ ngẫu nhiên / ngày</span>
          </div>
        </div>

        ${quizBodyHtml}
      </div>
    `;

    mainContent.querySelectorAll("[data-vq-lesson]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openVocabQuiz(Number(btn.dataset.vqLesson));
      });
    });

    const nextLessonBtn = document.getElementById("vq-next-lesson-btn");
    if (nextLessonBtn) {
      nextLessonBtn.addEventListener("click", () => openVocabQuiz(lesson.id + 1));
    }

    const resetLessonBtn = document.getElementById("vq-reset-lesson-btn");
    if (resetLessonBtn) {
      resetLessonBtn.addEventListener("click", () => {
        if (window.confirm(`Bạn muốn xóa kết quả dò từ của Lesson ${lesson.number} để dò lại từ đầu?`)) {
          progress.vocabQuiz.passedByLesson[lesson.id] = [];
          delete progress.vocabQuiz.dailyByLesson[lesson.id];
          vqWordState = {};
          saveProgress();
          updateSidebarAndProgress();
          renderVocabQuizView();
        }
      });
    }

    const extraBatchBtn = document.getElementById("vq-extra-batch-btn");
    if (extraBatchBtn) {
      extraBatchBtn.addEventListener("click", () => {
        ensureDailyVqBatch(lesson.id, true);
        vqCurrentIdx = 0;
        renderVocabQuizView();
        showToast("⚡ Đã bốc thêm 6 từ ngẫu nhiên tiếp theo!");
      });
    }

    const gotoNotesBtn = document.getElementById("vq-goto-notes-btn");
    if (gotoNotesBtn) gotoNotesBtn.addEventListener("click", openMyVocab);

    if (!lessonDone && !batchDone && batch.length) {
      const currentTerm = batch[vqCurrentIdx];
      const wordObj = lesson.vocab.find((v) => v.term === currentTerm) || lesson.vocab[0];
      const ws = getOrInitWordState(lesson, wordObj);

      mainContent.querySelectorAll("[data-vq-dot]").forEach((dot) => {
        dot.addEventListener("click", () => {
          vqCurrentIdx = Number(dot.dataset.vqDot);
          renderVocabQuizView();
        });
      });

      const speakBtn = document.getElementById("vq-speak-btn");
      if (speakBtn) speakBtn.addEventListener("click", () => speakText(wordObj.term));

      const pinBtn = document.getElementById("vq-pin-word-btn");
      if (pinBtn) {
        pinBtn.addEventListener("click", () => {
          const added = toggleSavedNoteForLesson(lesson, wordObj, "Dò từ vựng (6 từ/ngày)");
          showToast(added ? `📌 Đã lưu "${wordObj.term}" vào Sổ từ vựng!` : `Đã gỡ "${wordObj.term}" khỏi Sổ từ vựng.`);
          renderVocabQuizView();
        });
      }

      if (ws.step === 1) {
        mainContent.querySelectorAll("[data-pick-ipa]").forEach((b) => {
          b.addEventListener("click", () => {
            ws.selIpa = ws.ipaOpts[Number(b.dataset.pickIpa)];
            ws.step1Error = "";
            renderVocabQuizView();
          });
        });
        mainContent.querySelectorAll("[data-pick-meaning]").forEach((b) => {
          b.addEventListener("click", () => {
            ws.selMeaning = ws.meaningOpts[Number(b.dataset.pickMeaning)];
            ws.step1Error = "";
            renderVocabQuizView();
          });
        });
        document.getElementById("vq-check-step1-btn").addEventListener("click", () => {
          if (!ws.selIpa || !ws.selMeaning) {
            ws.step1Error = "Vui lòng chọn cả Phiên âm IPA và Nghĩa tiếng Việt!";
            renderVocabQuizView();
            return;
          }
          const ipaOk = ws.selIpa === (wordObj.ipa || "/—/");
          const meaningOk = ws.selMeaning === wordObj.meaning;
          if (!ipaOk && !meaningOk) {
            ws.step1Error = "Cả Phiên âm IPA và Nghĩa tiếng Việt đều chưa đúng. Hãy thử lại!";
            renderVocabQuizView();
          } else if (!ipaOk) {
            ws.step1Error = "Nghĩa đúng rồi, nhưng Phiên âm IPA chưa chính xác. Chọn lại nhé!";
            renderVocabQuizView();
          } else if (!meaningOk) {
            ws.step1Error = "Phiên âm IPA đúng rồi, nhưng Nghĩa tiếng Việt chưa chính xác. Chọn lại nhé!";
            renderVocabQuizView();
          } else {
            ws.step = 2;
            ws.step1Error = "";
            renderVocabQuizView();
            const spellInp = document.getElementById("vq-spell-input");
            if (spellInp) spellInp.focus();
          }
        });
      } else {
        const spellInp = document.getElementById("vq-spell-input");
        const submitStep2 = () => {
          const val = spellInp ? spellInp.value : "";
          ws.spellValue = val;
          if (isSpellingMatch(val, wordObj.term)) {
            ws.spellError = "";
            if (!progress.vocabQuiz.passedByLesson[lesson.id].includes(wordObj.term)) {
              progress.vocabQuiz.passedByLesson[lesson.id].push(wordObj.term);
            }
            if (!session.passedToday.includes(wordObj.term)) {
              session.passedToday.push(wordObj.term);
            }
            delete vqWordState[`${lesson.id}::${wordObj.term}`];
            awardXp(10);

            if (isVqLessonComplete(lesson.id)) {
              launchConfetti();
              showToast(`🏆 Đã dò hết 100% từ vựng Lesson ${lesson.number} (+10 XP)!`);
            } else if (session.batch.every((t) => session.passedToday.includes(t))) {
              launchConfetti();
              showToast(`🎉 Hoàn thành đủ ${session.batch.length} từ mục tiêu hôm nay (+10 XP)!`);
            } else {
              showToast(`✅ Chính xác! "${wordObj.term}" đã đạt (+10 XP)!`);
            }
            renderVocabQuizView();
          } else {
            ws.spellError = "Chính tả chưa đúng, hãy nghe lại hoặc kiểm tra kỹ từng chữ cái nhé!";
            renderVocabQuizView();
            const inp2 = document.getElementById("vq-spell-input");
            if (inp2) inp2.focus();
          }
        };

        document.getElementById("vq-check-step2-btn").addEventListener("click", submitStep2);
        if (spellInp) {
          spellInp.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submitStep2();
            }
          });
        }
        document.getElementById("vq-show-spell-hint-btn").addEventListener("click", () => {
          showToast(`💡 Đáp án: ${wordObj.term}`);
        });
      }
    }
  }

  // ---------- Saved Notes, Reading Inline Highlighter & Translation Checker ----------
  function stripDiacritics(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  }

  function normalizeVi(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[.,!?;:()\[\]"'“”‘’/\\-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function isTermSaved(lessonId, term) {
    const key = String(term || "").toLowerCase().trim();
    return (progress.savedNotes || []).some(
      (n) => Number(n.lessonId) === Number(lessonId) && String(n.term || "").toLowerCase().trim() === key
    );
  }

  function isTermMissedNote(noteObj) {
    if (!noteObj) return false;
    if (noteObj.missedInReading) return true;
    const noteStr = String(noteObj.note || "").toLowerCase();
    const srcStr = String(noteObj.sourceText || "").toLowerCase();
    return noteStr.includes("chưa dịch") || srcStr.startsWith("text ");
  }

  function addSavedNote({ term, ipa, meaning, lessonId, lessonTitle, sourceText, note, missedInReading }) {
    if (!term) return false;
    if (!progress.savedNotes) progress.savedNotes = [];
    const lid = Number(lessonId) || 0;
    if (isTermSaved(lid, term)) {
      if (missedInReading) {
        const existing = progress.savedNotes.find(
          (n) => Number(n.lessonId) === lid && String(n.term || "").toLowerCase().trim() === term.toLowerCase().trim()
        );
        if (existing && !existing.missedInReading) {
          existing.missedInReading = true;
          saveProgress();
        }
      }
      return false;
    }
    const lessonObj = LESSONS.find((l) => l.id === lid);
    const resolvedTitle =
      lessonTitle || (lessonObj ? `Lesson ${lessonObj.number}: ${lessonObj.title}` : lid === 0 ? "Ghi chú & Đề thi" : "");

    progress.savedNotes.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      term: String(term).trim(),
      ipa: ipa || "",
      meaning: meaning || "",
      lessonId: lid,
      lessonTitle: resolvedTitle,
      sourceText: sourceText || "",
      note: note || "Đã lưu để ôn tập",
      missedInReading: !!missedInReading,
      addedAt: new Date().toLocaleDateString("vi-VN")
    });
    saveProgress();
    updateSidebarAndProgress();
    return true;
  }

  // Bridge-friendly flexible addWordToNotes (single declared param so extras-module passes object payload directly, while supporting positional args via rest/arguments)
  function addWordToNotes(item) {
    const arg2 = arguments[1];
    const arg3 = arguments[2];
    const arg4 = arguments[3];
    const arg5 = arguments[4];
    let payload;
    if (item && typeof item === "object") {
      const lid = item.lessonId != null ? Number(item.lessonId) : Number(arg2) || 0;
      payload = {
        term: item.term || item.word || "",
        ipa: item.ipa || "",
        meaning: item.meaning || item.meaningVi || item.vi || "",
        lessonId: lid,
        lessonTitle: item.lessonTitle || "",
        sourceText: item.sourceText || item.source || "Tìm kiếm / Sơ đồ / Thi thử",
        note: item.note || "Lưu vào Sổ từ vựng"
      };
    } else {
      payload = {
        term: String(item || ""),
        meaning: String(arg2 || ""),
        ipa: String(arg3 || ""),
        lessonId: Number(arg4) || 0,
        sourceText: "Tìm kiếm / Thi thử",
        note: String(arg5 || "Lưu vào Sổ từ vựng")
      };
    }
    if (!payload.term) return false;
    const added = addSavedNote(payload);
    touchStreak();
    return added;
  }

  function removeSavedNoteById(noteId) {
    progress.savedNotes = (progress.savedNotes || []).filter((n) => n.id !== noteId);
    saveProgress();
    updateSidebarAndProgress();
  }

  function toggleSavedNoteForLesson(lesson, v, sourceText) {
    const lid = lesson ? lesson.id : 0;
    const key = v.term.toLowerCase().trim();
    const existing = (progress.savedNotes || []).find(
      (n) => Number(n.lessonId) === Number(lid) && String(n.term || "").toLowerCase().trim() === key
    );
    if (existing) {
      removeSavedNoteById(existing.id);
      return false;
    }
    addSavedNote({
      term: v.term,
      ipa: v.ipa,
      meaning: v.meaning,
      lessonId: lid,
      lessonTitle: lesson ? `Lesson ${lesson.number}: ${lesson.title}` : "Đề Q4: Claims & Arbitration",
      sourceText: sourceText || "Từ vựng bài học",
      note: sourceText ? `Lưu từ ${sourceText}` : "Ghim từ danh sách từ vựng"
    });
    touchStreak();
    return true;
  }

  function buildTermSurfaceCandidates(rawTerm) {
    let base = String(rawTerm || "")
      .toLowerCase()
      .replace(/\(.*?\)/g, "")
      .replace(/=.*$/g, "")
      .replace(/\bsmt\/smb\b|\bsb\b|\bsomething\b|\bone's\b|\.\.\./g, "")
      .replace(/^to\s+be\s+/, "")
      .replace(/^to\s+/, "")
      .replace(/[’']/g, "'")
      .replace(/\s+/g, " ")
      .trim();

    if (!base || base.length < 3) return [];

    const stopSet = new Set(["the", "and", "for", "with", "have", "make", "take", "from", "into", "well"]);
    if (stopSet.has(base)) return [];

    const set = new Set([base]);
    if (base.startsWith("'")) {
      const noTick = base.slice(1);
      if (noTick.length >= 3) {
        set.add(noTick);
        set.add(noTick + "s");
        set.add(base + "s");
      }
    }
    if (base.includes("-")) {
      const spaced = base.replace(/-/g, " ");
      set.add(spaced);
      set.add(spaced + "s");
      if (spaced.startsWith("'")) {
        set.add(spaced.slice(1));
        set.add(spaced.slice(1) + "s");
      }
    }
    if (!base.includes(" ")) {
      if (base.endsWith("y") && base.length > 4) {
        set.add(base.slice(0, -1) + "ied");
        set.add(base.slice(0, -1) + "ies");
      } else if (base.endsWith("e") && base.length > 4) {
        set.add(base + "d");
        set.add(base + "s");
        set.add(base.slice(0, -1) + "ing");
      } else {
        set.add(base + "s");
        set.add(base + "es");
        set.add(base + "ed");
        set.add(base + "ing");
      }
    }
    return [...set].filter((c) => c.length >= 3);
  }

  function getLessonHighlighter(lesson) {
    if (lessonTermMatcherCache[lesson.id]) return lessonTermMatcherCache[lesson.id];
    const map = new Map();
    (lesson.vocab || []).forEach((v, vIdx) => {
      const cands = buildTermSurfaceCandidates(v.term);
      cands.forEach((cand) => {
        if (!map.has(cand)) {
          map.set(cand, vIdx);
        }
      });
    });

    const sortedKeys = [...map.keys()].sort((a, b) => b.length - a.length);
    if (!sortedKeys.length) {
      lessonTermMatcherCache[lesson.id] = null;
      return null;
    }

    const pattern = sortedKeys
      .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"))
      .join("|");
    const rx = new RegExp(`(^|[^a-zA-Z])(${pattern})(?=[^a-zA-Z]|$)`, "gi");
    lessonTermMatcherCache[lesson.id] = { rx, map };
    return lessonTermMatcherCache[lesson.id];
  }

  function renderHighlightedParagraph(paragraphText, lesson) {
    const raw = String(paragraphText || "");
    const normalizedForMatch = raw.replace(/[’]/g, "'");
    const matcher = getLessonHighlighter(lesson);
    if (!matcher) return escapeHtml(raw);

    const { rx, map } = matcher;
    rx.lastIndex = 0;
    let out = "";
    let lastIdx = 0;
    let m;

    while ((m = rx.exec(normalizedForMatch)) !== null) {
      const prefix = m[1] || "";
      const matchedNormalized = m[2] || "";
      const matchStart = m.index + prefix.length;
      const matchEnd = matchStart + matchedNormalized.length;

      out += escapeHtml(raw.slice(lastIdx, matchStart));
      const key = matchedNormalized.toLowerCase().replace(/\s+/g, " ");
      const vIdx = map.get(key);
      if (vIdx != null && lesson.vocab[vIdx]) {
        const vocabObj = lesson.vocab[vIdx];
        out += `<span class="inline-term-highlight" data-term="${escapeHtml(vocabObj.term)}" data-vidx="${vIdx}" tabindex="0" role="button" title="Nhấn để nghe phát âm &amp; xem nghĩa">${escapeHtml(raw.slice(matchStart, matchEnd))}</span>`;
      } else {
        out += escapeHtml(raw.slice(matchStart, matchEnd));
      }
      lastIdx = matchEnd;
    }

    out += escapeHtml(raw.slice(lastIdx));
    return out;
  }

  function openTermPopover(anchorEl, lesson, wordObj) {
    closeTermPopover();
    if (!wordObj) return;
    speakText(wordObj.term);

    const pop = document.createElement("div");
    pop.className = "term-popover";
    const renderPopInner = () => {
      const saved = isTermSaved(lesson.id, wordObj.term);
      pop.innerHTML = `
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-size:15px;font-weight:800;color:var(--text-primary);">${escapeHtml(wordObj.term)}</div>
            ${wordObj.ipa ? `<div class="vocab-ipa" style="margin-top:2px;">${escapeHtml(wordObj.ipa)}</div>` : ""}
          </div>
          <button type="button" class="icon-btn" data-pop-close="1" style="width:28px;height:28px;font-size:13px;" aria-label="Đóng">✕</button>
        </div>
        <div style="margin-top:8px;font-size:14px;font-weight:700;color:var(--accent);">
          🇻🇳 ${escapeHtml(wordObj.meaning)}
        </div>
        ${
          wordObj.example
            ? `<div style="margin-top:6px;font-size:12px;font-style:italic;color:var(--text-secondary);">"${escapeHtml(wordObj.example)}"</div>`
            : ""
        }
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-primary btn-sm" data-pop-speak="1">🔊 Nghe lại</button>
          <button type="button" class="btn-ghost btn-sm pin-btn ${saved ? "is-pinned" : ""}" data-pop-pin="1">
            ${saved ? "✓ Đã lưu sổ" : "+ 📌 Lưu sổ"}
          </button>
        </div>
      `;
      pop.querySelector("[data-pop-close]").addEventListener("click", closeTermPopover);
      pop.querySelector("[data-pop-speak]").addEventListener("click", () => speakText(wordObj.term));
      pop.querySelector("[data-pop-pin]").addEventListener("click", () => {
        const added = toggleSavedNoteForLesson(lesson, wordObj, "Đọc hiểu (Tra từ nhanh)");
        showToast(added ? `📌 Đã lưu "${wordObj.term}" vào Sổ từ vựng!` : `Đã gỡ "${wordObj.term}" khỏi Sổ từ vựng.`);
        renderPopInner();
      });
    };

    renderPopInner();
    document.body.appendChild(pop);
    activePopoverEl = pop;

    const rect = anchorEl.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    let left = rect.left + rect.width / 2 - popRect.width / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - popRect.width - 12));
    let top = rect.bottom + 8;
    if (top + popRect.height > window.innerHeight - 16) {
      top = Math.max(12, rect.top - popRect.height - 8);
    }
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
  }

  function extractTermsInText(lesson, textObj) {
    const rawText = (textObj.paragraphs || []).join(" ").toLowerCase();
    const cleanText = rawText.replace(/[’']/g, "'");
    const matched = [];

    (lesson.vocab || []).forEach((v) => {
      const candidates = buildTermSurfaceCandidates(v.term);
      if (!candidates.length) return;
      const found = candidates.some((cand) => {
        const escaped = cand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const rx = new RegExp(`(^|[^a-z])${escaped}([^a-z]|$)`, "i");
        return rx.test(cleanText);
      });
      if (found) matched.push(v);
    });

    return matched;
  }

  function isVietnameseMeaningCovered(userVi, meaningStr) {
    const uNorm = normalizeVi(userVi);
    const uPlain = stripDiacritics(uNorm);
    if (!uNorm) return false;

    const cleanedMeaning = String(meaningStr || "").replace(/\(.*?\)/g, " ");
    const variants = cleanedMeaning
      .split(/[,/;]/)
      .map((s) => normalizeVi(s))
      .filter((s) => s.length >= 2);

    const stopWords = new Set([
      "cua", "cho", "voi", "ve", "la", "cac", "mot", "duoc", "bi", "trong",
      "tren", "nhu", "khi", "va", "hay", "hoac", "de", "viec", "su", "tinh",
      "do", "ai", "gi", "nguoi", "tau"
    ]);

    return variants.some((variant) => {
      const vPlain = stripDiacritics(variant);
      if (uNorm.includes(variant) || uPlain.includes(vPlain)) return true;
      const words = vPlain.split(" ").filter((w) => w.length >= 2 && !stopWords.has(w));
      if (words.length >= 2) {
        const hitCount = words.filter((w) => uPlain.includes(w)).length;
        return hitCount >= Math.ceil(words.length * 0.7);
      }
      if (words.length === 1 && words[0].length >= 4) {
        return uPlain.includes(words[0]);
      }
      return false;
    });
  }

  // ---------- Speed Match Mini-Game Engine (Shared by Lesson Vocab & My Vocab) ----------
  function startSpeedMatchRound(pool, contextKey, mountEl, onWinCallback) {
    clearMatchGameTimer();

    const uniqueMap = new Map();
    (pool || []).forEach((item) => {
      const k = String(item.term || "").toLowerCase().trim();
      if (k && item.meaning && !uniqueMap.has(k)) {
        uniqueMap.set(k, item);
      }
    });
    const uniquePool = [...uniqueMap.values()];

    if (uniquePool.length < 2) {
      mountEl.innerHTML = `
        <div class="mini-game-board" style="text-align:center;padding:28px 18px;">
          <div style="font-size:34px;margin-bottom:8px;">⚡</div>
          <strong style="color:var(--text-primary);font-size:15px;">Cần ít nhất 2 từ vựng để chơi Ghép thẻ nhanh</strong>
          <p style="font-size:13.5px;color:var(--text-secondary);margin-top:6px;">Hãy đổi bộ lọc hoặc lưu thêm từ vào sổ để bắt đầu!</p>
        </div>
      `;
      return;
    }

    const picked = shuffleArray(uniquePool).slice(0, Math.min(6, uniquePool.length));
    const tiles = [];
    picked.forEach((item, idx) => {
      tiles.push({
        id: `en-${idx}`,
        pairId: idx,
        type: "en",
        text: item.term,
        sub: item.ipa || "🇬🇧 Thuật ngữ",
        term: item.term,
        matched: false
      });
      tiles.push({
        id: `vi-${idx}`,
        pairId: idx,
        type: "vi",
        text: item.meaning,
        sub: "🇻🇳 Nghĩa",
        term: item.term,
        matched: false
      });
    });

    matchGame = {
      contextKey,
      tiles: shuffleArray(tiles),
      selectedId: null,
      matchedPairs: 0,
      totalPairs: picked.length,
      combo: 0,
      maxCombo: 0,
      attempts: 0,
      elapsedSec: 0,
      timerId: null,
      locked: false,
      completed: false
    };

    const formatClock = (sec) => {
      const m = String(Math.floor(sec / 60)).padStart(2, "0");
      const s = String(sec % 60).padStart(2, "0");
      return `${m}:${s}`;
    };

    mountEl.innerHTML = `
      <div class="mini-game-board">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div>
            <strong style="font-size:15px;color:var(--text-primary);">⚡ Ghép thẻ nhanh (Speed Match — ${picked.length} cặp từ)</strong>
            <div style="font-size:12.5px;color:var(--text-secondary);">Chọn 1 thẻ Tiếng Anh và 1 thẻ Nghĩa Tiếng Việt tương ứng để nối cặp!</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="vq-stat-chip" style="background:var(--bg-card);color:var(--text-primary);border-color:var(--border-color);">⏱ <strong id="match-timer-val">00:00</strong></span>
            <span class="vq-stat-chip" style="background:var(--bg-card);color:var(--gold-500, #d97706);border-color:var(--border-color);">🔥 Combo: <strong id="match-combo-val">x0</strong></span>
            <span class="vq-stat-chip" style="background:var(--bg-card);color:var(--emerald-600, #059669);border-color:var(--border-color);">✓ <strong id="match-pairs-val">0/${picked.length}</strong></span>
            <button type="button" class="btn-ghost btn-sm" id="match-restart-btn">🔄 Ván mới</button>
          </div>
        </div>

        <div id="match-victory-slot"></div>

        <div class="match-grid" id="match-tiles-grid">
          ${matchGame.tiles
            .map(
              (t) => `
            <button type="button" class="match-tile" data-tile-id="${t.id}">
              <span style="font-size:10.5px;font-weight:700;color:var(--text-muted);font-family:'JetBrains Mono',monospace;">${escapeHtml(t.sub)}</span>
              <span>${escapeHtml(t.text)}</span>
            </button>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    matchGame.timerId = setInterval(() => {
      if (matchGame.completed) return;
      matchGame.elapsedSec++;
      const timerEl = document.getElementById("match-timer-val");
      if (!timerEl) {
        clearMatchGameTimer();
        return;
      }
      timerEl.textContent = formatClock(matchGame.elapsedSec);
    }, 1000);

    const restartBtn = document.getElementById("match-restart-btn");
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        startSpeedMatchRound(pool, contextKey, mountEl, onWinCallback);
      });
    }

    const gridEl = document.getElementById("match-tiles-grid");
    const comboEl = document.getElementById("match-combo-val");
    const pairsEl = document.getElementById("match-pairs-val");
    const victorySlot = document.getElementById("match-victory-slot");

    gridEl.querySelectorAll(".match-tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (matchGame.locked || matchGame.completed) return;
        const tileId = btn.dataset.tileId;
        const clicked = matchGame.tiles.find((t) => t.id === tileId);
        if (!clicked || clicked.matched) return;

        if (clicked.type === "en") {
          speakText(clicked.term);
        }

        if (matchGame.selectedId === clicked.id) {
          matchGame.selectedId = null;
          btn.classList.remove("selected");
          return;
        }

        if (!matchGame.selectedId) {
          matchGame.selectedId = clicked.id;
          btn.classList.add("selected");
          return;
        }

        const first = matchGame.tiles.find((t) => t.id === matchGame.selectedId);
        const firstBtn = gridEl.querySelector(`[data-tile-id="${matchGame.selectedId}"]`);
        if (!first || !firstBtn) {
          matchGame.selectedId = clicked.id;
          btn.classList.add("selected");
          return;
        }

        // Same language side -> switch selection smoothly
        if (first.type === clicked.type) {
          firstBtn.classList.remove("selected");
          matchGame.selectedId = clicked.id;
          btn.classList.add("selected");
          return;
        }

        matchGame.attempts++;
        if (first.pairId === clicked.pairId) {
          first.matched = true;
          clicked.matched = true;
          matchGame.selectedId = null;
          matchGame.matchedPairs++;
          matchGame.combo++;
          if (matchGame.combo > matchGame.maxCombo) matchGame.maxCombo = matchGame.combo;

          firstBtn.classList.remove("selected");
          btn.classList.remove("selected");
          firstBtn.classList.add("matched");
          btn.classList.add("matched");

          if (comboEl) comboEl.textContent = `x${matchGame.combo}`;
          if (pairsEl) pairsEl.textContent = `${matchGame.matchedPairs}/${matchGame.totalPairs}`;

          if (matchGame.matchedPairs >= matchGame.totalPairs) {
            matchGame.completed = true;
            clearMatchGameTimer();
            launchConfetti();
            const accuracy = matchGame.attempts
              ? Math.round((matchGame.totalPairs / matchGame.attempts) * 100)
              : 100;
            const bonusXp = 20 + Math.min(15, matchGame.maxCombo * 2);
            awardXp(bonusXp);
            if (onWinCallback) onWinCallback(matchGame, bonusXp);

            if (victorySlot) {
              victorySlot.innerHTML = `
                <div class="lesson-unlock-banner" style="margin:14px 0 4px;">
                  <div>
                    <h3>🏆 Xuất sắc! Đã ghép đúng ${matchGame.totalPairs}/${matchGame.totalPairs} cặp trong ${formatClock(matchGame.elapsedSec)}!</h3>
                    <p>Độ chính xác: <strong>${accuracy}%</strong> • Combo cao nhất: <strong>x${matchGame.maxCombo}</strong> • Phần thưởng: <strong>+${bonusXp} XP</strong></p>
                  </div>
                  <button type="button" class="btn-primary btn-sm" id="match-play-again-btn">⚡ Chơi tiếp 6 từ mới</button>
                </div>
              `;
              const againBtn = document.getElementById("match-play-again-btn");
              if (againBtn) {
                againBtn.addEventListener("click", () => {
                  startSpeedMatchRound(pool, contextKey, mountEl, onWinCallback);
                });
              }
            }
          }
        } else {
          matchGame.locked = true;
          matchGame.combo = 0;
          if (comboEl) comboEl.textContent = "x0";
          btn.classList.add("selected", "wrong");
          firstBtn.classList.add("wrong");
          setTimeout(() => {
            firstBtn.classList.remove("selected", "wrong");
            btn.classList.remove("selected", "wrong");
            matchGame.selectedId = null;
            matchGame.locked = false;
          }, 460);
        }
      });
    });
  }

  // ---------- View 1: Dashboard ----------
  function renderDashboard() {
    if (breadcrumbEl) {
      breadcrumbEl.textContent = "Bảng điều khiển — Lộ trình 8 Chủ đề Hàng Hải";
    }
    const totalSkills = LESSONS.length * SKILLS.length;
    const doneSkills = LESSONS.reduce((sum, l) => sum + getLessonDoneCount(l.id), 0);
    const overallPct = totalSkills ? Math.round((doneSkills / totalSkills) * 100) : 0;

    const lessonVocabTotal = LESSONS.reduce((s, l) => s + l.vocab.length, 0);
    const totalCurriculumVocab = lessonVocabTotal + CLAIMS_VOCAB.length;
    const masteredVqWords = getTotalMasteredVqWords();
    const examDoneCount = EXAM_SETS.filter((s) => !!progress.examDone[s.id]).length;
    const savedNotesCount = (progress.savedNotes || []).length;
    const streakVal = getEffectiveStreak();
    const isFreeMode = progress.studyMode === "free";

    const nextLesson =
      LESSONS.find((l) => isLessonUnlocked(l.id) && !isLessonCompleted(l.id)) || LESSONS[0];

    const bestMock = progress.mockExamBest;
    const mockBestPill =
      bestMock && bestMock.total > 0
        ? `<div class="hero-stat-pill">🏆 Kỷ lục Thi thử: ${bestMock.score}/${bestMock.total} (${Math.round((bestMock.score / bestMock.total) * 100)}%)</div>`
        : "";

    mainContent.innerHTML = `
      <section class="hero-card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="xp-pill">⚡ ${progress.xp || 0} XP</span>
            <span class="hero-stat-pill" style="padding:5px 12px;font-size:12.5px;">🔥 Chuỗi ${streakVal} ngày</span>
            <span class="hero-stat-pill" style="padding:5px 12px;font-size:12.5px;">🧭 Hoàn thành ${overallPct}%</span>
          </div>
          <button type="button" class="mode-switch-pill" id="toggle-study-mode-btn" title="Chuyển đổi giữa Lộ trình mở khóa tuần tự và Ôn tập tự do">
            ${isFreeMode ? "🔓 Chế độ Ôn tập tự do (Mở cả 8 bài)" : "🔒 Lộ trình Mở khóa tuần tự (Chuẩn)"}
          </button>
        </div>

        <h1>⚓ Maritime English Pro — 8 Chủ Đề Hàng Hải NTU</h1>
        <p>
          Làm chủ trọn bộ <strong>${totalCurriculumVocab}+ Thuật ngữ IPA</strong>, <strong>Đọc hiểu &amp; Tự dịch thông minh</strong>,
          <strong>Nghe điền từ</strong>, <strong>Đóng vai Hội thoại</strong>, <strong>Viết</strong>, <strong>Vấn đáp</strong> và
          <strong>Sơ đồ &amp; Chứng từ tàu biển</strong>. Hoàn thành đủ 6 kỹ năng cốt lõi của từng Lesson để mở khóa bài tiếp theo!
        </p>

        <div class="hero-stats">
          <div class="hero-stat-pill">📘 ${LESSONS.filter((l) => isLessonCompleted(l.id)).length}/${LESSONS.length} Lesson hoàn tất</div>
          <div class="hero-stat-pill">📚 ${totalCurriculumVocab}+ Từ vựng &amp; IPA</div>
          <div class="hero-stat-pill">📐 8 Sơ đồ &amp; Chứng từ</div>
          ${mockBestPill}
        </div>

        <div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <button type="button" class="btn-primary" id="hero-continue-btn">▶ Tiếp tục Lesson ${nextLesson.number}: ${escapeHtml(nextLesson.title)}</button>
          <button type="button" class="btn-success" id="hero-mock-exam-btn">🏆 Thi thử Tổng hợp</button>
          <button type="button" class="btn-ghost" id="hero-exam-btn" style="background:rgba(255,255,255,0.14);color:#ffffff;border-color:rgba(255,255,255,0.28)">🎧 Đề Nghe Q4</button>
          <button type="button" class="btn-ghost" id="hero-vq-btn" style="background:rgba(255,255,255,0.14);color:#ffffff;border-color:rgba(255,255,255,0.28)">🎯 Dò 6 từ/ngày</button>
        </div>

        <div style="margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.14);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <span style="font-size:12px;color:#cbd5e1;">📲 Sao lưu hoặc chuyển tiến độ học giữa Máy tính &amp; Điện thoại:</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-ghost btn-sm" id="export-progress-btn" style="background:rgba(255,255,255,0.12);color:#ffffff;border-color:rgba(255,255,255,0.24)">⬇ Xuất tiến độ (.json)</button>
            <button type="button" class="btn-ghost btn-sm" id="import-progress-btn" style="background:rgba(255,255,255,0.12);color:#ffffff;border-color:rgba(255,255,255,0.24)">⬆ Nhập tiến độ (.json)</button>
            <input type="file" id="import-progress-input" accept=".json,application/json" style="display:none;" />
          </div>
        </div>
      </section>

      <section class="stats-bento-grid" aria-label="Thống kê học tập">
        <div class="stat-bento-card" data-bento-go="vocab-quiz">
          <div style="font-size:12px;font-weight:700;color:var(--text-muted);">🎯 TỪ VỰNG ĐÃ DÒ THUỘC</div>
          <div style="font-size:24px;font-weight:800;color:var(--accent);">${masteredVqWords}<span style="font-size:14px;color:var(--text-muted);font-weight:600;">/${lessonVocabTotal}</span></div>
          <div style="font-size:12px;color:var(--text-secondary);">Qua bài kiểm tra IPA + Nghĩa + Chính tả</div>
        </div>
        <div class="stat-bento-card" data-bento-go="resume-lesson">
          <div style="font-size:12px;font-weight:700;color:var(--text-muted);">⚓ KỸ NĂNG HOÀN THÀNH</div>
          <div style="font-size:24px;font-weight:800;color:var(--emerald-600, #059669);">${doneSkills}<span style="font-size:14px;color:var(--text-muted);font-weight:600;">/${totalSkills}</span></div>
          <div style="font-size:12px;color:var(--text-secondary);">Đạt ${overallPct}% trên 8 Chủ đề × 6 Kỹ năng</div>
        </div>
        <div class="stat-bento-card" data-bento-go="exam-listening">
          <div style="font-size:12px;font-weight:700;color:var(--text-muted);">🎧 ĐỀ NGHE Q4 ĐÃ LÀM</div>
          <div style="font-size:24px;font-weight:800;color:var(--gold-500, #d97706);">${examDoneCount}<span style="font-size:14px;color:var(--text-muted);font-weight:600;">/${EXAM_SETS.length}</span></div>
          <div style="font-size:12px;color:var(--text-secondary);">Đề thi Nghe điền từ &amp; Từ vựng Claims</div>
        </div>
        <div class="stat-bento-card" data-bento-go="my-vocab">
          <div style="font-size:12px;font-weight:700;color:var(--text-muted);">📝 SỔ TỪ VỰNG ĐANG LƯU</div>
          <div style="font-size:24px;font-weight:800;color:var(--text-primary);">${savedNotesCount}</div>
          <div style="font-size:12px;color:var(--text-secondary);">Từ chưa dịch &amp; thuật ngữ đã ghim</div>
        </div>
      </section>

      <div class="section-header">
        <h2>Lộ trình 8 Chủ đề Bài học</h2>
        <span style="font-size:13px;color:var(--text-muted)">
          ${isFreeMode ? "🔓 Đang bật Chế độ Ôn tập tự do — Có thể mở mọi bài" : "🔒 Hoàn thành 6/6 kỹ năng Lesson trước để mở Lesson kế tiếp"}
        </span>
      </div>

      <div class="lessons-grid">
        ${LESSONS.map((l) => {
          const unlocked = isLessonUnlocked(l.id);
          const seqUnlocked = isLessonSequentiallyUnlocked(l.id);
          const completed = isLessonCompleted(l.id);
          const st = progress.lessons[l.id] || {};
          const doneCnt = getLessonDoneCount(l.id);
          const lessonPct = Math.round((doneCnt / SKILLS.length) * 100);
          const badgeClass = !unlocked ? "locked" : completed ? "done" : "";
          const badgeText = !unlocked
            ? "🔒 Đang khóa"
            : completed
              ? "✅ Hoàn thành (6/6)"
              : isFreeMode && !seqUnlocked
                ? `🔓 Ôn tự do • ${doneCnt}/6`
                : `Lesson ${l.number} • ${doneCnt}/6`;

          return `
            <article class="lesson-card ${!unlocked ? "locked" : ""} ${completed ? "completed" : ""}" data-open-lesson="${l.id}">
              <div class="lesson-card-top">
                <span class="lesson-badge ${badgeClass}">${badgeText}</span>
                <span class="lesson-icon">${l.icon}</span>
              </div>
              <div>
                <h3>Lesson ${l.number}: ${escapeHtml(l.title)}</h3>
                <div class="lesson-card-vi">${escapeHtml(l.titleVi)}</div>
              </div>
              <p style="font-size:13px;color:var(--text-secondary)">${escapeHtml(l.summary)}</p>

              <div class="progress-bar-track" style="height:6px;background:var(--border-color);">
                <div class="progress-bar-fill" style="width:${lessonPct}%"></div>
              </div>

              ${
                !unlocked
                  ? `<div class="lock-notice">🔒 Hoàn thành <strong>Lesson ${l.number - 1}</strong> (6/6 kỹ năng) để mở khóa bài này.</div>`
                  : `<div class="lesson-skill-dots">
                      ${SKILLS.map(
                        (s) => `<span class="skill-chip ${st[s.key] ? "done" : ""}" data-jump-lesson="${l.id}" data-jump-skill="${s.key}" title="Mở phần ${escapeHtml(s.label)}">${st[s.key] ? "✓" : s.icon} ${s.label}</span>`
                      ).join("")}
                      <span class="skill-chip" data-jump-lesson="${l.id}" data-jump-skill="visual" title="Xem Sơ đồ &amp; Chứng từ tàu biển">📐 Sơ đồ</span>
                    </div>`
              }
            </article>
          `;
        }).join("")}
      </div>
    `;

    document.getElementById("hero-continue-btn").addEventListener("click", () => openLesson(nextLesson.id));
    document.getElementById("hero-mock-exam-btn").addEventListener("click", openMockExam);
    document.getElementById("hero-exam-btn").addEventListener("click", () => openExamListening());
    document.getElementById("hero-vq-btn").addEventListener("click", () => openVocabQuiz());

    document.getElementById("toggle-study-mode-btn").addEventListener("click", () => {
      progress.studyMode = progress.studyMode === "free" ? "sequential" : "free";
      saveProgress();
      updateSidebarAndProgress();
      renderDashboard();
      showToast(
        progress.studyMode === "free"
          ? "🔓 Đã bật Chế độ Ôn tập tự do — Toàn bộ 8 Lesson đã sẵn sàng để tra cứu & ôn thi!"
          : "🔒 Đã bật Lộ trình Mở khóa tuần tự (Chuẩn) — Học chắc từng bài từ Lesson 1 đến 8!"
      );
    });

    document.getElementById("export-progress-btn").addEventListener("click", exportProgressJson);
    const importBtn = document.getElementById("import-progress-btn");
    const importInp = document.getElementById("import-progress-input");
    importBtn.addEventListener("click", () => importInp.click());
    importInp.addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) importProgressJsonFile(f);
      importInp.value = "";
    });

    mainContent.querySelectorAll("[data-bento-go]").forEach((card) => {
      card.addEventListener("click", () => {
        const target = card.dataset.bentoGo;
        if (target === "vocab-quiz") openVocabQuiz();
        else if (target === "exam-listening") openExamListening();
        else if (target === "my-vocab") openMyVocab();
        else openLesson(nextLesson.id);
      });
    });

    mainContent.querySelectorAll("[data-jump-skill]").forEach((chip) => {
      chip.addEventListener("click", (e) => {
        e.stopPropagation();
        openLesson(Number(chip.dataset.jumpLesson), chip.dataset.jumpSkill);
      });
    });

    mainContent.querySelectorAll("[data-open-lesson]").forEach((card) => {
      card.addEventListener("click", () => openLesson(Number(card.dataset.openLesson)));
    });
  }

  // ---------- View 2: Lesson View (6 Core Skills + Bonus 7th Visual Tab) ----------
  function renderLessonView() {
    const lesson = LESSONS.find((l) => l.id === currentLessonId);
    if (!lesson) return;
    const st = progress.lessons[lesson.id] || {};
    const doneCnt = getLessonDoneCount(lesson.id);
    const completed = isLessonCompleted(lesson.id);

    if (breadcrumbEl) {
      breadcrumbEl.textContent = `Lesson ${lesson.number}: ${lesson.title} (${doneCnt}/6 kỹ năng)`;
    }

    const prevId = lesson.id > 1 ? lesson.id - 1 : null;
    const nextId = lesson.id < LESSONS.length ? lesson.id + 1 : null;
    const canPrev = prevId && isLessonUnlocked(prevId);
    const canNext = nextId && isLessonUnlocked(nextId);

    const unlockBannerHtml = completed
      ? `<div class="lesson-unlock-banner">
          <div>
            <h3>🎉 Chúc mừng! Bạn đã hoàn thành đủ 6/6 kỹ năng Lesson ${lesson.number}: ${escapeHtml(lesson.title)}</h3>
            <p>${
              lesson.id < LESSONS.length
                ? `Lesson ${lesson.id + 1} đã được mở khóa và tiến độ đã lưu tự động.`
                : `Bạn đã chinh phục trọn vẹn cả 8 chủ đề Tiếng Anh Hàng Hải!`
            }</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${
              lesson.id < LESSONS.length
                ? `<button class="btn-primary btn-sm" type="button" id="go-next-lesson-btn">Mở Lesson ${lesson.id + 1} →</button>`
                : `<button class="btn-primary btn-sm" type="button" id="go-mock-from-banner">🏆 Thi thử Tổng hợp →</button>`
            }
          </div>
        </div>`
      : "";

    mainContent.innerHTML = `
      ${unlockBannerHtml}
      <section class="lesson-header">
        <div class="lesson-switcher-bar">
          <button class="btn-ghost btn-sm" type="button" id="back-dashboard-btn">← Bảng điều khiển</button>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button class="btn-ghost btn-sm" type="button" id="prev-lesson-nav-btn" ${!canPrev ? "disabled style='opacity:0.45;cursor:not-allowed'" : ""}>◀ Bài trước</button>
            <select class="lesson-switcher-select lesson-quick-select" id="lesson-quick-select" aria-label="Chuyển nhanh bài học">
              ${LESSONS.map((l) => {
                const u = isLessonUnlocked(l.id);
                const c = isLessonCompleted(l.id);
                const cnt = getLessonDoneCount(l.id);
                const status = !u ? "🔒" : c ? "✅" : `(${cnt}/6)`;
                return `<option value="${l.id}" ${l.id === lesson.id ? "selected" : ""} ${!u ? "disabled" : ""}>Lesson ${l.number}: ${escapeHtml(l.title)} ${status}</option>`;
              }).join("")}
            </select>
            <button class="btn-ghost btn-sm" type="button" id="next-lesson-nav-btn" ${!canNext ? "disabled style='opacity:0.45;cursor:not-allowed'" : ""}>Bài tiếp ▶</button>
          </div>
        </div>

        <div class="lesson-header-top">
          <div>
            <span class="lesson-badge ${completed ? "done" : ""}">LESSON ${lesson.number} • ${doneCnt}/6 KỸ NĂNG CỐT LÕI</span>
            <h1>${lesson.icon} ${escapeHtml(lesson.title)}</h1>
            <p>${escapeHtml(lesson.titleVi)} — ${escapeHtml(lesson.summary)}</p>
          </div>
        </div>

        <div class="skill-tabs" role="tablist">
          ${LESSON_TABS.map((s) => {
            const isActive = currentSkill === s.key;
            const isDone = !s.bonus && !!st[s.key];
            return `
              <button class="skill-tab ${s.extraClass || ""} ${isActive ? "active" : ""} ${isDone ? "skill-done" : ""}" type="button" data-skill="${s.key}">
                <span>${s.icon}</span>
                <span>${s.label}</span>
                ${isDone ? `<span class="tab-check">✓</span>` : ""}
                ${s.bonus ? `<span style="font-size:10px;padding:1px 6px;border-radius:999px;background:var(--accent-soft);color:var(--accent);font-weight:800;">Trực quan</span>` : ""}
              </button>
            `;
          }).join("")}
        </div>
      </section>

      <div id="skill-panel-container"></div>
    `;

    document.getElementById("back-dashboard-btn").addEventListener("click", openDashboard);
    const prevBtn = document.getElementById("prev-lesson-nav-btn");
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (prevId && isLessonUnlocked(prevId)) openLesson(prevId, currentSkill);
      });
    }
    const nextNavBtn = document.getElementById("next-lesson-nav-btn");
    if (nextNavBtn) {
      nextNavBtn.addEventListener("click", () => {
        if (nextId && isLessonUnlocked(nextId)) openLesson(nextId, currentSkill);
      });
    }

    const quickSelect = document.getElementById("lesson-quick-select");
    if (quickSelect) {
      quickSelect.addEventListener("change", (e) => {
        const targetId = Number(e.target.value);
        if (isLessonUnlocked(targetId)) {
          openLesson(targetId, currentSkill);
        } else {
          quickSelect.value = String(lesson.id);
          showToast(`🔒 Hãy hoàn thành Lesson ${targetId - 1} trước để mở khóa Lesson ${targetId}!`);
        }
      });
    }

    const nextBannerBtn = document.getElementById("go-next-lesson-btn");
    if (nextBannerBtn) nextBannerBtn.addEventListener("click", () => openLesson(lesson.id + 1));
    const mockBannerBtn = document.getElementById("go-mock-from-banner");
    if (mockBannerBtn) mockBannerBtn.addEventListener("click", openMockExam);

    mainContent.querySelectorAll(".skill-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        cleanupTransientUi();
        currentSkill = tab.dataset.skill;
        renderLessonView();
      });
    });

    const container = document.getElementById("skill-panel-container");
    if (currentSkill === "vocab") renderVocabTab(lesson, container);
    else if (currentSkill === "reading") renderReadingTab(lesson, container);
    else if (currentSkill === "listening") renderListeningTab(lesson, container);
    else if (currentSkill === "speaking") renderSpeakingTab(lesson, container);
    else if (currentSkill === "writing") renderWritingTab(lesson, container);
    else if (currentSkill === "oral") renderOralTab(lesson, container);
    else if (currentSkill === "visual") renderVisualTab(lesson, container);
  }

  function renderVisualTab(lesson, container) {
    container.innerHTML = `<div id="lesson-visual-mount"></div>`;
    const mount = document.getElementById("lesson-visual-mount");
    if (
      window.ME_EXTRAS_MODULE &&
      typeof window.ME_EXTRAS_MODULE.renderLessonVisualPanel === "function"
    ) {
      try {
        window.ME_EXTRAS_MODULE.renderLessonVisualPanel(lesson.id, mount, window.ME_BRIDGE);
        touchStreak();
      } catch (err) {
        mount.innerHTML = `
          <div class="panel">
            <div class="panel-title">📐 Sơ đồ &amp; Chứng từ — Lesson ${lesson.number}: ${escapeHtml(lesson.title)}</div>
            <div class="panel-sub">Không thể hiển thị mô-đun trực quan (${escapeHtml(err && err.message ? err.message : "Lỗi tải dữ liệu")}).</div>
          </div>
        `;
      }
    } else {
      mount.innerHTML = `
        <div class="panel">
          <div class="panel-title">📐 Sơ đồ &amp; Chứng từ — Lesson ${lesson.number}: ${escapeHtml(lesson.title)}</div>
          <div class="panel-sub">Mô-đun Sơ đồ hàng hải &amp; Chứng từ tàu biển đang được khởi tạo. Vui lòng tải lại trang nếu chưa thấy nội dung.</div>
        </div>
      `;
    }
  }

  function renderSkillCompleteBar(lesson, skillKey, hintText) {
    const isDone = !!(progress.lessons[lesson.id] && progress.lessons[lesson.id][skillKey]);
    const idx = SKILLS.findIndex((s) => s.key === skillKey);
    const nextTab = LESSON_TABS[idx + 1];
    return `
      <div class="skill-complete-bar ${isDone ? "is-done" : ""}">
        <div>
          <strong>${isDone ? "✅ Bạn đã hoàn thành phần này" : "📌 Xác nhận hoàn thành kỹ năng"}</strong>
          <div style="font-size:12.5px;color:var(--text-secondary)">${escapeHtml(hintText)}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="${isDone ? "btn-ghost" : "btn-success"} btn-sm" type="button" id="toggle-skill-complete-btn">
            ${isDone ? "↺ Bỏ đánh dấu" : "✓ Đánh dấu hoàn thành (+25 XP)"}
          </button>
          ${
            nextTab
              ? `<button class="btn-primary btn-sm" type="button" id="goto-next-skill-btn">Sang ${nextTab.icon} ${nextTab.label} →</button>`
              : ""
          }
        </div>
      </div>
    `;
  }

  function wireSkillCompleteBar(lesson, skillKey) {
    const toggleBtn = document.getElementById("toggle-skill-complete-btn");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => toggleSkillDone(lesson.id, skillKey));
    }
    const nextSkillBtn = document.getElementById("goto-next-skill-btn");
    if (nextSkillBtn) {
      const idx = SKILLS.findIndex((s) => s.key === skillKey);
      const nextTab = LESSON_TABS[idx + 1];
      if (nextTab) {
        nextSkillBtn.addEventListener("click", () => {
          cleanupTransientUi();
          currentSkill = nextTab.key;
          renderLessonView();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      }
    }
  }

  // ---- Skill 1: Vocabulary (List + 3D Flashcard + Speed Match Mini-game) ----
  function getFilteredLessonVocab(lesson) {
    const lessonNotes = (progress.savedNotes || []).filter((n) => Number(n.lessonId) === lesson.id);
    const bookmarkedSet = new Set(lessonNotes.map((n) => String(n.term || "").toLowerCase().trim()));
    const missedSet = new Set(
      lessonNotes.filter((n) => isTermMissedNote(n)).map((n) => String(n.term || "").toLowerCase().trim())
    );

    const qRaw = vocabSearch.trim().toLowerCase();
    const qPlain = stripDiacritics(qRaw);

    const filtered = lesson.vocab.filter((v) => {
      const tKey = v.term.toLowerCase().trim();
      let matchCat = true;
      if (vocabFilter === "expression" || vocabFilter === "slide") {
        matchCat = v.category === vocabFilter;
      } else if (vocabFilter === "missed") {
        matchCat = missedSet.has(tKey);
      } else if (vocabFilter === "bookmarked") {
        matchCat = bookmarkedSet.has(tKey);
      }
      if (!matchCat) return false;
      if (!qRaw) return true;
      return (
        v.term.toLowerCase().includes(qRaw) ||
        (v.ipa || "").toLowerCase().includes(qRaw) ||
        v.meaning.toLowerCase().includes(qRaw) ||
        stripDiacritics(v.meaning).includes(qPlain)
      );
    });

    return { filtered, bookmarkedSet, missedSet };
  }

  function renderVocabTab(lesson, container) {
    clearMatchGameTimer();
    const { filtered, bookmarkedSet, missedSet } = getFilteredLessonVocab(lesson);

    if (flashcardIdx >= filtered.length) flashcardIdx = 0;

    const exprCount = lesson.vocab.filter((v) => v.category === "expression").length;
    const slideCount = lesson.vocab.filter((v) => v.category === "slide").length;
    const missedCount = lesson.vocab.filter((v) => missedSet.has(v.term.toLowerCase().trim())).length;
    const bookmarkedCount = lesson.vocab.filter((v) => bookmarkedSet.has(v.term.toLowerCase().trim())).length;

    let bodyHtml = "";
    if (vocabMode === "match") {
      bodyHtml = `<div id="vocab-speed-match-mount"></div>`;
    } else if (vocabMode === "flashcard") {
      if (!filtered.length) {
        bodyHtml = `<p style="text-align:center;color:var(--text-muted);padding:24px">Không tìm thấy từ vựng phù hợp bộ lọc hiện tại.</p>`;
      } else {
        const card = filtered[flashcardIdx];
        const isPinned = bookmarkedSet.has(card.term.toLowerCase().trim());
        bodyHtml = `
          <div class="flashcard-stage">
            <div class="flashcard ${flashcardFlipped ? "flipped" : ""}" id="vocab-flashcard">
              <div class="flashcard-inner">
                <div class="flashcard-front">
                  <div class="flashcard-label">THUẬT NGỮ HÀNG HẢI • THẺ ${flashcardIdx + 1}/${filtered.length}</div>
                  <div class="flashcard-main">${escapeHtml(card.term)}</div>
                  ${card.ipa ? `<div class="vocab-ipa" style="margin-bottom:8px;">${escapeHtml(card.ipa)}</div>` : ""}
                  <div class="flashcard-hint">👆 Nhấn thẻ hoặc phím [Space] để lật xem nghĩa tiếng Việt</div>
                </div>
                <div class="flashcard-back">
                  <div class="flashcard-label">NGHĨA TIẾNG VIỆT • THẺ ${flashcardIdx + 1}/${filtered.length}</div>
                  <div class="flashcard-main">${escapeHtml(card.meaning)}</div>
                  ${
                    card.example
                      ? `<div class="flashcard-hint">"${escapeHtml(card.example)}"</div>`
                      : `<div class="flashcard-hint">👆 Nhấn thẻ hoặc phím [Space] để lật về thuật ngữ tiếng Anh</div>`
                  }
                </div>
              </div>
            </div>
            <div class="flashcard-controls" style="flex-wrap:wrap;">
              <button class="btn-ghost btn-sm" type="button" id="fc-prev">← Trước</button>
              <button class="btn-primary btn-sm" type="button" id="fc-speak">🔊 Phát âm (S)</button>
              <button class="btn-ghost btn-sm pin-btn ${isPinned ? "is-pinned" : ""}" type="button" id="fc-pin">
                ${isPinned ? "📌 Đã lưu sổ" : "📌 Lưu sổ"}
              </button>
              <button class="btn-ghost btn-sm" type="button" id="fc-next">Tiếp →</button>
            </div>
            <div style="text-align:center;margin-top:8px;font-size:11.5px;color:var(--text-muted);">
              ⌨️ Phím tắt: <code>Space</code> Lật thẻ • <code>← / →</code> Chuyển thẻ • <code>S</code> Nghe phát âm
            </div>
          </div>
        `;
      }
    } else {
      bodyHtml = !filtered.length
        ? `<p style="text-align:center;color:var(--text-muted);padding:24px">Không có từ vựng nào trong mục lọc này.</p>`
        : `
        <div class="vocab-grid">
          ${filtered
            .map((v, i) => {
              const isPinned = bookmarkedSet.has(v.term.toLowerCase().trim());
              return `
                <div class="vocab-item">
                  <div class="vocab-item-head">
                    <div>
                      <div class="vocab-term">${escapeHtml(v.term)}</div>
                      ${v.ipa ? `<span class="vocab-ipa">${escapeHtml(v.ipa)}</span>` : ""}
                    </div>
                    <div style="display:flex;align-items:center;gap:5px;">
                      <span class="vocab-cat-tag ${v.category}">${v.category === "expression" ? "Cụm từ" : "Slide NTU"}</span>
                      <button class="icon-btn pin-btn ${isPinned ? "is-pinned" : ""}" type="button" data-pin-vocab="${i}" title="${isPinned ? "Gỡ khỏi Sổ từ vựng" : "Lưu vào Sổ từ vựng"}">📌</button>
                      <button class="icon-btn" type="button" data-speak-vocab="${i}" title="Nghe phát âm">🔊</button>
                    </div>
                  </div>
                  <div class="vocab-meaning">${escapeHtml(v.meaning)}</div>
                  ${v.example ? `<div class="vocab-example">"${escapeHtml(v.example)}"</div>` : ""}
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="panel">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:8px;">
          <div>
            <div class="panel-title">📚 Từ vựng &amp; Cụm từ chuyên ngành (${lesson.vocab.length} mục)</div>
            <div class="panel-sub" style="margin-bottom:8px;">Tổng hợp Expressions giáo trình &amp; Từ vựng IPA từ slide NTU. Thắng mini-game Ghép thẻ nhanh sẽ tự động hoàn thành phần Từ vựng!</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="${vocabMode === "list" ? "btn-primary" : "btn-ghost"} btn-sm" data-vmode="list">📋 Danh sách</button>
            <button type="button" class="${vocabMode === "flashcard" ? "btn-primary" : "btn-ghost"} btn-sm" data-vmode="flashcard">🃏 Flashcard 3D</button>
            <button type="button" class="${vocabMode === "match" ? "btn-primary" : "btn-ghost"} btn-sm" data-vmode="match">⚡ Ghép thẻ nhanh</button>
          </div>
        </div>

        <div class="vocab-toolbar">
          <div class="filter-pills">
            <button type="button" class="filter-pill ${vocabFilter === "all" ? "active" : ""}" data-vfilter="all">Tất cả (${lesson.vocab.length})</button>
            <button type="button" class="filter-pill ${vocabFilter === "expression" ? "active" : ""}" data-vfilter="expression">Cụm từ (${exprCount})</button>
            <button type="button" class="filter-pill ${vocabFilter === "slide" ? "active" : ""}" data-vfilter="slide">Slide NTU (${slideCount})</button>
            <button type="button" class="filter-pill ${vocabFilter === "missed" ? "active" : ""}" data-vfilter="missed">📝 Từ chưa dịch (${missedCount})</button>
            <button type="button" class="filter-pill ${vocabFilter === "bookmarked" ? "active" : ""}" data-vfilter="bookmarked">📌 Đã lưu sổ (${bookmarkedCount})</button>
          </div>
          ${
            vocabMode !== "match"
              ? `<input type="text" class="vocab-search" id="vocab-search-input" placeholder="Tìm tiếng Anh, IPA hoặc nghĩa Việt..." value="${escapeHtml(vocabSearch)}" />`
              : ""
          }
        </div>

        ${bodyHtml}
        ${renderSkillCompleteBar(lesson, "vocab", "Ôn tập danh sách, Flashcard hoặc vượt qua mini-game Ghép thẻ nhanh để hoàn thành phần Từ vựng.")}
      </div>
    `;

    container.querySelectorAll("[data-vmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        vocabMode = btn.dataset.vmode;
        flashcardFlipped = false;
        renderVocabTab(lesson, container);
      });
    });

    container.querySelectorAll("[data-vfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        vocabFilter = btn.dataset.vfilter;
        flashcardIdx = 0;
        flashcardFlipped = false;
        renderVocabTab(lesson, container);
      });
    });

    const searchInput = document.getElementById("vocab-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        vocabSearch = e.target.value;
        flashcardIdx = 0;
        renderVocabTab(lesson, container);
        const refreshed = document.getElementById("vocab-search-input");
        if (refreshed) {
          refreshed.focus();
          refreshed.setSelectionRange(vocabSearch.length, vocabSearch.length);
        }
      });
    }

    if (vocabMode === "match") {
      const mountEl = document.getElementById("vocab-speed-match-mount");
      const pool = filtered.length >= 4 ? filtered : lesson.vocab;
      startSpeedMatchRound(pool, `lesson-${lesson.id}`, mountEl, () => {
        markSkillDone(lesson.id, "vocab");
      });
    } else if (vocabMode === "flashcard" && filtered.length) {
      const fcEl = document.getElementById("vocab-flashcard");
      fcEl.addEventListener("click", () => {
        flashcardFlipped = !flashcardFlipped;
        fcEl.classList.toggle("flipped", flashcardFlipped);
      });
      document.getElementById("fc-prev").addEventListener("click", () => {
        flashcardIdx = (flashcardIdx - 1 + filtered.length) % filtered.length;
        flashcardFlipped = false;
        renderVocabTab(lesson, container);
      });
      document.getElementById("fc-next").addEventListener("click", () => {
        flashcardIdx = (flashcardIdx + 1) % filtered.length;
        flashcardFlipped = false;
        renderVocabTab(lesson, container);
      });
      document.getElementById("fc-speak").addEventListener("click", () => {
        speakText(filtered[flashcardIdx].term);
      });
      document.getElementById("fc-pin").addEventListener("click", () => {
        const card = filtered[flashcardIdx];
        const added = toggleSavedNoteForLesson(lesson, card, "Flashcard Từ vựng");
        showToast(added ? `📌 Đã lưu "${card.term}" vào Sổ từ vựng!` : `Đã gỡ "${card.term}" khỏi Sổ từ vựng.`);
        renderVocabTab(lesson, container);
      });
    } else {
      container.querySelectorAll("[data-speak-vocab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = filtered[Number(btn.dataset.speakVocab)];
          if (item) speakText(item.term);
        });
      });
      container.querySelectorAll("[data-pin-vocab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = filtered[Number(btn.dataset.pinVocab)];
          if (!item) return;
          const added = toggleSavedNoteForLesson(lesson, item, "Danh sách Từ vựng");
          showToast(added ? `📌 Đã lưu "${item.term}" vào Sổ từ vựng!` : `Đã gỡ "${item.term}" khỏi Sổ từ vựng.`);
          renderVocabTab(lesson, container);
        });
      });
    }

    wireSkillCompleteBar(lesson, "vocab");
  }

  // ---- Skill 2: Reading (Smart Inline Term Popover + Auto Take-Notes Translation + Quiz) ----
  function renderReadingTab(lesson, container) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-title">📖 Bài đọc hiểu (Reading Comprehension &amp; Smart Dictionary)</div>
        <div class="panel-sub">
          💡 <strong>Mẹo thông minh:</strong> Bấm trực tiếp vào bất kỳ <span class="inline-term-highlight">thuật ngữ gạch chân</span> nào trong bài đọc để nghe phát âm 🔊, xem IPA &amp; nghĩa tiếng Việt và lưu nhanh vào sổ!
        </div>

        ${lesson.reading
          .map(
            (r, idx) => `
          <div class="reading-block">
            <div class="reading-block-header">
              <h3>${escapeHtml(r.title)}</h3>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn-primary btn-sm" type="button" data-read-tts="${idx}">🔊 Nghe toàn bài</button>
                <button class="btn-ghost btn-sm" type="button" data-toggle-trans="${idx}">🇻🇳 Hiện/Ẩn bản tóm tắt mẫu</button>
              </div>
            </div>
            <div class="reading-paragraphs">
              ${r.paragraphs.map((p) => `<p>${renderHighlightedParagraph(p, lesson)}</p>`).join("")}
            </div>
            <div class="translation-box" id="reading-trans-${idx}">
              <strong>📖 Tóm tắt / Dịch nghĩa tham khảo:</strong> ${escapeHtml(r.translation)}
            </div>

            <div class="translate-practice-box">
              <div class="translate-practice-head">
                <strong>✍️ Tự dịch đoạn văn sang tiếng Việt</strong>
                <span style="font-size:12px;color:var(--text-muted)">Hệ thống tự chấm từ khóa &amp; Take Notes các từ bạn chưa dịch vào Sổ từ vựng</span>
              </div>
              <textarea
                class="writing-textarea"
                id="reading-user-trans-${idx}"
                placeholder="Nhập bản dịch tiếng Việt của bạn cho đoạn văn trên tại đây..."
              >${escapeHtml((progress.userTranslations && progress.userTranslations[`${lesson.id}-${idx}`]) || "")}</textarea>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <button class="btn-primary btn-sm" type="button" data-check-trans="${idx}">✓ Kiểm tra bản dịch &amp; Take Notes từ chưa dịch</button>
                <button class="btn-ghost btn-sm" type="button" data-compare-trans="${idx}">📖 Đối chiếu bản dịch mẫu</button>
                <button class="btn-ghost btn-sm" type="button" data-open-my-vocab-inline="1">📝 Xem Sổ từ vựng (${(progress.savedNotes || []).length})</button>
              </div>
              <div id="reading-trans-result-${idx}"></div>
            </div>
          </div>
        `
          )
          .join("")}

        <div style="margin-top:24px;">
          <div class="panel-title">📝 Kiểm tra Đọc hiểu (${lesson.readingQuiz.length} câu hỏi)</div>
          <div id="reading-quiz-list">
            ${lesson.readingQuiz
              .map(
                (q, qi) => `
              <div class="quiz-item" data-quiz-idx="${qi}">
                <div class="quiz-q">Câu ${qi + 1}: ${escapeHtml(q.q)}</div>
                <div class="quiz-options">
                  ${q.options
                    .map(
                      (opt, oi) => `
                    <label class="quiz-opt" data-qi="${qi}" data-oi="${oi}">
                      <input type="radio" name="rq-${qi}" value="${oi}" />
                      <span>${escapeHtml(opt)}</span>
                    </label>
                  `
                    )
                    .join("")}
                </div>
              </div>
            `
              )
              .join("")}
          </div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <button class="btn-primary" type="button" id="check-reading-quiz-btn">✓ Chấm điểm Đọc hiểu</button>
            <span id="reading-quiz-result" style="font-weight:700;font-size:14px;"></span>
          </div>
        </div>

        ${renderSkillCompleteBar(lesson, "reading", "Trả lời đúng từ 50% câu hỏi đọc hiểu trở lên sẽ tự động hoàn thành phần Đọc hiểu.")}
      </div>
    `;

    // Wire inline highlighted vocabulary terms -> TTS + Popover
    container.querySelectorAll(".inline-term-highlight").forEach((span) => {
      const openHandler = (e) => {
        e.stopPropagation();
        const vIdx = Number(span.dataset.vidx);
        const wordObj = lesson.vocab[vIdx];
        if (wordObj) openTermPopover(span, lesson, wordObj);
      };
      span.addEventListener("click", openHandler);
      span.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openHandler(e);
        }
      });
    });

    container.querySelectorAll("[data-read-tts]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = lesson.reading[Number(btn.dataset.readTts)];
        if (r) speakText(r.paragraphs.join(" "));
      });
    });

    const toggleTransBox = (idx) => {
      const box = document.getElementById(`reading-trans-${idx}`);
      if (box) {
        box.classList.toggle("open");
        if (box.classList.contains("open")) {
          box.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }
    };

    container.querySelectorAll("[data-toggle-trans]").forEach((btn) => {
      btn.addEventListener("click", () => toggleTransBox(btn.dataset.toggleTrans));
    });
    container.querySelectorAll("[data-compare-trans]").forEach((btn) => {
      btn.addEventListener("click", () => toggleTransBox(btn.dataset.compareTrans));
    });

    container.querySelectorAll("[data-open-my-vocab-inline]").forEach((btn) => {
      btn.addEventListener("click", openMyVocab);
    });

    lesson.reading.forEach((r, idx) => {
      const ta = document.getElementById(`reading-user-trans-${idx}`);
      if (ta) {
        ta.addEventListener("input", () => {
          if (!progress.userTranslations) progress.userTranslations = {};
          progress.userTranslations[`${lesson.id}-${idx}`] = ta.value;
          saveProgress();
        });
      }
    });

    container.querySelectorAll("[data-check-trans]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.checkTrans);
        const r = lesson.reading[idx];
        const ta = document.getElementById(`reading-user-trans-${idx}`);
        const resEl = document.getElementById(`reading-trans-result-${idx}`);
        const userVi = (ta ? ta.value : "").trim();
        if (!userVi) {
          showToast("Hãy nhập bản dịch tiếng Việt của bạn trước khi kiểm tra nhé!");
          if (ta) ta.focus();
          return;
        }

        const terms = extractTermsInText(lesson, r);
        const matched = [];
        const missed = [];
        let newlySaved = 0;

        terms.forEach((v) => {
          if (isVietnameseMeaningCovered(userVi, v.meaning)) {
            matched.push(v);
          } else {
            missed.push(v);
            const added = addSavedNote({
              term: v.term,
              ipa: v.ipa,
              meaning: v.meaning,
              lessonId: lesson.id,
              lessonTitle: `Lesson ${lesson.number}: ${lesson.title}`,
              sourceText: r.title,
              note: `Chưa dịch được trong "${r.title}"`,
              missedInReading: true
            });
            if (added) newlySaved++;
          }
        });

        awardXp(10);

        const total = terms.length;
        const pct = total ? Math.round((matched.length / total) * 100) : 100;
        const scoreColor =
          pct >= 75
            ? "var(--emerald-600, #059669)"
            : pct >= 45
              ? "var(--gold-500, #d97706)"
              : "var(--rose-600, #e11d48)";

        resEl.innerHTML = `
          <div class="translate-result-box">
            <div class="translate-score-bar">
              <div>
                <strong style="color:${scoreColor}">Kết quả kiểm tra (+10 XP): Đã dịch ${matched.length}/${total} thuật ngữ trọng tâm (${pct}%)</strong>
                <div style="font-size:12.5px;color:var(--text-secondary)">
                  ${
                    missed.length
                      ? `📌 Đã tự động lưu <strong>${missed.length}</strong> từ chưa dịch${newlySaved ? ` (+${newlySaved} từ mới)` : " (đã có trong sổ)"} vào <strong>Sổ từ vựng của tôi</strong>.`
                      : "🎉 Tuyệt vời! Bạn đã dịch đầy đủ tất cả các thuật ngữ hàng hải trọng tâm trong đoạn văn!"
                  }
                </div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn-ghost btn-sm" type="button" data-compare-ref="1">📖 So sánh bản mẫu</button>
                <button class="btn-secondary btn-sm" type="button" data-goto-notes="1">📝 Mở Sổ từ (${(progress.savedNotes || []).length})</button>
              </div>
            </div>

            ${
              missed.length
                ? `<div style="margin-bottom:12px;">
                    <div style="font-size:13px;font-weight:700;color:var(--gold-500, #d97706)">📝 Từ bạn chưa dịch được (Đã tự động lưu vào Sổ từ vựng):</div>
                    <div class="term-chip-list">
                      ${missed
                        .map(
                          (v, mi) => `
                        <span class="term-chip missed">
                          <strong>${escapeHtml(v.term)}</strong>
                          ${v.ipa ? `<span style="opacity:0.8;font-family:'JetBrains Mono',monospace;font-size:11px">${escapeHtml(v.ipa)}</span>` : ""}
                          <span>→ ${escapeHtml(v.meaning)}</span>
                          <button class="term-chip-btn" type="button" data-say-missed="${mi}" title="Nghe phát âm">🔊</button>
                        </span>
                      `
                        )
                        .join("")}
                    </div>
                  </div>`
                : ""
            }

            ${
              matched.length
                ? `<div>
                    <div style="font-size:13px;font-weight:700;color:var(--emerald-600, #059669)">✅ Từ bạn đã dịch chính xác (bấm 📌 nếu muốn ghim thêm vào sổ):</div>
                    <div class="term-chip-list">
                      ${matched
                        .map(
                          (v, gi) => `
                        <span class="term-chip matched">
                          <strong>${escapeHtml(v.term)}</strong>
                          <span>→ ${escapeHtml(v.meaning)}</span>
                          <button class="term-chip-btn" type="button" data-pin-matched="${gi}" title="Lưu thêm vào Sổ từ vựng">📌</button>
                        </span>
                      `
                        )
                        .join("")}
                    </div>
                  </div>`
                : ""
            }
          </div>
        `;

        container.querySelectorAll("[data-open-my-vocab-inline]").forEach((b) => {
          b.textContent = `📝 Xem Sổ từ vựng (${(progress.savedNotes || []).length})`;
        });

        resEl.querySelectorAll("[data-compare-ref]").forEach((b) => {
          b.addEventListener("click", () => {
            const box = document.getElementById(`reading-trans-${idx}`);
            if (box) {
              box.classList.add("open");
              box.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
          });
        });
        resEl.querySelectorAll("[data-goto-notes]").forEach((b) => b.addEventListener("click", openMyVocab));
        resEl.querySelectorAll("[data-say-missed]").forEach((b) => {
          b.addEventListener("click", () => {
            const item = missed[Number(b.dataset.sayMissed)];
            if (item) speakText(item.term);
          });
        });
        resEl.querySelectorAll("[data-pin-matched]").forEach((b) => {
          b.addEventListener("click", () => {
            const item = matched[Number(b.dataset.pinMatched)];
            if (!item) return;
            const added = toggleSavedNoteForLesson(lesson, item, r.title);
            showToast(added ? `📌 Đã lưu "${item.term}" vào Sổ từ vựng!` : `Đã gỡ "${item.term}" khỏi Sổ từ vựng.`);
            container.querySelectorAll("[data-open-my-vocab-inline]").forEach((el) => {
              el.textContent = `📝 Xem Sổ từ vựng (${(progress.savedNotes || []).length})`;
            });
          });
        });

        if (newlySaved > 0) {
          showToast(`📝 Đã Take Notes ${newlySaved} từ chưa dịch vào Sổ từ vựng của bạn!`);
        } else if (missed.length === 0) {
          showToast("🎉 Xuất sắc! Bạn đã dịch đủ tất cả từ khóa trọng tâm!");
        }
      });
    });

    document.getElementById("check-reading-quiz-btn").addEventListener("click", () => {
      let correct = 0;
      lesson.readingQuiz.forEach((q, qi) => {
        const selected = container.querySelector(`input[name="rq-${qi}"]:checked`);
        const opts = container.querySelectorAll(`.quiz-opt[data-qi="${qi}"]`);
        opts.forEach((el) => el.classList.remove("correct", "wrong"));
        if (opts[q.answer]) opts[q.answer].classList.add("correct");
        if (selected) {
          const val = Number(selected.value);
          if (val === q.answer) {
            correct++;
          } else if (opts[val]) {
            opts[val].classList.add("wrong");
          }
        }
      });
      const resEl = document.getElementById("reading-quiz-result");
      const passed = correct >= Math.ceil(lesson.readingQuiz.length / 2);
      resEl.textContent = `Kết quả: ${correct}/${lesson.readingQuiz.length} câu đúng`;
      resEl.style.color = passed ? "var(--emerald-600, #059669)" : "var(--rose-600, #e11d48)";
      touchStreak();
      if (passed) {
        markSkillDone(lesson.id, "reading");
      }
    });

    wireSkillCompleteBar(lesson, "reading");
  }

  // ---- Skill 3: Listening (Adjustable TTS Speed + Hint + Check + Bilingual Reveal) ----
  function buildFullSentence(item) {
    let idx = 0;
    return item.sentence.replace(/___/g, () => item.blanks[idx++] || "");
  }

  function renderBlankSentenceHtml(item, prefix) {
    let bIdx = 0;
    const parts = item.sentence.split("___");
    let html = "";
    parts.forEach((part, i) => {
      html += escapeHtml(part);
      if (i < parts.length - 1) {
        const ans = item.blanks[bIdx] || "";
        const width = Math.max(125, ans.length * 9 + 26);
        html += `<input type="text" class="blank-input" style="width:${width}px" data-blank-group="${prefix}" data-blank-ans="${escapeHtml(ans)}" placeholder="Nghe & điền..." autocomplete="off" />`;
        bIdx++;
      }
    });
    return html;
  }

  function renderListeningTab(lesson, container) {
    const rates = [0.75, 0.9, 1, 1.15];
    container.innerHTML = `
      <div class="panel">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:8px;">
          <div>
            <div class="panel-title">🎧 Luyện Nghe điền từ (Listening Cloze)</div>
            <div class="panel-sub" style="margin-bottom:4px;">Nhấn 🔊 để nghe câu tiếng Anh, dùng 💡 Gợi ý nếu cần xem chữ cái đầu &amp; số từ, sau đó kiểm tra đáp án và xem bản dịch song ngữ.</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span style="font-size:12px;font-weight:700;color:var(--text-muted);">🔊 Tốc độ đọc:</span>
            ${rates
              .map(
                (r) => `<button type="button" class="${ttsRate === r ? "btn-primary" : "btn-ghost"} btn-sm" data-listen-rate="${r}">${r}x</button>`
              )
              .join("")}
          </div>
        </div>

        ${lesson.listening
          .map(
            (item, idx) => `
          <div class="blank-card" data-listen-card="${idx}">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <strong>Câu ${idx + 1}</strong>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn-primary btn-sm" type="button" data-listen-play="${idx}">🔊 Nghe câu</button>
                <button class="btn-ghost btn-sm" type="button" data-listen-hint="${idx}">💡 Gợi ý</button>
                <button class="btn-ghost btn-sm" type="button" data-listen-reveal="${idx}">👁 Đáp án &amp; Dịch</button>
              </div>
            </div>
            <div class="blank-sentence">${renderBlankSentenceHtml(item, `l-${idx}`)}</div>
            <div class="hint-callout" id="listen-hint-${idx}">
              💡 Gợi ý: ${item.blanks
                .map((b, bi) => {
                  const wc = b.trim().split(/\s+/).length;
                  return `[#${bi + 1}] ${escapeHtml(maskHintPhrase(b))} (${wc} từ)`;
                })
                .join("  •  ")}
            </div>
            <div class="answer-reveal" id="listen-ans-${idx}">
              <div><strong>🇬🇧 Đáp án chuẩn:</strong> ${item.blanks.map((b) => `<code>${escapeHtml(b)}</code>`).join(" / ")}</div>
              <div style="margin-top:4px;"><strong>🇻🇳 Dịch nghĩa:</strong> ${escapeHtml(item.vi)}</div>
            </div>
          </div>
        `
          )
          .join("")}

        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;">
          <button class="btn-primary" type="button" id="check-listening-btn">✓ Kiểm tra tất cả đáp án</button>
          <button class="btn-ghost" type="button" id="toggle-all-listening-ans-btn">👁 Hiện/Ẩn tất cả đáp án &amp; bản dịch</button>
          <span id="listening-score-el" style="font-weight:700;font-size:14px;"></span>
        </div>

        ${renderSkillCompleteBar(lesson, "listening", "Kiểm tra đáp án nghe điền từ xong sẽ tự động mở bản dịch song ngữ và lưu hoàn thành phần Nghe.")}
      </div>
    `;

    container.querySelectorAll("[data-listen-rate]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setTtsRate(Number(btn.dataset.listenRate));
        renderListeningTab(lesson, container);
        showToast(`🔊 Đã chỉnh tốc độ giọng đọc: ${ttsRate}x`);
      });
    });

    container.querySelectorAll("[data-listen-play]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = lesson.listening[Number(btn.dataset.listenPlay)];
        if (item) speakText(buildFullSentence(item));
      });
    });

    container.querySelectorAll("[data-listen-hint]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = btn.dataset.listenHint;
        const hintEl = document.getElementById(`listen-hint-${idx}`);
        if (hintEl) hintEl.classList.toggle("open");
      });
    });

    container.querySelectorAll("[data-listen-reveal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const el = document.getElementById(`listen-ans-${btn.dataset.listenReveal}`);
        if (el) el.classList.toggle("open");
      });
    });

    const checkAllListening = () => {
      const inputs = container.querySelectorAll(".blank-input");
      let ok = 0;
      inputs.forEach((inp) => {
        const expected = normalizeAnswer(inp.dataset.blankAns);
        const got = normalizeAnswer(inp.value);
        inp.classList.remove("is-correct", "is-wrong");
        if (got && got === expected) {
          inp.classList.add("is-correct");
          ok++;
        } else {
          inp.classList.add("is-wrong");
        }
      });
      // Automatically reveal bilingual translation after checking
      container.querySelectorAll(".answer-reveal").forEach((el) => el.classList.add("open"));
      const scoreEl = document.getElementById("listening-score-el");
      scoreEl.textContent = `Đúng ${ok}/${inputs.length} chỗ trống`;
      scoreEl.style.color =
        ok === inputs.length ? "var(--emerald-600, #059669)" : "var(--gold-500, #d97706)";
      markSkillDone(lesson.id, "listening");
    };

    document.getElementById("check-listening-btn").addEventListener("click", checkAllListening);
    container.querySelectorAll(".blank-input").forEach((inp) => {
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          checkAllListening();
        }
      });
    });

    document.getElementById("toggle-all-listening-ans-btn").addEventListener("click", () => {
      const reveals = [...container.querySelectorAll(".answer-reveal")];
      const anyClosed = reveals.some((el) => !el.classList.contains("open"));
      reveals.forEach((el) => el.classList.toggle("open", anyClosed));
    });

    wireSkillCompleteBar(lesson, "listening");
  }

  // ---- Skill 4: Speaking (Dialogues + Roleplay Shadow Mode + Word-by-Word Mic Checker) ----
  function renderSpeakingTab(lesson, container) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-title">🗣️ Luyện Nói &amp; Đóng vai Hội thoại (Speaking &amp; Roleplay Shadowing)</div>
        <div class="panel-sub">
          Nghe mẫu toàn hội thoại, bật <strong>🎭 Đóng vai (Shadow Mode)</strong> để tắt tiếng 1 nhân vật và tự nói lời thoại của vai đó, hoặc bấm 🎙️ kiểm tra phát âm từng từ qua Micro!
        </div>

        ${lesson.speaking
          .map((dlg, dIdx) => {
            const stKey = `${lesson.id}-${dIdx}`;
            const rp = roleplayState[stKey] || { mutedSpeaker: "", hideText: false };
            const speakers = [...new Set(dlg.lines.map((l) => l.speaker))];
            const isLearnByHeart = /learn by heart/i.test(dlg.title);

            return `
              <div class="dialogue-card" id="dlg-card-${dIdx}">
                <div class="dialogue-header">
                  <div>
                    <h3 style="font-size:15.5px;color:var(--text-primary)">
                      ${escapeHtml(dlg.title)}
                      ${isLearnByHeart ? `<span class="badge-new" style="margin-left:6px;vertical-align:middle;">Học thuộc lòng</span>` : ""}
                    </h3>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="btn-primary btn-sm" type="button" data-play-dlg="${dIdx}">
                      ▶ ${rp.mutedSpeaker ? `Đóng vai (${escapeHtml(rp.mutedSpeaker)})` : "Nghe toàn hội thoại"}
                    </button>
                    <button class="btn-ghost btn-sm" type="button" data-stop-dlg="${dIdx}">⏹ Dừng</button>
                  </div>
                </div>

                <div class="roleplay-toolbar">
                  <strong style="color:var(--text-primary);">🎭 Chế độ Đóng vai:</strong>
                  <button type="button" class="${!rp.mutedSpeaker ? "btn-primary" : "btn-ghost"} btn-sm" data-rp-dlg="${dIdx}" data-rp-speaker="">Nghe cả 2 vai</button>
                  ${speakers
                    .map(
                      (sp) => `
                    <button type="button" class="${rp.mutedSpeaker === sp ? "btn-primary" : "btn-ghost"} btn-sm" data-rp-dlg="${dIdx}" data-rp-speaker="${escapeHtml(sp)}">
                      🎙️ Tôi nói vai: ${escapeHtml(sp)}
                    </button>
                  `
                    )
                    .join("")}
                  ${
                    rp.mutedSpeaker
                      ? `<button type="button" class="${rp.hideText ? "btn-secondary" : "btn-ghost"} btn-sm" data-rp-blur="${dIdx}">
                          ${rp.hideText ? "👁 Hiện chữ vai của tôi" : "🙈 Làm mờ chữ để luyện thuộc lòng"}
                        </button>`
                      : ""
                  }
                </div>

                ${dlg.lines
                  .map((line, lIdx) => {
                    const isOwnRole = rp.mutedSpeaker && line.speaker === rp.mutedSpeaker;
                    return `
                      <div class="dialogue-line ${isOwnRole ? "roleplay-own" : ""} ${isOwnRole && rp.hideText ? "roleplay-blur" : ""}" data-line="${lIdx}">
                        <span class="speaker-tag ${lIdx % 2 === 1 ? "alt" : ""}">${escapeHtml(line.speaker)}${isOwnRole ? " (Bạn)" : ""}</span>
                        <div class="dialogue-text">${escapeHtml(line.text)}</div>
                        <div style="display:flex;gap:5px;flex-shrink:0;">
                          <button class="icon-btn" type="button" data-say-line="${dIdx}-${lIdx}" title="Nghe câu này">🔊</button>
                          <button class="icon-btn" type="button" data-mic-line="${dIdx}-${lIdx}" title="Luyện đọc câu này bằng Micro">🎙️</button>
                        </div>
                      </div>
                    `;
                  })
                  .join("")}
                <div class="mic-box" id="dlg-mic-box-${dIdx}" style="display:none;">
                  <div style="font-size:12.5px;font-weight:700;color:var(--accent)" id="dlg-mic-target-${dIdx}"></div>
                  <div class="mic-transcript" id="dlg-mic-out-${dIdx}"></div>
                </div>
              </div>
            `;
          })
          .join("")}

        ${renderSkillCompleteBar(lesson, "speaking", "Luyện đóng vai hội thoại hoặc kiểm tra phát âm qua Micro để hoàn thành phần Nói.")}
      </div>
    `;

    container.querySelectorAll("[data-rp-speaker]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopSpeaking();
        const dIdx = Number(btn.dataset.rpDlg);
        const sp = btn.dataset.rpSpeaker;
        const stKey = `${lesson.id}-${dIdx}`;
        const prev = roleplayState[stKey] || { mutedSpeaker: "", hideText: false };
        roleplayState[stKey] = {
          mutedSpeaker: sp,
          hideText: sp ? prev.hideText : false
        };
        renderSpeakingTab(lesson, container);
        if (sp) {
          showToast(`🎭 Đã tắt tiếng vai "${sp}". Nhấn ▶ để đối đáp trực tiếp cùng máy!`);
        }
      });
    });

    container.querySelectorAll("[data-rp-blur]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dIdx = Number(btn.dataset.rpBlur);
        const stKey = `${lesson.id}-${dIdx}`;
        if (!roleplayState[stKey]) return;
        roleplayState[stKey].hideText = !roleplayState[stKey].hideText;
        renderSpeakingTab(lesson, container);
      });
    });

    container.querySelectorAll("[data-play-dlg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dIdx = Number(btn.dataset.playDlg);
        const rp = roleplayState[`${lesson.id}-${dIdx}`] || {};
        playDialogueSequence(lesson.speaking[dIdx].lines, `dlg-card-${dIdx}`, rp.mutedSpeaker || "");
      });
    });

    container.querySelectorAll("[data-stop-dlg]").forEach((btn) => {
      btn.addEventListener("click", stopSpeaking);
    });

    container.querySelectorAll("[data-say-line]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [dIdx, lIdx] = btn.dataset.sayLine.split("-").map(Number);
        speakText(lesson.speaking[dIdx].lines[lIdx].text);
      });
    });

    container.querySelectorAll("[data-mic-line]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [dIdx, lIdx] = btn.dataset.micLine.split("-").map(Number);
        const target = lesson.speaking[dIdx].lines[lIdx].text;
        const box = document.getElementById(`dlg-mic-box-${dIdx}`);
        const targetEl = document.getElementById(`dlg-mic-target-${dIdx}`);
        const outEl = document.getElementById(`dlg-mic-out-${dIdx}`);
        box.style.display = "block";
        targetEl.textContent = `Câu mẫu: "${target}"`;
        startSpeechRecognition(target, outEl, () => {
          markSkillDone(lesson.id, "speaking");
        });
      });
    });

    wireSkillCompleteBar(lesson, "speaking");
  }

  // ---- Skill 5: Writing (Real-time Keyword Pill Detection + Live Word Counter + TTS Model) ----
  function countWords(text) {
    const trimmed = String(text || "").trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).filter(Boolean).length;
  }

  function renderWritingTab(lesson, container) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-title">✍️ Luyện Viết &amp; Dịch thuật (Writing Practice)</div>
        <div class="panel-sub">Viết đoạn văn hoặc dịch câu chuyên ngành. Hệ thống lưu nháp tự động, đếm số từ trực tiếp và tô xanh các từ khóa hàng hải bạn sử dụng đúng.</div>

        ${lesson.writing
          .map((w, idx) => {
            const draft = (progress.userWritings && progress.userWritings[`${lesson.id}-${idx}`]) || "";
            return `
              <div class="blank-card">
                <div style="font-weight:700;color:var(--text-primary);margin-bottom:6px;">Bài viết ${idx + 1}: ${escapeHtml(w.prompt)}</div>
                <div style="font-size:12.5px;color:var(--text-muted);">Từ khóa gợi ý cần có:</div>
                <div class="keyword-pills" id="kw-pills-${idx}">
                  ${w.keywords.map((kw) => `<span class="kw-pill" data-kw="${escapeHtml(kw.toLowerCase())}">${escapeHtml(kw)}</span>`).join("")}
                </div>
                <textarea class="writing-textarea" id="write-area-${idx}" placeholder="Nhập bài viết tiếng Anh của bạn tại đây...">${escapeHtml(draft)}</textarea>
                <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button class="btn-ghost btn-sm" type="button" data-toggle-model="${idx}">👁 Hiện/Ẩn bài mẫu</button>
                    <button class="btn-primary btn-sm" type="button" data-speak-model="${idx}">🔊 Nghe bài mẫu</button>
                  </div>
                  <span id="write-status-${idx}" style="font-size:12.5px;font-weight:700;color:var(--text-muted)"></span>
                </div>
                <div class="answer-reveal" id="write-model-${idx}">
                  <strong>📝 Bài mẫu tham khảo:</strong><br/>${escapeHtml(w.model)}
                </div>
              </div>
            `;
          })
          .join("")}

        ${renderSkillCompleteBar(lesson, "writing", "Viết bài đạt từ 50% từ khóa gợi ý trở lên (tối thiểu 15 từ) sẽ tự động hoàn thành phần Viết.")}
      </div>
    `;

    lesson.writing.forEach((w, idx) => {
      const ta = document.getElementById(`write-area-${idx}`);
      const pillsWrap = document.getElementById(`kw-pills-${idx}`);
      const statusEl = document.getElementById(`write-status-${idx}`);

      const evaluateWriting = (isUserTyping) => {
        const raw = ta.value;
        const text = raw.toLowerCase();
        const words = countWords(raw);
        let hits = 0;
        pillsWrap.querySelectorAll(".kw-pill").forEach((pill) => {
          const kw = pill.dataset.kw.replace(/^'+|'+$/g, "");
          const matched = text.includes(kw);
          pill.classList.toggle("hit", matched);
          if (matched) hits++;
        });
        statusEl.textContent = `📊 ${words} từ • Đã dùng ${hits}/${w.keywords.length} từ khóa`;
        const enough = hits >= Math.ceil(w.keywords.length / 2);
        statusEl.style.color = enough ? "var(--emerald-600, #059669)" : "var(--text-muted)";

        if (isUserTyping) {
          if (!progress.userWritings) progress.userWritings = {};
          progress.userWritings[`${lesson.id}-${idx}`] = raw;
          saveProgress();
          if (enough && words >= 15) {
            markSkillDone(lesson.id, "writing", true);
          }
        }
      };

      evaluateWriting(false);
      ta.addEventListener("input", () => evaluateWriting(true));
    });

    container.querySelectorAll("[data-toggle-model]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const el = document.getElementById(`write-model-${btn.dataset.toggleModel}`);
        if (el) el.classList.toggle("open");
      });
    });

    container.querySelectorAll("[data-speak-model]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const w = lesson.writing[Number(btn.dataset.speakModel)];
        if (w) speakText(w.model);
      });
    });

    wireSkillCompleteBar(lesson, "writing");
  }

  // ---- Skill 6: Oral Exam (Vấn đáp — Random Viva Question Picker + Mic & Keyword Evaluation) ----
  function renderOralTab(lesson, container) {
    container.innerHTML = `
      <div class="panel">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <div class="panel-title">🎓 Luyện Thi Vấn Đáp (Viva Voce) — Lesson ${lesson.number}: ${escapeHtml(lesson.title)}</div>
            <div class="panel-sub" style="margin-bottom:4px;">
              Bấm <strong>🎲 Bốc câu hỏi ngẫu nhiên</strong> để mô phỏng giám khảo gọi hỏi thi vấn đáp, hoặc trả lời từng câu qua Micro 🎙️ để chấm từ khóa!
            </div>
          </div>
          <button class="btn-primary btn-sm" type="button" id="pick-random-viva-btn">🎲 Bốc câu hỏi ngẫu nhiên</button>
        </div>

        ${lesson.oral
          .map(
            (item, idx) => `
          <div class="oral-card" id="oral-card-${idx}">
            <div class="oral-q-row">
              <div class="oral-q-en">Q${idx + 1}: ${escapeHtml(item.qEn)}</div>
              <button class="btn-secondary btn-sm" type="button" data-oral-ask="${idx}">🔊 Giám khảo hỏi</button>
            </div>
            <div class="oral-q-vi">🇻🇳 ${escapeHtml(item.qVi)}</div>

            <div class="keyword-pills" id="oral-kw-wrap-${idx}">
              ${item.keywords.map((kw) => `<span class="kw-pill">${escapeHtml(kw)}</span>`).join("")}
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
              <button class="btn-primary btn-sm" type="button" data-oral-mic="${idx}">🎙️ Trả lời bằng Micro</button>
              <button class="btn-ghost btn-sm" type="button" data-oral-type="${idx}">⌨️ Tự gõ trả lời</button>
              <button class="btn-ghost btn-sm" type="button" data-oral-toggle="${idx}">👁 Hiện/Ẩn đáp án mẫu</button>
              <button class="btn-ghost btn-sm" type="button" data-oral-speak-sample="${idx}">🔊 Nghe đáp án mẫu</button>
            </div>

            <div class="mic-box" id="oral-mic-box-${idx}" style="display:none;">
              <div class="mic-transcript" id="oral-mic-out-${idx}"></div>
            </div>

            <div class="oral-sample" id="oral-sample-${idx}">
              <div class="oral-sample-en">🇬🇧 ${escapeHtml(item.sampleEn)}</div>
              <div class="oral-sample-vi">🇻🇳 ${escapeHtml(item.sampleVi)}</div>
            </div>
          </div>
        `
          )
          .join("")}

        ${renderSkillCompleteBar(lesson, "oral", "Hoàn thành phần Vấn đáp cùng 5 kỹ năng trên để mở khóa Lesson tiếp theo!")}
      </div>
    `;

    const randomBtn = document.getElementById("pick-random-viva-btn");
    if (randomBtn && lesson.oral.length) {
      randomBtn.addEventListener("click", () => {
        let pick = Math.floor(Math.random() * lesson.oral.length);
        if (lesson.oral.length > 1 && pick === lastRandomVivaIdx) {
          pick = (pick + 1) % lesson.oral.length;
        }
        lastRandomVivaIdx = pick;
        container.querySelectorAll(".oral-card").forEach((c) => c.classList.remove("viva-spotlight"));
        const card = document.getElementById(`oral-card-${pick}`);
        if (card) {
          card.classList.add("viva-spotlight");
          card.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        showToast(`🎲 Giám khảo bốc Câu hỏi Q${pick + 1}! Hãy lắng nghe và trả lời!`);
        speakText(lesson.oral[pick].qEn);
      });
    }

    container.querySelectorAll("[data-oral-ask]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = lesson.oral[Number(btn.dataset.oralAsk)];
        if (item) speakText(item.qEn);
      });
    });

    container.querySelectorAll("[data-oral-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const el = document.getElementById(`oral-sample-${btn.dataset.oralToggle}`);
        if (el) el.classList.toggle("open");
      });
    });

    container.querySelectorAll("[data-oral-speak-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = lesson.oral[Number(btn.dataset.oralSpeakSample)];
        if (item) speakText(item.sampleEn);
      });
    });

    container.querySelectorAll("[data-oral-mic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.oralMic);
        const item = lesson.oral[idx];
        const box = document.getElementById(`oral-mic-box-${idx}`);
        const outEl = document.getElementById(`oral-mic-out-${idx}`);
        const kwWrap = document.getElementById(`oral-kw-wrap-${idx}`);
        box.style.display = "block";
        startSpeechRecognition(
          item.sampleEn,
          outEl,
          () => {
            markSkillDone(lesson.id, "oral");
          },
          { keywords: item.keywords, cardKeywordsWrap: kwWrap }
        );
      });
    });

    container.querySelectorAll("[data-oral-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.oralType);
        const item = lesson.oral[idx];
        const box = document.getElementById(`oral-mic-box-${idx}`);
        const outEl = document.getElementById(`oral-mic-out-${idx}`);
        const kwWrap = document.getElementById(`oral-kw-wrap-${idx}`);
        box.style.display = "block";
        renderSpeechFallbackInput(item.sampleEn, outEl, {
          keywords: item.keywords,
          cardKeywordsWrap: kwWrap,
          onDone: () => markSkillDone(lesson.id, "oral")
        });
      });
    });

    wireSkillCompleteBar(lesson, "oral");
  }

  // ---------- View 3: Exam Listening Q4 + Claims Vocab ----------
  function renderExamTipCardHtml(tipData, setId) {
    if (!tipData) return "";
    if (typeof tipData === "string") {
      return `
        <div class="q4-tip-banner">
          <strong>💡 Chiến thuật &amp; Lưu ý Đề ${setId}:</strong>
          <div style="margin-top:4px;color:var(--text-secondary);">${escapeHtml(tipData)}</div>
        </div>
      `;
    }
    if (typeof tipData === "object") {
      const strategy = tipData.strategy || tipData.tip || tipData.summary || "";
      const sectionOrder = tipData.sectionOrder || tipData.audioOrder || tipData.approxTime || tipData.position || "";
      const traps = tipData.traps || tipData.grammarTraps || tipData.notes || [];
      const collocs = tipData.collocations || tipData.keyPhrases || tipData.keywords || [];

      const trapList = Array.isArray(traps) ? traps.join(" • ") : String(traps || "");
      const collocList = Array.isArray(collocs)
        ? collocs.map((c) => `<code>${escapeHtml(c)}</code>`).join(" ")
        : collocs
          ? `<code>${escapeHtml(String(collocs))}</code>`
          : "";

      return `
        <div class="q4-tip-banner">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:4px;">
            <strong>💡 Hướng dẫn nghe Đề ${setId}${tipData.title ? ` — ${escapeHtml(tipData.title)}` : ""}</strong>
            ${sectionOrder ? `<span style="font-size:12px;font-weight:700;color:var(--accent);">🎧 Vị trí băng: ${escapeHtml(String(sectionOrder))}</span>` : ""}
          </div>
          ${strategy ? `<div style="color:var(--text-secondary);margin-top:3px;">🎯 <strong>Chiến thuật:</strong> ${escapeHtml(String(strategy))}</div>` : ""}
          ${trapList ? `<div style="color:var(--text-secondary);margin-top:3px;">⚠️ <strong>Bẫy ngữ pháp / chính tả:</strong> ${escapeHtml(trapList)}</div>` : ""}
          ${collocList ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:5px;align-items:center;"><span style="font-size:12px;font-weight:700;color:var(--text-muted);">🔑 Cụm từ khóa:</span> ${collocList}</div>` : ""}
        </div>
      `;
    }
    return "";
  }

  function renderExamListening() {
    if (breadcrumbEl) {
      breadcrumbEl.textContent = "Đề thi Nghe điền từ (Question 4 — 8 Đề) & Từ vựng Khiếu nại";
    }

    const isClaimsTab = currentExamTab === "claims-vocab";
    const activeSet = !isClaimsTab ? EXAM_SETS.find((s) => `set-${s.id}` === currentExamTab) || EXAM_SETS[0] : null;
    const audioSrc = customAudioObjectUrl || "audio/exam-q4.mp3";
    const audioRates = [0.8, 1, 1.15];

    mainContent.innerHTML = `
      <div class="audio-box">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div>
            <strong>🎧 Trình phát Audio Đề thi Nghe M.E 1 (Question 4)</strong>
            <div style="font-size:12.5px;color:#cbd5e1;">Hỗ trợ tua nhanh ±5 giây và chỉnh tốc độ băng 0.8x / 1.0x / 1.15x, hoặc bấm 🔊 ở từng câu.</div>
          </div>
          <label class="btn-ghost btn-sm" style="background:rgba(255,255,255,0.12);color:#ffffff;border-color:rgba(255,255,255,0.22);cursor:pointer;">
            📂 Chọn file audio khác
            <input type="file" id="custom-audio-upload" accept="audio/*" style="display:none;" />
          </label>
        </div>
        <audio id="exam-audio-player" controls src="${escapeHtml(audioSrc)}"></audio>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn-ghost btn-sm" id="audio-skip-back" style="background:rgba(255,255,255,0.12);color:#ffffff;border-color:rgba(255,255,255,0.22)">⏪ -5s</button>
            <button type="button" class="btn-ghost btn-sm" id="audio-skip-fwd" style="background:rgba(255,255,255,0.12);color:#ffffff;border-color:rgba(255,255,255,0.22)">+5s ⏩</button>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span style="font-size:12px;color:#cbd5e1;font-weight:600;">Tốc độ băng:</span>
            ${audioRates
              .map(
                (r) => `
              <button type="button" class="${examAudioRate === r ? "btn-primary" : "btn-ghost"} btn-sm" data-exam-audio-rate="${r}" style="${examAudioRate === r ? "" : "background:rgba(255,255,255,0.12);color:#ffffff;border-color:rgba(255,255,255,0.22)"}">
                ${r === 1 ? "1.0x" : `${r}x`}
              </button>
            `
              )
              .join("")}
          </div>
        </div>
      </div>

      <div class="exam-tabs">
        ${EXAM_SETS.map((s) => {
          const done = !!progress.examDone[s.id];
          return `<button class="exam-tab-btn ${currentExamTab === `set-${s.id}` ? "active" : ""}" type="button" data-exam-tab="set-${s.id}">
            Đề ${s.id} ${done ? "✅" : ""}
          </button>`;
        }).join("")}
        <button class="exam-tab-btn ${isClaimsTab ? "active" : ""}" type="button" data-exam-tab="claims-vocab">
          📚 Từ vựng Claims &amp; Arbitration (Slide NTU)
        </button>
      </div>

      <div id="exam-body-panel"></div>
    `;

    const uploadInput = document.getElementById("custom-audio-upload");
    const audioPlayer = document.getElementById("exam-audio-player");
    if (audioPlayer) {
      audioPlayer.playbackRate = examAudioRate;
      audioPlayer.addEventListener("loadedmetadata", () => {
        audioPlayer.playbackRate = examAudioRate;
      });
    }

    uploadInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) {
        if (customAudioObjectUrl) URL.revokeObjectURL(customAudioObjectUrl);
        customAudioObjectUrl = URL.createObjectURL(file);
        audioPlayer.src = customAudioObjectUrl;
        audioPlayer.playbackRate = examAudioRate;
        showToast(`🎧 Đã tải file âm thanh: ${file.name}`);
      }
    });

    document.getElementById("audio-skip-back").addEventListener("click", () => {
      if (audioPlayer) {
        audioPlayer.currentTime = Math.max(0, (audioPlayer.currentTime || 0) - 5);
      }
    });
    document.getElementById("audio-skip-fwd").addEventListener("click", () => {
      if (audioPlayer) {
        const dur = Number.isFinite(audioPlayer.duration) ? audioPlayer.duration : Infinity;
        audioPlayer.currentTime = Math.min(dur, (audioPlayer.currentTime || 0) + 5);
      }
    });

    mainContent.querySelectorAll("[data-exam-audio-rate]").forEach((btn) => {
      btn.addEventListener("click", () => {
        examAudioRate = Number(btn.dataset.examAudioRate) || 1;
        if (audioPlayer) audioPlayer.playbackRate = examAudioRate;
        mainContent.querySelectorAll("[data-exam-audio-rate]").forEach((b) => {
          const active = Number(b.dataset.examAudioRate) === examAudioRate;
          b.className = `${active ? "btn-primary" : "btn-ghost"} btn-sm`;
          b.style.cssText = active
            ? ""
            : "background:rgba(255,255,255,0.12);color:#ffffff;border-color:rgba(255,255,255,0.22)";
        });
        showToast(`🎧 Tốc độ băng nghe Q4: ${examAudioRate === 1 ? "1.0x" : `${examAudioRate}x`}`);
      });
    });

    mainContent.querySelectorAll("[data-exam-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopSpeaking();
        currentExamTab = btn.dataset.examTab;
        renderExamListening();
      });
    });

    const bodyEl = document.getElementById("exam-body-panel");
    if (isClaimsTab) {
      const q = claimsSearch.trim().toLowerCase();
      const qPlain = stripDiacritics(q);
      const filteredClaims = CLAIMS_VOCAB.filter(
        (v) =>
          !q ||
          v.term.toLowerCase().includes(q) ||
          v.meaning.toLowerCase().includes(q) ||
          stripDiacritics(v.meaning).includes(qPlain)
      );

      bodyEl.innerHTML = `
        <div class="panel">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
            <div>
              <div class="panel-title">📚 Từ vựng Khiếu nại, Trọng tài &amp; Đâm va (${CLAIMS_VOCAB.length} thuật ngữ)</div>
              <div class="panel-sub" style="margin-bottom:0;">Trích từ 2 bộ slide NTU — trọng tâm cho Đề nghe Q4 (Đề 2, 3, 4).</div>
            </div>
            <input type="text" class="vocab-search" id="claims-search-inp" placeholder="Tìm thuật ngữ Claims..." value="${escapeHtml(claimsSearch)}" />
          </div>
          <div class="vocab-grid">
            ${filteredClaims
              .map((v, i) => {
                const pinned = isTermSaved(0, v.term);
                return `
                  <div class="vocab-item">
                    <div class="vocab-item-head">
                      <div>
                        <div class="vocab-term">${escapeHtml(v.term)}</div>
                        <span class="vocab-ipa">${escapeHtml(v.ipa)}</span>
                      </div>
                      <div style="display:flex;gap:5px;">
                        <button class="icon-btn pin-btn ${pinned ? "is-pinned" : ""}" type="button" data-pin-claim="${i}" title="Lưu vào Sổ từ vựng">📌</button>
                        <button class="icon-btn" type="button" data-speak-claim="${i}" title="Nghe phát âm">🔊</button>
                      </div>
                    </div>
                    <div class="vocab-meaning">${escapeHtml(v.meaning)}</div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      `;

      const cInp = document.getElementById("claims-search-inp");
      if (cInp) {
        cInp.addEventListener("input", (e) => {
          claimsSearch = e.target.value;
          renderExamListening();
          const el = document.getElementById("claims-search-inp");
          if (el) {
            el.focus();
            el.setSelectionRange(claimsSearch.length, claimsSearch.length);
          }
        });
      }

      bodyEl.querySelectorAll("[data-speak-claim]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = filteredClaims[Number(btn.dataset.speakClaim)];
          if (item) speakText(item.term);
        });
      });
      bodyEl.querySelectorAll("[data-pin-claim]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = filteredClaims[Number(btn.dataset.pinClaim)];
          if (!item) return;
          const added = toggleSavedNoteForLesson(null, item, "Từ vựng Claims & Arbitration");
          showToast(added ? `📌 Đã lưu "${item.term}" vào Sổ từ vựng!` : `Đã gỡ "${item.term}" khỏi Sổ từ vựng.`);
          renderExamListening();
        });
      });
    } else if (activeSet) {
      const tipObj =
        window.ME_EXTRAS_MODULE && typeof window.ME_EXTRAS_MODULE.getExamSetTips === "function"
          ? window.ME_EXTRAS_MODULE.getExamSetTips(activeSet.id)
          : null;
      const tipCardHtml = renderExamTipCardHtml(tipObj, activeSet.id);

      bodyEl.innerHTML = `
        <div class="panel">
          <div class="panel-title">📝 ${escapeHtml(activeSet.title)}</div>
          <div class="panel-sub">Nghe băng ghi âm phía trên (hoặc bấm 🔊 ở mỗi câu) và điền chính xác cụm từ còn thiếu. Bấm 💡 Gợi ý nếu cần xem khung chữ cái.</div>

          ${tipCardHtml}

          ${activeSet.items
            .map(
              (item, idx) => `
            <div class="blank-card">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                <strong>Câu ${idx + 1}</strong>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button class="btn-primary btn-sm" type="button" data-exam-tts="${idx}">🔊 Đọc câu này</button>
                  <button class="btn-ghost btn-sm" type="button" data-exam-hint="${idx}">💡 Gợi ý</button>
                  <button class="btn-ghost btn-sm" type="button" data-exam-reveal="${idx}">👁 Đáp án &amp; Dịch</button>
                </div>
              </div>
              <div class="blank-sentence">${renderBlankSentenceHtml(item, `e-${activeSet.id}-${idx}`)}</div>
              <div class="hint-callout" id="exam-hint-${idx}">
                💡 Gợi ý: ${item.blanks
                  .map((b, bi) => {
                    const wc = b.trim().split(/\s+/).length;
                    return `[#${bi + 1}] ${escapeHtml(maskHintPhrase(b))} (${wc} từ)`;
                  })
                  .join("  •  ")}
              </div>
              <div class="answer-reveal" id="exam-ans-${idx}">
                <div><strong>🇬🇧 Đáp án chuẩn:</strong> ${item.blanks.map((b) => `<code>${escapeHtml(b)}</code>`).join(" • ")}</div>
                <div style="margin-top:4px;"><strong>🇻🇳 Dịch nghĩa:</strong> ${escapeHtml(item.vi)}</div>
              </div>
            </div>
          `
            )
            .join("")}

          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:14px;">
            <button class="btn-primary" type="button" id="check-exam-set-btn">✓ Chấm điểm Đề ${activeSet.id}</button>
            <button class="btn-ghost" type="button" id="reveal-all-exam-btn">👁 Hiện/Ẩn tất cả đáp án</button>
            <span id="exam-score-el" style="font-weight:700;font-size:14px;"></span>
          </div>
        </div>
      `;

      bodyEl.querySelectorAll("[data-exam-tts]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = activeSet.items[Number(btn.dataset.examTts)];
          if (item) speakText(buildFullSentence(item));
        });
      });

      bodyEl.querySelectorAll("[data-exam-hint]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const el = document.getElementById(`exam-hint-${btn.dataset.examHint}`);
          if (el) el.classList.toggle("open");
        });
      });

      bodyEl.querySelectorAll("[data-exam-reveal]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const el = document.getElementById(`exam-ans-${btn.dataset.examReveal}`);
          if (el) el.classList.toggle("open");
        });
      });

      document.getElementById("reveal-all-exam-btn").addEventListener("click", () => {
        const reveals = [...bodyEl.querySelectorAll(".answer-reveal")];
        const anyClosed = reveals.some((el) => !el.classList.contains("open"));
        reveals.forEach((el) => el.classList.toggle("open", anyClosed));
      });

      const gradeExamSet = () => {
        const inputs = bodyEl.querySelectorAll(".blank-input");
        let ok = 0;
        inputs.forEach((inp) => {
          const expected = normalizeAnswer(inp.dataset.blankAns);
          const got = normalizeAnswer(inp.value);
          inp.classList.remove("is-correct", "is-wrong");
          if (got && got === expected) {
            inp.classList.add("is-correct");
            ok++;
          } else {
            inp.classList.add("is-wrong");
          }
        });
        const scoreEl = document.getElementById("exam-score-el");
        scoreEl.textContent = `Đúng ${ok}/${inputs.length} chỗ trống`;
        scoreEl.style.color =
          ok === inputs.length ? "var(--emerald-600, #059669)" : "var(--gold-500, #d97706)";
        touchStreak();
        if (ok >= Math.ceil(inputs.length / 2)) {
          const wasDone = !!progress.examDone[activeSet.id];
          progress.examDone[activeSet.id] = true;
          if (!wasDone) {
            awardXp(20);
            showToast(`✅ Đã hoàn thành Đề ${activeSet.id} (+20 XP)!`);
          } else {
            saveProgress();
            showToast(`✅ Đã cập nhật kết quả Đề ${activeSet.id}!`);
          }
          // Update tab check mark inline
          const activeTabBtn = mainContent.querySelector(`[data-exam-tab="set-${activeSet.id}"]`);
          if (activeTabBtn) activeTabBtn.textContent = `Đề ${activeSet.id} ✅`;
        }
      };

      document.getElementById("check-exam-set-btn").addEventListener("click", gradeExamSet);
      bodyEl.querySelectorAll(".blank-input").forEach((inp) => {
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            gradeExamSet();
          }
        });
      });
    }
  }

  // ---------- View 4: My Vocabulary Notes (List + 3D Flashcard + Speed Match) ----------
  function getFilteredSavedNotes() {
    const notes = progress.savedNotes || [];
    const q = myVocabSearch.trim().toLowerCase();
    const qPlain = stripDiacritics(q);
    return notes.filter((n) => {
      const matchLesson =
        myVocabLessonFilter === "all" || String(n.lessonId) === String(myVocabLessonFilter);
      if (!matchLesson) return false;
      if (!q) return true;
      return (
        String(n.term || "").toLowerCase().includes(q) ||
        String(n.meaning || "").toLowerCase().includes(q) ||
        stripDiacritics(n.meaning || "").includes(qPlain) ||
        String(n.note || "").toLowerCase().includes(q)
      );
    });
  }

  function renderMyVocabView() {
    clearMatchGameTimer();
    if (breadcrumbEl) {
      breadcrumbEl.textContent = "Sổ từ vựng của tôi — Ôn tập cá nhân hóa";
    }
    const notes = progress.savedNotes || [];
    const filtered = getFilteredSavedNotes();

    if (myVocabFcIdx >= filtered.length) myVocabFcIdx = 0;

    let bodyHtml = "";
    if (!notes.length) {
      bodyHtml = `
        <div style="text-align:center;padding:36px 20px;color:var(--text-secondary);">
          <div style="font-size:38px;margin-bottom:8px;">📝</div>
          <strong style="color:var(--text-primary);font-size:15.5px;">Sổ từ vựng của bạn hiện đang trống</strong>
          <p style="margin-top:6px;font-size:13.5px;max-width:520px;margin-inline:auto;">
            Khi bạn luyện dịch trong mục <strong>Đọc hiểu</strong>, bấm vào từ gạch chân, ghim 📌 ở thẻ từ vựng hoặc tra cứu nhanh <code>Ctrl+K</code>, các từ sẽ được lưu tại đây để ôn bằng Flashcard 3D &amp; Ghép thẻ nhanh!
          </p>
        </div>
      `;
    } else if (!filtered.length) {
      bodyHtml = `<p style="text-align:center;color:var(--text-muted);padding:24px;">Không tìm thấy từ nào khớp bộ lọc hiện tại.</p>`;
    } else if (myVocabMode === "match") {
      bodyHtml = `<div id="myvocab-speed-match-mount"></div>`;
    } else if (myVocabMode === "flashcard") {
      const card = filtered[myVocabFcIdx];
      bodyHtml = `
        <div class="flashcard-stage">
          <div class="flashcard ${myVocabFcFlipped ? "flipped" : ""}" id="myvocab-flashcard">
            <div class="flashcard-inner">
              <div class="flashcard-front">
                <div class="flashcard-label">${escapeHtml(card.lessonTitle || "SỔ TỪ VỰNG")} • THẺ ${myVocabFcIdx + 1}/${filtered.length}</div>
                <div class="flashcard-main">${escapeHtml(card.term)}</div>
                ${card.ipa ? `<div class="vocab-ipa" style="margin-bottom:8px;">${escapeHtml(card.ipa)}</div>` : ""}
                <div class="flashcard-hint">👆 Nhấn vào thẻ hoặc phím [Space] để lật xem nghĩa</div>
              </div>
              <div class="flashcard-back">
                <div class="flashcard-label">NGHĨA TIẾNG VIỆT • THẺ ${myVocabFcIdx + 1}/${filtered.length}</div>
                <div class="flashcard-main">${escapeHtml(card.meaning)}</div>
                <div class="flashcard-hint">${escapeHtml(card.note || "👆 Nhấn thẻ để lật lại")}</div>
              </div>
            </div>
          </div>
          <div class="flashcard-controls" style="flex-wrap:wrap;">
            <button class="btn-ghost btn-sm" type="button" id="mv-fc-prev">← Trước</button>
            <button class="btn-primary btn-sm" type="button" id="mv-fc-speak">🔊 Phát âm (S)</button>
            <button class="btn-success btn-sm" type="button" id="mv-fc-mastered">✓ Đã thuộc</button>
            <button class="btn-ghost btn-sm" type="button" id="mv-fc-next">Tiếp →</button>
          </div>
          <div style="text-align:center;margin-top:8px;font-size:11.5px;color:var(--text-muted);">
            ⌨️ Phím tắt: <code>Space</code> Lật thẻ • <code>← / →</code> Chuyển thẻ • <code>S</code> Nghe phát âm
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="vocab-grid">
          ${filtered
            .map(
              (n, i) => `
            <div class="vocab-item" style="background:var(--bg-card);border-color:var(--border-color);border-left:3px solid var(--gold-500, #d97706);">
              <div class="vocab-item-head">
                <div>
                  <div class="vocab-term">${escapeHtml(n.term)}</div>
                  ${n.ipa ? `<span class="vocab-ipa">${escapeHtml(n.ipa)}</span>` : ""}
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <button class="icon-btn" type="button" data-mv-speak="${i}" title="Nghe phát âm">🔊</button>
                  <button class="btn-success btn-sm" type="button" data-mv-del="${escapeHtml(n.id)}" title="Đánh dấu đã thuộc và xóa khỏi sổ">✓ Đã thuộc</button>
                </div>
              </div>
              <div class="vocab-meaning">${escapeHtml(n.meaning)}</div>
              <div style="font-size:11.5px;color:var(--text-muted)">
                📘 ${escapeHtml(n.lessonTitle || "Ghi chú riêng")} ${n.addedAt ? `• ${escapeHtml(n.addedAt)}` : ""}
              </div>
              <input
                type="text"
                class="note-input-inline"
                data-mv-note="${escapeHtml(n.id)}"
                value="${escapeHtml(n.note || "")}"
                placeholder="Ghi chú cá nhân của bạn..."
              />
            </div>
          `
            )
            .join("")}
        </div>
      `;
    }

    mainContent.innerHTML = `
      <div class="panel">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <div class="panel-title">📝 Sổ từ vựng của tôi (${notes.length} từ đang lưu)</div>
            <div class="panel-sub" style="margin-bottom:4px;">Kho từ vựng cá nhân từ các bài Đọc hiểu, Tìm kiếm nhanh và Thi thử Tổng hợp.</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="${myVocabMode === "list" ? "btn-primary" : "btn-ghost"} btn-sm" data-mv-mode="list">📋 Danh sách</button>
            <button type="button" class="${myVocabMode === "flashcard" ? "btn-primary" : "btn-ghost"} btn-sm" data-mv-mode="flashcard">🃏 Flashcard 3D</button>
            <button type="button" class="${myVocabMode === "match" ? "btn-primary" : "btn-ghost"} btn-sm" data-mv-mode="match">⚡ Ghép thẻ nhanh</button>
          </div>
        </div>

        <form class="add-note-form" id="manual-add-note-form">
          <input type="text" id="new-note-term" placeholder="Từ / cụm từ tiếng Anh..." required />
          <input type="text" id="new-note-meaning" placeholder="Nghĩa tiếng Việt..." required />
          <input type="text" id="new-note-extra" placeholder="IPA hoặc ghi chú (tùy chọn)..." />
          <button type="submit" class="btn-primary btn-sm">+ Thêm vào Sổ</button>
        </form>

        <div class="vocab-toolbar">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;flex:1;">
            <select id="mv-lesson-filter" class="vocab-search" style="min-width:180px;">
              <option value="all">Tất cả nguồn (${notes.length})</option>
              ${LESSONS.map((l) => `<option value="${l.id}" ${String(myVocabLessonFilter) === String(l.id) ? "selected" : ""}>Lesson ${l.number}: ${escapeHtml(l.title)}</option>`).join("")}
              <option value="0" ${String(myVocabLessonFilter) === "0" ? "selected" : ""}>Ghi chú &amp; Đề thi Q4</option>
            </select>
            ${
              myVocabMode !== "match"
                ? `<input type="text" class="vocab-search" id="mv-search-input" placeholder="Tìm trong sổ từ vựng..." value="${escapeHtml(myVocabSearch)}" />`
                : ""
            }
          </div>
        </div>

        ${bodyHtml}
      </div>
    `;

    mainContent.querySelectorAll("[data-mv-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        myVocabMode = btn.dataset.mvMode;
        myVocabFcFlipped = false;
        renderMyVocabView();
      });
    });

    document.getElementById("manual-add-note-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const term = document.getElementById("new-note-term").value.trim();
      const meaning = document.getElementById("new-note-meaning").value.trim();
      const extra = document.getElementById("new-note-extra").value.trim();
      if (!term || !meaning) return;
      const looksLikeIpa = /^\/.*\/$/.test(extra);
      const added = addSavedNote({
        term,
        ipa: looksLikeIpa ? extra : "",
        meaning,
        lessonId: 0,
        lessonTitle: "Tự thêm thủ công",
        sourceText: "Thêm thủ công",
        note: looksLikeIpa ? "Từ tự thêm" : extra || "Từ tự thêm"
      });
      touchStreak();
      showToast(added ? `📌 Đã thêm "${term}" vào Sổ từ vựng!` : `"${term}" đã có trong Sổ từ vựng.`);
      renderMyVocabView();
    });

    document.getElementById("mv-lesson-filter").addEventListener("change", (e) => {
      myVocabLessonFilter = e.target.value;
      myVocabFcIdx = 0;
      renderMyVocabView();
    });

    const mvSearch = document.getElementById("mv-search-input");
    if (mvSearch) {
      mvSearch.addEventListener("input", (e) => {
        myVocabSearch = e.target.value;
        myVocabFcIdx = 0;
        renderMyVocabView();
        const el = document.getElementById("mv-search-input");
        if (el) {
          el.focus();
          el.setSelectionRange(myVocabSearch.length, myVocabSearch.length);
        }
      });
    }

    if (myVocabMode === "match" && filtered.length) {
      const mountEl = document.getElementById("myvocab-speed-match-mount");
      startSpeedMatchRound(filtered, "my-vocab", mountEl, (_, bonusXp) => {
        showToast(`🎉 Tuyệt vời! Bạn vừa ôn xong lượt Ghép thẻ Sổ từ vựng (+${bonusXp} XP)!`);
      });
    } else if (myVocabMode === "flashcard" && filtered.length) {
      const mvFcEl = document.getElementById("myvocab-flashcard");
      mvFcEl.addEventListener("click", () => {
        myVocabFcFlipped = !myVocabFcFlipped;
        mvFcEl.classList.toggle("flipped", myVocabFcFlipped);
      });
      document.getElementById("mv-fc-prev").addEventListener("click", () => {
        myVocabFcIdx = (myVocabFcIdx - 1 + filtered.length) % filtered.length;
        myVocabFcFlipped = false;
        renderMyVocabView();
      });
      document.getElementById("mv-fc-next").addEventListener("click", () => {
        myVocabFcIdx = (myVocabFcIdx + 1) % filtered.length;
        myVocabFcFlipped = false;
        renderMyVocabView();
      });
      document.getElementById("mv-fc-speak").addEventListener("click", () => {
        speakText(filtered[myVocabFcIdx].term);
      });
      document.getElementById("mv-fc-mastered").addEventListener("click", () => {
        const card = filtered[myVocabFcIdx];
        removeSavedNoteById(card.id);
        awardXp(5);
        showToast(`✅ Đã thuộc "${card.term}" (+5 XP)!`);
        renderMyVocabView();
      });
    } else if (filtered.length) {
      mainContent.querySelectorAll("[data-mv-speak]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = filtered[Number(btn.dataset.mvSpeak)];
          if (item) speakText(item.term);
        });
      });
      mainContent.querySelectorAll("[data-mv-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          removeSavedNoteById(btn.dataset.mvDel);
          awardXp(5);
          showToast("✅ Đã đánh dấu thuộc và xóa khỏi sổ (+5 XP)!");
          renderMyVocabView();
        });
      });
      mainContent.querySelectorAll("[data-mv-note]").forEach((inp) => {
        inp.addEventListener("change", () => {
          const item = (progress.savedNotes || []).find((n) => n.id === inp.dataset.mvNote);
          if (item) {
            item.note = inp.value;
            saveProgress();
            showToast("💾 Đã lưu ghi chú cá nhân.");
          }
        });
      });
    }
  }

  // ---------- View 5: Comprehensive Mock Final Exam (Delegated to ME_EXTRAS_MODULE) ----------
  function renderMockExam() {
    if (breadcrumbEl) {
      breadcrumbEl.textContent = "🏆 Thi thử Tổng hợp — Kiểm tra Đa kỹ năng Tiếng Anh Hàng Hải";
    }
    if (
      window.ME_EXTRAS_MODULE &&
      typeof window.ME_EXTRAS_MODULE.renderMockExamView === "function"
    ) {
      try {
        window.ME_EXTRAS_MODULE.renderMockExamView(mainContent, window.ME_BRIDGE);
      } catch (err) {
        mainContent.innerHTML = `
          <div class="panel">
            <div class="panel-title">🏆 Thi thử Tổng hợp</div>
            <div class="panel-sub">Đã xảy ra lỗi khi khởi tạo đề thi thử (${escapeHtml(err && err.message ? err.message : "Lỗi mô-đun")}).</div>
            <button type="button" class="btn-primary btn-sm" id="mock-fallback-back">← Quay lại Bảng điều khiển</button>
          </div>
        `;
        const b = document.getElementById("mock-fallback-back");
        if (b) b.addEventListener("click", openDashboard);
      }
    } else {
      mainContent.innerHTML = `
        <div class="panel">
          <div class="panel-title">🏆 Thi thử Tổng hợp</div>
          <div class="panel-sub">Mô-đun Thi thử Tổng hợp (<code>extras-module.js</code>) đang được tải. Vui lòng làm mới trang hoặc quay lại Bảng điều khiển.</div>
          <button type="button" class="btn-primary btn-sm" id="mock-fallback-back">← Quay lại Bảng điều khiển</button>
        </div>
      `;
      const b = document.getElementById("mock-fallback-back");
      if (b) b.addEventListener("click", openDashboard);
    }
  }

  // ---------- Public Bridge API for extras-module.js ----------
  window.ME_BRIDGE = {
    getLessons: () => LESSONS,
    getExamSets: () => EXAM_SETS,
    getClaimsVocab: () => CLAIMS_VOCAB,
    getProgress: () => progress,
    saveProgress: () => {
      saveProgress();
      updateSidebarAndProgress();
      updateTopbarStats();
    },
    speakText,
    stopSpeaking,
    showToast,
    openLesson,
    openExamListening,
    openMyVocab,
    openVocabQuiz,
    openMockExam,
    addWordToNotes,
    awardXp,
    isLessonUnlocked
  };

  // ---------- Global Events, Keyboard Shortcuts & Startup ----------
  document.querySelectorAll(".sidebar .nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.dataset.view;
      if (view === "dashboard") openDashboard();
      else if (view === "exam-listening") openExamListening();
      else if (view === "my-vocab") openMyVocab();
      else if (view === "vocab-quiz") openVocabQuiz();
      else if (view === "mock-exam") openMockExam();
    });
  });

  if (mobileBottomNav) {
    mobileBottomNav.querySelectorAll(".mbn-item[data-mbn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.mbn;
        if (target === "dashboard") openDashboard();
        else if (target === "lesson") openLesson(currentLessonId, currentSkill);
        else if (target === "vocab-quiz") openVocabQuiz();
        else if (target === "exam-listening") openExamListening();
        else if (target === "mock-exam") openMockExam();
        else if (target === "my-vocab") openMyVocab();
        else if (target === "menu" && sidebarEl && backdropEl) {
          sidebarEl.classList.toggle("open");
          backdropEl.classList.toggle("open");
        }
      });
    });
  }

  if (mobileMenuBtn && sidebarEl && backdropEl) {
    mobileMenuBtn.addEventListener("click", () => {
      sidebarEl.classList.toggle("open");
      backdropEl.classList.toggle("open");
    });
  }

  if (backdropEl) {
    backdropEl.addEventListener("click", closeMobileMenu);
  }

  if (ttsRateSelect) {
    ttsRateSelect.addEventListener("change", () => {
      ttsRate = Number(ttsRateSelect.value) || 1;
    });
  }

  if (stopAudioBtn) {
    stopAudioBtn.addEventListener("click", () => {
      stopSpeaking();
      showToast("⏹ Đã dừng giọng đọc.");
    });
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const nextTheme = progress.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      saveProgress();
      showToast(
        nextTheme === "dark"
          ? "🌙 Đã chuyển sang giao diện Ban đêm (Deep Ocean)"
          : "☀️ Đã chuyển sang giao diện Ban ngày"
      );
    });
  }

  if (openSearchBtn && (!window.ME_EXTRAS_MODULE || typeof window.ME_EXTRAS_MODULE.openSearch !== "function")) {
    openSearchBtn.addEventListener("click", () => {
      if (window.ME_EXTRAS_MODULE && typeof window.ME_EXTRAS_MODULE.openSearch === "function") {
        window.ME_EXTRAS_MODULE.openSearch();
      }
    });
  }

  if (resetProgressBtn) {
    resetProgressBtn.addEventListener("click", () => {
      if (
        window.confirm(
          "Bạn có chắc muốn đặt lại toàn bộ tiến độ học và khóa lại từ Lesson 2 đến Lesson 8?"
        )
      ) {
        const keepTheme = progress.theme;
        progress = defaultProgress();
        progress.theme = keepTheme;
        saveProgress();
        applyTheme(progress.theme);
        currentLessonId = 1;
        updateTopbarStats();
        openDashboard();
        showToast("↺ Đã đặt lại toàn bộ tiến độ học.");
      }
    });
  }

  // Close Reading smart dictionary popover on outside click or scroll
  document.addEventListener("click", (e) => {
    if (!activePopoverEl) return;
    if (
      !activePopoverEl.contains(e.target) &&
      !(e.target && e.target.closest && e.target.closest(".inline-term-highlight"))
    ) {
      closeTermPopover();
    }
  });

  window.addEventListener(
    "scroll",
    () => {
      if (activePopoverEl) closeTermPopover();
    },
    { passive: true }
  );

  // Flashcard Keyboard Shortcuts (Space = flip, ArrowLeft/Right = prev/next, KeyS = speak) & Escape for Popover
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activePopoverEl) {
      closeTermPopover();
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (searchModalEl && !searchModalEl.hidden) return;
    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) {
      return;
    }

    // Lesson Vocab Flashcard shortcuts
    if (currentView === "lesson" && currentSkill === "vocab" && vocabMode === "flashcard") {
      const lesson = LESSONS.find((l) => l.id === currentLessonId);
      if (!lesson) return;
      const { filtered } = getFilteredLessonVocab(lesson);
      if (!filtered.length) return;
      const container = document.getElementById("skill-panel-container");
      if (!container) return;

      if (e.code === "Space") {
        e.preventDefault();
        flashcardFlipped = !flashcardFlipped;
        const fcEl = document.getElementById("vocab-flashcard");
        if (fcEl) fcEl.classList.toggle("flipped", flashcardFlipped);
        else renderVocabTab(lesson, container);
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        flashcardIdx = (flashcardIdx - 1 + filtered.length) % filtered.length;
        flashcardFlipped = false;
        renderVocabTab(lesson, container);
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        flashcardIdx = (flashcardIdx + 1) % filtered.length;
        flashcardFlipped = false;
        renderVocabTab(lesson, container);
      } else if (e.code === "KeyS") {
        e.preventDefault();
        speakText(filtered[flashcardIdx].term);
      }
      return;
    }

    // My Vocab Flashcard shortcuts
    if (currentView === "my-vocab" && myVocabMode === "flashcard") {
      const filtered = getFilteredSavedNotes();
      if (!filtered.length) return;

      if (e.code === "Space") {
        e.preventDefault();
        myVocabFcFlipped = !myVocabFcFlipped;
        const mvFcEl = document.getElementById("myvocab-flashcard");
        if (mvFcEl) mvFcEl.classList.toggle("flipped", myVocabFcFlipped);
        else renderMyVocabView();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        myVocabFcIdx = (myVocabFcIdx - 1 + filtered.length) % filtered.length;
        myVocabFcFlipped = false;
        renderMyVocabView();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        myVocabFcIdx = (myVocabFcIdx + 1) % filtered.length;
        myVocabFcFlipped = false;
        renderMyVocabView();
      } else if (e.code === "KeyS") {
        e.preventDefault();
        speakText(filtered[myVocabFcIdx].term);
      }
    }
  });

  // Init voices on load
  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
  }

  // Startup sequence
  applyTheme(progress.theme || "light");
  updateTopbarStats();
  updateSidebarAndProgress();
  renderCurrentView();

  // Initialize Extras Module (Global Ctrl+K Search, SVG Visuals, Mock Final Exam)
  if (window.ME_EXTRAS_MODULE && typeof window.ME_EXTRAS_MODULE.init === "function") {
    try {
      window.ME_EXTRAS_MODULE.init(window.ME_BRIDGE);
    } catch {}
  }
})();
