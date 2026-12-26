/**
 * anamnesis — WaniKani-style Kanji Lab (Radicals -> Kanji -> Vocabulary)
 *
 * Features:
 * - Dependency-gated unlock graph (Radicals -> Kanji -> Vocabulary)
 * - Structured Lesson Slides (Breakdown -> Meaning -> Reading -> Context)
 * - Type-to-Answer Quiz & SRS Reviews with live Romaji -> Hiragana IME
 * - Dual-check grading for Kanji & Vocab (Meaning + Reading)
 * - Local SRS stage ladder (Locked -> Lesson -> Apprentice 1-4 -> Guru -> Master -> Enlightened -> Burned)
 */

import { KANJI_CURRICULUM, KANJI_BY_ID, SRS_STAGES, getStageInfo } from './kanji-data.js';
import { toHiragana, normalizeReading, isMeaningMatch } from './romaji.js';
import { escapeHTML } from './utils.js';
import { showToast } from './ui.js';
import { emitXpChanged } from './xp.js';

const STORAGE_KEY = 'anamnesis_kanji_progress_v1';
const LESSON_BATCH_SIZE = 5;

let progress = {};
let activeLevel = 'all';
let mode = 'dashboard'; // 'dashboard' | 'lesson' | 'review'
let sessionQueue = [];
let sessionIndex = 0;
let lessonTab = 'breakdown'; // 'breakdown' | 'meaning' | 'reading' | 'context'
let lessonItems = [];
let reviewQueue = []; // [{ item, questionType: 'meaning'|'reading' }]
let currentPrompt = null;
let reviewResults = new Map(); // id -> { meaningOk, readingOk, wrongCount }
let lastAnswerState = null; // null | 'correct' | 'wrong'
let lastTypedValue = '';
let showInfoAfterAnswer = false;
let isLessonQuiz = false;

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    progress = raw ? JSON.parse(raw) : {};
  } catch {
    progress = {};
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

function getItemRecord(item) {
  return progress[item.id] || null;
}

/**
 * Determines whether an item's prerequisite radicals/kanji have been learned (stage >= 2).
 */
export function isItemUnlocked(item) {
  if (item.type === 'radical') return true;
  const deps = item.type === 'kanji' ? (item.radicals || []) : (item.kanji || []);
  return deps.every(depId => {
    const rec = progress[depId];
    return rec && rec.stage >= 2;
  });
}

export function getItemStage(item) {
  const rec = getItemRecord(item);
  if (rec && rec.stage >= 2) return rec.stage;
  return isItemUnlocked(item) ? 1 : 0; // 1 = Lesson ready, 0 = Locked
}

function isItemDue(item, now = Date.now()) {
  const rec = getItemRecord(item);
  if (!rec || rec.stage < 2 || rec.stage >= 10) return false;
  return (rec.nextReview || 0) <= now;
}

function getCounts() {
  const now = Date.now();
  let lessons = 0;
  let reviews = 0;
  let apprentice = 0;
  let guruPlus = 0;
  let burned = 0;
  const unlockedItems = [];

  for (const item of KANJI_CURRICULUM) {
    const stage = getItemStage(item);
    if (stage === 1) lessons++;
    if (stage >= 2) unlockedItems.push(item);
    if (isItemDue(item, now)) reviews++;
    if (stage >= 2 && stage <= 5) apprentice++;
    else if (stage >= 6 && stage <= 9) guruPlus++;
    else if (stage >= 10) burned++;
  }
  return { lessons, reviews, apprentice, guruPlus, burned, learned: unlockedItems.length };
}

function getTypeLabel(type) {
  if (type === 'radical') return 'Radical';
  if (type === 'kanji') return 'Kanji';
  return 'Vocabulary';
}

function advanceStage(item, wrongCount) {
  const prev = progress[item.id] || { stage: 1, nextReview: 0, streak: 0 };
  let nextStage;
  if (prev.stage < 2) {
    nextStage = 2; // First pass from Lesson -> Apprentice 1
  } else if (wrongCount === 0) {
    nextStage = Math.min(10, prev.stage + 1);
  } else {
    const penalty = prev.stage >= 6 ? 2 : 1;
    nextStage = Math.max(2, prev.stage - penalty);
  }
  const intervalMs = SRS_STAGES[nextStage]?.intervalMs ?? 4 * 3600 * 1000;
  progress[item.id] = {
    stage: nextStage,
    nextReview: nextStage >= 10 ? Infinity : Date.now() + intervalMs,
    streak: wrongCount === 0 ? (prev.streak || 0) + 1 : 0,
    lastReviewed: Date.now()
  };
  saveProgress();
  const xpDelta = item.type === 'radical' ? 15 : (item.type === 'kanji' ? 30 : 25);
  emitXpChanged(xpDelta, item.char);
  return nextStage;
}

function getAvailableLessons() {
  return KANJI_CURRICULUM
    .filter(item => getItemStage(item) === 1)
    .sort((a, b) => {
      const order = { radical: 0, kanji: 1, vocab: 2 };
      return a.level - b.level || order[a.type] - order[b.type];
    });
}

function getDueReviews() {
  const now = Date.now();
  return KANJI_CURRICULUM.filter(item => isItemDue(item, now));
}

function getPracticeItems() {
  return KANJI_CURRICULUM.filter(item => getItemStage(item) >= 2);
}

function startLessons() {
  const available = getAvailableLessons();
  if (!available.length) {
    showToast('No new lessons unlocked right now. Pass reviews to unlock more!', 'info');
    return;
  }
  lessonItems = available.slice(0, LESSON_BATCH_SIZE);
  sessionIndex = 0;
  lessonTab = 'breakdown';
  mode = 'lesson';
  isLessonQuiz = false;
  render();
}

function startLessonQuiz() {
  isLessonQuiz = true;
  startQuizSession(lessonItems);
}

function startReviews(practiceAll = false) {
  const items = practiceAll ? getPracticeItems() : getDueReviews();
  if (!items.length) {
    showToast(practiceAll ? 'Complete a lesson first to unlock reviews.' : 'No reviews due right now!', 'info');
    return;
  }
  isLessonQuiz = false;
  startQuizSession(items);
}

function startSingleLesson(item) {
  if (!isItemUnlocked(item)) {
    const deps = (item.type === 'kanji' ? item.radicals : item.kanji) || [];
    const missing = deps
      .filter(id => !(progress[id]?.stage >= 2))
      .map(id => KANJI_BY_ID.get(id))
      .filter(Boolean)
      .map(d => `${d.char} (${d.meaning})`)
      .join(', ');
    showToast(`Learn first: ${missing}`, 'info');
    return;
  }
  lessonItems = [item];
  sessionIndex = 0;
  lessonTab = 'breakdown';
  mode = 'lesson';
  isLessonQuiz = false;
  render();
}

function startQuizSession(items) {
  sessionQueue = [...items];
  reviewResults = new Map();
  reviewQueue = [];

  for (const item of items) {
    const needsReading = item.type !== 'radical';
    reviewResults.set(item.id, { meaningOk: false, readingOk: !needsReading, wrongCount: 0 });
    reviewQueue.push({ item, questionType: 'meaning' });
    if (needsReading) {
      reviewQueue.push({ item, questionType: 'reading' });
    }
  }
  // Shuffle gently so meaning & reading aren't always immediately back-to-back
  for (let i = reviewQueue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [reviewQueue[i], reviewQueue[j]] = [reviewQueue[j], reviewQueue[i]];
  }

  lastAnswerState = null;
  lastTypedValue = '';
  showInfoAfterAnswer = false;
  currentPrompt = reviewQueue.shift() || null;
  mode = 'review';
  render();
  focusQuizInput();
}

function focusQuizInput() {
  requestAnimationFrame(() => {
    const input = document.getElementById('kanji-quiz-input');
    if (input) input.focus();
  });
}

function checkQuizAnswer(rawValue) {
  if (!currentPrompt) return;
  const { item, questionType } = currentPrompt;
  const value = String(rawValue || '').trim();
  if (!value) return;
  lastTypedValue = value;

  let correct = false;
  if (questionType === 'meaning') {
    const accepted = item.meanings || [item.meaning];
    correct = isMeaningMatch(value, accepted);
  } else {
    const typed = normalizeReading(value);
    const accepted = (item.acceptedReadings || [item.reading]).map(normalizeReading);
    correct = accepted.includes(typed);
  }

  const res = reviewResults.get(item.id);
  if (correct) {
    lastAnswerState = 'correct';
    showInfoAfterAnswer = false;
    if (questionType === 'meaning') res.meaningOk = true;
    else res.readingOk = true;

    if (res.meaningOk && res.readingOk) {
      const nextStage = advanceStage(item, res.wrongCount);
      if (isLessonQuiz && item.type === 'radical') {
        const newlyUnlocked = KANJI_CURRICULUM.filter(k =>
          k.type === 'kanji' &&
          (k.radicals || []).includes(item.id) &&
          isItemUnlocked(k) &&
          getItemStage(k) === 1
        );
        if (newlyUnlocked.length) {
          showToast(`Unlocked ${newlyUnlocked.map(k => k.char).join(' ')} kanji!`, 'success');
        }
      } else if (isLessonQuiz && item.type === 'kanji') {
        const newlyUnlocked = KANJI_CURRICULUM.filter(v =>
          v.type === 'vocab' &&
          (v.kanji || []).includes(item.id) &&
          isItemUnlocked(v) &&
          getItemStage(v) === 1
        );
        if (newlyUnlocked.length) {
          showToast(`Unlocked ${newlyUnlocked.map(v => v.char).join(' ')} vocab!`, 'success');
        }
      } else if (nextStage === 10) {
        showToast(`Burned ${item.char}!`, 'success');
      }
    }
  } else {
    lastAnswerState = 'wrong';
    showInfoAfterAnswer = true;
    res.wrongCount++;
    // Re-queue later in this session so the learner gets another shot
    reviewQueue.splice(Math.min(reviewQueue.length, 2), 0, { item, questionType });
  }

  render();
}

function advanceReviewPrompt() {
  if (!reviewQueue.length) {
    const completed = sessionQueue.length;
    mode = 'dashboard';
    currentPrompt = null;
    lastAnswerState = null;
    render();
    showToast(isLessonQuiz ? `Lesson complete! Learned ${completed} items.` : `Session complete! Reviewed ${completed} items.`, 'success');
    return;
  }
  currentPrompt = reviewQueue.shift();
  lastAnswerState = null;
  lastTypedValue = '';
  showInfoAfterAnswer = false;
  render();
  focusQuizInput();
}

function renderComponentBadges(item) {
  const deps = item.type === 'kanji' ? (item.radicals || []) : (item.type === 'vocab' ? (item.kanji || []) : []);
  if (!deps.length) return '';
  const badges = deps.map(id => {
    const dep = KANJI_BY_ID.get(id);
    if (!dep) return '';
    return `<span class="kanji-comp-chip type-${dep.type}"><strong>${escapeHTML(dep.char)}</strong> ${escapeHTML(dep.meaning)}</span>`;
  }).join('<span class="kanji-comp-plus">+</span>');
  return `<div class="kanji-comp-row">${badges}</div>`;
}

function renderDashboard(root) {
  const counts = getCounts();
  const due = getDueReviews();
  const availableLessons = getAvailableLessons();
  const levels = [1, 2, 3];

  const itemsForLevel = activeLevel === 'all'
    ? KANJI_CURRICULUM
    : KANJI_CURRICULUM.filter(i => i.level === Number(activeLevel));

  const renderGroup = (type, title, subtitle) => {
    const list = itemsForLevel.filter(i => i.type === type);
    if (!list.length) return '';
    const tiles = list.map(item => {
      const stage = getItemStage(item);
      const stageInfo = getStageInfo(stage);
      const isLocked = stage === 0;
      const isReady = stage === 1;
      const isBurned = stage >= 10;
      const stateCls = isLocked ? 'is-locked' : (isBurned ? 'is-burned' : (isReady ? 'is-lesson' : 'is-learned'));
      return `
        <button type="button" class="kanji-tile type-${item.type} ${stateCls}" data-kanji-id="${escapeHTML(item.id)}" title="${escapeHTML(item.meaning)} · ${escapeHTML(stageInfo.name)}">
          <span class="kanji-tile-char">${escapeHTML(item.char)}</span>
          <span class="kanji-tile-label">${escapeHTML(isLocked ? 'Locked' : item.meaning)}</span>
          ${stage >= 2 && stage < 10 ? `<span class="kanji-tile-stage">${escapeHTML(stageInfo.short)}</span>` : ''}
          ${isReady ? '<span class="kanji-tile-stage">New</span>' : ''}
        </button>
      `;
    }).join('');

    return `
      <div class="kanji-group">
        <div class="kanji-group-head">
          <span class="kanji-type-dot type-${type}"></span>
          <h3>${title}</h3>
          <span class="kanji-group-sub">${subtitle}</span>
        </div>
        <div class="kanji-tile-grid">${tiles}</div>
      </div>
    `;
  };

  root.innerHTML = `
    <div class="view-header kanji-header-row">
      <div>
        <h2>Kanji Lab</h2>
        <p>Learn radicals first, build them into kanji, then lock in real words by typing meanings &amp; readings.</p>
      </div>
      <div class="kanji-header-actions">
        ${counts.learned > 0 ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-kanji-reset">Reset</button>` : ''}
      </div>
    </div>

    <div class="kanji-action-cards">
      <button type="button" class="kanji-action-card is-lessons ${availableLessons.length ? '' : 'is-empty'}" id="btn-kanji-start-lessons">
        <div class="kanji-action-top">
          <span class="kanji-action-kicker">Lessons</span>
          <span class="kanji-action-badge">${availableLessons.length}</span>
        </div>
        <div class="kanji-action-title">${availableLessons.length ? 'Learn new items' : 'All caught up'}</div>
        <div class="kanji-action-sub">${availableLessons.length ? `Next batch: ${availableLessons.slice(0, LESSON_BATCH_SIZE).map(i => i.char).join(' ')}` : 'Pass reviews to unlock the next tier.'}</div>
      </button>

      <button type="button" class="kanji-action-card is-reviews ${due.length ? '' : 'is-empty'}" id="btn-kanji-start-reviews">
        <div class="kanji-action-top">
          <span class="kanji-action-kicker">Reviews</span>
          <span class="kanji-action-badge">${due.length}</span>
        </div>
        <div class="kanji-action-title">${due.length ? 'Start review session' : (counts.learned ? 'Practice learned' : 'Unlock after lesson')}</div>
        <div class="kanji-action-sub">${due.length ? 'Type English meaning & hiragana reading.' : (counts.learned ? `${counts.learned} learned items ready to drill.` : 'Complete your first radical lesson first.')}</div>
      </button>
    </div>

    <div class="kanji-srs-strip">
      <div class="kanji-srs-pill"><span class="srs-dot app"></span><strong>${counts.apprentice}</strong> Apprentice</div>
      <div class="kanji-srs-pill"><span class="srs-dot guru"></span><strong>${counts.guruPlus}</strong> Guru+</div>
      <div class="kanji-srs-pill"><span class="srs-dot burned"></span><strong>${counts.burned}</strong> Burned</div>
    </div>

    <div class="kanji-level-tabs" role="tablist" aria-label="Kanji levels">
      <button type="button" class="secondary-tab ${activeLevel === 'all' ? 'active' : ''}" data-level="all">All Levels</button>
      ${levels.map(l => `<button type="button" class="secondary-tab ${String(activeLevel) === String(l) ? 'active' : ''}" data-level="${l}">Level ${l}</button>`).join('')}
    </div>

    <div class="kanji-roadmap">
      ${renderGroup('radical', 'Radicals', 'Building blocks — learn these first to unlock kanji')}
      ${renderGroup('kanji', 'Kanji', 'Built from radicals — requires meaning + reading')}
      ${renderGroup('vocab', 'Vocabulary', 'Real words built from your learned kanji')}
    </div>
  `;

  root.querySelector('#btn-kanji-start-lessons')?.addEventListener('click', startLessons);
  root.querySelector('#btn-kanji-start-reviews')?.addEventListener('click', () => {
    startReviews(due.length === 0);
  });
  root.querySelector('#btn-kanji-reset')?.addEventListener('click', () => {
    progress = {};
    saveProgress();
    showToast('Kanji Lab progress reset', 'info');
    render();
  });
  root.querySelectorAll('[data-level]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeLevel = btn.getAttribute('data-level');
      render();
    });
  });
  root.querySelectorAll('[data-kanji-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = KANJI_BY_ID.get(btn.getAttribute('data-kanji-id'));
      if (item) startSingleLesson(item);
    });
  });
}

function renderLesson(root) {
  const item = lessonItems[sessionIndex];
  if (!item) {
    mode = 'dashboard';
    render();
    return;
  }

  const tabs = [
    { id: 'breakdown', label: item.type === 'radical' ? 'Radical' : 'Composition' },
    { id: 'meaning', label: 'Meaning' },
    ...(item.type !== 'radical' ? [{ id: 'reading', label: 'Reading' }] : []),
    ...(item.sentence ? [{ id: 'context', label: 'Context' }] : [])
  ];
  if (!tabs.some(t => t.id === lessonTab)) lessonTab = tabs[0].id;

  let bodyHtml = '';
  if (lessonTab === 'breakdown') {
    bodyHtml = `
      <div class="kanji-lesson-block">
        ${item.type === 'radical'
          ? `<div class="kanji-lesson-lead">This is a <strong>radical</strong> — a visual building block used inside kanji.</div>`
          : `<div class="kanji-lesson-lead">Built from these ${item.type === 'kanji' ? 'radicals' : 'kanji'}:</div>${renderComponentBadges(item)}`}
        <p class="kanji-lesson-mnemonic">${escapeHTML(item.mnemonic)}</p>
      </div>
    `;
  } else if (lessonTab === 'meaning') {
    bodyHtml = `
      <div class="kanji-lesson-block">
        <div class="kanji-lesson-big-val">${escapeHTML(item.meaning)}</div>
        ${(item.meanings && item.meanings.length > 1) ? `<div class="kanji-lesson-synonyms">Also accepted: ${escapeHTML(item.meanings.slice(1).join(', '))}</div>` : ''}
        <p class="kanji-lesson-mnemonic">${escapeHTML(item.mnemonic)}</p>
      </div>
    `;
  } else if (lessonTab === 'reading') {
    if (item.type === 'kanji') {
      bodyHtml = `
        <div class="kanji-lesson-block">
          <div class="kanji-readings-row">
            ${item.readings?.on?.length ? `<div><span class="kanji-read-tag">On’yomi</span><strong>${escapeHTML(item.readings.on.join(', '))}</strong></div>` : ''}
            ${item.readings?.kun?.length ? `<div><span class="kanji-read-tag">Kun’yomi</span><strong>${escapeHTML(item.readings.kun.join(', '))}</strong></div>` : ''}
          </div>
          <p class="kanji-lesson-mnemonic">${escapeHTML(item.readingMnemonic || item.mnemonic)}</p>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="kanji-lesson-block">
          <div class="kanji-lesson-big-val">${escapeHTML(item.reading)}</div>
          <div class="kanji-lesson-synonyms">${escapeHTML(item.partOfSpeech || 'word')}</div>
          <p class="kanji-lesson-mnemonic">${escapeHTML(item.mnemonic)}</p>
        </div>
      `;
    }
  } else if (lessonTab === 'context' && item.sentence) {
    bodyHtml = `
      <div class="kanji-lesson-block">
        <div class="kanji-context-jp">${escapeHTML(item.sentence.jp)}</div>
        <div class="kanji-context-en">${escapeHTML(item.sentence.en)}</div>
      </div>
    `;
  }

  const isLastItem = sessionIndex === lessonItems.length - 1;
  const isLastTab = lessonTab === tabs[tabs.length - 1].id;

  root.innerHTML = `
    <div class="kanji-session-wrap">
      <div class="kanji-session-top">
        <button type="button" class="btn-text" id="btn-kanji-exit">← Kanji Lab</button>
        <span class="kanji-session-count">${sessionIndex + 1} / ${lessonItems.length}</span>
      </div>

      <div class="kanji-hero-banner type-${item.type}">
        <span class="kanji-banner-pill">${getTypeLabel(item.type)} · Level ${item.level}</span>
        <div class="kanji-banner-char">${escapeHTML(item.char)}</div>
        <div class="kanji-banner-meaning">${escapeHTML(item.meaning)}</div>
      </div>

      <div class="kanji-lesson-card">
        <div class="kanji-lesson-tabs" role="tablist">
          ${tabs.map(t => `<button type="button" class="kanji-lesson-tab ${t.id === lessonTab ? 'active' : ''}" data-lesson-tab="${t.id}">${t.label}</button>`).join('')}
        </div>
        <div class="kanji-lesson-body">${bodyHtml}</div>
        <div class="kanji-lesson-footer">
          <button type="button" class="btn btn-secondary" id="btn-kanji-prev" ${sessionIndex === 0 && lessonTab === tabs[0].id ? 'disabled' : ''}>← Back</button>
          <div class="kanji-lesson-dots">
            ${lessonItems.map((it, idx) => `<button type="button" class="kanji-dot ${idx === sessionIndex ? 'active' : ''} type-${it.type}" data-jump="${idx}" aria-label="${escapeHTML(it.meaning)}">${escapeHTML(it.char)}</button>`).join('')}
          </div>
          <button type="button" class="btn btn-primary" id="btn-kanji-next">${isLastItem && isLastTab ? 'Start Quiz →' : 'Next →'}</button>
        </div>
      </div>
    </div>
  `;

  root.querySelector('#btn-kanji-exit')?.addEventListener('click', () => {
    mode = 'dashboard';
    render();
  });
  root.querySelectorAll('[data-lesson-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      lessonTab = btn.getAttribute('data-lesson-tab');
      render();
    });
  });
  root.querySelectorAll('[data-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      sessionIndex = Number(btn.getAttribute('data-jump'));
      lessonTab = 'breakdown';
      render();
    });
  });
  root.querySelector('#btn-kanji-prev')?.addEventListener('click', () => {
    const idx = tabs.findIndex(t => t.id === lessonTab);
    if (idx > 0) lessonTab = tabs[idx - 1].id;
    else if (sessionIndex > 0) {
      sessionIndex--;
      lessonTab = 'breakdown';
    }
    render();
  });
  root.querySelector('#btn-kanji-next')?.addEventListener('click', () => {
    const idx = tabs.findIndex(t => t.id === lessonTab);
    if (idx < tabs.length - 1) {
      lessonTab = tabs[idx + 1].id;
      render();
    } else if (sessionIndex < lessonItems.length - 1) {
      sessionIndex++;
      lessonTab = 'breakdown';
      render();
    } else {
      startLessonQuiz();
    }
  });
}

function renderReview(root) {
  if (!currentPrompt) {
    mode = 'dashboard';
    render();
    return;
  }

  const { item, questionType } = currentPrompt;
  const isReading = questionType === 'reading';
  const remaining = reviewQueue.length + 1;
  const answerText = isReading
    ? (item.type === 'kanji' ? [...(item.readings?.on || []), ...(item.readings?.kun || [])].join(', ') : item.reading)
    : item.meaning;

  const infoHtml = showInfoAfterAnswer ? `
    <div class="kanji-info-drawer">
      ${renderComponentBadges(item)}
      <div class="kanji-info-grid">
        <div><span>Meaning</span><strong>${escapeHTML(item.meaning)}</strong></div>
        ${item.type === 'kanji' ? `<div><span>On’yomi</span><strong>${escapeHTML((item.readings?.on || []).join(', ') || '—')}</strong></div><div><span>Kun’yomi</span><strong>${escapeHTML((item.readings?.kun || []).join(', ') || '—')}</strong></div>` : ''}
        ${item.type === 'vocab' ? `<div><span>Reading</span><strong>${escapeHTML(item.reading)}</strong></div>` : ''}
      </div>
      <p class="kanji-info-mnemonic">${escapeHTML(isReading && item.readingMnemonic ? item.readingMnemonic : item.mnemonic)}</p>
    </div>
  ` : '';

  root.innerHTML = `
    <div class="kanji-session-wrap">
      <div class="kanji-session-top">
        <button type="button" class="btn-text" id="btn-kanji-exit">← Kanji Lab</button>
        <span class="kanji-session-count">${remaining} left</span>
      </div>

      <div class="kanji-hero-banner type-${item.type} is-quiz">
        <span class="kanji-banner-pill">${getTypeLabel(item.type)}</span>
        <div class="kanji-banner-char">${escapeHTML(item.char)}</div>
      </div>

      <div class="kanji-prompt-strip ${isReading ? 'is-reading' : 'is-meaning'}">
        ${getTypeLabel(item.type)} <strong>${isReading ? 'Reading (hiragana)' : 'Meaning (English)'}</strong>
      </div>

      <form class="kanji-quiz-form ${lastAnswerState ? `is-${lastAnswerState}` : ''}" id="kanji-quiz-form" autocomplete="off">
        <input
          type="text"
          id="kanji-quiz-input"
          class="kanji-quiz-input ${isReading ? 'is-reading' : ''}"
          value="${lastAnswerState ? escapeHTML(lastTypedValue) : ''}"
          placeholder="${isReading ? 'Type romaji…' : 'Type meaning…'}"
          ${lastAnswerState ? 'readonly' : ''}
          spellcheck="false"
          autocapitalize="none"
          lang="${isReading ? 'ja' : 'en'}"
        >
        <button type="submit" class="kanji-quiz-submit" aria-label="${lastAnswerState ? 'Continue' : 'Check answer'}">
          ${lastAnswerState ? 'Next →' : '→'}
        </button>
      </form>

      ${lastAnswerState ? `
        <div class="kanji-feedback-bar is-${lastAnswerState}">
          <span>${lastAnswerState === 'correct' ? `Correct — ${escapeHTML(answerText)}` : `Answer: ${escapeHTML(answerText)}`}</span>
          <button type="button" class="btn-text-subtle" id="btn-kanji-toggle-info">${showInfoAfterAnswer ? 'Hide info' : 'Item info'}</button>
        </div>
      ` : `<div class="kanji-input-hint">${isReading ? 'Type romaji (e.g. <code>nichi</code>, <code>ashita</code>) — converts live.' : 'Tap → or Return to check.'}</div>`}

      ${infoHtml}
    </div>
  `;

  root.querySelector('#btn-kanji-exit')?.addEventListener('click', () => {
    mode = 'dashboard';
    render();
  });

  const input = root.querySelector('#kanji-quiz-input');
  const form = root.querySelector('#kanji-quiz-form');

  if (input && isReading && !lastAnswerState) {
    input.addEventListener('input', () => {
      const converted = toHiragana(input.value);
      if (converted !== input.value) {
        input.value = converted;
      }
    });
  }

  form?.addEventListener('submit', e => {
    e.preventDefault();
    if (lastAnswerState) {
      advanceReviewPrompt();
      return;
    }
    const raw = isReading ? toHiragana(input?.value || '', { finalize: true }) : (input?.value || '');
    checkQuizAnswer(raw);
  });

  root.querySelector('#btn-kanji-toggle-info')?.addEventListener('click', () => {
    showInfoAfterAnswer = !showInfoAfterAnswer;
    render();
  });

  if (lastAnswerState) {
    requestAnimationFrame(() => root.querySelector('.kanji-quiz-submit')?.focus());
  }
}

function render() {
  const root = document.getElementById('view-kanji');
  if (!root) return;
  if (mode === 'lesson') renderLesson(root);
  else if (mode === 'review') renderReview(root);
  else renderDashboard(root);
}

export function initKanjiLab() {
  loadProgress();
  render();
  document.addEventListener('app:view-changed', event => {
    if (event.detail?.viewId === 'view-kanji') {
      render();
    }
  });
}
