(function () {
  "use strict";

  const STORAGE_KEY = "maritime_english_progress_v1";
  const SKILLS = [
    { key: "vocab", label: "Từ vựng", icon: "📚" },
    { key: "reading", label: "Đọc hiểu", icon: "📖" },
    { key: "listening", label: "Nghe hiểu", icon: "🎧" },
    { key: "speaking", label: "Nói", icon: "🗣️" },
    { key: "writing", label: "Viết", icon: "✍️" },
    { key: "oral", label: "Vấn đáp", icon: "🎓", extraClass: "tab-oral" }
  ];

  const LESSONS = [...(window.LESSONS_1_4 || []), ...(window.LESSONS_5_8 || [])];
  const EXAM_SETS = window.EXAM_LISTENING_Q4 || [];
  const CLAIMS_VOCAB = window.CLAIMS_VOCAB || [];

  // Application State
  let progress = loadProgress();
  let currentView = "dashboard"; // "dashboard" | "exam-listening" | "lesson"
  let currentLessonId = 1;
  let currentSkill = "vocab";
  let currentExamTab = "set-1"; // "set-1".."set-8" | "claims-vocab"

  // Vocab state per render
  let vocabMode = "list"; // "list" | "flashcard"
  let vocabFilter = "all"; // "all" | "expression" | "slide" | "missed"
  let vocabSearch = "";
  let flashcardIdx = 0;
  let flashcardFlipped = false;

  // My Vocab Notes state
  let myVocabLessonFilter = "all";
  let myVocabSearch = "";
  let myVocabMode = "list"; // "list" | "flashcard"
  let myVocabFcIdx = 0;
  let myVocabFcFlipped = false;

  // Audio / Speech state
  let ttsRate = 1;
  let activeRecognition = null;
  let dialoguePlayToken = 0;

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
  const toastEl = document.getElementById("toast");

  // Vocab Quiz runtime state (not persisted)
  const DAILY_VQ_QUOTA = 6;
  let vqCurrentIdx = 0;
  let vqWordState = {}; // keyed by `${lessonId}::${term}` -> { step: 1|2, selIpa, selMeaning, ipaOpts, meaningOpts, step1Error, spellError }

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
    return { lessons, examDone: {}, savedNotes: [], userTranslations: {}, vocabQuiz: defaultVocabQuiz() };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      const base = defaultProgress();
      if (parsed && parsed.lessons) {
        LESSONS.forEach((l) => {
          if (parsed.lessons[l.id]) {
            base.lessons[l.id] = { ...base.lessons[l.id], ...parsed.lessons[l.id] };
          }
        });
      }
      if (parsed && parsed.examDone) {
        base.examDone = parsed.examDone;
      }
      if (parsed && Array.isArray(parsed.savedNotes)) {
        base.savedNotes = parsed.savedNotes;
      }
      if (parsed && parsed.userTranslations && typeof parsed.userTranslations === "object") {
        base.userTranslations = parsed.userTranslations;
      }
      if (parsed && parsed.vocabQuiz && typeof parsed.vocabQuiz === "object") {
        base.vocabQuiz.activeLessonId = Number(parsed.vocabQuiz.activeLessonId) || 1;
        if (parsed.vocabQuiz.passedByLesson) {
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
      return base;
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

  function isLessonUnlocked(lessonId) {
    if (lessonId <= 1) return true;
    return isLessonCompleted(lessonId - 1);
  }

  function getUnlockedCount() {
    return LESSONS.filter((l) => isLessonUnlocked(l.id)).length;
  }

  function markSkillDone(lessonId, skillKey, silent = false) {
    if (!progress.lessons[lessonId]) return;
    const wasCompleted = isLessonCompleted(lessonId);
    const alreadyDone = progress.lessons[lessonId][skillKey];
    progress.lessons[lessonId][skillKey] = true;
    saveProgress();
    updateSidebarAndProgress();

    const nowCompleted = isLessonCompleted(lessonId);
    if (!wasCompleted && nowCompleted) {
      if (lessonId < LESSONS.length) {
        showToast(`🎉 Hoàn thành Lesson ${lessonId}! Đã mở khóa Lesson ${lessonId + 1}!`);
      } else {
        showToast("🏆 Xuất sắc! Bạn đã hoàn thành toàn bộ 8 Lesson!");
      }
    } else if (!alreadyDone && !silent) {
      const skillObj = SKILLS.find((s) => s.key === skillKey);
      showToast(`✅ Đã lưu tiến độ: Lesson ${lessonId} — ${skillObj ? skillObj.label : skillKey}`);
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

  // ---------- Toast & Speech Utilities ----------
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3200);
  }

  function stopSpeaking() {
    dialoguePlayToken++;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    document.querySelectorAll(".dialogue-line.speaking-active").forEach((el) => {
      el.classList.remove("speaking-active");
    });
  }

  function speakText(text, onEnd) {
    if (!("speechSynthesis" in window)) {
      showToast("Trình duyệt không hỗ trợ đọc giọng nói (TTS).");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-GB";
    utter.rate = ttsRate;
    const voices = window.speechSynthesis.getVoices();
    const enVoice =
      voices.find((v) => v.lang.startsWith("en-GB")) ||
      voices.find((v) => v.lang.startsWith("en-US")) ||
      voices.find((v) => v.lang.startsWith("en"));
    if (enVoice) utter.voice = enVoice;
    if (onEnd) utter.onend = onEnd;
    window.speechSynthesis.speak(utter);
  }

  function playDialogueSequence(lines, cardId) {
    stopSpeaking();
    const token = ++dialoguePlayToken;
    let idx = 0;

    function next() {
      if (token !== dialoguePlayToken) return;
      document.querySelectorAll(`#${cardId} .dialogue-line`).forEach((el) => el.classList.remove("speaking-active"));
      if (idx >= lines.length) return;
      const lineEl = document.querySelector(`#${cardId} .dialogue-line[data-line="${idx}"]`);
      if (lineEl) {
        lineEl.classList.add("speaking-active");
        lineEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      const text = lines[idx].text;
      idx++;
      speakText(text, next);
    }
    next();
  }

  function startSpeechRecognition(targetText, resultEl, onDone) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      resultEl.innerHTML = `<span style="color:#e11d48">Trình duyệt chưa hỗ trợ nhận diện giọng nói (Web Speech API). Hãy dùng Chrome hoặc Edge.</span>`;
      return;
    }
    if (activeRecognition) {
      try { activeRecognition.stop(); } catch {}
    }
    stopSpeaking();
    const rec = new SR();
    activeRecognition = rec;
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    resultEl.innerHTML = `🎙️ <em>Đang nghe... Hãy đọc to câu tiếng Anh của bạn!</em>`;
    rec.onresult = (e) => {
      const said = e.results[0][0].transcript;
      const score = calcWordMatch(targetText, said);
      const color = score >= 70 ? "#059669" : score >= 40 ? "#d97706" : "#e11d48";
      resultEl.innerHTML = `
        <div><strong>Bạn đã nói:</strong> "${escapeHtml(said)}"</div>
        <div style="margin-top:4px;color:${color};font-weight:700">Độ khớp từ vựng: ${score}%</div>
      `;
      if (onDone) onDone(said, score);
    };
    rec.onerror = (e) => {
      resultEl.innerHTML = `<span style="color:#e11d48">Không nhận được giọng nói (${escapeHtml(e.error)}). Hãy kiểm tra quyền micro và thử lại.</span>`;
    };
    rec.start();
  }

  function calcWordMatch(target, actual) {
    const norm = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter(Boolean);
    const tWords = norm(target);
    const aWords = new Set(norm(actual));
    if (!tWords.length) return 0;
    let hits = 0;
    tWords.forEach((w) => {
      if (aWords.has(w)) hits++;
    });
    return Math.round((hits / tWords.length) * 100);
  }

  function escapeHtml(str) {
    return String(str)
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

  // ---------- Sidebar & Navigation ----------
  function updateSidebarAndProgress() {
    // Overall progress across 8 lessons * 6 skills = 48 items
    const totalSkills = LESSONS.length * SKILLS.length;
    const doneSkills = LESSONS.reduce((sum, l) => sum + getLessonDoneCount(l.id), 0);
    const pct = totalSkills ? Math.round((doneSkills / totalSkills) * 100) : 0;

    overallPctEl.textContent = `${pct}%`;
    overallBarEl.style.width = `${pct}%`;
    if (unlockedCountEl) {
      unlockedCountEl.textContent = `Đã mở khóa: ${getUnlockedCount()}/${LESSONS.length} bài`;
    }
    if (savedNotesBadgeEl) {
      savedNotesBadgeEl.textContent = String((progress.savedNotes || []).length);
    }
    if (vqNavBadgeEl) {
      const activeVqLesson = getHighestUnlockedVqLesson();
      vqNavBadgeEl.textContent = `L${activeVqLesson}`;
    }
    if (mbnNotesBadgeEl) {
      const cnt = (progress.savedNotes || []).length;
      mbnNotesBadgeEl.textContent = String(cnt);
      mbnNotesBadgeEl.classList.toggle("is-zero", cnt === 0);
    }
    if (mobileBottomNav) {
      mobileBottomNav.querySelectorAll(".mbn-item[data-mbn]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mbn === currentView);
      });
    }

    // Update top-level nav active state
    document.querySelectorAll(".sidebar .nav-item[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === currentView);
    });

    // Populate 8 lessons
    lessonNavList.innerHTML = LESSONS.map((l) => {
      const unlocked = isLessonUnlocked(l.id);
      const completed = isLessonCompleted(l.id);
      const doneCnt = getLessonDoneCount(l.id);
      const isActive = currentView === "lesson" && currentLessonId === l.id;
      const badge = !unlocked
        ? `<span class="nav-status-badge" title="Hoàn thành Lesson ${l.id - 1} để mở khóa">🔒</span>`
        : completed
          ? `<span class="nav-status-badge" title="Đã hoàn thành">✅</span>`
          : `<span class="nav-status-badge" style="color:#38bdf8">${doneCnt}/6</span>`;

      return `
        <button class="nav-item ${isActive ? "active" : ""} ${!unlocked ? "locked" : ""}" data-lesson="${l.id}">
          <span class="nav-icon">${l.icon}</span>
          <span class="nav-text">Lesson ${l.number}: ${escapeHtml(l.title)}</span>
          ${badge}
        </button>
      `;
    }).join("");

    lessonNavList.querySelectorAll(".nav-item[data-lesson]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.lesson);
        openLesson(id);
      });
    });
  }

  function closeMobileMenu() {
    sidebarEl.classList.remove("open");
    backdropEl.classList.remove("open");
  }

  function openLesson(lessonId, skill = "vocab") {
    if (!isLessonUnlocked(lessonId)) {
      showToast(`🔒 Bạn cần hoàn thành đủ 6 phần của Lesson ${lessonId - 1} để mở khóa Lesson ${lessonId}!`);
      return;
    }
    stopSpeaking();
    currentView = "lesson";
    currentLessonId = lessonId;
    currentSkill = skill;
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
    stopSpeaking();
    currentView = "dashboard";
    closeMobileMenu();
    updateSidebarAndProgress();
    renderCurrentView();
  }

  function openExamListening() {
    stopSpeaking();
    currentView = "exam-listening";
    closeMobileMenu();
    updateSidebarAndProgress();
    renderCurrentView();
  }

  function openMyVocab() {
    stopSpeaking();
    currentView = "my-vocab";
    closeMobileMenu();
    updateSidebarAndProgress();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openVocabQuiz(lessonId) {
    stopSpeaking();
    if (!progress.vocabQuiz) progress.vocabQuiz = defaultVocabQuiz();
    const targetId = lessonId || progress.vocabQuiz.activeLessonId || 1;
    if (!isVqLessonUnlocked(targetId)) {
      showToast(`🔒 Bạn cần dò hết 100% từ vựng của Lesson ${targetId - 1} để mở khóa Lesson ${targetId}!`);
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

  function renderCurrentView() {
    if (currentView === "dashboard") {
      renderDashboard();
    } else if (currentView === "exam-listening") {
      renderExamListening();
    } else if (currentView === "my-vocab") {
      renderMyVocabView();
    } else if (currentView === "vocab-quiz") {
      renderVocabQuizView();
    } else {
      renderLessonView();
    }
  }

  // ---------- Dedicated Daily Vocab Quiz Helpers (6 words/day, random, full lesson) ----------
  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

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
    if (lessonId <= 1) return true;
    return isVqLessonComplete(lessonId - 1);
  }

  function getHighestUnlockedVqLesson() {
    let highest = 1;
    LESSONS.forEach((l) => {
      if (isVqLessonUnlocked(l.id)) highest = l.id;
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
        roundsToday: (session && session.date === today ? (session.roundsToday || 1) + 1 : 1)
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

    // Pick 3 distinct distractor IPAs
    const ipaPool = shuffleArray(sameLessonOthers.concat(fallbackOthers))
      .map((v) => v.ipa)
      .filter((ipa) => ipa && ipa !== wordObj.ipa);
    const uniqueIpas = [];
    for (const ipa of ipaPool) {
      if (!uniqueIpas.includes(ipa)) uniqueIpas.push(ipa);
      if (uniqueIpas.length === 3) break;
    }
    const ipaOpts = shuffleArray([wordObj.ipa || "/—/", ...uniqueIpas]);

    // Pick 3 distinct distractor Meanings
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
        step: 1, // 1 = IPA + Meaning check, 2 = Spelling check (term hidden)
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
    // Also accept without parenthetical notes or "= alias"
    const parts = exact
      .split("=")
      .map((p) => clean(p.replace(/\(.*?\)/g, "")))
      .filter(Boolean);
    if (parts.some((p) => p === got)) return true;
    // Accept without leading "to "
    if (parts.some((p) => p.replace(/^to\s+/, "") === got.replace(/^to\s+/, ""))) return true;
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

    breadcrumbEl.textContent = `Dò từ vựng (6 từ/ngày) — Lesson ${lesson.number}: ${lesson.title}`;

    const session = lessonDone ? null : ensureDailyVqBatch(lesson.id, false);
    const batch = session ? session.batch : [];
    const passedTodaySet = new Set(session ? session.passedToday : []);
    const batchDone = !lessonDone && batch.length > 0 && batch.every((t) => passedTodaySet.has(t));

    // Auto-advance vqCurrentIdx to first unfinished word in batch
    if (!lessonDone && !batchDone && batch.length) {
      if (vqCurrentIdx >= batch.length || passedTodaySet.has(batch[vqCurrentIdx])) {
        const firstPending = batch.findIndex((t) => !passedTodaySet.has(t));
        vqCurrentIdx = firstPending >= 0 ? firstPending : 0;
      }
    }

    const daysLeft = Math.ceil(remainingCount / DAILY_VQ_QUOTA);

    // Build main body card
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
                ? `<button class="btn-ghost" id="vq-next-lesson-btn" style="background:#fff;color:#065f46;border:none">Sang dò Lesson ${lesson.number + 1} →</button>`
                : ""
            }
            <button class="btn-ghost btn-sm" id="vq-reset-lesson-btn" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.3)">↺ Dò lại Lesson ${lesson.number}</button>
          </div>
        </div>
      `;
    } else if (batchDone) {
      quizBodyHtml = `
        <div class="vq-question-card" style="text-align:center;padding:28px 20px;">
          <div style="font-size:42px;margin-bottom:8px;">🎉</div>
          <h3 style="font-size:19px;color:var(--navy-900);margin-bottom:6px;">
            Hoàn thành mục tiêu ${batch.length}/${batch.length} từ hôm nay (${getTodayKey()})!
          </h3>
          <p style="font-size:14px;color:var(--slate-500);max-width:520px;margin:0 auto 18px;">
            Bạn đã dò được <strong>${passedCount}/${totalWords} từ</strong> của Lesson ${lesson.number}.
            Còn lại <strong>${remainingCount} từ</strong> (dự kiến khoảng ${daysLeft} ngày nữa sẽ dò hết để qua Lesson ${lesson.number + 1}).
            Hãy quay lại vào ngày mai để dò 6 từ ngẫu nhiên tiếp theo!
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn-primary" id="vq-extra-batch-btn">⚡ Dò thêm 6 từ nữa ngay hôm nay</button>
            <button class="btn-ghost" id="vq-goto-notes-btn">📝 Xem Sổ từ vựng của tôi</button>
          </div>
        </div>
      `;
    } else if (batch.length) {
      const currentTerm = batch[vqCurrentIdx];
      const wordObj = lesson.vocab.find((v) => v.term === currentTerm) || lesson.vocab[0];
      const ws = getOrInitWordState(lesson, wordObj);
      const isPassedCurrent = passedTodaySet.has(wordObj.term);

      quizBodyHtml = `
        <div class="vq-question-card">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <strong style="color:var(--navy-900);font-size:14px;">📅 Đợt dò hôm nay (${passedTodaySet.size}/${batch.length} từ đã đạt)</strong>
            <button class="btn-ghost btn-sm" id="vq-pin-word-btn">📌 Lưu từ này vào Sổ từ vựng</button>
          </div>

          <div class="vq-word-dots">
            ${batch
              .map((t, idx) => {
                const isDone = passedTodaySet.has(t);
                const isCur = idx === vqCurrentIdx;
                return `<button class="vq-dot ${isDone ? "passed" : ""} ${isCur ? "current" : ""}" data-vq-dot="${idx}" title="Từ ${idx + 1}/${batch.length}">
                  ${isDone ? "✓" : idx + 1}
                </button>`;
              })
              .join("")}
          </div>

          ${
            ws.step === 1
              ? `
            <div style="background:linear-gradient(135deg,#f0f9ff,#e0f2fe);border:1px solid #bae6fd;border-radius:14px;padding:18px;margin-bottom:16px;text-align:center;">
              <div style="font-size:11.5px;font-weight:700;color:var(--ocean-600);text-transform:uppercase;letter-spacing:0.06em;">
                BƯỚC 1/2 • KIỂM TRA PHIÊN ÂM IPA &amp; NGHĨA TIẾNG VIỆT
              </div>
              <div style="font-size:24px;font-weight:800;color:var(--navy-900);margin:8px 0;">
                ${escapeHtml(wordObj.term)}
              </div>
              <button class="btn-primary btn-sm" id="vq-speak-btn">🔊 Nghe phát âm</button>
            </div>

            <div class="vq-section-box">
              <div class="vq-section-title">
                <span>1. Chọn phiên âm IPA đúng của từ trên:</span>
                <span style="font-size:11.5px;color:var(--slate-500)">IPA</span>
              </div>
              <div class="vq-choices-grid">
                ${ws.ipaOpts
                  .map(
                    (ipa, i) => `
                  <button class="vq-choice-btn ipa-choice ${ws.selIpa === ipa ? "selected" : ""}" data-pick-ipa="${i}">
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
                <span style="font-size:11.5px;color:var(--slate-500)">Nghĩa</span>
              </div>
              <div class="vq-choices-grid">
                ${ws.meaningOpts
                  .map(
                    (m, i) => `
                  <button class="vq-choice-btn ${ws.selMeaning === m ? "selected" : ""}" data-pick-meaning="${i}">
                    ${escapeHtml(m)}
                  </button>
                `
                  )
                  .join("")}
              </div>
            </div>

            ${ws.step1Error ? `<div style="color:#e11d48;font-size:13.5px;font-weight:700;margin-bottom:12px;">❌ ${escapeHtml(ws.step1Error)}</div>` : ""}

            <button class="btn-primary" id="vq-check-step1-btn" style="width:100%;">
              ✓ Kiểm tra IPA &amp; Nghĩa → Sang Bước 2 (Gõ từ vựng)
            </button>
          `
              : `
            <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:1px solid #6ee7b7;border-radius:14px;padding:18px;margin-bottom:16px;text-align:center;">
              <div style="font-size:11.5px;font-weight:700;color:#065f46;text-transform:uppercase;letter-spacing:0.06em;">
                BƯỚC 2/2 • GÕ LẠI TỪ VỰNG TIẾNG ANH (ĐÃ ẨN TỪ GỐC)
              </div>
              <div style="font-size:19px;font-weight:800;color:var(--navy-900);margin:8px 0 4px;">
                ${escapeHtml(wordObj.meaning)}
              </div>
              ${wordObj.ipa ? `<div class="vocab-ipa" style="margin-bottom:10px;">${escapeHtml(wordObj.ipa)}</div>` : ""}
              <div>
                <button class="btn-primary btn-sm" id="vq-speak-btn">🔊 Nghe lại phát âm</button>
              </div>
            </div>

            <div class="vq-section-box">
              <div class="vq-section-title">
                <span>3. Gõ chính xác từ / cụm từ tiếng Anh tương ứng:</span>
                <span style="font-size:11.5px;color:var(--slate-500)">Gợi ý: ${escapeHtml(wordObj.term.charAt(0))}... (${wordObj.term.length} ký tự)</span>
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
              ${ws.spellError ? `<div style="color:#e11d48;font-size:13px;font-weight:700;margin-top:8px;">❌ ${escapeHtml(ws.spellError)}</div>` : ""}
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn-success" id="vq-check-step2-btn" style="flex:1;">
                ✓ Xác nhận từ vựng ${isPassedCurrent ? "(Đã đạt)" : ""}
              </button>
              <button class="btn-ghost btn-sm" id="vq-show-spell-hint-btn">👁 Xem đáp án</button>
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
          Mục kiểm tra độc lập cho từng Lesson. Mỗi ngày hệ thống bốc ngẫu nhiên <strong>6 từ chưa thuộc</strong> — kiểm tra đủ <strong>IPA + Nghĩa + Gõ chính tả</strong>. Khi dò hết 100% từ của Lesson hiện tại mới mở khóa sang Lesson tiếp theo!
        </div>

        <div class="vq-lesson-strip">
          ${LESSONS.map((l) => {
            const unlocked = isVqLessonUnlocked(l.id);
            const done = isVqLessonComplete(l.id);
            const cnt = getVqPassedSet(l.id).size;
            const tot = l.vocab.length;
            const active = l.id === lesson.id;
            return `
              <button class="vq-lesson-pill ${active ? "active" : ""} ${done ? "done" : ""} ${!unlocked ? "locked" : ""}" data-vq-lesson="${l.id}">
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

    // Wire lesson switcher pills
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
          const added = addSavedNote({
            term: wordObj.term,
            ipa: wordObj.ipa,
            meaning: wordObj.meaning,
            lessonId: lesson.id,
            lessonTitle: `Lesson ${lesson.number}: ${lesson.title}`,
            sourceText: "Dò từ vựng (6 từ/ngày)",
            note: "Lưu lại khi dò từ vựng"
          });
          showToast(added ? `📌 Đã lưu "${wordObj.term}" vào Sổ từ vựng!` : `"${wordObj.term}" đã có trong Sổ từ vựng.`);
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
            // Record passed!
            if (!progress.vocabQuiz.passedByLesson[lesson.id].includes(wordObj.term)) {
              progress.vocabQuiz.passedByLesson[lesson.id].push(wordObj.term);
            }
            if (!session.passedToday.includes(wordObj.term)) {
              session.passedToday.push(wordObj.term);
            }
            delete vqWordState[`${lesson.id}::${wordObj.term}`];
            saveProgress();
            updateSidebarAndProgress();

            if (isVqLessonComplete(lesson.id)) {
              showToast(`🏆 Đã dò hết 100% từ vựng Lesson ${lesson.number}!`);
            } else {
              showToast(`✅ Chính xác! "${wordObj.term}" đã được ghi nhận!`);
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

  // ---------- Reading Translation Checker & Auto Take-Notes ----------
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
    const key = term.toLowerCase().trim();
    return (progress.savedNotes || []).some(
      (n) => n.lessonId === lessonId && n.term.toLowerCase().trim() === key
    );
  }

  function addSavedNote({ term, ipa, meaning, lessonId, lessonTitle, sourceText, note }) {
    if (!progress.savedNotes) progress.savedNotes = [];
    if (isTermSaved(lessonId, term)) return false;
    progress.savedNotes.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      term,
      ipa: ipa || "",
      meaning: meaning || "",
      lessonId,
      lessonTitle: lessonTitle || "",
      sourceText: sourceText || "",
      note: note || "Chưa dịch được khi luyện đọc hiểu",
      addedAt: new Date().toLocaleDateString("vi-VN")
    });
    saveProgress();
    updateSidebarAndProgress();
    return true;
  }

  function removeSavedNoteById(noteId) {
    progress.savedNotes = (progress.savedNotes || []).filter((n) => n.id !== noteId);
    saveProgress();
    updateSidebarAndProgress();
  }

  function toggleSavedNoteForLesson(lesson, v, sourceText) {
    const key = v.term.toLowerCase().trim();
    const existing = (progress.savedNotes || []).find(
      (n) => n.lessonId === lesson.id && n.term.toLowerCase().trim() === key
    );
    if (existing) {
      removeSavedNoteById(existing.id);
      return false;
    } else {
      addSavedNote({
        term: v.term,
        ipa: v.ipa,
        meaning: v.meaning,
        lessonId: lesson.id,
        lessonTitle: `Lesson ${lesson.number}: ${lesson.title}`,
        sourceText: sourceText || ""
      });
      return true;
    }
  }

  function extractTermsInText(lesson, textObj) {
    const rawText = (textObj.paragraphs || []).join(" ").toLowerCase();
    const cleanText = rawText.replace(/[’']/g, "'");
    const matched = [];

    (lesson.vocab || []).forEach((v) => {
      // Clean term for matching: strip leading "to ", parentheticals, "= ...", "smt/smb", "..."
      let base = v.term
        .toLowerCase()
        .replace(/\(.*?\)/g, "")
        .replace(/=.*$/g, "")
        .replace(/\bsmt\/smb\b|\bsb\b|\bsomething\b|\bone's\b|\.\.\./g, "")
        .replace(/^to\s+be\s+/, "")
        .replace(/^to\s+/, "")
        .replace(/[’']/g, "'")
        .replace(/\s+/g, " ")
        .trim();

      if (!base || base.length < 3) return;

      // Build candidate patterns (handle simple plural/past/gerund stems)
      const candidates = [base];
      if (base.startsWith("'")) candidates.push(base.slice(1));
      if (base.includes("-")) candidates.push(base.replace(/-/g, " "));
      if (!base.includes(" ")) {
        if (base.endsWith("y") && base.length > 4) {
          candidates.push(base.slice(0, -1) + "ied", base.slice(0, -1) + "ies");
        } else if (base.endsWith("e") && base.length > 4) {
          candidates.push(base + "d", base + "s", base.slice(0, -1) + "ing");
        } else {
          candidates.push(base + "s", base + "es", base + "ed", base + "ing");
        }
      }

      const found = candidates.some((cand) => {
        if (!cand || cand.length < 3) return false;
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

    const stopWords = new Set(["cua", "cho", "voi", "ve", "la", "cac", "mot", "duoc", "bi", "trong", "tren", "nhu", "khi", "va", "hay", "hoac", "de", "viec", "su", "tinh", "do", "ai", "gi", "nguoi", "tau"]);

    return variants.some((variant) => {
      const vPlain = stripDiacritics(variant);
      if (uNorm.includes(variant) || uPlain.includes(vPlain)) return true;
      // For multi-word Vietnamese meanings, check if core content words appear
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

  // ---------- View 1: Dashboard ----------
  function renderDashboard() {
    breadcrumbEl.textContent = "Bảng điều khiển — Lộ trình 8 Chủ đề";
    const completedLessonsCount = LESSONS.filter((l) => isLessonCompleted(l.id)).length;
    const totalVocab = LESSONS.reduce((s, l) => s + l.vocab.length, 0) + CLAIMS_VOCAB.length;
    const totalOral = LESSONS.reduce((s, l) => s + l.oral.length, 0);

    // Find next active lesson
    const nextLesson = LESSONS.find((l) => isLessonUnlocked(l.id) && !isLessonCompleted(l.id)) || LESSONS[0];

    mainContent.innerHTML = `
      <section class="hero-card">
        <h1>⚓ Maritime English Hub — 8 Chủ Đề Hàng Hải</h1>
        <p>
          Học trọn bộ <strong>Từ vựng (kèm phiên âm IPA từ slide NTU)</strong>, <strong>Đọc hiểu</strong>,
          <strong>Nghe điền từ</strong>, <strong>Nói hội thoại</strong>, <strong>Viết</strong> và
          <strong>Vấn đáp (Oral Exam)</strong>. Hoàn thành đủ 6 phần của từng Lesson để tự động lưu tiến độ và mở khóa Lesson tiếp theo!
        </p>
        <div class="hero-stats">
          <div class="hero-stat-pill">📘 ${completedLessonsCount}/${LESSONS.length} Lesson hoàn thành</div>
          <div class="hero-stat-pill">📚 ${totalVocab}+ Từ vựng &amp; IPA</div>
          <div class="hero-stat-pill">🎓 ${totalOral} Câu hỏi Vấn đáp</div>
          <div class="hero-stat-pill">🎧 8 Đề nghe Q4 có Audio</div>
        </div>
        <div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:10px;">
          <button class="btn-primary" id="hero-continue-btn">▶ Tiếp tục học Lesson ${nextLesson.number}: ${escapeHtml(nextLesson.title)}</button>
          <button class="btn-ghost" id="hero-exam-btn" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.25)">🎧 Luyện Đề Nghe Q4</button>
        </div>
      </section>

      <div class="section-header">
        <h2>Lộ trình 8 Chủ đề (Mở khóa tuần tự)</h2>
        <span style="font-size:13px;color:var(--slate-500)">🔒 Học xong Lesson trước mới mở Lesson tiếp theo</span>
      </div>

      <div class="lessons-grid">
        ${LESSONS.map((l) => {
          const unlocked = isLessonUnlocked(l.id);
          const completed = isLessonCompleted(l.id);
          const st = progress.lessons[l.id] || {};
          const doneCnt = getLessonDoneCount(l.id);
          const badgeClass = !unlocked ? "locked" : completed ? "done" : "";
          const badgeText = !unlocked
            ? `🔒 Đang khóa`
            : completed
              ? `✅ Hoàn thành (6/6)`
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
              <p style="font-size:13px;color:var(--slate-700)">${escapeHtml(l.summary)}</p>
              ${
                !unlocked
                  ? `<div class="lock-notice">🔒 Hoàn thành <strong>Lesson ${l.number - 1}</strong> để mở khóa bài này.</div>`
                  : `<div class="lesson-skill-dots">
                      ${SKILLS.map((s) => `<span class="skill-chip ${st[s.key] ? "done" : ""}">${st[s.key] ? "✓" : s.icon} ${s.label}</span>`).join("")}
                    </div>`
              }
            </article>
          `;
        }).join("")}
      </div>
    `;

    document.getElementById("hero-continue-btn").addEventListener("click", () => openLesson(nextLesson.id));
    document.getElementById("hero-exam-btn").addEventListener("click", openExamListening);
    mainContent.querySelectorAll("[data-open-lesson]").forEach((card) => {
      card.addEventListener("click", () => openLesson(Number(card.dataset.openLesson)));
    });
  }

  // ---------- View 2: Lesson View (6 Skills) ----------
  function renderLessonView() {
    const lesson = LESSONS.find((l) => l.id === currentLessonId);
    if (!lesson) return;
    const st = progress.lessons[lesson.id] || {};
    const doneCnt = getLessonDoneCount(lesson.id);
    const completed = isLessonCompleted(lesson.id);

    breadcrumbEl.textContent = `Lesson ${lesson.number}: ${lesson.title} (${doneCnt}/6)`;

    const unlockBannerHtml = completed
      ? `<div class="lesson-unlock-banner">
          <div>
            <h3>🎉 Chúc mừng! Bạn đã hoàn thành Lesson ${lesson.number}: ${escapeHtml(lesson.title)}</h3>
            <p>${
              lesson.id < LESSONS.length
                ? `Lesson ${lesson.id + 1} đã được mở khóa và tiến độ đã được lưu tự động.`
                : `Bạn đã chinh phục trọn vẹn cả 8 chủ đề Tiếng Anh Hàng Hải!`
            }</p>
          </div>
          ${
            lesson.id < LESSONS.length
              ? `<button class="btn-ghost" id="go-next-lesson-btn" style="background:#fff;color:#065f46;border:none">Mở Lesson ${lesson.id + 1} →</button>`
              : `<button class="btn-ghost" id="go-exam-from-banner" style="background:#fff;color:#065f46;border:none">Luyện Đề Nghe Q4 →</button>`
          }
        </div>`
      : "";

    mainContent.innerHTML = `
      ${unlockBannerHtml}
      <section class="lesson-header">
        <div class="lesson-header-top">
          <div>
            <span class="lesson-badge ${completed ? "done" : ""}">LESSON ${lesson.number} • ${doneCnt}/6 PHẦN HOÀN THÀNH</span>
            <h1>${lesson.icon} ${escapeHtml(lesson.title)}</h1>
            <p>${escapeHtml(lesson.titleVi)} — ${escapeHtml(lesson.summary)}</p>
          </div>
          <button class="btn-ghost btn-sm" id="back-dashboard-btn">← Bảng điều khiển</button>
        </div>

        <div class="skill-tabs" role="tablist">
          ${SKILLS.map((s) => {
            const isActive = currentSkill === s.key;
            const isDone = !!st[s.key];
            return `
              <button class="skill-tab ${s.extraClass || ""} ${isActive ? "active" : ""} ${isDone ? "skill-done" : ""}" data-skill="${s.key}">
                <span>${s.icon}</span>
                <span>${s.label}</span>
                ${isDone ? `<span class="tab-check">✓</span>` : ""}
              </button>
            `;
          }).join("")}
        </div>
      </section>

      <div id="skill-panel-container"></div>
    `;

    document.getElementById("back-dashboard-btn").addEventListener("click", openDashboard);
    const nextBtn = document.getElementById("go-next-lesson-btn");
    if (nextBtn) nextBtn.addEventListener("click", () => openLesson(lesson.id + 1));
    const examBtn = document.getElementById("go-exam-from-banner");
    if (examBtn) examBtn.addEventListener("click", openExamListening);

    mainContent.querySelectorAll(".skill-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        stopSpeaking();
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
  }

  function renderSkillCompleteBar(lesson, skillKey, hintText) {
    const isDone = !!(progress.lessons[lesson.id] && progress.lessons[lesson.id][skillKey]);
    const idx = SKILLS.findIndex((s) => s.key === skillKey);
    const nextSkill = SKILLS[idx + 1];
    return `
      <div class="skill-complete-bar ${isDone ? "is-done" : ""}">
        <div>
          <strong>${isDone ? "✅ Bạn đã hoàn thành phần này" : "📌 Xác nhận hoàn thành phần học"}</strong>
          <div style="font-size:12.5px;color:var(--slate-500)">${escapeHtml(hintText)}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="${isDone ? "btn-ghost" : "btn-success"} btn-sm" id="toggle-skill-complete-btn">
            ${isDone ? "↺ Bỏ đánh dấu" : "✓ Đánh dấu hoàn thành phần này"}
          </button>
          ${
            nextSkill
              ? `<button class="btn-primary btn-sm" id="goto-next-skill-btn">Sang phần ${nextSkill.label} →</button>`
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
      const nextSkill = SKILLS[idx + 1];
      if (nextSkill) {
        nextSkillBtn.addEventListener("click", () => {
          stopSpeaking();
          currentSkill = nextSkill.key;
          renderLessonView();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      }
    }
  }

  // ---- Skill 1: Vocabulary ----
  function renderVocabTab(lesson, container) {
    const lessonSavedTerms = new Set(
      (progress.savedNotes || [])
        .filter((n) => n.lessonId === lesson.id)
        .map((n) => n.term.toLowerCase().trim())
    );

    const filtered = lesson.vocab.filter((v) => {
      const matchCat =
        vocabFilter === "all" ||
        (vocabFilter === "missed"
          ? lessonSavedTerms.has(v.term.toLowerCase().trim())
          : v.category === vocabFilter);
      const q = vocabSearch.trim().toLowerCase();
      const matchQ = !q || v.term.toLowerCase().includes(q) || v.meaning.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    if (flashcardIdx >= filtered.length) flashcardIdx = 0;

    const exprCount = lesson.vocab.filter((v) => v.category === "expression").length;
    const slideCount = lesson.vocab.filter((v) => v.category === "slide").length;
    const missedCount = lesson.vocab.filter((v) => lessonSavedTerms.has(v.term.toLowerCase().trim())).length;

    let bodyHtml = "";
    if (vocabMode === "flashcard") {
      if (!filtered.length) {
        bodyHtml = `<p style="text-align:center;color:var(--slate-500);padding:24px">Không tìm thấy từ vựng phù hợp.</p>`;
      } else {
        const card = filtered[flashcardIdx];
        bodyHtml = `
          <div class="flashcard-stage">
            <div class="flashcard ${flashcardFlipped ? "flipped" : ""}" id="vocab-flashcard">
              <div class="flashcard-label">
                ${flashcardFlipped ? "NGHĨA TIẾNG VIỆT" : "THUẬT NGỮ HÀNG HẢI"} • THẺ ${flashcardIdx + 1}/${filtered.length}
              </div>
              <div class="flashcard-main">${escapeHtml(flashcardFlipped ? card.meaning : card.term)}</div>
              ${!flashcardFlipped && card.ipa ? `<div class="vocab-ipa">${escapeHtml(card.ipa)}</div>` : ""}
              ${flashcardFlipped && card.example ? `<div class="flashcard-hint">"${escapeHtml(card.example)}"</div>` : `<div class="flashcard-hint">👆 Nhấn vào thẻ để lật xem ${flashcardFlipped ? "tiếng Anh" : "nghĩa tiếng Việt"}</div>`}
            </div>
            <div class="flashcard-controls">
              <button class="btn-ghost btn-sm" id="fc-prev">← Trước</button>
              <button class="btn-primary btn-sm" id="fc-speak">🔊 Nghe phát âm</button>
              <button class="btn-ghost btn-sm" id="fc-next">Tiếp →</button>
            </div>
          </div>
        `;
      }
    } else {
      bodyHtml = `
        <div class="vocab-grid">
          ${filtered
            .map(
              (v, i) => `
            <div class="vocab-item">
              <div class="vocab-item-head">
                <div>
                  <div class="vocab-term">${escapeHtml(v.term)}</div>
                  ${v.ipa ? `<span class="vocab-ipa">${escapeHtml(v.ipa)}</span>` : ""}
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span class="vocab-cat-tag ${v.category}">${v.category === "expression" ? "Cụm từ" : "Slide NTU"}</span>
                  <button class="icon-btn" data-speak-vocab="${i}" title="Nghe phát âm">🔊</button>
                </div>
              </div>
              <div class="vocab-meaning">${escapeHtml(v.meaning)}</div>
              ${v.example ? `<div class="vocab-example">"${escapeHtml(v.example)}"</div>` : ""}
            </div>
          `
            )
            .join("")}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="panel">
        <div class="panel-title">📚 Từ vựng &amp; Cụm từ chuyên ngành (${lesson.vocab.length} mục)</div>
        <div class="panel-sub">Tổng hợp đầy đủ Expressions trong giáo trình và Từ vựng kèm phiên âm IPA trích từ slide bài giảng NTU.</div>

        <div class="vocab-toolbar">
          <div class="filter-pills">
            <button class="filter-pill ${vocabFilter === "all" ? "active" : ""}" data-vfilter="all">Tất cả (${lesson.vocab.length})</button>
            <button class="filter-pill ${vocabFilter === "expression" ? "active" : ""}" data-vfilter="expression">Cụm từ (${exprCount})</button>
            <button class="filter-pill ${vocabFilter === "slide" ? "active" : ""}" data-vfilter="slide">Từ vựng Slide (${slideCount})</button>
            <button class="filter-pill ${vocabFilter === "missed" ? "active" : ""}" data-vfilter="missed">📝 Từ chưa dịch (${missedCount})</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input type="text" class="vocab-search" id="vocab-search-input" placeholder="Tìm từ tiếng Anh hoặc nghĩa..." value="${escapeHtml(vocabSearch)}" />
            <button class="btn-secondary btn-sm" id="toggle-vocab-mode">
              ${vocabMode === "list" ? "🃏 Chế độ Flashcard" : "📋 Chế độ Danh sách"}
            </button>
          </div>
        </div>

        ${bodyHtml}
        ${renderSkillCompleteBar(lesson, "vocab", "Ôn tập danh sách hoặc Flashcard xong hãy đánh dấu hoàn thành phần Từ vựng.")}
      </div>
    `;

    container.querySelectorAll("[data-vfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        vocabFilter = btn.dataset.vfilter;
        flashcardIdx = 0;
        flashcardFlipped = false;
        renderVocabTab(lesson, container);
      });
    });

    const searchInput = document.getElementById("vocab-search-input");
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

    document.getElementById("toggle-vocab-mode").addEventListener("click", () => {
      vocabMode = vocabMode === "list" ? "flashcard" : "list";
      flashcardFlipped = false;
      renderVocabTab(lesson, container);
    });

    if (vocabMode === "flashcard" && filtered.length) {
      document.getElementById("vocab-flashcard").addEventListener("click", () => {
        flashcardFlipped = !flashcardFlipped;
        renderVocabTab(lesson, container);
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
    } else {
      container.querySelectorAll("[data-speak-vocab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = filtered[Number(btn.dataset.speakVocab)];
          if (item) speakText(item.term);
        });
      });
    }

    wireSkillCompleteBar(lesson, "vocab");
  }

  // ---- Skill 2: Reading ----
  function renderReadingTab(lesson, container) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-title">📖 Bài đọc hiểu (Reading Comprehension)</div>
        <div class="panel-sub">Nghe đọc bài mẫu bằng giọng tiếng Anh, xem bản tóm tắt dịch tiếng Việt và trả lời câu hỏi trắc nghiệm.</div>

        ${lesson.reading
          .map(
            (r, idx) => `
          <div class="reading-block">
            <div class="reading-block-header">
              <h3>${escapeHtml(r.title)}</h3>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn-primary btn-sm" data-read-tts="${idx}">🔊 Nghe toàn bài</button>
                <button class="btn-ghost btn-sm" data-toggle-trans="${idx}">🇻🇳 Hiện/Ẩn dịch nghĩa</button>
              </div>
            </div>
            <div class="reading-paragraphs">
              ${r.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
            </div>
            <div class="translation-box" id="reading-trans-${idx}">
              <strong>Tóm tắt tiếng Việt tham khảo:</strong> ${escapeHtml(r.translation)}
            </div>

            <div class="translate-practice-box">
              <div class="translate-practice-head">
                <strong>✍️ Tự dịch đoạn văn sang tiếng Việt &amp; Kiểm tra từ vựng</strong>
                <span style="font-size:12px;color:var(--slate-500)">Từ nào bạn chưa dịch được sẽ tự động Take Notes vào Sổ từ vựng</span>
              </div>
              <textarea
                class="writing-textarea"
                id="reading-user-trans-${idx}"
                placeholder="Nhập bản dịch tiếng Việt của bạn cho đoạn văn trên tại đây..."
              >${escapeHtml((progress.userTranslations && progress.userTranslations[`${lesson.id}-${idx}`]) || "")}</textarea>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <button class="btn-primary btn-sm" data-check-trans="${idx}">✓ Kiểm tra bản dịch &amp; Take Notes từ chưa dịch</button>
                <button class="btn-ghost btn-sm" data-open-my-vocab-inline="1">📝 Xem Sổ từ vựng (${(progress.savedNotes || []).length})</button>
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
            <button class="btn-primary" id="check-reading-quiz-btn">✓ Chấm điểm Đọc hiểu</button>
            <span id="reading-quiz-result" style="font-weight:700;font-size:14px;"></span>
          </div>
        </div>

        ${renderSkillCompleteBar(lesson, "reading", "Trả lời đúng từ 50% câu hỏi đọc hiểu trở lên sẽ tự động hoàn thành phần này.")}
      </div>
    `;

    container.querySelectorAll("[data-read-tts]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = lesson.reading[Number(btn.dataset.readTts)];
        if (r) speakText(r.paragraphs.join(" "));
      });
    });

    container.querySelectorAll("[data-toggle-trans]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const box = document.getElementById(`reading-trans-${btn.dataset.toggleTrans}`);
        if (box) box.classList.toggle("open");
      });
    });

    container.querySelectorAll("[data-open-my-vocab-inline]").forEach((btn) => {
      btn.addEventListener("click", openMyVocab);
    });

    // Save draft translation & check translation with auto take-notes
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
              note: `Chưa dịch được trong "${r.title}"`
            });
            if (added) newlySaved++;
          }
        });

        const total = terms.length;
        const pct = total ? Math.round((matched.length / total) * 100) : 100;
        const scoreColor = pct >= 75 ? "#059669" : pct >= 45 ? "#d97706" : "#e11d48";

        resEl.innerHTML = `
          <div class="translate-result-box">
            <div class="translate-score-bar">
              <div>
                <strong style="color:${scoreColor}">Kết quả kiểm tra: Đã dịch ${matched.length}/${total} từ khóa trọng tâm (${pct}%)</strong>
                <div style="font-size:12.5px;color:var(--slate-500)">
                  ${
                    missed.length
                      ? `📌 Đã tự động Take Notes <strong>${missed.length}</strong> từ bạn chưa dịch${newlySaved ? ` (+${newlySaved} từ mới)` : " (đã có trong sổ)"} vào <strong>Sổ từ vựng của tôi</strong>.`
                      : "🎉 Tuyệt vời! Bạn đã dịch đầy đủ tất cả các thuật ngữ trọng tâm trong đoạn văn!"
                  }
                </div>
              </div>
              <button class="btn-secondary btn-sm" data-goto-notes="1">📝 Mở Sổ từ vựng (${(progress.savedNotes || []).length})</button>
            </div>

            ${
              missed.length
                ? `<div style="margin-bottom:12px;">
                    <div style="font-size:13px;font-weight:700;color:#b45309">📝 Từ bạn chưa dịch được (Đã tự động lưu vào Sổ từ vựng):</div>
                    <div class="term-chip-list">
                      ${missed
                        .map(
                          (v, mi) => `
                        <span class="term-chip missed">
                          <strong>${escapeHtml(v.term)}</strong>
                          ${v.ipa ? `<span style="opacity:0.75;font-family:'JetBrains Mono',monospace;font-size:11px">${escapeHtml(v.ipa)}</span>` : ""}
                          <span>→ ${escapeHtml(v.meaning)}</span>
                          <button class="term-chip-btn" data-say-missed="${mi}" title="Nghe phát âm">🔊</button>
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
                    <div style="font-size:13px;font-weight:700;color:#065f46">✅ Từ bạn đã dịch tốt (bấm 📌 nếu vẫn muốn lưu vào sổ ôn lại):</div>
                    <div class="term-chip-list">
                      ${matched
                        .map(
                          (v, gi) => `
                        <span class="term-chip matched">
                          <strong>${escapeHtml(v.term)}</strong>
                          <span>→ ${escapeHtml(v.meaning)}</span>
                          <button class="term-chip-btn" data-pin-matched="${gi}" title="Lưu thêm vào Sổ từ vựng">📌</button>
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

        // Update inline button counter
        container.querySelectorAll("[data-open-my-vocab-inline]").forEach((b) => {
          b.textContent = `📝 Xem Sổ từ vựng (${(progress.savedNotes || []).length})`;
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
      resEl.textContent = `Kết quả: ${correct}/${lesson.readingQuiz.length} câu đúng`;
      resEl.style.color = correct >= Math.ceil(lesson.readingQuiz.length / 2) ? "#059669" : "#e11d48";
      if (correct >= Math.ceil(lesson.readingQuiz.length / 2)) {
        markSkillDone(lesson.id, "reading");
        // update tab check without wiping quiz highlights
        updateSidebarAndProgress();
      }
    });

    wireSkillCompleteBar(lesson, "reading");
  }

  // ---- Skill 3: Listening ----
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
        const width = Math.max(120, ans.length * 9 + 24);
        html += `<input type="text" class="blank-input" style="width:${width}px" data-blank-group="${prefix}" data-blank-ans="${escapeHtml(ans)}" placeholder="Nghe & điền..." autocomplete="off" />`;
        bIdx++;
      }
    });
    return html;
  }

  function renderListeningTab(lesson, container) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-title">🎧 Luyện Nghe điền từ (Listening Fill-in-the-Blanks)</div>
        <div class="panel-sub">Nhấn 🔊 để nghe câu tiếng Anh (có thể chỉnh tốc độ 0.75x ở thanh trên cùng), sau đó điền cụm từ còn thiếu.</div>

        ${lesson.listening
          .map(
            (item, idx) => `
          <div class="blank-card">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <strong>Câu ${idx + 1}</strong>
              <div style="display:flex;gap:6px;">
                <button class="btn-primary btn-sm" data-listen-play="${idx}">🔊 Nghe câu này</button>
                <button class="btn-ghost btn-sm" data-listen-reveal="${idx}">👁 Đáp án &amp; Dịch</button>
              </div>
            </div>
            <div class="blank-sentence">${renderBlankSentenceHtml(item, `l-${idx}`)}</div>
            <div class="answer-reveal" id="listen-ans-${idx}">
              <div><strong>Đáp án:</strong> ${item.blanks.map((b) => `<code>${escapeHtml(b)}</code>`).join(" / ")}</div>
              <div style="margin-top:4px;"><strong>Dịch nghĩa:</strong> ${escapeHtml(item.vi)}</div>
            </div>
          </div>
        `
          )
          .join("")}

        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:14px;">
          <button class="btn-primary" id="check-listening-btn">✓ Kiểm tra tất cả đáp án</button>
          <span id="listening-score-el" style="font-weight:700;font-size:14px;"></span>
        </div>

        ${renderSkillCompleteBar(lesson, "listening", "Kiểm tra đáp án nghe điền từ xong sẽ tự động lưu hoàn thành phần Nghe.")}
      </div>
    `;

    container.querySelectorAll("[data-listen-play]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = lesson.listening[Number(btn.dataset.listenPlay)];
        if (item) speakText(buildFullSentence(item));
      });
    });

    container.querySelectorAll("[data-listen-reveal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const el = document.getElementById(`listen-ans-${btn.dataset.listenReveal}`);
        if (el) el.classList.toggle("open");
      });
    });

    document.getElementById("check-listening-btn").addEventListener("click", () => {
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
      const scoreEl = document.getElementById("listening-score-el");
      scoreEl.textContent = `Đúng ${ok}/${inputs.length} chỗ trống`;
      scoreEl.style.color = ok === inputs.length ? "#059669" : "#d97706";
      markSkillDone(lesson.id, "listening");
    });

    wireSkillCompleteBar(lesson, "listening");
  }

  // ---- Skill 4: Speaking ----
  function renderSpeakingTab(lesson, container) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-title">🗣️ Luyện Nói &amp; Hội thoại (Speaking &amp; Dialogues)</div>
        <div class="panel-sub">Nghe mẫu toàn bộ hội thoại hoặc từng câu, sau đó bấm 🎙️ Luyện nói để kiểm tra phát âm trực tiếp qua micro.</div>

        ${lesson.speaking
          .map(
            (dlg, dIdx) => `
          <div class="dialogue-card" id="dlg-card-${dIdx}">
            <div class="dialogue-header">
              <h3 style="font-size:15.5px;color:var(--navy-900)">${escapeHtml(dlg.title)}</h3>
              <button class="btn-primary btn-sm" data-play-dlg="${dIdx}">▶ Nghe toàn hội thoại</button>
            </div>
            ${dlg.lines
              .map(
                (line, lIdx) => `
              <div class="dialogue-line" data-line="${lIdx}">
                <span class="speaker-tag ${lIdx % 2 === 1 ? "alt" : ""}">${escapeHtml(line.speaker)}</span>
                <div class="dialogue-text">${escapeHtml(line.text)}</div>
                <div style="display:flex;gap:5px;flex-shrink:0;">
                  <button class="icon-btn" data-say-line="${dIdx}-${lIdx}" title="Nghe câu này">🔊</button>
                  <button class="icon-btn" data-mic-line="${dIdx}-${lIdx}" title="Luyện đọc câu này bằng Micro">🎙️</button>
                </div>
              </div>
            `
              )
              .join("")}
            <div class="mic-box" id="dlg-mic-box-${dIdx}" style="display:none;">
              <div style="font-size:12.5px;font-weight:700;color:var(--ocean-600)" id="dlg-mic-target-${dIdx}"></div>
              <div class="mic-transcript" id="dlg-mic-out-${dIdx}"></div>
            </div>
          </div>
        `
          )
          .join("")}

        ${renderSkillCompleteBar(lesson, "speaking", "Nghe và luyện đọc theo các đoạn hội thoại rồi đánh dấu hoàn thành phần Nói.")}
      </div>
    `;

    container.querySelectorAll("[data-play-dlg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dIdx = Number(btn.dataset.playDlg);
        playDialogueSequence(lesson.speaking[dIdx].lines, `dlg-card-${dIdx}`);
      });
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

  // ---- Skill 5: Writing ----
  function renderWritingTab(lesson, container) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-title">✍️ Luyện Viết &amp; Dịch thuật (Writing Practice)</div>
        <div class="panel-sub">Viết đoạn văn hoặc dịch câu chuyên ngành. Hệ thống tự động tô xanh các từ khóa hàng hải bạn đã sử dụng đúng.</div>

        ${lesson.writing
          .map(
            (w, idx) => `
          <div class="blank-card">
            <div style="font-weight:700;color:var(--navy-900);margin-bottom:6px;">Bài viết ${idx + 1}: ${escapeHtml(w.prompt)}</div>
            <div style="font-size:12.5px;color:var(--slate-500);">Từ khóa gợi ý cần có:</div>
            <div class="keyword-pills" id="kw-pills-${idx}">
              ${w.keywords.map((kw) => `<span class="kw-pill" data-kw="${escapeHtml(kw.toLowerCase())}">${escapeHtml(kw)}</span>`).join("")}
            </div>
            <textarea class="writing-textarea" id="write-area-${idx}" placeholder="Nhập câu trả lời tiếng Anh của bạn tại đây..."></textarea>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <button class="btn-ghost btn-sm" data-toggle-model="${idx}">👁 Xem bài mẫu tham khảo</button>
              <button class="btn-primary btn-sm" data-speak-model="${idx}">🔊 Nghe bài mẫu</button>
              <span id="write-status-${idx}" style="font-size:13px;font-weight:600;color:var(--slate-500)"></span>
            </div>
            <div class="answer-reveal" id="write-model-${idx}">
              <strong>Bài mẫu gợi ý:</strong><br/>${escapeHtml(w.model)}
            </div>
          </div>
        `
          )
          .join("")}

        ${renderSkillCompleteBar(lesson, "writing", "Viết bài luyện tập (đạt từ khóa gợi ý) hoặc nhấn đánh dấu hoàn thành phần Viết.")}
      </div>
    `;

    lesson.writing.forEach((w, idx) => {
      const ta = document.getElementById(`write-area-${idx}`);
      const pillsWrap = document.getElementById(`kw-pills-${idx}`);
      const statusEl = document.getElementById(`write-status-${idx}`);
      ta.addEventListener("input", () => {
        const text = ta.value.toLowerCase();
        let hits = 0;
        pillsWrap.querySelectorAll(".kw-pill").forEach((pill) => {
          const matched = text.includes(pill.dataset.kw);
          pill.classList.toggle("hit", matched);
          if (matched) hits++;
        });
        statusEl.textContent = `Đã dùng ${hits}/${w.keywords.length} từ khóa`;
        statusEl.style.color = hits >= Math.ceil(w.keywords.length / 2) ? "#059669" : "#64748b";
        if (hits >= Math.ceil(w.keywords.length / 2) && text.trim().length >= 30) {
          markSkillDone(lesson.id, "writing", true);
        }
      });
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

  // ---- Skill 6: Oral Exam (Vấn đáp) ----
  function renderOralTab(lesson, container) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-title">🎓 Luyện Thi Vấn Đáp — Lesson ${lesson.number}: ${escapeHtml(lesson.title)}</div>
        <div class="panel-sub">
          Giám khảo đọc câu hỏi bằng tiếng Anh (🔊). Bạn có thể bấm 🎙️ để trả lời trực tiếp bằng giọng nói và so sánh từ khóa với đáp án mẫu.
        </div>

        ${lesson.oral
          .map(
            (item, idx) => `
          <div class="oral-card">
            <div class="oral-q-row">
              <div class="oral-q-en">Q${idx + 1}: ${escapeHtml(item.qEn)}</div>
              <button class="btn-secondary btn-sm" data-oral-ask="${idx}">🔊 Giám khảo hỏi</button>
            </div>
            <div class="oral-q-vi">🇻🇳 ${escapeHtml(item.qVi)}</div>

            <div class="keyword-pills">
              ${item.keywords.map((kw) => `<span class="kw-pill">${escapeHtml(kw)}</span>`).join("")}
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
              <button class="btn-primary btn-sm" data-oral-mic="${idx}">🎙️ Trả lời bằng Micro</button>
              <button class="btn-ghost btn-sm" data-oral-toggle="${idx}">👁 Hiện/Ẩn câu trả lời mẫu</button>
              <button class="btn-ghost btn-sm" data-oral-speak-sample="${idx}">🔊 Nghe câu trả lời mẫu</button>
            </div>

            <div class="mic-box" id="oral-mic-box-${idx}" style="display:none;">
              <div class="mic-transcript" id="oral-mic-out-${idx}"></div>
            </div>

            <div class="oral-sample" id="oral-sample-${idx}">
              <div class="oral-sample-en">${escapeHtml(item.sampleEn)}</div>
              <div class="oral-sample-vi">🇻🇳 ${escapeHtml(item.sampleVi)}</div>
            </div>
          </div>
        `
          )
          .join("")}

        ${renderSkillCompleteBar(lesson, "oral", "Hoàn thành phần Vấn đáp cùng 5 kỹ năng trên để mở khóa Lesson tiếp theo!")}
      </div>
    `;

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
        box.style.display = "block";
        startSpeechRecognition(item.sampleEn, outEl, () => {
          markSkillDone(lesson.id, "oral");
        });
      });
    });

    wireSkillCompleteBar(lesson, "oral");
  }

  // ---------- View 3: Exam Listening Q4 + Claims Vocab ----------
  function renderExamListening() {
    breadcrumbEl.textContent = "Đề thi Nghe điền từ (Question 4 — 8 Đề) & Từ vựng Khiếu nại";

    const isClaimsTab = currentExamTab === "claims-vocab";
    const activeSet = !isClaimsTab ? EXAM_SETS.find((s) => `set-${s.id}` === currentExamTab) || EXAM_SETS[0] : null;

    mainContent.innerHTML = `
      <div class="audio-box">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div>
            <strong>🎧 File Audio Đề thi Nghe M.E 1 (Question 4)</strong>
            <div style="font-size:12.5px;color:#cbd5e1;">Đã tích hợp sẵn file nghe gốc của bạn. Bạn cũng có thể bấm 🔊 ở từng câu để nghe đọc chậm từng câu.</div>
          </div>
          <label class="btn-ghost btn-sm" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.22);cursor:pointer;">
            📂 Chọn file audio khác
            <input type="file" id="custom-audio-upload" accept="audio/*" style="display:none;" />
          </label>
        </div>
        <audio id="exam-audio-player" controls src="audio/exam-q4.mp3"></audio>
      </div>

      <div class="exam-tabs">
        ${EXAM_SETS.map((s) => {
          const done = !!progress.examDone[s.id];
          return `<button class="exam-tab-btn ${currentExamTab === `set-${s.id}` ? "active" : ""}" data-exam-tab="set-${s.id}">
            Đề ${s.id} ${done ? "✅" : ""}
          </button>`;
        }).join("")}
        <button class="exam-tab-btn ${isClaimsTab ? "active" : ""}" data-exam-tab="claims-vocab">
          📚 Từ vựng Claims &amp; Arbitration (Slide NTU)
        </button>
      </div>

      <div id="exam-body-panel"></div>
    `;

    const uploadInput = document.getElementById("custom-audio-upload");
    const audioPlayer = document.getElementById("exam-audio-player");
    uploadInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) {
        audioPlayer.src = URL.createObjectURL(file);
        showToast(`Đã tải file âm thanh: ${file.name}`);
      }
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
      bodyEl.innerHTML = `
        <div class="panel">
          <div class="panel-title">📚 Từ vựng Khiếu nại, Trọng tài &amp; Đâm va (Claims on Cargo Operations &amp; Collisions)</div>
          <div class="panel-sub">Trích từ 2 bộ slide NTU của bạn — rất quan trọng cho các Đề nghe Q4 (Đề 2, 3, 4).</div>
          <div class="vocab-grid">
            ${CLAIMS_VOCAB.map(
              (v, i) => `
              <div class="vocab-item">
                <div class="vocab-item-head">
                  <div>
                    <div class="vocab-term">${escapeHtml(v.term)}</div>
                    <span class="vocab-ipa">${escapeHtml(v.ipa)}</span>
                  </div>
                  <button class="icon-btn" data-speak-claim="${i}" title="Nghe phát âm">🔊</button>
                </div>
                <div class="vocab-meaning">${escapeHtml(v.meaning)}</div>
              </div>
            `
            ).join("")}
          </div>
        </div>
      `;
      bodyEl.querySelectorAll("[data-speak-claim]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = CLAIMS_VOCAB[Number(btn.dataset.speakClaim)];
          if (item) speakText(item.term);
        });
      });
    } else if (activeSet) {
      bodyEl.innerHTML = `
        <div class="panel">
          <div class="panel-title">📝 ${escapeHtml(activeSet.title)}</div>
          <div class="panel-sub">Nghe băng ghi âm phía trên (hoặc bấm 🔊 ở mỗi câu) và điền chính xác cụm từ còn thiếu.</div>

          ${activeSet.items
            .map(
              (item, idx) => `
            <div class="blank-card">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                <strong>Câu ${idx + 1}</strong>
                <div style="display:flex;gap:6px;">
                  <button class="btn-primary btn-sm" data-exam-tts="${idx}">🔊 Đọc câu này</button>
                  <button class="btn-ghost btn-sm" data-exam-reveal="${idx}">👁 Đáp án &amp; Dịch</button>
                </div>
              </div>
              <div class="blank-sentence">${renderBlankSentenceHtml(item, `e-${activeSet.id}-${idx}`)}</div>
              <div class="answer-reveal" id="exam-ans-${idx}">
                <div><strong>Đáp án chuẩn:</strong> ${item.blanks.map((b) => `<code>${escapeHtml(b)}</code>`).join(" • ")}</div>
                <div style="margin-top:4px;"><strong>Dịch nghĩa:</strong> ${escapeHtml(item.vi)}</div>
              </div>
            </div>
          `
            )
            .join("")}

          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:14px;">
            <button class="btn-primary" id="check-exam-set-btn">✓ Chấm điểm Đề ${activeSet.id}</button>
            <button class="btn-ghost" id="reveal-all-exam-btn">👁 Hiện tất cả đáp án</button>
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

      bodyEl.querySelectorAll("[data-exam-reveal]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const el = document.getElementById(`exam-ans-${btn.dataset.examReveal}`);
          if (el) el.classList.toggle("open");
        });
      });

      document.getElementById("reveal-all-exam-btn").addEventListener("click", () => {
        bodyEl.querySelectorAll(".answer-reveal").forEach((el) => el.classList.add("open"));
      });

      document.getElementById("check-exam-set-btn").addEventListener("click", () => {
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
        scoreEl.style.color = ok === inputs.length ? "#059669" : "#d97706";
        if (ok >= Math.ceil(inputs.length / 2)) {
          progress.examDone[activeSet.id] = true;
          saveProgress();
          showToast(`✅ Đã lưu kết quả Đề ${activeSet.id}!`);
        }
      });
    }
  }

  // ---------- View 4: My Vocabulary Notes (Sổ từ vựng của tôi) ----------
  function renderMyVocabView() {
    breadcrumbEl.textContent = "Sổ từ vựng của tôi (Take Notes từ chưa dịch)";
    const notes = progress.savedNotes || [];

    const filtered = notes.filter((n) => {
      const matchLesson = myVocabLessonFilter === "all" || String(n.lessonId) === String(myVocabLessonFilter);
      const q = myVocabSearch.trim().toLowerCase();
      const matchQ =
        !q ||
        n.term.toLowerCase().includes(q) ||
        n.meaning.toLowerCase().includes(q) ||
        (n.note || "").toLowerCase().includes(q);
      return matchLesson && matchQ;
    });

    if (myVocabFcIdx >= filtered.length) myVocabFcIdx = 0;

    let bodyHtml = "";
    if (!notes.length) {
      bodyHtml = `
        <div style="text-align:center;padding:36px 20px;color:var(--slate-500);">
          <div style="font-size:38px;margin-bottom:8px;">📝</div>
          <strong style="color:var(--navy-900);font-size:15px;">Sổ từ vựng của bạn hiện đang trống</strong>
          <p style="margin-top:6px;font-size:13.5px;">
            Khi bạn luyện dịch trong mục <strong>Đọc hiểu</strong>, mọi từ vựng bạn chưa dịch được sẽ tự động được Take Notes lưu tại đây để ôn lại. Bạn cũng có thể thêm từ thủ công ở khung phía trên!
          </p>
        </div>
      `;
    } else if (!filtered.length) {
      bodyHtml = `<p style="text-align:center;color:var(--slate-500);padding:24px;">Không tìm thấy từ nào khớp bộ lọc.</p>`;
    } else if (myVocabMode === "flashcard") {
      const card = filtered[myVocabFcIdx];
      bodyHtml = `
        <div class="flashcard-stage">
          <div class="flashcard ${myVocabFcFlipped ? "flipped" : ""}" id="myvocab-flashcard">
            <div class="flashcard-label">
              ${myVocabFcFlipped ? "NGHĨA TIẾNG VIỆT" : escapeHtml(card.lessonTitle || "SỔ TỪ VỰNG")} • THẺ ${myVocabFcIdx + 1}/${filtered.length}
            </div>
            <div class="flashcard-main">${escapeHtml(myVocabFcFlipped ? card.meaning : card.term)}</div>
            ${!myVocabFcFlipped && card.ipa ? `<div class="vocab-ipa">${escapeHtml(card.ipa)}</div>` : ""}
            <div class="flashcard-hint">${myVocabFcFlipped ? escapeHtml(card.note || "") : "👆 Nhấn vào thẻ để lật xem nghĩa"}</div>
          </div>
          <div class="flashcard-controls">
            <button class="btn-ghost btn-sm" id="mv-fc-prev">← Trước</button>
            <button class="btn-primary btn-sm" id="mv-fc-speak">🔊 Nghe phát âm</button>
            <button class="btn-success btn-sm" id="mv-fc-mastered">✓ Đã thuộc</button>
            <button class="btn-ghost btn-sm" id="mv-fc-next">Tiếp →</button>
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="vocab-grid">
          ${filtered
            .map(
              (n, i) => `
            <div class="vocab-item" style="background:#fffdf7;border-color:#fde68a;">
              <div class="vocab-item-head">
                <div>
                  <div class="vocab-term">${escapeHtml(n.term)}</div>
                  ${n.ipa ? `<span class="vocab-ipa">${escapeHtml(n.ipa)}</span>` : ""}
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <button class="icon-btn" data-mv-speak="${i}" title="Nghe phát âm">🔊</button>
                  <button class="btn-success btn-sm" data-mv-del="${escapeHtml(n.id)}" title="Đánh dấu đã thuộc và xóa khỏi sổ">✓ Thuộc</button>
                </div>
              </div>
              <div class="vocab-meaning">${escapeHtml(n.meaning)}</div>
              <div style="font-size:11.5px;color:var(--slate-500)">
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
        <div class="panel-title">📝 Sổ từ vựng của tôi (${notes.length} từ đang lưu)</div>
        <div class="panel-sub">Tất cả các từ bạn chưa dịch được trong phần Đọc hiểu được tự động Take Notes tại đây và lưu lâu dài trên trình duyệt.</div>

        <form class="add-note-form" id="manual-add-note-form">
          <input type="text" id="new-note-term" placeholder="Từ / cụm từ tiếng Anh..." required />
          <input type="text" id="new-note-meaning" placeholder="Nghĩa tiếng Việt..." required />
          <input type="text" id="new-note-extra" placeholder="Ghi chú thêm (tùy chọn)..." />
          <button type="submit" class="btn-primary btn-sm">+ Thêm vào Sổ từ vựng</button>
        </form>

        <div class="vocab-toolbar">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <select id="mv-lesson-filter" class="vocab-search" style="min-width:170px;">
              <option value="all">Tất cả Lesson (${notes.length})</option>
              ${LESSONS.map((l) => `<option value="${l.id}" ${String(myVocabLessonFilter) === String(l.id) ? "selected" : ""}>Lesson ${l.number}: ${escapeHtml(l.title)}</option>`).join("")}
              <option value="0" ${String(myVocabLessonFilter) === "0" ? "selected" : ""}>Tự thêm thủ công</option>
            </select>
            <input type="text" class="vocab-search" id="mv-search-input" placeholder="Tìm trong sổ từ vựng..." value="${escapeHtml(myVocabSearch)}" />
          </div>
          <button class="btn-secondary btn-sm" id="mv-toggle-mode">
            ${myVocabMode === "list" ? "🃏 Ôn bằng Flashcard" : "📋 Xem dạng Danh sách"}
          </button>
        </div>

        ${bodyHtml}
      </div>
    `;

    document.getElementById("manual-add-note-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const term = document.getElementById("new-note-term").value.trim();
      const meaning = document.getElementById("new-note-meaning").value.trim();
      const note = document.getElementById("new-note-extra").value.trim();
      if (!term || !meaning) return;
      const added = addSavedNote({
        term,
        ipa: "",
        meaning,
        lessonId: 0,
        lessonTitle: "Tự thêm thủ công",
        sourceText: "",
        note: note || "Từ tự thêm"
      });
      if (added) showToast(`📌 Đã thêm "${term}" vào Sổ từ vựng!`);
      else showToast(`"${term}" đã có trong Sổ từ vựng.`);
      renderMyVocabView();
    });

    document.getElementById("mv-lesson-filter").addEventListener("change", (e) => {
      myVocabLessonFilter = e.target.value;
      myVocabFcIdx = 0;
      renderMyVocabView();
    });

    const mvSearch = document.getElementById("mv-search-input");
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

    document.getElementById("mv-toggle-mode").addEventListener("click", () => {
      myVocabMode = myVocabMode === "list" ? "flashcard" : "list";
      myVocabFcFlipped = false;
      renderMyVocabView();
    });

    if (myVocabMode === "flashcard" && filtered.length) {
      document.getElementById("myvocab-flashcard").addEventListener("click", () => {
        myVocabFcFlipped = !myVocabFcFlipped;
        renderMyVocabView();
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
        showToast(`✅ Đã đánh dấu thuộc "${card.term}"!`);
        renderMyVocabView();
      });
    } else {
      mainContent.querySelectorAll("[data-mv-speak]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = filtered[Number(btn.dataset.mvSpeak)];
          if (item) speakText(item.term);
        });
      });
      mainContent.querySelectorAll("[data-mv-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          removeSavedNoteById(btn.dataset.mvDel);
          showToast("✅ Đã đánh dấu thuộc và xóa khỏi sổ!");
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

  // ---------- Global Events & Init ----------
  document.querySelectorAll(".sidebar .nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.view === "dashboard") openDashboard();
      else if (btn.dataset.view === "exam-listening") openExamListening();
      else if (btn.dataset.view === "my-vocab") openMyVocab();
      else if (btn.dataset.view === "vocab-quiz") openVocabQuiz();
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
        else if (target === "my-vocab") openMyVocab();
        else if (target === "menu") {
          sidebarEl.classList.toggle("open");
          backdropEl.classList.toggle("open");
        }
      });
    });
  }

  mobileMenuBtn.addEventListener("click", () => {
    sidebarEl.classList.toggle("open");
    backdropEl.classList.toggle("open");
  });

  backdropEl.addEventListener("click", closeMobileMenu);

  ttsRateSelect.addEventListener("change", () => {
    ttsRate = Number(ttsRateSelect.value) || 1;
  });

  stopAudioBtn.addEventListener("click", () => {
    stopSpeaking();
    showToast("Đã dừng giọng đọc.");
  });

  if (resetProgressBtn) {
    resetProgressBtn.addEventListener("click", () => {
      if (window.confirm("Bạn có chắc muốn đặt lại toàn bộ tiến độ học và khóa lại từ Lesson 2 đến Lesson 8?")) {
        progress = defaultProgress();
        saveProgress();
        currentLessonId = 1;
        openDashboard();
        showToast("Đã đặt lại toàn bộ tiến độ học.");
      }
    });
  }

  // Init voices on load
  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
  }

  updateSidebarAndProgress();
  renderCurrentView();
})();
