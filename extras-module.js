/* ==========================================================================
   MARITIME ENGLISH PRO — EXTRAS MODULE (window.ME_EXTRAS_MODULE)
   - Ctrl+K / Cmd+K Global Diacritic-Insensitive Maritime Search Modal
   - Interactive SVG Diagram & Bilingual Shipping Document Blueprint Renderer
   - Comprehensive Multi-Skill Mock Final Exam (Thi thử Tổng hợp)
   - Exam Q4 Listening Strategy & Grammar Trap Study Guides
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "maritime_english_progress_v1";
  let activeBridge = null;
  let globalListenersBound = false;
  let cachedSearchIndex = null;
  let searchState = {
    isOpen: false,
    query: "",
    category: "all",
    activeIdx: 0,
    lastResults: []
  };
  let mockTimerId = null;

  // ---------- Utilities ----------
  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripDiacritics(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  }

  function normalizeText(str) {
    return stripDiacritics(str)
      .replace(/[’'`]/g, "'")
      .replace(/[^a-z0-9/'\-\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function shuffleArray(arr) {
    const copy = (arr || []).slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function calcKeywordScore(targetKeywords, sampleText, actualSaid) {
    const normActual = normalizeText(actualSaid);
    if (!normActual) return { pct: 0, matchedKeywords: [], missedKeywords: targetKeywords || [] };

    const matchedKeywords = [];
    const missedKeywords = [];
    (targetKeywords || []).forEach((kw) => {
      const nKw = normalizeText(kw);
      if (nKw && normActual.includes(nKw)) {
        matchedKeywords.push(kw);
      } else {
        missedKeywords.push(kw);
      }
    });

    const kwRatio =
      targetKeywords && targetKeywords.length
        ? matchedKeywords.length / targetKeywords.length
        : 0;

    const sampleWords = normalizeText(sampleText)
      .split(/\s+/)
      .filter((w) => w.length > 2);
    const actualWordSet = new Set(normActual.split(/\s+/).filter(Boolean));
    let wordHits = 0;
    sampleWords.forEach((w) => {
      if (actualWordSet.has(w)) wordHits++;
    });
    const wordRatio = sampleWords.length ? wordHits / sampleWords.length : 0;

    const blended =
      targetKeywords && targetKeywords.length
        ? Math.round(Math.min(100, (kwRatio * 0.72 + wordRatio * 0.38) * 100))
        : Math.round(wordRatio * 100);

    return { pct: blended, matchedKeywords, missedKeywords };
  }

  // ---------- Defensive Bridge & Notebook Adapter ----------
  function createFallbackBridge() {
    return {
      getLessons() {
        return [...(window.LESSONS_1_4 || []), ...(window.LESSONS_5_8 || [])];
      },
      getExamSets() {
        return window.EXAM_LISTENING_Q4 || [];
      },
      getClaimsVocab() {
        return window.CLAIMS_VOCAB || [];
      },
      getProgress() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          return raw ? JSON.parse(raw) : { savedNotes: [] };
        } catch {
          return { savedNotes: [] };
        }
      },
      saveProgress() {},
      speakText(text, rateOverride) {
        if (!("speechSynthesis" in window) || !text) return;
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "en-GB";
        const rateSel = document.getElementById("tts-rate");
        utter.rate = rateOverride || (rateSel ? Number(rateSel.value) || 1 : 1);
        window.speechSynthesis.speak(utter);
      },
      stopSpeaking() {
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      },
      showToast(msg) {
        const toastEl = document.getElementById("toast");
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.add("show");
        setTimeout(() => toastEl.classList.remove("show"), 3000);
      },
      isLessonUnlocked(lessonId) {
        return Number(lessonId) <= 1;
      }
    };
  }

  function resolveBridge(passedBridge) {
    if (passedBridge) activeBridge = passedBridge;
    return passedBridge || activeBridge || window.ME_BRIDGE || createFallbackBridge();
  }

  function speakWithRate(bridge, text, customRate) {
    if (!text) return;
    if (customRate && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-GB";
      utter.rate = customRate;
      const voices = window.speechSynthesis.getVoices();
      const enVoice =
        voices.find((v) => v.lang && v.lang.startsWith("en-GB")) ||
        voices.find((v) => v.lang && v.lang.startsWith("en-US")) ||
        voices.find((v) => v.lang && v.lang.startsWith("en"));
      if (enVoice) utter.voice = enVoice;
      window.speechSynthesis.speak(utter);
      return;
    }
    if (bridge && typeof bridge.speakText === "function") {
      bridge.speakText(text);
    }
  }

  function saveWordToNotebook(bridge, item, silent) {
    const b = resolveBridge(bridge);
    const cleanTerm = String(item && item.term ? item.term : "").trim();
    if (!cleanTerm) return false;

    const payload = {
      term: cleanTerm,
      ipa: item.ipa || "",
      meaning: item.meaning || item.meaningVi || "",
      lessonId: item.lessonId || 1,
      lessonTitle: item.lessonTitle || `Lesson ${item.lessonId || 1}`,
      sourceText: item.sourceText || "Tra cứu / Sơ đồ & Thi thử",
      note: item.note || ""
    };

    const progBefore = b.getProgress ? b.getProgress() : null;
    const alreadyExisted =
      progBefore &&
      Array.isArray(progBefore.savedNotes) &&
      progBefore.savedNotes.some(
        (n) =>
          n &&
          typeof n.term === "string" &&
          n.term.toLowerCase() === cleanTerm.toLowerCase()
      );

    if (alreadyExisted) {
      if (!silent && b.showToast) {
        b.showToast(`📌 "${cleanTerm}" đã có sẵn trong Sổ từ vựng của bạn.`);
      }
      return false;
    }

    let handled = false;
    if (b && typeof b.addWordToNotes === "function") {
      try {
        b.addWordToNotes(payload);
        handled = true;
      } catch {
        handled = false;
      }
    }

    // Verify savedNotes integrity & fallback write if needed
    const progAfter = b.getProgress ? b.getProgress() : null;
    if (progAfter && Array.isArray(progAfter.savedNotes)) {
      // Repair any accidental [object Object] entry
      progAfter.savedNotes.forEach((entry) => {
        if (entry && typeof entry.term === "object" && entry.term !== null) {
          const obj = entry.term;
          entry.term = obj.term || cleanTerm;
          entry.ipa = entry.ipa || obj.ipa || payload.ipa;
          entry.meaning = entry.meaning || obj.meaning || payload.meaning;
          entry.lessonId = entry.lessonId || obj.lessonId || payload.lessonId;
          entry.lessonTitle = entry.lessonTitle || obj.lessonTitle || payload.lessonTitle;
        }
      });

      const nowExists = progAfter.savedNotes.some(
        (n) =>
          n &&
          typeof n.term === "string" &&
          n.term.toLowerCase() === cleanTerm.toLowerCase()
      );

      if (!nowExists) {
        progAfter.savedNotes.unshift({
          id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          term: payload.term,
          ipa: payload.ipa,
          meaning: payload.meaning,
          lessonId: payload.lessonId,
          lessonTitle: payload.lessonTitle,
          sourceText: payload.sourceText,
          note: payload.note,
          addedAt: getTodayStr()
        });
        if (typeof b.saveProgress === "function") b.saveProgress();
        const badge1 = document.getElementById("saved-notes-badge");
        const badge2 = document.getElementById("mbn-notes-badge");
        const cnt = String(progAfter.savedNotes.length);
        if (badge1) badge1.textContent = cnt;
        if (badge2) {
          badge2.textContent = cnt;
          badge2.classList.toggle("is-zero", progAfter.savedNotes.length === 0);
        }
        handled = true;
      } else if (typeof b.saveProgress === "function") {
        b.saveProgress();
      }
    }

    if (!silent && handled && b.showToast) {
      b.showToast(`📌 Đã lưu "${cleanTerm}" vào Sổ từ vựng!`);
    }
    return handled;
  }

  // ---------- Scoped Defensive CSS (Inserted at top of <head> so styles.css wins) ----------
  function injectFallbackCss() {
    if (document.getElementById("me-extras-fallback-css")) return;
    const styleEl = document.createElement("style");
    styleEl.id = "me-extras-fallback-css";
    styleEl.textContent = `
      :root {
        --me-card: var(--bg-card, #ffffff);
        --me-subtle: var(--bg-subtle, #f1f5f9);
        --me-text: var(--text-primary, #0f172a);
        --me-muted: var(--text-secondary, #475569);
        --me-border: var(--border-color, #e2e8f0);
        --me-accent: var(--accent, #0284c7);
        --me-gold: var(--gold-500, #f59e0b);
        --me-emerald: var(--emerald-600, #059669);
        --me-rose: var(--rose-600, #e11d48);
      }
      body.dark, [data-theme="dark"] {
        --me-card: var(--bg-card, #0f1e36);
        --me-subtle: var(--bg-subtle, #162a47);
        --me-text: var(--text-primary, #f1f5f9);
        --me-muted: var(--text-secondary, #94a3b8);
        --me-border: var(--border-color, rgba(148, 163, 184, 0.22));
      }

      /* Search Modal Defensive Layout */
      .search-modal-backdrop[hidden] { display: none !important; }
      .search-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 1200;
        background: rgba(7, 18, 36, 0.66);
        backdrop-filter: blur(6px);
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding: 5vh 16px 20px;
        overflow-y: auto;
      }
      .search-modal-dialog {
        width: 100%;
        max-width: 760px;
        background: var(--me-card);
        color: var(--me-text);
        border: 1px solid var(--me-border);
        border-radius: 18px;
        box-shadow: 0 24px 60px rgba(2, 12, 27, 0.42);
        overflow: hidden;
      }
      .search-input-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 18px;
        border-bottom: 1px solid var(--me-border);
        background: var(--me-subtle);
      }
      .me-search-input {
        flex: 1;
        border: none;
        background: transparent;
        color: var(--me-text);
        font-size: 16px;
        font-family: inherit;
        outline: none;
      }
      .me-search-cats {
        display: flex;
        gap: 6px;
        padding: 10px 16px;
        overflow-x: auto;
        border-bottom: 1px solid var(--me-border);
        background: var(--me-card);
      }
      .me-cat-pill {
        border: 1px solid var(--me-border);
        background: var(--me-subtle);
        color: var(--me-muted);
        border-radius: 999px;
        padding: 5px 11px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        transition: all 0.16s ease;
      }
      .me-cat-pill.active {
        background: #0369a1;
        border-color: #0284c7;
        color: #ffffff;
      }
      body.dark .me-cat-pill.active,
      html[data-theme="dark"] .me-cat-pill.active {
        background: var(--me-accent);
        border-color: var(--me-accent);
        color: #04101f;
        font-weight: 800;
      }
      .search-results-list {
        max-height: min(60vh, 470px);
        overflow-y: auto;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .search-result-item {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 12px;
        border: 1px solid var(--me-border);
        background: var(--me-card);
        cursor: pointer;
        transition: border-color 0.15s ease, transform 0.15s ease, background 0.15s ease;
      }
      .search-result-item:hover,
      .search-result-item.is-active {
        border-color: var(--me-accent);
        background: var(--me-subtle);
      }
      .search-tag {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        background: rgba(2, 132, 199, 0.14);
        color: var(--me-accent);
      }
      .me-search-mark {
        background: rgba(245, 158, 11, 0.28);
        color: inherit;
        border-radius: 4px;
        padding: 0 3px;
        font-weight: 700;
      }

      /* Visual Blueprint & Maritime Document Grid */
      .visual-blueprint-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 20px;
      }
      .visual-blueprint-grid.me-two-col {
        grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
      }
      .svg-diagram-card,
      .maritime-doc-card {
        background: var(--me-card);
        color: var(--me-text);
        border: 1px solid var(--me-border);
        border-radius: 16px;
        padding: 18px;
      }
      .svg-diagram-card.me-span-full {
        grid-column: 1 / -1;
      }
      .me-svg-stage {
        border-radius: 14px;
        overflow: hidden;
        border: 1px solid rgba(56, 189, 248, 0.3);
        margin: 12px 0;
        background: #071526;
      }
      .me-svg-stage svg {
        display: block;
        width: 100%;
        height: auto;
      }
      .me-svg-hotspot {
        cursor: pointer;
        transition: transform 0.18s ease, filter 0.18s ease;
        transform-box: fill-box;
        transform-origin: center;
      }
      .me-svg-hotspot:hover,
      .me-svg-hotspot.is-active {
        transform: scale(1.22);
        filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.95));
      }
      .me-svg-hotspot.is-active circle {
        stroke: #fef08a;
        stroke-width: 3;
      }
      .me-hotspot-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        margin: 12px 0;
      }
      .me-hotspot-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 11px;
        border-radius: 999px;
        border: 1px solid var(--me-border);
        background: var(--me-subtle);
        color: var(--me-text);
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .me-hotspot-pill:hover,
      .me-hotspot-pill.is-active {
        background: #0369a1;
        border-color: #0284c7;
        color: #ffffff;
      }
      body.dark .me-hotspot-pill:hover,
      body.dark .me-hotspot-pill.is-active,
      html[data-theme="dark"] .me-hotspot-pill:hover,
      html[data-theme="dark"] .me-hotspot-pill.is-active {
        background: var(--me-accent);
        border-color: var(--me-accent);
        color: #04101f;
        font-weight: 800;
      }
      .me-hotspot-inspector {
        border: 1px solid var(--me-accent);
        background: var(--me-subtle);
        border-radius: 13px;
        padding: 14px 16px;
        margin-top: 8px;
      }
      .doc-field-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 12px;
        margin-top: 14px;
      }
      .me-doc-field {
        border: 1px dashed var(--me-border);
        background: var(--me-subtle);
        border-radius: 11px;
        padding: 12px 13px;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .doc-stamp {
        display: inline-block;
        padding: 4px 10px;
        border: 2px solid var(--me-emerald);
        color: var(--me-emerald);
        border-radius: 6px;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        transform: rotate(-2deg);
      }

      /* Mock Exam Shell */
      .mock-exam-shell {
        display: flex;
        flex-direction: column;
        gap: 18px;
      }
      .mock-exam-header {
        position: sticky;
        top: 64px;
        z-index: 25;
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
        padding: 13px 16px;
        background: var(--me-card);
        border: 1px solid var(--me-border);
        border-radius: 14px;
        box-shadow: 0 8px 24px rgba(2, 12, 27, 0.08);
      }
      .mock-timer-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 13px;
        border-radius: 999px;
        font-weight: 800;
        font-size: 14px;
        font-family: "JetBrains Mono", monospace;
        background: var(--me-subtle);
        color: var(--me-text);
        border: 1px solid var(--me-border);
      }
      .mock-timer-pill.is-warn {
        border-color: var(--me-gold);
        color: var(--me-gold);
      }
      .mock-timer-pill.is-danger {
        border-color: var(--me-rose);
        color: var(--me-rose);
      }
      .mock-q-card {
        background: var(--me-card);
        color: var(--me-text);
        border: 1px solid var(--me-border);
        border-radius: 16px;
        padding: 18px;
      }
      .me-mock-opts-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 10px;
        margin-top: 12px;
      }
      .me-mock-opts-grid .mock-opt-btn {
        margin-top: 0 !important;
      }
      .mock-opt-btn {
        text-align: left;
        padding: 11px 14px;
        border-radius: 11px;
        border: 1.5px solid var(--me-border);
        background: var(--me-subtle);
        color: var(--me-text);
        font-size: 13.8px;
        font-weight: 600;
        font-family: inherit;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .mock-opt-btn:hover:not(:disabled) {
        border-color: var(--me-accent);
      }
      .mock-opt-btn.selected {
        border-color: var(--me-accent);
        background: rgba(2, 132, 199, 0.15);
      }
      .mock-opt-btn.correct {
        border-color: var(--me-emerald) !important;
        background: rgba(16, 185, 129, 0.16) !important;
      }
      .mock-opt-btn.wrong {
        border-color: var(--me-rose) !important;
        background: rgba(225, 29, 72, 0.15) !important;
      }
      .mock-score-hero {
        background: var(--me-card);
        color: var(--me-text);
        border: 2px solid var(--me-accent);
        border-radius: 18px;
        padding: 22px;
      }
      .me-q-nav-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .me-q-nav-dot {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        border: 1px solid var(--me-border);
        background: var(--me-subtle);
        color: var(--me-text);
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .me-q-nav-dot.is-answered {
        background: #0369a1;
        border-color: #0284c7;
        color: #ffffff;
      }
      .me-q-nav-dot.is-correct {
        background: #047857;
        border-color: #059669;
        color: #ffffff;
      }
      .me-q-nav-dot.is-wrong {
        background: #be123c;
        border-color: #e11d48;
        color: #ffffff;
      }
      body.dark .me-q-nav-dot.is-answered,
      html[data-theme="dark"] .me-q-nav-dot.is-answered {
        background: var(--me-accent);
        border-color: var(--me-accent);
        color: #04101f;
        font-weight: 800;
      }
      body.dark .me-q-nav-dot.is-correct,
      html[data-theme="dark"] .me-q-nav-dot.is-correct {
        background: #34d399;
        border-color: #34d399;
        color: #04130e;
        font-weight: 800;
      }
      body.dark .me-q-nav-dot.is-wrong,
      html[data-theme="dark"] .me-q-nav-dot.is-wrong {
        background: #fb7185;
        border-color: #fb7185;
        color: #19040a;
        font-weight: 800;
      }
      @media (max-width: 640px) {
        .search-modal-backdrop { padding: 10px; }
        .doc-field-grid, .me-mock-opts-grid { grid-template-columns: 1fr; }
      }
    `;

    if (document.head.firstChild) {
      document.head.insertBefore(styleEl, document.head.firstChild);
    } else {
      document.head.appendChild(styleEl);
    }
  }

  // ---------- 1. Global Maritime Search Index & Ctrl+K Modal ----------
  function buildSearchIndex(bridge) {
    const b = resolveBridge(bridge);
    const lessons = b.getLessons ? b.getLessons() : [];
    const examSets = b.getExamSets ? b.getExamSets() : [];
    const claimsVocab = b.getClaimsVocab ? b.getClaimsVocab() : [];
    const visuals = (window.MARITIME_EXTRAS && window.MARITIME_EXTRAS.lessonVisuals) || {};

    const items = [];

    lessons.forEach((lesson) => {
      const lessonLabel = `Lesson ${lesson.number}: ${lesson.title}`;

      // 1. Vocabulary
      (lesson.vocab || []).forEach((v) => {
        items.push({
          cat: "vocab",
          catLabel: v.category === "expression" ? "💬 Cụm từ" : "📚 Từ vựng NTU",
          lessonId: lesson.id,
          lessonLabel,
          skillKey: "vocab",
          title: v.term,
          ipa: v.ipa || "",
          subtitle: v.meaning || "",
          detail: v.example || "",
          speakText: v.term,
          canSave: true,
          savePayload: {
            term: v.term,
            ipa: v.ipa || "",
            meaning: v.meaning || "",
            lessonId: lesson.id,
            lessonTitle: lessonLabel,
            sourceText: "Tìm kiếm nhanh (Ctrl+K)"
          }
        });
      });

      // 2. Visual Diagram Hotspots & Maritime Document Fields
      const vis = visuals[lesson.id];
      if (vis) {
        (vis.hotspots || []).forEach((hs) => {
          items.push({
            cat: "visual",
            catLabel: "📐 Sơ đồ SVG",
            lessonId: lesson.id,
            lessonLabel,
            skillKey: "visual",
            title: hs.term,
            ipa: hs.ipa || "",
            subtitle: hs.meaningVi || "",
            detail: vis.diagramTitle,
            speakText: hs.term,
            canSave: true,
            savePayload: {
              term: hs.term,
              ipa: hs.ipa || "",
              meaning: hs.meaningVi || "",
              lessonId: lesson.id,
              lessonTitle: lessonLabel,
              sourceText: `Sơ đồ Lesson ${lesson.number}`
            }
          });
        });

        if (vis.documentCard) {
          items.push({
            cat: "visual",
            catLabel: "📄 Chứng từ tàu",
            lessonId: lesson.id,
            lessonLabel,
            skillKey: "visual",
            title: vis.documentCard.titleEn,
            ipa: vis.documentCard.docCode || "",
            subtitle: vis.documentCard.titleVi,
            detail: vis.documentCard.introVi || "",
            speakText: vis.documentCard.titleEn,
            canSave: false
          });
        }
      }

      // 3. Reading Passages
      (lesson.reading || []).forEach((rd) => {
        (rd.paragraphs || []).forEach((p, pIdx) => {
          items.push({
            cat: "reading",
            catLabel: "📖 Đọc hiểu",
            lessonId: lesson.id,
            lessonLabel,
            skillKey: "reading",
            title: `${rd.title} (Đoạn ${pIdx + 1})`,
            ipa: "",
            subtitle: p,
            detail: pIdx === 0 ? rd.translation || "" : "",
            speakText: p.slice(0, 220),
            canSave: false
          });
        });
      });

      // 4. Speaking Dialogues
      (lesson.speaking || []).forEach((dlg) => {
        (dlg.lines || []).forEach((ln) => {
          items.push({
            cat: "reading",
            catLabel: "🗣️ Hội thoại",
            lessonId: lesson.id,
            lessonLabel,
            skillKey: "speaking",
            title: `${ln.speaker}: "${ln.text}"`,
            ipa: "",
            subtitle: dlg.title,
            detail: lesson.titleVi || "",
            speakText: ln.text,
            canSave: false
          });
        });
      });

      // 5. Oral Exam Q&A
      (lesson.oral || []).forEach((orItem) => {
        items.push({
          cat: "oral",
          catLabel: "🎓 Vấn đáp",
          lessonId: lesson.id,
          lessonLabel,
          skillKey: "oral",
          title: orItem.qEn,
          ipa: "",
          subtitle: orItem.qVi,
          detail: `Trả lời mẫu: ${orItem.sampleEn}`,
          speakText: `${orItem.qEn} ${orItem.sampleEn}`,
          canSave: false
        });
      });
    });

    // 6. Claims & Arbitration Vocabulary
    claimsVocab.forEach((cv) => {
      items.push({
        cat: "q4",
        catLabel: "⚖️ Claims NTU",
        examTarget: "claims-vocab",
        lessonLabel: "Từ vựng Claims & Arbitration",
        title: cv.term,
        ipa: cv.ipa || "",
        subtitle: cv.meaning || "",
        detail: "Thuật ngữ Khiếu nại, Trọng tài & Đâm va hàng hải (Đề Q4)",
        speakText: cv.term,
        canSave: true,
        savePayload: {
          term: cv.term,
          ipa: cv.ipa || "",
          meaning: cv.meaning || "",
          lessonId: 7,
          lessonTitle: "Claims & Arbitration (Đề Q4)",
          sourceText: "Từ vựng Claims NTU"
        }
      });
    });

    // 7. Exam Q4 Listening Sentences
    examSets.forEach((set) => {
      (set.items || []).forEach((it, idx) => {
        let bCursor = 0;
        const fullEn = String(it.sentence || "").replace(/___/g, () => it.blanks[bCursor++] || "");
        const blanksJoined = (it.blanks || []).join(" • ");
        items.push({
          cat: "q4",
          catLabel: `🎧 Đề Q4 #${set.id}`,
          examTarget: set.id,
          lessonLabel: set.title,
          title: fullEn,
          ipa: `Đáp án điền: ${blanksJoined}`,
          subtitle: it.vi || "",
          detail: `Câu ${idx + 1} — ${set.title}`,
          speakText: fullEn,
          canSave: Boolean(it.blanks && it.blanks[0]),
          savePayload: {
            term: (it.blanks || []).join(" / "),
            ipa: `Q4-Đề ${set.id}`,
            meaning: it.vi || "",
            lessonId: set.id === 8 ? 3 : 8,
            lessonTitle: set.title,
            sourceText: "Đề nghe điền từ Q4"
          }
        });
      });
    });

    // Precompute normalized search haystack for instant typing response
    items.forEach((it) => {
      it._normTitle = stripDiacritics(it.title);
      it._normAll = stripDiacritics(
        `${it.title} ${it.ipa} ${it.subtitle} ${it.detail} ${it.lessonLabel}`
      );
    });

    cachedSearchIndex = items;
    return items;
  }

  function highlightMatchHtml(text, rawQuery) {
    const safeText = escapeHtml(text || "");
    const q = String(rawQuery || "").trim();
    if (!q || q.length < 2) return safeText;

    const normSource = stripDiacritics(text || "");
    const normQ = stripDiacritics(q);
    if (!normQ) return safeText;

    const idx = normSource.indexOf(normQ);
    if (idx < 0 || (text || "").length !== normSource.length) {
      return safeText;
    }
    const before = escapeHtml(text.slice(0, idx));
    const mid = escapeHtml(text.slice(idx, idx + normQ.length));
    const after = escapeHtml(text.slice(idx + normQ.length));
    return `${before}<mark class="me-search-mark">${mid}</mark>${after}`;
  }

  function ensureSearchModalEl() {
    let modalEl = document.getElementById("search-modal");
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.id = "search-modal";
      modalEl.className = "search-modal-backdrop";
      modalEl.hidden = true;
      document.body.appendChild(modalEl);
    }
    return modalEl;
  }

  function filterSearchItems(bridge) {
    const index = cachedSearchIndex || buildSearchIndex(bridge);
    const cat = searchState.category;
    const rawQ = searchState.query.trim();
    const normQ = stripDiacritics(rawQ);

    const catFiltered =
      cat === "all" ? index : index.filter((item) => item.cat === cat);

    if (!normQ) {
      // Curated high-value NTU Maritime terms & exam essentials when query is empty
      const featuredTerms = [
        "mate's receipt",
        "in bilge and cantline fashion",
        "to exercise a lien upon the cargo",
        "bonded goods",
        "rummage",
        "'tween-deck",
        "notice of readiness (nor)",
        "arbitration",
        "ullage",
        "a letter of indemnity",
        "statement of facts",
        "boatswain (bosun)"
      ];
      const featured = [];
      featuredTerms.forEach((ft) => {
        const hit = catFiltered.find((it) => it._normTitle === ft);
        if (hit) featured.push(hit);
      });
      if (featured.length >= 6) return featured;
      return catFiltered.slice(0, 14);
    }

    const tokens = normQ.split(/\s+/).filter(Boolean);
    const scored = [];
    for (let i = 0; i < catFiltered.length; i++) {
      const it = catFiltered[i];
      let allMatch = true;
      for (let t = 0; t < tokens.length; t++) {
        if (!it._normAll.includes(tokens[t])) {
          allMatch = false;
          break;
        }
      }
      if (!allMatch) continue;

      let score = 10;
      if (it._normTitle === normQ) score += 100;
      else if (it._normTitle.startsWith(normQ)) score += 60;
      else if (it._normTitle.includes(normQ)) score += 35;
      if (it.cat === "vocab") score += 12;
      if (it.cat === "visual") score += 8;
      scored.push({ item: it, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 40).map((s) => s.item);
  }

  function navigateToSearchResult(item, bridge) {
    const b = resolveBridge(bridge);
    closeSearch();
    if (item.examTarget !== undefined) {
      if (typeof b.openExamListening === "function") {
        b.openExamListening(item.examTarget);
      }
      return;
    }
    if (item.lessonId && typeof b.openLesson === "function") {
      b.openLesson(item.lessonId, item.skillKey || "vocab");
    }
  }

  function renderSearchResultsList(modalEl, bridge) {
    const b = resolveBridge(bridge);
    const listEl = modalEl.querySelector(".search-results-list");
    const countEl = modalEl.querySelector("#me-search-count");
    if (!listEl) return;

    const results = filterSearchItems(b);
    searchState.lastResults = results;
    if (searchState.activeIdx >= results.length) searchState.activeIdx = 0;

    if (countEl) {
      countEl.textContent = searchState.query.trim()
        ? `${results.length} kết quả khớp`
        : "Gợi ý thuật ngữ trọng tâm NTU";
    }

    if (!results.length) {
      listEl.innerHTML = `
        <div style="text-align:center;padding:32px 16px;color:var(--text-secondary);">
          <div style="font-size:32px;margin-bottom:8px;">🧭</div>
          <strong style="color:var(--text-primary);">Không tìm thấy kết quả cho "${escapeHtml(searchState.query)}"</strong>
          <div style="font-size:13px;margin-top:6px;">Thử gõ từ tiếng Anh (vd: <code>lien</code>, <code>ullage</code>, <code>dunnage</code>) hoặc tiếng Việt không dấu (vd: <code>van don</code>, <code>hai quan</code>, <code>kiem dem</code>).</div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = results
      .map((item, idx) => {
        const isLocked =
          item.lessonId &&
          typeof b.isLessonUnlocked === "function" &&
          !b.isLessonUnlocked(item.lessonId);
        return `
          <div class="search-result-item ${idx === searchState.activeIdx ? "is-active active" : ""}" data-sr-idx="${idx}">
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px;">
                <span class="search-tag">${escapeHtml(item.catLabel)}</span>
                <span style="font-size:11.5px;color:var(--text-secondary);font-weight:600;">
                  ${isLocked ? "🔒 " : ""}${escapeHtml(item.lessonLabel)}
                </span>
                ${
                  item.ipa
                    ? `<span style="font-size:12px;font-family:'JetBrains Mono',monospace;color:var(--accent);">${escapeHtml(item.ipa)}</span>`
                    : ""
                }
              </div>
              <div style="font-size:14.5px;font-weight:700;color:var(--text-primary);word-break:break-word;">
                ${highlightMatchHtml(item.title, searchState.query)}
              </div>
              ${
                item.subtitle
                  ? `<div style="font-size:13px;color:var(--text-secondary);margin-top:3px;line-height:1.45;">
                      ${highlightMatchHtml(
                        item.subtitle.length > 180 ? item.subtitle.slice(0, 180) + "…" : item.subtitle,
                        searchState.query
                      )}
                    </div>`
                  : ""
              }
              ${
                item.detail
                  ? `<div style="font-size:11.5px;color:var(--text-secondary);opacity:0.85;margin-top:3px;">
                      ${escapeHtml(item.detail.length > 140 ? item.detail.slice(0, 140) + "…" : item.detail)}
                    </div>`
                  : ""
              }
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              ${
                item.speakText
                  ? `<button type="button" class="btn-ghost btn-sm" data-sr-speak="${idx}" title="Nghe phát âm tiếng Anh">🔊</button>`
                  : ""
              }
              ${
                item.canSave
                  ? `<button type="button" class="btn-ghost btn-sm" data-sr-save="${idx}" title="Lưu vào Sổ từ vựng">📌 Lưu sổ</button>`
                  : ""
              }
            </div>
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-sr-speak]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const item = results[Number(btn.dataset.srSpeak)];
        if (item && item.speakText) speakWithRate(b, item.speakText);
      });
    });

    listEl.querySelectorAll("[data-sr-save]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const item = results[Number(btn.dataset.srSave)];
        if (item && item.savePayload) {
          saveWordToNotebook(b, item.savePayload, false);
        }
      });
    });

    listEl.querySelectorAll(".search-result-item[data-sr-idx]").forEach((row) => {
      row.addEventListener("click", () => {
        const item = results[Number(row.dataset.srIdx)];
        if (item) navigateToSearchResult(item, b);
      });
    });
  }

  function openSearch() {
    injectFallbackCss();
    const b = resolveBridge();
    buildSearchIndex(b);

    const modalEl = ensureSearchModalEl();
    searchState.isOpen = true;
    searchState.activeIdx = 0;
    modalEl.hidden = false;
    modalEl.classList.add("open");

    const categories = [
      { key: "all", label: "Tất cả" },
      { key: "vocab", label: "📚 Từ vựng & IPA" },
      { key: "visual", label: "📐 Sơ đồ & Chứng từ" },
      { key: "reading", label: "📖 Đọc & Hội thoại" },
      { key: "oral", label: "🎓 Vấn đáp" },
      { key: "q4", label: "🎧 Đề Q4 & Claims" }
    ];

    modalEl.innerHTML = `
      <div class="search-modal-dialog" role="dialog" aria-modal="true" aria-label="Tìm kiếm toàn cục Maritime English">
        <div class="search-input-wrap">
          <span style="font-size:18px;" aria-hidden="true">🔍</span>
          <input
            type="search"
            id="me-global-search-input"
            class="me-search-input"
            value="${escapeHtml(searchState.query)}"
            placeholder="Tìm từ vựng, IPA, chứng từ, hội thoại, vấn đáp, đề Q4 (hỗ trợ gõ không dấu)..."
            autocomplete="off"
            spellcheck="false"
          />
          <button type="button" class="btn-ghost btn-sm" id="me-close-search-btn" title="Đóng (Esc)">Esc ✕</button>
        </div>

        <div class="me-search-cats">
          ${categories
            .map(
              (c) => `
            <button type="button" class="me-cat-pill ${searchState.category === c.key ? "active" : ""}" data-sr-cat="${c.key}">
              ${escapeHtml(c.label)}
            </button>
          `
            )
            .join("")}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 16px 2px;font-size:11.5px;color:var(--text-secondary);">
          <span id="me-search-count">Gợi ý thuật ngữ trọng tâm NTU</span>
          <span>↑↓ di chuyển • Enter mở bài • 🔊 phát âm • 📌 lưu sổ</span>
        </div>

        <div class="search-results-list"></div>
      </div>
    `;

    modalEl.onclick = (e) => {
      if (e.target === modalEl) closeSearch();
    };

    const closeBtn = modalEl.querySelector("#me-close-search-btn");
    if (closeBtn) closeBtn.addEventListener("click", closeSearch);

    modalEl.querySelectorAll("[data-sr-cat]").forEach((pill) => {
      pill.addEventListener("click", () => {
        searchState.category = pill.dataset.srCat;
        searchState.activeIdx = 0;
        modalEl.querySelectorAll("[data-sr-cat]").forEach((p) => {
          p.classList.toggle("active", p.dataset.srCat === searchState.category);
        });
        renderSearchResultsList(modalEl, b);
      });
    });

    const inputEl = modalEl.querySelector("#me-global-search-input");
    if (inputEl) {
      inputEl.addEventListener("input", () => {
        searchState.query = inputEl.value;
        searchState.activeIdx = 0;
        renderSearchResultsList(modalEl, b);
      });
      setTimeout(() => {
        inputEl.focus();
        inputEl.select();
      }, 10);
    }

    renderSearchResultsList(modalEl, b);
  }

  function closeSearch() {
    searchState.isOpen = false;
    const modalEl = document.getElementById("search-modal");
    if (modalEl) {
      modalEl.classList.remove("open");
      modalEl.hidden = true;
    }
  }

  function bindGlobalSearchShortcuts() {
    const openBtn = document.getElementById("open-search-btn");
    if (openBtn && !openBtn.dataset.meSearchBound) {
      openBtn.dataset.meSearchBound = "1";
      openBtn.addEventListener("click", () => openSearch());
    }

    if (globalListenersBound) return;
    globalListenersBound = true;

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && String(e.key || "").toLowerCase() === "k") {
        e.preventDefault();
        if (searchState.isOpen) closeSearch();
        else openSearch();
        return;
      }

      if (!searchState.isOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        closeSearch();
        return;
      }

      const results = searchState.lastResults || [];
      if (!results.length) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        searchState.activeIdx = (searchState.activeIdx + 1) % results.length;
        updateSearchActiveHighlight();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        searchState.activeIdx = (searchState.activeIdx - 1 + results.length) % results.length;
        updateSearchActiveHighlight();
      } else if (e.key === "Enter") {
        const activeEl = document.activeElement;
        if (activeEl && activeEl.tagName === "BUTTON") return;
        e.preventDefault();
        const picked = results[searchState.activeIdx];
        if (picked) navigateToSearchResult(picked, resolveBridge());
      }
    });
  }

  function updateSearchActiveHighlight() {
    const modalEl = document.getElementById("search-modal");
    if (!modalEl) return;
    modalEl.querySelectorAll(".search-result-item[data-sr-idx]").forEach((row) => {
      const active = Number(row.dataset.srIdx) === searchState.activeIdx;
      row.classList.toggle("is-active", active);
      row.classList.toggle("active", active);
      if (active) row.scrollIntoView({ block: "nearest" });
    });
  }

  // ---------- 2. Interactive SVG Diagram & Maritime Document Blueprint Panel ----------
  function renderLessonVisualPanel(lessonId, containerEl, passedBridge) {
    injectFallbackCss();
    if (!containerEl) return;
    const b = resolveBridge(passedBridge);
    const numId = Number(lessonId) || 1;
    const visualsMap = (window.MARITIME_EXTRAS && window.MARITIME_EXTRAS.lessonVisuals) || {};
    const visual = visualsMap[numId];

    if (!visual) {
      containerEl.innerHTML = `
        <div class="svg-diagram-card">
          <strong>Chưa tìm thấy dữ liệu sơ đồ cho Lesson ${escapeHtml(numId)}.</strong>
        </div>
      `;
      return;
    }

    const lessons = b.getLessons ? b.getLessons() : [];
    const lessonObj = lessons.find((l) => l.id === numId) || { id: numId, number: numId, title: `Lesson ${numId}` };
    const lessonTitle = `Lesson ${lessonObj.number}: ${lessonObj.title}`;

    let activeHotspotIdx = 0;
    let docLangMode = "vi"; // "en" = Bản gốc Tiếng Anh | "vi" = Giải thích thuật ngữ chứng từ

    function renderPanel() {
      const hs = (visual.hotspots || [])[activeHotspotIdx] || (visual.hotspots || [])[0];
      const doc = visual.documentCard || {};

      containerEl.innerHTML = `
        <div class="visual-blueprint-grid">
          <!-- Interactive SVG Blueprint Card -->
          <section class="svg-diagram-card me-span-full">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px;">
              <div>
                <div style="font-size:11px;font-weight:800;color:var(--accent);letter-spacing:0.08em;text-transform:uppercase;">
                  📐 ${escapeHtml(visual.badge || `LESSON ${numId} BLUEPRINT`)}
                </div>
                <h3 style="font-size:18px;font-weight:800;color:var(--text-primary);margin:4px 0 3px;">
                  ${escapeHtml(visual.diagramTitle)}
                </h3>
                <div style="font-size:13px;color:var(--text-secondary);">
                  ${escapeHtml(visual.diagramSubtitle)}
                </div>
              </div>
              <span class="search-tag" style="padding:5px 11px;">
                👆 Bấm vào điểm số (1–${(visual.hotspots || []).length}) trên sơ đồ để nghe 🔊
              </span>
            </div>

            <div class="me-svg-stage" id="me-svg-stage-${numId}">
              ${visual.svgHtml}
            </div>

            <div class="me-hotspot-pills">
              ${(visual.hotspots || [])
                .map(
                  (item, idx) => `
                <button
                  type="button"
                  class="me-hotspot-pill ${idx === activeHotspotIdx ? "is-active" : ""}"
                  data-hs-pill="${idx}"
                >
                  <span>#${item.id}</span>
                  <span>${escapeHtml(item.term)}</span>
                </button>
              `
                )
                .join("")}
            </div>

            ${
              hs
                ? `
              <div class="me-hotspot-inspector" id="me-hs-inspector">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                  <div>
                    <span class="search-tag">Điểm #${hs.id}</span>
                    <strong style="font-size:17px;color:var(--text-primary);margin-left:8px;">
                      ${escapeHtml(hs.term)}
                    </strong>
                    ${
                      hs.ipa
                        ? `<span style="font-family:'JetBrains Mono',monospace;font-size:13px;color:var(--accent);margin-left:8px;">${escapeHtml(hs.ipa)}</span>`
                        : ""
                    }
                  </div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="btn-primary btn-sm" id="me-hs-speak-term">🔊 Phát âm thuật ngữ</button>
                    <button type="button" class="btn-ghost btn-sm" id="me-hs-speak-ctx">🔊 Đọc câu mẫu</button>
                    <button type="button" class="btn-ghost btn-sm" id="me-hs-save-word">📌 Lưu sổ từ vựng</button>
                  </div>
                </div>
                <div style="font-size:14px;color:var(--text-primary);margin-top:9px;line-height:1.55;">
                  <strong>🇻🇳 Giải thích Hàng hải:</strong> ${escapeHtml(hs.meaningVi)}
                </div>
                ${
                  hs.contextEn
                    ? `<div style="font-size:13px;color:var(--text-secondary);margin-top:6px;font-style:italic;">
                        🇬🇧 "${escapeHtml(hs.contextEn)}"
                      </div>`
                    : ""
                }
              </div>
            `
                : ""
            }
          </section>

          <!-- Realistic Maritime Shipping Document Blueprint Card -->
          <section class="maritime-doc-card me-span-full">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;padding-bottom:14px;border-bottom:1px solid var(--border-color);">
              <div>
                <div style="font-size:11px;font-weight:800;font-family:'JetBrains Mono',monospace;color:var(--gold-500);letter-spacing:0.08em;">
                  📄 ${escapeHtml(doc.docType || "MARITIME SHIPPING DOCUMENT")} • ${escapeHtml(doc.docCode || "")}
                </div>
                <h3 style="font-size:17.5px;font-weight:800;color:var(--text-primary);margin:4px 0;">
                  ${escapeHtml(docLangMode === "en" ? doc.titleEn : `${doc.titleEn} — ${doc.titleVi}`)}
                </h3>
                <div style="font-size:13px;color:var(--text-secondary);">
                  ${escapeHtml(doc.introVi || "")}
                </div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
                ${doc.stampText ? `<span class="doc-stamp">${escapeHtml(doc.stampText)}</span>` : ""}
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button
                    type="button"
                    class="me-cat-pill ${docLangMode === "en" ? "active" : ""}"
                    data-doc-lang="en"
                  >
                    🇬🇧 Bản gốc Tiếng Anh
                  </button>
                  <button
                    type="button"
                    class="me-cat-pill ${docLangMode === "vi" ? "active" : ""}"
                    data-doc-lang="vi"
                  >
                    🇻🇳 Giải thích thuật ngữ chứng từ
                  </button>
                </div>
              </div>
            </div>

            <div class="doc-field-grid">
              ${(doc.fields || [])
                .map(
                  (f, fIdx) => `
                <div class="doc-field me-doc-field">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                    <span style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:var(--accent);">
                      ${escapeHtml(docLangMode === "en" ? f.labelEn : `${f.labelEn} (${f.labelVi})`)}
                    </span>
                    <div style="display:flex;gap:4px;">
                      <button type="button" class="btn-ghost btn-sm" data-doc-speak="${fIdx}" title="Nghe thuật ngữ" style="padding:2px 7px;font-size:12px;">🔊</button>
                      ${
                        f.term
                          ? `<button type="button" class="btn-ghost btn-sm" data-doc-save="${fIdx}" title="Lưu thuật ngữ chứng từ vào sổ" style="padding:2px 7px;font-size:12px;">📌</button>`
                          : ""
                      }
                    </div>
                  </div>
                  <div style="font-size:13.8px;font-weight:700;color:var(--text-primary);line-height:1.45;">
                    ${escapeHtml(f.valueEn)}
                  </div>
                  ${
                    docLangMode === "vi"
                      ? `
                    <div style="font-size:12.8px;color:var(--text-secondary);line-height:1.45;border-top:1px dashed var(--border-color);padding-top:6px;margin-top:2px;">
                      🇻🇳 ${escapeHtml(f.valueVi)}
                      ${
                        f.term
                          ? `<div style="margin-top:4px;font-size:12px;">
                              <strong style="color:var(--emerald-600);">Thuật ngữ:</strong>
                              <code>${escapeHtml(f.term)}</code>
                              ${f.ipa ? `<span style="font-family:'JetBrains Mono',monospace;color:var(--accent);margin-left:4px;">${escapeHtml(f.ipa)}</span>` : ""}
                            </div>`
                          : ""
                      }
                    </div>
                  `
                      : ""
                  }
                </div>
              `
                )
                .join("")}
            </div>

            <div style="margin-top:14px;padding-top:11px;border-top:1px solid var(--border-color);font-size:12.5px;color:var(--text-secondary);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <span>✒️ ${escapeHtml(docLangMode === "en" ? doc.footerEn : doc.footerVi)}</span>
              <span>Chuẩn giáo trình Tiếng Anh Hàng hải NTU</span>
            </div>
          </section>
        </div>
      `;

      // Highlight active SVG node
      const stageEl = containerEl.querySelector(`#me-svg-stage-${numId}`);
      if (stageEl) {
        stageEl.querySelectorAll(".me-svg-hotspot[data-hotspot]").forEach((node) => {
          const idx = Number(node.getAttribute("data-hotspot"));
          node.classList.toggle("is-active", idx === activeHotspotIdx);

          const activate = () => {
            activeHotspotIdx = idx;
            const picked = (visual.hotspots || [])[idx];
            renderPanel();
            if (picked && picked.term) speakWithRate(b, picked.term);
          };

          node.addEventListener("click", activate);
          node.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              activate();
            }
          });
        });
      }

      containerEl.querySelectorAll("[data-hs-pill]").forEach((pill) => {
        pill.addEventListener("click", () => {
          const idx = Number(pill.dataset.hsPill);
          activeHotspotIdx = idx;
          const picked = (visual.hotspots || [])[idx];
          renderPanel();
          if (picked && picked.term) speakWithRate(b, picked.term);
        });
      });

      const speakTermBtn = containerEl.querySelector("#me-hs-speak-term");
      if (speakTermBtn && hs) {
        speakTermBtn.addEventListener("click", () => speakWithRate(b, hs.term));
      }

      const speakCtxBtn = containerEl.querySelector("#me-hs-speak-ctx");
      if (speakCtxBtn && hs && hs.contextEn) {
        speakCtxBtn.addEventListener("click", () => speakWithRate(b, hs.contextEn));
      }

      const saveWordBtn = containerEl.querySelector("#me-hs-save-word");
      if (saveWordBtn && hs) {
        saveWordBtn.addEventListener("click", () => {
          saveWordToNotebook(
            b,
            {
              term: hs.term,
              ipa: hs.ipa || "",
              meaning: hs.meaningVi || "",
              lessonId: numId,
              lessonTitle,
              sourceText: `Sơ đồ ${visual.diagramTitle}`
            },
            false
          );
        });
      }

      containerEl.querySelectorAll("[data-doc-lang]").forEach((btn) => {
        btn.addEventListener("click", () => {
          docLangMode = btn.dataset.docLang;
          renderPanel();
        });
      });

      containerEl.querySelectorAll("[data-doc-speak]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const field = (doc.fields || [])[Number(btn.dataset.docSpeak)];
          if (field) speakWithRate(b, field.term || field.valueEn);
        });
      });

      containerEl.querySelectorAll("[data-doc-save]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const field = (doc.fields || [])[Number(btn.dataset.docSave)];
          if (field && field.term) {
            saveWordToNotebook(
              b,
              {
                term: field.term,
                ipa: field.ipa || "",
                meaning: `${field.labelVi}: ${field.valueVi}`,
                lessonId: numId,
                lessonTitle,
                sourceText: doc.titleEn
              },
              false
            );
          }
        });
      });
    }

    renderPanel();
  }

  // ---------- 3. Comprehensive Mock Final Exam (🏆 Thi thử Tổng hợp) ----------
  function clearMockTimer() {
    if (mockTimerId) {
      clearInterval(mockTimerId);
      mockTimerId = null;
    }
  }

  function generateMockQuestions(bridge, scopeMode, totalCount) {
    const b = resolveBridge(bridge);
    const allLessons = b.getLessons ? b.getLessons() : [];
    const examSets = b.getExamSets ? b.getExamSets() : [];
    const claimsVocab = b.getClaimsVocab ? b.getClaimsVocab() : [];
    const visuals = (window.MARITIME_EXTRAS && window.MARITIME_EXTRAS.lessonVisuals) || {};

    let scopedLessons = allLessons;
    if (scopeMode === "unlocked" && typeof b.isLessonUnlocked === "function") {
      const unlocked = allLessons.filter((l) => b.isLessonUnlocked(l.id));
      if (unlocked.length) scopedLessons = unlocked;
    }
    const includeQ4 = scopeMode === "all" || scopedLessons.length >= 7;

    // Distribution for 15 vs 30 questions across 4 parts
    const counts =
      totalCount === 30
        ? { p1: 11, p2: 9, p3: 8, p4: 2 }
        : { p1: 5, p2: 4, p3: 4, p4: 2 };

    const allVocabPool = allLessons.flatMap((l) =>
      (l.vocab || []).map((v) => ({
        ...v,
        lessonId: l.id,
        lessonTitle: `Lesson ${l.number}: ${l.title}`
      }))
    );

    const scopedVocabPool = scopedLessons.flatMap((l) =>
      (l.vocab || []).map((v) => ({
        ...v,
        lessonId: l.id,
        lessonTitle: `Lesson ${l.number}: ${l.title}`
      }))
    );

    if (includeQ4) {
      claimsVocab.forEach((cv) => {
        const entry = {
          ...cv,
          lessonId: 7,
          lessonTitle: "Claims & Arbitration (Đề Q4)"
        };
        scopedVocabPool.push(entry);
        allVocabPool.push(entry);
      });
    }

    const questions = [];

    // PART 1: Maritime Vocabulary & NTU IPA Recognition (MCQ)
    const pickedVocab = shuffleArray(scopedVocabPool).slice(0, counts.p1);
    pickedVocab.forEach((v, idx) => {
      const modeCycle = idx % 3;
      if (modeCycle === 2 && v.ipa) {
        // NTU IPA Recognition
        const distractors = shuffleArray(allVocabPool)
          .map((x) => x.ipa)
          .filter((ipa) => ipa && ipa !== v.ipa);
        const uniqIpa = [];
        for (let i = 0; i < distractors.length && uniqIpa.length < 3; i++) {
          if (!uniqIpa.includes(distractors[i])) uniqIpa.push(distractors[i]);
        }
        const options = shuffleArray([v.ipa, ...uniqIpa]);
        questions.push({
          part: 1,
          partLabel: "Part 1 • Từ vựng & Phiên âm IPA",
          type: "mcq",
          lessonId: v.lessonId,
          sourceBadge: v.lessonTitle,
          prompt: `Chọn phiên âm IPA chuẩn NTU của thuật ngữ hàng hải: "${v.term}" (${v.meaning})`,
          speakPrompt: v.term,
          options,
          correctIndex: options.indexOf(v.ipa),
          explanation: `"${v.term}" phát âm chuẩn là ${v.ipa} — nghĩa: ${v.meaning}.`,
          vocabRef: {
            term: v.term,
            ipa: v.ipa || "",
            meaning: v.meaning,
            lessonId: v.lessonId,
            lessonTitle: v.lessonTitle,
            sourceText: "Thi thử Tổng hợp (Part 1 - IPA)"
          }
        });
      } else if (modeCycle === 1) {
        // Vietnamese Meaning -> English Term
        const distractors = shuffleArray(allVocabPool)
          .map((x) => x.term)
          .filter((t) => t && t !== v.term);
        const uniqTerms = [];
        for (let i = 0; i < distractors.length && uniqTerms.length < 3; i++) {
          if (!uniqTerms.includes(distractors[i])) uniqTerms.push(distractors[i]);
        }
        const options = shuffleArray([v.term, ...uniqTerms]);
        questions.push({
          part: 1,
          partLabel: "Part 1 • Từ vựng & Phiên âm IPA",
          type: "mcq",
          lessonId: v.lessonId,
          sourceBadge: v.lessonTitle,
          prompt: `Thuật ngữ / cụm từ Tiếng Anh Hàng hải nào mang nghĩa: "${v.meaning}"?`,
          options,
          correctIndex: options.indexOf(v.term),
          explanation: `Đáp án đúng: "${v.term}" ${v.ipa || ""} — ${v.meaning}.`,
          vocabRef: {
            term: v.term,
            ipa: v.ipa || "",
            meaning: v.meaning,
            lessonId: v.lessonId,
            lessonTitle: v.lessonTitle,
            sourceText: "Thi thử Tổng hợp (Part 1 - Từ vựng)"
          }
        });
      } else {
        // English Term -> Vietnamese Meaning
        const distractors = shuffleArray(allVocabPool)
          .map((x) => x.meaning)
          .filter((m) => m && m !== v.meaning);
        const uniqMeanings = [];
        for (let i = 0; i < distractors.length && uniqMeanings.length < 3; i++) {
          if (!uniqMeanings.includes(distractors[i])) uniqMeanings.push(distractors[i]);
        }
        const options = shuffleArray([v.meaning, ...uniqMeanings]);
        questions.push({
          part: 1,
          partLabel: "Part 1 • Từ vựng & Phiên âm IPA",
          type: "mcq",
          lessonId: v.lessonId,
          sourceBadge: v.lessonTitle,
          prompt: `Nghĩa tiếng Việt chính xác của thuật ngữ "${v.term}" ${v.ipa || ""} là gì?`,
          speakPrompt: v.term,
          options,
          correctIndex: options.indexOf(v.meaning),
          explanation: `"${v.term}" ${v.ipa || ""} có nghĩa là: ${v.meaning}.`,
          vocabRef: {
            term: v.term,
            ipa: v.ipa || "",
            meaning: v.meaning,
            lessonId: v.lessonId,
            lessonTitle: v.lessonTitle,
            sourceText: "Thi thử Tổng hợp (Part 1 - Nghĩa)"
          }
        });
      }
    });

    // PART 2: Reading & Maritime Document Comprehension (MCQ)
    const p2Candidates = [];
    scopedLessons.forEach((l) => {
      const lessonTitle = `Lesson ${l.number}: ${l.title}`;
      const fallbackVocab = (l.vocab && l.vocab[0]) || { term: l.title, ipa: "", meaning: l.titleVi };
      (l.readingQuiz || []).forEach((rq) => {
        // Match a relevant vocab term mentioned in question or answer
        const answerText = rq.options[rq.answer] || "";
        const matchedV =
          (l.vocab || []).find(
            (v) =>
              rq.q.toLowerCase().includes(v.term.toLowerCase().split(" ")[0]) ||
              answerText.toLowerCase().includes(v.term.toLowerCase().split(" ")[0])
          ) || fallbackVocab;

        p2Candidates.push({
          part: 2,
          partLabel: "Part 2 • Đọc hiểu & Chứng từ Tàu biển",
          type: "mcq",
          lessonId: l.id,
          sourceBadge: lessonTitle,
          prompt: rq.q,
          options: rq.options.slice(),
          correctIndex: rq.answer,
          explanation: `Theo nội dung ${lessonTitle}: "${answerText}".`,
          vocabRef: {
            term: matchedV.term,
            ipa: matchedV.ipa || "",
            meaning: matchedV.meaning,
            lessonId: l.id,
            lessonTitle,
            sourceText: "Thi thử Tổng hợp (Part 2 - Đọc hiểu)"
          }
        });
      });

      // Add Maritime Document Blueprint comprehension question from lessonVisuals
      const vis = visuals[l.id];
      if (vis && vis.documentCard && vis.documentCard.fields && vis.documentCard.fields.length) {
        const f = vis.documentCard.fields[0];
        const otherDocValues = allLessons
          .filter((ol) => ol.id !== l.id && visuals[ol.id] && visuals[ol.id].documentCard)
          .map((ol) => visuals[ol.id].documentCard.fields[0].valueEn);
        const distractors = shuffleArray(otherDocValues).slice(0, 3);
        if (distractors.length === 3) {
          const opts = shuffleArray([f.valueEn, ...distractors]);
          p2Candidates.push({
            part: 2,
            partLabel: "Part 2 • Đọc hiểu & Chứng từ Tàu biển",
            type: "mcq",
            lessonId: l.id,
            sourceBadge: `📄 Chứng từ • ${lessonTitle}`,
            prompt: `Trong bộ chứng từ "${vis.documentCard.titleEn}" (${vis.documentCard.titleVi}), mục "${f.labelEn}" ghi nhận nội dung nghiệp vụ nào?`,
            options: opts,
            correctIndex: opts.indexOf(f.valueEn),
            explanation: `${f.labelVi}: ${f.valueVi}`,
            vocabRef: {
              term: f.term || vis.documentCard.titleEn,
              ipa: f.ipa || "",
              meaning: f.valueVi,
              lessonId: l.id,
              lessonTitle,
              sourceText: "Thi thử Tổng hợp (Part 2 - Chứng từ)"
            }
          });
        }
      }
    });

    shuffleArray(p2Candidates)
      .slice(0, counts.p2)
      .forEach((q) => questions.push(q));

    // PART 3: Listening Audio Cloze (TTS Prompt + Phrase Selection)
    const allBlankPhrases = [];
    allLessons.forEach((l) => {
      (l.listening || []).forEach((it) => {
        if (it.blanks && it.blanks[0]) allBlankPhrases.push(it.blanks[0]);
      });
    });
    examSets.forEach((s) => {
      (s.items || []).forEach((it) => {
        if (it.blanks && it.blanks[0]) allBlankPhrases.push(it.blanks[0]);
      });
    });

    const p3Candidates = [];
    scopedLessons.forEach((l) => {
      const lessonTitle = `Lesson ${l.number}: ${l.title}`;
      (l.listening || []).forEach((it) => {
        if (!it.blanks || !it.blanks.length) return;
        let idxCursor = 0;
        const fullSentence = it.sentence.replace(/___/g, () => it.blanks[idxCursor++] || "");
        let maskCursor = 0;
        const displayMasked = it.sentence.replace(/___/g, () => {
          const val = it.blanks[maskCursor++];
          return maskCursor === 1 ? "________" : val;
        });
        const targetBlank = it.blanks[0];
        const distractors = shuffleArray(allBlankPhrases).filter(
          (bp) => bp && bp.toLowerCase() !== targetBlank.toLowerCase()
        );
        const uniqDist = [];
        for (let i = 0; i < distractors.length && uniqDist.length < 3; i++) {
          if (!uniqDist.includes(distractors[i])) uniqDist.push(distractors[i]);
        }
        const opts = shuffleArray([targetBlank, ...uniqDist]);
        p3Candidates.push({
          part: 3,
          partLabel: "Part 3 • Nghe Audio Điền cụm từ",
          type: "listening",
          lessonId: l.id,
          sourceBadge: `🎧 ${lessonTitle}`,
          prompt: displayMasked,
          audioText: fullSentence,
          options: opts,
          correctIndex: opts.indexOf(targetBlank),
          correctPhrase: targetBlank,
          explanation: `Câu hoàn chỉnh: "${fullSentence}" — Dịch: ${it.vi}`,
          vocabRef: {
            term: targetBlank,
            ipa: "",
            meaning: it.vi,
            lessonId: l.id,
            lessonTitle,
            sourceText: "Thi thử Tổng hợp (Part 3 - Nghe hiểu)"
          }
        });
      });
    });

    if (includeQ4) {
      examSets.forEach((s) => {
        (s.items || []).forEach((it) => {
          if (!it.blanks || !it.blanks.length) return;
          let idxCursor = 0;
          const fullSentence = it.sentence.replace(/___/g, () => it.blanks[idxCursor++] || "");
          let maskCursor = 0;
          const displayMasked = it.sentence.replace(/___/g, () => {
            const val = it.blanks[maskCursor++];
            return maskCursor === 1 ? "________" : val;
          });
          const targetBlank = it.blanks[0];
          const distractors = shuffleArray(allBlankPhrases).filter(
            (bp) => bp && bp.toLowerCase() !== targetBlank.toLowerCase()
          );
          const uniqDist = [];
          for (let i = 0; i < distractors.length && uniqDist.length < 3; i++) {
            if (!uniqDist.includes(distractors[i])) uniqDist.push(distractors[i]);
          }
          const opts = shuffleArray([targetBlank, ...uniqDist]);
          p3Candidates.push({
            part: 3,
            partLabel: "Part 3 • Nghe Audio Điền cụm từ",
            type: "listening",
            lessonId: s.id === 8 ? 3 : 8,
            sourceBadge: `🎧 Q4 • ${s.title}`,
            prompt: displayMasked,
            audioText: fullSentence,
            options: opts,
            correctIndex: opts.indexOf(targetBlank),
            correctPhrase: targetBlank,
            explanation: `Đáp án Q4: "${targetBlank}" — Dịch: ${it.vi}`,
            vocabRef: {
              term: targetBlank,
              ipa: `Q4-Đề ${s.id}`,
              meaning: it.vi,
              lessonId: s.id === 8 ? 3 : 8,
              lessonTitle: s.title,
              sourceText: "Thi thử Tổng hợp (Part 3 - Đề Q4)"
            }
          });
        });
      });
    }

    shuffleArray(p3Candidates)
      .slice(0, counts.p3)
      .forEach((q) => questions.push(q));

    // PART 4: Oral Viva Voce Self-Check / Mic Practice (1–2 random questions)
    const p4Candidates = [];
    scopedLessons.forEach((l) => {
      const lessonTitle = `Lesson ${l.number}: ${l.title}`;
      (l.oral || []).forEach((orItem) => {
        const keyTerm = (orItem.keywords && orItem.keywords[0]) || l.title;
        const matchedV =
          (l.vocab || []).find((v) => v.term.toLowerCase().includes(keyTerm.toLowerCase())) || {
            term: keyTerm,
            ipa: "",
            meaning: orItem.qVi
          };
        p4Candidates.push({
          part: 4,
          partLabel: "Part 4 • Vấn đáp Viva Voce (Mic / Từ khóa)",
          type: "oral",
          lessonId: l.id,
          sourceBadge: `🎓 Vấn đáp • ${lessonTitle}`,
          prompt: orItem.qEn,
          promptVi: orItem.qVi,
          sampleEn: orItem.sampleEn,
          sampleVi: orItem.sampleVi,
          keywords: orItem.keywords || [],
          explanation: `Câu trả lời chuẩn: "${orItem.sampleEn}" (${orItem.sampleVi})`,
          vocabRef: {
            term: matchedV.term,
            ipa: matchedV.ipa || "",
            meaning: matchedV.meaning || orItem.sampleVi,
            lessonId: l.id,
            lessonTitle,
            sourceText: "Thi thử Tổng hợp (Part 4 - Vấn đáp)"
          }
        });
      });
    });

    shuffleArray(p4Candidates)
      .slice(0, counts.p4)
      .forEach((q) => questions.push(q));

    return questions;
  }

  function isMockQuestionAnswered(q, ans) {
    if (!ans) return false;
    if (q.type === "oral") {
      return Boolean((ans.transcript && ans.transcript.trim()) || ans.selfChecked);
    }
    return typeof ans.selectedIndex === "number";
  }

  function isMockQuestionCorrect(q, ans) {
    if (!ans) return false;
    if (q.type === "oral") {
      const evalRes = calcKeywordScore(q.keywords, q.sampleEn, ans.transcript || "");
      return evalRes.pct >= 45 || ans.selfRating === "good";
    }
    return ans.selectedIndex === q.correctIndex;
  }

  function renderMockExamView(containerEl, passedBridge) {
    injectFallbackCss();
    clearMockTimer();
    if (!containerEl) return;

    const b = resolveBridge(passedBridge);
    let state = {
      phase: "lobby", // "lobby" | "running" | "report"
      scope: "unlocked", // "unlocked" | "all"
      lengthOpt: 15, // 15 (10 min) | 30 (20 min)
      partFilter: "all", // "all" | 1 | 2 | 3 | 4
      questions: [],
      answers: {}, // idx -> { selectedIndex, transcript, selfChecked, selfRating }
      secondsLeft: 600,
      totalSeconds: 600,
      wrongSavedAll: false,
      reviewMode: "wrong" // "wrong" | "all"
    };

    function startExam() {
      clearMockTimer();
      const totalSec = state.lengthOpt === 30 ? 1200 : 600;
      state.questions = generateMockQuestions(b, state.scope, state.lengthOpt);
      state.answers = {};
      state.partFilter = "all";
      state.secondsLeft = totalSec;
      state.totalSeconds = totalSec;
      state.wrongSavedAll = false;
      state.phase = "running";
      render();

      mockTimerId = setInterval(() => {
        const rootEl = containerEl.querySelector("#me-mock-exam-root");
        if (!rootEl || !document.body.contains(rootEl) || state.phase !== "running") {
          clearMockTimer();
          return;
        }
        state.secondsLeft = Math.max(0, state.secondsLeft - 1);
        const timerEl = rootEl.querySelector("#me-mock-timer");
        if (timerEl) {
          timerEl.textContent = `⏱️ ${formatDuration(state.secondsLeft)}`;
          const warn = state.secondsLeft <= 120 && state.secondsLeft > 45;
          const danger = state.secondsLeft <= 45;
          timerEl.classList.toggle("is-warn", warn);
          timerEl.classList.toggle("warning", warn);
          timerEl.classList.toggle("is-danger", danger);
          timerEl.classList.toggle("danger", danger);
        }
        if (state.secondsLeft <= 0) {
          clearMockTimer();
          if (b.showToast) b.showToast("⏰ Đã hết thời gian làm bài! Hệ thống tự động chấm điểm.");
          finishExam();
        }
      }, 1000);
    }

    function finishExam() {
      clearMockTimer();
      if (b.stopSpeaking) b.stopSpeaking();
      state.phase = "report";

      const total = state.questions.length || 1;
      let correct = 0;
      state.questions.forEach((q, idx) => {
        if (isMockQuestionCorrect(q, state.answers[idx])) correct++;
      });
      const pct = Math.round((correct / total) * 100);
      const earnedXp = correct * 10 + (pct >= 85 ? 50 : pct >= 65 ? 25 : 10);
      state.earnedXp = earnedXp;

      if (typeof b.awardXp === "function") {
        try {
          b.awardXp(earnedXp);
        } catch {}
      }

      // Persist mockExamBest safely if higher
      const prog = b.getProgress ? b.getProgress() : null;
      if (prog) {
        const prev = prog.mockExamBest;
        const prevPct = prev && prev.total ? (prev.score / prev.total) * 100 : -1;
        if (pct >= prevPct) {
          prog.mockExamBest = {
            score: correct,
            total,
            pct,
            date: getTodayStr()
          };
          if (typeof b.saveProgress === "function") b.saveProgress();
        }
      }

      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function renderLobby() {
      const allLessons = b.getLessons ? b.getLessons() : [];
      const unlockedCnt =
        typeof b.isLessonUnlocked === "function"
          ? allLessons.filter((l) => b.isLessonUnlocked(l.id)).length
          : allLessons.length;
      const prog = b.getProgress ? b.getProgress() : null;
      const best = prog && prog.mockExamBest;

      containerEl.innerHTML = `
        <div class="mock-exam-shell" id="me-mock-exam-root">
          <div class="mock-score-hero">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:14px;">
              <div>
                <span class="search-tag" style="padding:4px 10px;background:rgba(56,189,248,0.2);color:#7dd3fc;border-color:rgba(56,189,248,0.4);">🏆 MARITIME ENGLISH FINAL SIMULATOR</span>
                <h2 style="font-size:23px;font-weight:800;color:#ffffff;margin:8px 0 6px;">
                  Thi thử Tổng hợp Tiếng Anh Hàng Hải (4 Kỹ năng)
                </h2>
                <p style="font-size:14px;color:rgba(241,245,249,0.88);max-width:640px;line-height:1.55;">
                  Đề thi được sinh ngẫu nhiên từ ngân hàng câu hỏi chính thức NTU gồm 4 phần:
                  <strong>Từ vựng &amp; IPA</strong> • <strong>Đọc hiểu &amp; Chứng từ tàu</strong> •
                  <strong>Nghe Audio điền cụm từ</strong> • <strong>Vấn đáp Viva Voce (Micro / Từ khóa)</strong>.
                </p>
              </div>
              ${
                best
                  ? `
                <div style="padding:12px 16px;border-radius:13px;background:rgba(7,19,36,0.55);border:1px solid rgba(56,189,248,0.35);text-align:right;">
                  <div style="font-size:11px;font-weight:800;color:#fcd34d;text-transform:uppercase;">Kỷ lục cá nhân</div>
                  <div style="font-size:22px;font-weight:800;color:#ffffff;">${best.score}/${best.total} (${Math.round((best.score / (best.total || 1)) * 100)}%)</div>
                  <div style="font-size:11.5px;color:#cbd5e1;">Ngày ${escapeHtml(best.date || "")}</div>
                </div>
              `
                  : ""
              }
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:16px;margin-top:20px;">
              <!-- Scope Selector -->
              <div style="padding:15px;border-radius:14px;background:var(--bg-card);color:var(--text-primary);border:1px solid var(--border-color);">
                <div style="font-size:12px;font-weight:800;color:var(--accent);text-transform:uppercase;margin-bottom:10px;">
                  1. Chọn Phạm vi Kiến thức
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  <button
                    type="button"
                    class="mock-opt-btn ${state.scope === "unlocked" ? "selected" : ""}"
                    data-mock-scope="unlocked"
                  >
                    <div>
                      🔓 <strong>Bài đã mở khóa</strong>
                      <div style="font-size:12px;color:var(--text-secondary);font-weight:500;margin-top:2px;">
                        Ôn đúng tiến độ hiện tại (${unlockedCnt}/${allLessons.length} bài đã mở khóa)
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    class="mock-opt-btn ${state.scope === "all" ? "selected" : ""}"
                    data-mock-scope="all"
                  >
                    <div>
                      🌊 <strong>Toàn bộ 8 Chủ đề + Đề Q4</strong>
                      <div style="font-size:12px;color:var(--text-secondary);font-weight:500;margin-top:2px;">
                        Mô phỏng đề thi cuối kỳ tổng hợp đủ 8 bài + 8 đề nghe Q4 &amp; Claims
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <!-- Exam Length Selector -->
              <div style="padding:15px;border-radius:14px;background:var(--bg-card);color:var(--text-primary);border:1px solid var(--border-color);">
                <div style="font-size:12px;font-weight:800;color:var(--accent);text-transform:uppercase;margin-bottom:10px;">
                  2. Chọn Cấu trúc &amp; Thời lượng
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  <button
                    type="button"
                    class="mock-opt-btn ${state.lengthOpt === 15 ? "selected" : ""}"
                    data-mock-len="15"
                  >
                    <div>
                      ⚡ <strong>15 câu nhanh - 10 phút</strong>
                      <div style="font-size:12px;color:var(--text-secondary);font-weight:500;margin-top:2px;">
                        5 Từ vựng/IPA • 4 Đọc &amp; Chứng từ • 4 Nghe Audio • 2 Vấn đáp
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    class="mock-opt-btn ${state.lengthOpt === 30 ? "selected" : ""}"
                    data-mock-len="30"
                  >
                    <div>
                      🎓 <strong>30 câu chuẩn - 20 phút</strong>
                      <div style="font-size:12px;color:var(--text-secondary);font-weight:500;margin-top:2px;">
                        11 Từ vựng/IPA • 9 Đọc &amp; Chứng từ • 8 Nghe Audio • 2 Vấn đáp
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div style="margin-top:20px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
              <div style="font-size:13px;color:rgba(241,245,249,0.88);">
                💡 Sau khi nộp bài: Nhận thưởng <strong>XP</strong>, xếp hạng Sĩ quan &amp; 1-click lưu toàn bộ từ câu sai vào Sổ từ vựng!
              </div>
              <button type="button" class="btn-primary" id="me-start-mock-btn" style="padding:12px 24px;font-size:15px;">
                🚀 Bắt đầu làm bài thi (${state.lengthOpt} câu)
              </button>
            </div>
          </div>
        </div>
      `;

      containerEl.querySelectorAll("[data-mock-scope]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.scope = btn.dataset.mockScope;
          renderLobby();
        });
      });

      containerEl.querySelectorAll("[data-mock-len]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.lengthOpt = Number(btn.dataset.mockLen);
          renderLobby();
        });
      });

      const startBtn = containerEl.querySelector("#me-start-mock-btn");
      if (startBtn) startBtn.addEventListener("click", startExam);
    }

    function renderRunningExam() {
      const answeredCount = state.questions.reduce(
        (acc, q, idx) => acc + (isMockQuestionAnswered(q, state.answers[idx]) ? 1 : 0),
        0
      );

      containerEl.innerHTML = `
        <div class="mock-exam-shell" id="me-mock-exam-root">
          <div class="mock-exam-header">
            <div>
              <div style="font-size:12px;font-weight:800;color:var(--accent);">
                🏆 THI THỬ TỔNG HỢP • ${state.scope === "all" ? "TOÀN BỘ 8 BÀI + Q4" : "CÁC BÀI ĐÃ MỞ KHÓA"}
              </div>
              <div style="font-size:13.5px;color:var(--text-secondary);margin-top:2px;">
                Đã làm: <strong id="me-answered-counter">${answeredCount}/${state.questions.length}</strong> câu
              </div>
            </div>

            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span
                class="mock-timer-pill ${state.secondsLeft <= 45 ? "is-danger" : state.secondsLeft <= 120 ? "is-warn" : ""}"
                id="me-mock-timer"
              >
                ⏱️ ${formatDuration(state.secondsLeft)}
              </span>
              <button type="button" class="btn-primary btn-sm" id="me-submit-mock-top">✓ Nộp bài</button>
              <button type="button" class="btn-ghost btn-sm" id="me-cancel-mock-btn">✕ Hủy</button>
            </div>
          </div>

          <!-- Question Navigator & Part Filter -->
          <div class="mock-q-card" style="padding:14px 16px;">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
              <strong style="font-size:13px;">🧭 Bảng điều hướng câu hỏi</strong>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                ${[
                  { k: "all", label: "Tất cả" },
                  { k: "1", label: "P1: Từ vựng/IPA" },
                  { k: "2", label: "P2: Đọc/Chứng từ" },
                  { k: "3", label: "P3: Nghe Audio" },
                  { k: "4", label: "P4: Vấn đáp" }
                ]
                  .map(
                    (pf) => `
                  <button
                    type="button"
                    class="me-cat-pill ${String(state.partFilter) === pf.k ? "active" : ""}"
                    data-part-filter="${pf.k}"
                  >
                    ${escapeHtml(pf.label)}
                  </button>
                `
                  )
                  .join("")}
              </div>
            </div>
            <div class="me-q-nav-grid">
              ${state.questions
                .map((q, idx) => {
                  const done = isMockQuestionAnswered(q, state.answers[idx]);
                  return `<button type="button" class="me-q-nav-dot ${done ? "is-answered" : ""}" data-jump-q="${idx}">
                    ${idx + 1}
                  </button>`;
                })
                .join("")}
            </div>
          </div>

          <!-- Questions List -->
          ${state.questions
            .map((q, idx) => {
              if (state.partFilter !== "all" && String(q.part) !== String(state.partFilter)) {
                return "";
              }
              const ans = state.answers[idx] || {};

              if (q.type === "oral") {
                const evalScore = calcKeywordScore(q.keywords, q.sampleEn, ans.transcript || "");
                return `
                  <div class="mock-q-card" id="me-mock-q-${idx}">
                    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                      <span class="search-tag">Câu ${idx + 1} • ${escapeHtml(q.partLabel)}</span>
                      <span style="font-size:12px;color:var(--text-secondary);">${escapeHtml(q.sourceBadge)}</span>
                    </div>
                    <div style="font-size:16px;font-weight:800;color:var(--text-primary);line-height:1.45;">
                      ${escapeHtml(q.prompt)}
                    </div>
                    <div style="font-size:13px;color:var(--text-secondary);margin-top:4px;">
                      🇻🇳 ${escapeHtml(q.promptVi)}
                    </div>

                    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0;">
                      <button type="button" class="btn-primary btn-sm" data-oral-ask="${idx}">🔊 Nghe Giám khảo hỏi</button>
                      <button type="button" class="btn-ghost btn-sm" data-oral-mic="${idx}">🎙️ Trả lời bằng Micro</button>
                      <button type="button" class="btn-ghost btn-sm" data-oral-reveal="${idx}">
                        ${ans.selfChecked ? "🙈 Ẩn gợi ý đối chiếu" : "👁 Đối chiếu đáp án mẫu & Tự chấm"}
                      </button>
                    </div>

                    <textarea
                      rows="3"
                      data-oral-input="${idx}"
                      placeholder="Nói qua Micro hoặc gõ câu trả lời tiếng Anh của bạn tại đây để hệ thống chấm từ khóa..."
                      style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--border-color);background:var(--bg-subtle);color:var(--text-primary);font-size:15px;font-family:inherit;"
                    >${escapeHtml(ans.transcript || "")}</textarea>

                    <div id="me-oral-status-${idx}" style="font-size:12.5px;margin-top:6px;color:var(--text-secondary);">
                      ${
                        ans.transcript
                          ? `Độ khớp từ khóa vấn đáp: <strong style="color:${evalScore.pct >= 45 ? "var(--emerald-600)" : "var(--gold-500)"};">${evalScore.pct}%</strong> (${evalScore.matchedKeywords.length}/${q.keywords.length} từ khóa chuyên ngành)`
                          : `Gợi ý số từ khóa cần nêu: ${q.keywords.length} cụm thuật ngữ`
                      }
                    </div>

                    ${
                      ans.selfChecked
                        ? `
                      <div style="margin-top:10px;padding:12px;border-radius:10px;background:var(--bg-subtle);border:1px dashed var(--accent);">
                        <div style="font-size:13px;color:var(--text-primary);"><strong>🇬🇧 Đáp án mẫu:</strong> ${escapeHtml(q.sampleEn)}</div>
                        <div style="font-size:12.5px;color:var(--text-secondary);margin-top:4px;"><strong>🇻🇳 Dịch:</strong> ${escapeHtml(q.sampleVi)}</div>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
                          <button type="button" class="me-cat-pill ${ans.selfRating === "good" ? "active" : ""}" data-oral-self="${idx}" data-rating="good">
                            ✓ Tôi đã trả lời nắm vững ý chính
                          </button>
                          <button type="button" class="me-cat-pill ${ans.selfRating === "review" ? "active" : ""}" data-oral-self="${idx}" data-rating="review">
                            📌 Cần ôn lại câu vấn đáp này
                          </button>
                        </div>
                      </div>
                    `
                        : ""
                    }
                  </div>
                `;
              }

              return `
                <div class="mock-q-card" id="me-mock-q-${idx}">
                  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                    <span class="search-tag">Câu ${idx + 1} • ${escapeHtml(q.partLabel)}</span>
                    <span style="font-size:12px;color:var(--text-secondary);">${escapeHtml(q.sourceBadge)}</span>
                  </div>

                  ${
                    q.type === "listening"
                      ? `
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                      <button type="button" class="btn-primary btn-sm" data-listen-play="${idx}">🔊 Nghe câu Audio (1.0x)</button>
                      <button type="button" class="btn-ghost btn-sm" data-listen-slow="${idx}">🐢 Nghe chậm (0.78x)</button>
                      <span style="font-size:12px;color:var(--text-secondary);">Nghe và chọn cụm từ còn thiếu ở chỗ trống</span>
                    </div>
                  `
                      : q.speakPrompt
                        ? `
                    <div style="margin-bottom:8px;">
                      <button type="button" class="btn-ghost btn-sm" data-mcq-speak="${idx}">🔊 Nghe phát âm từ</button>
                    </div>
                  `
                        : ""
                  }

                  <div style="font-size:15.5px;font-weight:700;color:var(--text-primary);line-height:1.5;">
                    ${escapeHtml(q.prompt)}
                  </div>

                  <div class="me-mock-opts-grid">
                    ${(q.options || [])
                      .map(
                        (opt, oIdx) => `
                      <button
                        type="button"
                        class="mock-opt-btn ${ans.selectedIndex === oIdx ? "selected" : ""}"
                        data-pick-q="${idx}"
                        data-pick-opt="${oIdx}"
                      >
                        <strong>${String.fromCharCode(65 + oIdx)}.</strong> ${escapeHtml(opt)}
                      </button>
                    `
                      )
                      .join("")}
                  </div>
                </div>
              `;
            })
            .join("")}

          <div class="mock-q-card" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
            <span style="font-size:14px;color:var(--text-secondary);">
              Hoàn thành <strong>${answeredCount}/${state.questions.length}</strong> câu hỏi. Kiểm tra kỹ trước khi nộp bài!
            </span>
            <button type="button" class="btn-primary" id="me-submit-mock-bottom" style="padding:11px 22px;">
              ✓ Nộp bài &amp; Xem báo cáo điểm chi tiết
            </button>
          </div>
        </div>
      `;

      const confirmSubmit = () => {
        const doneCnt = state.questions.reduce(
          (acc, q, idx) => acc + (isMockQuestionAnswered(q, state.answers[idx]) ? 1 : 0),
          0
        );
        const unanswered = state.questions.length - doneCnt;
        if (unanswered > 0) {
          const ok = window.confirm(
            `Bạn còn ${unanswered} câu chưa trả lời. Bạn vẫn muốn nộp bài và chấm điểm ngay?`
          );
          if (!ok) return;
        }
        finishExam();
      };

      const topSub = containerEl.querySelector("#me-submit-mock-top");
      const botSub = containerEl.querySelector("#me-submit-mock-bottom");
      if (topSub) topSub.addEventListener("click", confirmSubmit);
      if (botSub) botSub.addEventListener("click", confirmSubmit);

      const cancelBtn = containerEl.querySelector("#me-cancel-mock-btn");
      if (cancelBtn) {
        cancelBtn.addEventListener("click", () => {
          clearMockTimer();
          if (b.stopSpeaking) b.stopSpeaking();
          state.phase = "lobby";
          render();
        });
      }

      containerEl.querySelectorAll("[data-part-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.partFilter = btn.dataset.partFilter;
          renderRunningExam();
        });
      });

      containerEl.querySelectorAll("[data-jump-q]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.jumpQ);
          if (state.partFilter !== "all") {
            state.partFilter = "all";
            renderRunningExam();
          }
          const card = containerEl.querySelector(`#me-mock-q-${idx}`);
          if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      });

      containerEl.querySelectorAll("[data-pick-q]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qIdx = Number(btn.dataset.pickQ);
          const oIdx = Number(btn.dataset.pickOpt);
          state.answers[qIdx] = { ...(state.answers[qIdx] || {}), selectedIndex: oIdx };

          // Fast DOM update without scroll jump
          const qCard = containerEl.querySelector(`#me-mock-q-${qIdx}`);
          if (qCard) {
            qCard.querySelectorAll("[data-pick-opt]").forEach((ob) => {
              ob.classList.toggle("selected", Number(ob.dataset.pickOpt) === oIdx);
            });
          }
          const navDot = containerEl.querySelector(`[data-jump-q="${qIdx}"]`);
          if (navDot) navDot.classList.add("is-answered");

          const newDone = state.questions.reduce(
            (acc, q, idx) => acc + (isMockQuestionAnswered(q, state.answers[idx]) ? 1 : 0),
            0
          );
          const counterEl = containerEl.querySelector("#me-answered-counter");
          if (counterEl) counterEl.textContent = `${newDone}/${state.questions.length}`;
        });
      });

      containerEl.querySelectorAll("[data-mcq-speak]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const q = state.questions[Number(btn.dataset.mcqSpeak)];
          if (q && q.speakPrompt) speakWithRate(b, q.speakPrompt);
        });
      });

      containerEl.querySelectorAll("[data-listen-play]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const q = state.questions[Number(btn.dataset.listenPlay)];
          if (q && q.audioText) speakWithRate(b, q.audioText);
        });
      });

      containerEl.querySelectorAll("[data-listen-slow]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const q = state.questions[Number(btn.dataset.listenSlow)];
          if (q && q.audioText) speakWithRate(b, q.audioText, 0.78);
        });
      });

      // Oral Viva Voce handlers
      containerEl.querySelectorAll("[data-oral-ask]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const q = state.questions[Number(btn.dataset.oralAsk)];
          if (q) speakWithRate(b, q.prompt);
        });
      });

      containerEl.querySelectorAll("[data-oral-input]").forEach((ta) => {
        ta.addEventListener("input", () => {
          const qIdx = Number(ta.dataset.oralInput);
          const q = state.questions[qIdx];
          state.answers[qIdx] = { ...(state.answers[qIdx] || {}), transcript: ta.value };
          const evalScore = calcKeywordScore(q.keywords, q.sampleEn, ta.value);
          const stEl = containerEl.querySelector(`#me-oral-status-${qIdx}`);
          if (stEl) {
            stEl.innerHTML = `Độ khớp từ khóa vấn đáp: <strong style="color:${evalScore.pct >= 45 ? "var(--emerald-600)" : "var(--gold-500)"};">${evalScore.pct}%</strong> (${evalScore.matchedKeywords.length}/${q.keywords.length} từ khóa chuyên ngành)`;
          }
          const navDot = containerEl.querySelector(`[data-jump-q="${qIdx}"]`);
          if (navDot) navDot.classList.toggle("is-answered", isMockQuestionAnswered(q, state.answers[qIdx]));
        });
      });

      containerEl.querySelectorAll("[data-oral-mic]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qIdx = Number(btn.dataset.oralMic);
          const q = state.questions[qIdx];
          const stEl = containerEl.querySelector(`#me-oral-status-${qIdx}`);
          const taEl = containerEl.querySelector(`[data-oral-input="${qIdx}"]`);
          const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

          if (!SR) {
            if (stEl) {
              stEl.innerHTML = `<span style="color:var(--gold-500);">Trình duyệt hiện tại chưa hỗ trợ Web Speech Mic — bạn hãy gõ câu trả lời tiếng Anh vào ô phía trên để chấm từ khóa nhé!</span>`;
            }
            if (taEl) taEl.focus();
            return;
          }

          if (b.stopSpeaking) b.stopSpeaking();
          const rec = new SR();
          rec.lang = "en-US";
          rec.interimResults = false;
          rec.maxAlternatives = 1;
          if (stEl) stEl.innerHTML = `🎙️ <em>Đang lắng nghe... Hãy trả lời câu hỏi vấn đáp bằng tiếng Anh!</em>`;

          rec.onresult = (e) => {
            const said = e.results[0][0].transcript || "";
            state.answers[qIdx] = { ...(state.answers[qIdx] || {}), transcript: said };
            if (taEl) taEl.value = said;
            const evalScore = calcKeywordScore(q.keywords, q.sampleEn, said);
            if (stEl) {
              stEl.innerHTML = `🎙️ Đã thu âm • Độ khớp từ khóa: <strong style="color:${evalScore.pct >= 45 ? "var(--emerald-600)" : "var(--gold-500)"};">${evalScore.pct}%</strong> (${evalScore.matchedKeywords.length}/${q.keywords.length} từ khóa)`;
            }
            const navDot = containerEl.querySelector(`[data-jump-q="${qIdx}"]`);
            if (navDot) navDot.classList.add("is-answered");
          };
          rec.onerror = (err) => {
            if (stEl) {
              stEl.innerHTML = `<span style="color:var(--rose-600);">Không thu được âm thanh (${escapeHtml(err.error)}). Bạn có thể thử lại hoặc gõ trực tiếp vào ô trả lời.</span>`;
            }
          };
          rec.start();
        });
      });

      containerEl.querySelectorAll("[data-oral-reveal]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qIdx = Number(btn.dataset.oralReveal);
          const cur = state.answers[qIdx] || {};
          state.answers[qIdx] = { ...cur, selfChecked: !cur.selfChecked };
          renderRunningExam();
        });
      });

      containerEl.querySelectorAll("[data-oral-self]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qIdx = Number(btn.dataset.oralSelf);
          state.answers[qIdx] = {
            ...(state.answers[qIdx] || {}),
            selfChecked: true,
            selfRating: btn.dataset.rating
          };
          renderRunningExam();
        });
      });
    }

    function renderReport() {
      const total = state.questions.length || 1;
      const results = state.questions.map((q, idx) => ({
        idx,
        q,
        ans: state.answers[idx] || {},
        correct: isMockQuestionCorrect(q, state.answers[idx])
      }));
      const correctCount = results.filter((r) => r.correct).length;
      const wrongResults = results.filter((r) => !r.correct);
      const pct = Math.round((correctCount / total) * 100);
      const spentSec = Math.max(1, state.totalSeconds - state.secondsLeft);

      let rankBadge = "📘 REVIEW — CẦN ÔN TẬP CỦNG CỐ";
      let rankColor = "#fda4af";
      if (pct >= 85) {
        rankBadge = "🏅 DISTINCTION — XUẤT SẮC (SĨ QUAN HÀNG HẢI GIỎI)";
        rankColor = "#6ee7b7";
      } else if (pct >= 65) {
        rankBadge = "✅ PASS — ĐẠT CHUẨN TIẾNG ANH HÀNG HẢI NTU";
        rankColor = "#fcd34d";
      }

      const partStats = [1, 2, 3, 4].map((p) => {
        const sub = results.filter((r) => r.q.part === p);
        const ok = sub.filter((r) => r.correct).length;
        return { part: p, ok, tot: sub.length };
      });
      const partNames = {
        1: "P1: Từ vựng & IPA",
        2: "P2: Đọc & Chứng từ",
        3: "P3: Nghe Audio",
        4: "P4: Vấn đáp Viva"
      };

      const visibleReview = state.reviewMode === "all" ? results : wrongResults;

      containerEl.innerHTML = `
        <div class="mock-exam-shell" id="me-mock-exam-root">
          <div class="mock-score-hero">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
              <div>
                <div style="font-size:12px;font-weight:800;color:${rankColor};letter-spacing:0.06em;">
                  ${rankBadge}
                </div>
                <h2 style="font-size:28px;font-weight:800;color:#ffffff;margin:6px 0 4px;">
                  Kết quả: ${correctCount}/${total} câu đúng (${pct}%)
                </h2>
                <div style="font-size:13.5px;color:rgba(241,245,249,0.88);">
                  ⏱️ Thời gian làm bài: <strong>${formatDuration(spentSec)}</strong> •
                  ⚡ Thưởng kinh nghiệm: <strong style="color:#fcd34d;">+${state.earnedXp || 0} XP</strong>
                </div>
              </div>

              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                ${
                  wrongResults.length > 0
                    ? `
                  <button
                    type="button"
                    class="btn-primary"
                    id="me-save-all-wrong-btn"
                    ${state.wrongSavedAll ? "disabled" : ""}
                  >
                    ${
                      state.wrongSavedAll
                        ? "✓ Đã lưu tất cả từ câu sai vào Sổ"
                        : `📌 Lưu tất cả từ câu sai vào Sổ từ vựng (${wrongResults.length})`
                    }
                  </button>
                `
                    : ""
                }
                <button type="button" class="btn-ghost" id="me-retry-mock-btn" style="background:rgba(255,255,255,0.14);color:#ffffff;border-color:rgba(255,255,255,0.3);">↺ Thi đề mới</button>
              </div>
            </div>

            <!-- 4-Part Breakdown -->
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:18px;">
              ${partStats
                .map(
                  (ps) => `
                <div style="padding:11px 13px;border-radius:12px;background:rgba(7,19,36,0.52);border:1px solid rgba(56,189,248,0.28);">
                  <div style="font-size:11.5px;color:#cbd5e1;font-weight:700;">${escapeHtml(partNames[ps.part])}</div>
                  <div style="font-size:18px;font-weight:800;color:#ffffff;margin-top:3px;">${ps.ok}/${ps.tot}</div>
                </div>
              `
                )
                .join("")}
            </div>

            <!-- Navigator Summary Dots -->
            <div class="me-q-nav-grid" style="margin-top:16px;">
              ${results
                .map(
                  (r) => `
                <span class="me-q-nav-dot ${r.correct ? "is-correct" : "is-wrong"}" style="display:inline-flex;align-items:center;justify-content:center;">
                  ${r.idx + 1}
                </span>
              `
                )
                .join("")}
            </div>
          </div>

          <!-- Review Switcher -->
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <strong style="font-size:16px;color:var(--text-primary);">
              📋 Chi tiết chữa bài (${state.reviewMode === "wrong" ? `${wrongResults.length} câu cần xem lại` : `Toàn bộ ${results.length} câu`})
            </strong>
            <div style="display:flex;gap:6px;">
              <button type="button" class="me-cat-pill ${state.reviewMode === "wrong" ? "active" : ""}" data-rev-mode="wrong">
                ❌ Câu sai / Chưa đạt (${wrongResults.length})
              </button>
              <button type="button" class="me-cat-pill ${state.reviewMode === "all" ? "active" : ""}" data-rev-mode="all">
                📑 Xem tất cả (${results.length})
              </button>
            </div>
          </div>

          ${
            !visibleReview.length
              ? `
            <div class="mock-q-card" style="text-align:center;padding:28px;">
              <div style="font-size:36px;margin-bottom:6px;">🎉</div>
              <strong>Tuyệt đối 100%! Bạn không sai câu nào trong đề thi này!</strong>
            </div>
          `
              : visibleReview
                  .map((r) => {
                    const { q, ans, idx, correct } = r;
                    const userChoice =
                      q.type === "oral"
                        ? ans.transcript || "(Chưa ghi âm / nhập câu trả lời)"
                        : typeof ans.selectedIndex === "number"
                          ? q.options[ans.selectedIndex]
                          : "(Chưa chọn đáp án)";
                    const rightChoice =
                      q.type === "oral"
                        ? q.sampleEn
                        : q.options[q.correctIndex];

                    return `
                      <div class="mock-q-card" style="border-left:4px solid ${correct ? "var(--emerald-600)" : "var(--rose-600)"};">
                        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                          <span class="search-tag">
                            ${correct ? "✅ ĐÚNG" : "❌ CẦN ÔN"} • Câu ${idx + 1} (${escapeHtml(q.partLabel)})
                          </span>
                          <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            <button type="button" class="btn-ghost btn-sm" data-rev-speak="${idx}">🔊 Nghe</button>
                            ${
                              q.vocabRef
                                ? `<button type="button" class="btn-ghost btn-sm" data-rev-save="${idx}">📌 Lưu từ</button>`
                                : ""
                            }
                            ${
                              q.lessonId
                                ? `<button type="button" class="btn-ghost btn-sm" data-rev-goto="${idx}">📖 Mở Lesson ${q.lessonId}</button>`
                                : ""
                            }
                          </div>
                        </div>

                        <div style="font-size:15px;font-weight:700;color:var(--text-primary);margin-bottom:8px;">
                          ${escapeHtml(q.prompt)}
                        </div>

                        <div style="font-size:13.5px;margin-bottom:4px;color:${correct ? "var(--emerald-600)" : "var(--rose-600)"};">
                          <strong>Bài làm của bạn:</strong> ${escapeHtml(userChoice)}
                        </div>
                        ${
                          !correct
                            ? `<div style="font-size:13.5px;margin-bottom:6px;color:var(--emerald-600);">
                                <strong>Đáp án đúng:</strong> ${escapeHtml(rightChoice)}
                              </div>`
                            : ""
                        }
                        <div style="font-size:13px;color:var(--text-secondary);background:var(--bg-subtle);padding:9px 12px;border-radius:9px;margin-top:6px;">
                          💡 ${escapeHtml(q.explanation)}
                        </div>
                      </div>
                    `;
                  })
                  .join("")
          }
        </div>
      `;

      const retryBtn = containerEl.querySelector("#me-retry-mock-btn");
      if (retryBtn) {
        retryBtn.addEventListener("click", () => {
          state.phase = "lobby";
          render();
        });
      }

      const saveAllBtn = containerEl.querySelector("#me-save-all-wrong-btn");
      if (saveAllBtn) {
        saveAllBtn.addEventListener("click", () => {
          let addedCnt = 0;
          wrongResults.forEach((r) => {
            if (r.q.vocabRef) {
              const added = saveWordToNotebook(b, r.q.vocabRef, true);
              if (added) addedCnt++;
            }
          });
          state.wrongSavedAll = true;
          if (b.showToast) {
            b.showToast(
              addedCnt > 0
                ? `📌 Đã lưu ${addedCnt} từ/cụm từ câu sai vào Sổ từ vựng của tôi!`
                : `📌 Tất cả từ câu sai đã có sẵn trong Sổ từ vựng của bạn!`
            );
          }
          renderReport();
        });
      }

      containerEl.querySelectorAll("[data-rev-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.reviewMode = btn.dataset.revMode;
          renderReport();
        });
      });

      containerEl.querySelectorAll("[data-rev-speak]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const q = state.questions[Number(btn.dataset.revSpeak)];
          if (!q) return;
          speakWithRate(b, q.audioText || q.sampleEn || q.speakPrompt || q.options[q.correctIndex]);
        });
      });

      containerEl.querySelectorAll("[data-rev-save]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const q = state.questions[Number(btn.dataset.revSave)];
          if (q && q.vocabRef) saveWordToNotebook(b, q.vocabRef, false);
        });
      });

      containerEl.querySelectorAll("[data-rev-goto]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const q = state.questions[Number(btn.dataset.revGoto)];
          if (q && q.lessonId && typeof b.openLesson === "function") {
            const targetSkill =
              q.part === 3 ? "listening" : q.part === 4 ? "oral" : q.part === 2 ? "reading" : "vocab";
            b.openLesson(q.lessonId, targetSkill);
          }
        });
      });
    }

    function render() {
      if (state.phase === "running") renderRunningExam();
      else if (state.phase === "report") renderReport();
      else renderLobby();
    }

    render();
  }

  // ---------- 4. Q4 Listening Study Tips API ----------
  function getExamSetTips(setId) {
    const numId = Number(String(setId || "").replace(/[^0-9]/g, "")) || 1;
    const tipsMap = (window.MARITIME_EXTRAS && window.MARITIME_EXTRAS.q4Tips) || {};
    const tipObj = tipsMap[numId];
    if (!tipObj) return null;

    const bullets = tipObj.collocations || [];
    const traps = tipObj.traps || [];
    const html = `
      <div style="border:1px solid var(--border-color, #e2e8f0);background:var(--bg-subtle, #f8fafc);border-radius:13px;padding:13px 15px;margin-bottom:14px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
          <strong style="font-size:13.5px;color:var(--accent, #0284c7);">🎯 ${escapeHtml(tipObj.title)}</strong>
          <span style="font-size:11.5px;font-weight:700;color:var(--gold-500, #d97706);">⏱️ ${escapeHtml(tipObj.audioOrder)}</span>
        </div>
        <div style="font-size:13px;color:var(--text-primary, #0f172a);line-height:1.5;">
          <strong>Mẹo nghe:</strong> ${escapeHtml(tipObj.strategy)}
        </div>
        <div style="font-size:12.5px;color:var(--rose-600, #e11d48);margin-top:5px;line-height:1.45;">
          <strong>⚠️ Bẫy ngữ pháp &amp; ranh giới ô trống:</strong> ${escapeHtml(tipObj.tip)}
        </div>
      </div>
    `;

    return {
      ...tipObj,
      bullets,
      points: traps,
      keywords: tipObj.keyCollocations || [],
      audioHint: tipObj.audioOrder,
      timestampHint: tipObj.audioOrder,
      position: tipObj.audioOrder,
      trapNote: tipObj.grammarTrap,
      html
    };
  }

  // ---------- 5. Module Initialization ----------
  function init(bridge) {
    injectFallbackCss();
    if (bridge) activeBridge = bridge;
    cachedSearchIndex = null; // rebuild fresh with active bridge
    bindGlobalSearchShortcuts();
  }

  // Auto-bind keyboard shortcut early even before app.js calls init()
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      injectFallbackCss();
      bindGlobalSearchShortcuts();
    });
  } else {
    injectFallbackCss();
    bindGlobalSearchShortcuts();
  }

  window.ME_EXTRAS_MODULE = {
    init,
    openSearch,
    closeSearch,
    renderLessonVisualPanel,
    renderMockExamView,
    getExamSetTips
  };
})();
