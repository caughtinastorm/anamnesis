/**
 * anamnesis — JLPT N5 -> N3 Grammar Roadmap & Gamified XP Dashboard
 */

import { GRAMMAR_ROADMAP, GRAMMAR_LEVEL_XP, GRAMMAR_BY_ID } from './grammar-data.js';
import { calculateSkillXP, readGrammarProgress, writeGrammarProgress, emitXpChanged } from './xp.js';
import { escapeHTML } from './utils.js';
import { showToast } from './ui.js';

let activeLevel = 'N5'; // 'ALL' | 'N5' | 'N4' | 'N3'
let activeStatus = 'all'; // 'all' | 'todo' | 'done'
let searchQuery = '';
let expandedIds = new Set();
let grammarProgress = {};

function toggleGrammarPoint(id) {
  const item = GRAMMAR_BY_ID.get(id);
  if (!item) return;
  const wasDone = Boolean(grammarProgress[id]);
  const xpGain = GRAMMAR_LEVEL_XP[item.level] || 25;

  if (wasDone) {
    delete grammarProgress[id];
  } else {
    grammarProgress[id] = Date.now();
  }
  writeGrammarProgress(grammarProgress);

  const prevLevel = lastRenderedLevel;
  render();
  emitXpChanged(wasDone ? -xpGain : xpGain, item.pattern);

  if (!wasDone) {
    const newLevel = calculateSkillXP().overall.level;
    if (prevLevel && newLevel > prevLevel) {
      showToast(`Level Up! Reached Level ${newLevel} (+${xpGain} XP)`, 'success');
    } else {
      showToast(`+${xpGain} XP · ${item.pattern}`, 'success');
    }
  }
}

let lastRenderedLevel = 1;

function renderHeroXP() {
  const { overall, tracks } = calculateSkillXP();
  lastRenderedLevel = overall.level;

  return `
    <div class="xp-hero-card">
      <div class="xp-hero-top">
        <div class="xp-level-badge-wrap">
          <div class="xp-level-circle">Lv. ${overall.level}</div>
          <div>
            <div class="xp-rank-title">${escapeHTML(overall.rank)}</div>
            <div class="xp-total-sub">${overall.xp.toLocaleString()} total XP · ${overall.needed - overall.current} XP to Level ${overall.level + 1}</div>
          </div>
        </div>
        <div class="xp-overall-nums">
          <strong>${overall.current}</strong> <span>/ ${overall.needed} XP</span>
        </div>
      </div>

      <div class="xp-bar-track is-hero" role="progressbar" aria-valuenow="${overall.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Overall XP progress">
        <div class="xp-bar-fill is-hero" style="width: ${overall.pct}%;"></div>
      </div>

      <div class="xp-tracks-grid">
        <div class="xp-track-card is-kanji">
          <div class="xp-track-head">
            <span class="xp-track-label"><span class="xp-track-dot"></span>Kanji</span>
            <span class="xp-track-lv">Lv. ${tracks.kanji.level}</span>
          </div>
          <div class="xp-bar-track"><div class="xp-bar-fill" style="width: ${tracks.kanji.pct}%;"></div></div>
          <div class="xp-track-meta">
            <span>${tracks.kanji.xp} XP</span>
            <span>${tracks.kanji.radicalsLearned} rad · ${tracks.kanji.kanjiLearned} kanji</span>
          </div>
        </div>

        <div class="xp-track-card is-words">
          <div class="xp-track-head">
            <span class="xp-track-label"><span class="xp-track-dot"></span>Words</span>
            <span class="xp-track-lv">Lv. ${tracks.words.level}</span>
          </div>
          <div class="xp-bar-track"><div class="xp-bar-fill" style="width: ${tracks.words.pct}%;"></div></div>
          <div class="xp-track-meta">
            <span>${tracks.words.xp} XP</span>
            <span>${tracks.words.vocabLearned} vocab · ${tracks.words.reviewedCards} cards</span>
          </div>
        </div>

        <div class="xp-track-card is-grammar">
          <div class="xp-track-head">
            <span class="xp-track-label"><span class="xp-track-dot"></span>Grammar</span>
            <span class="xp-track-lv">Lv. ${tracks.grammar.level}</span>
          </div>
          <div class="xp-bar-track"><div class="xp-bar-fill" style="width: ${tracks.grammar.pct}%;"></div></div>
          <div class="xp-track-meta">
            <span>${tracks.grammar.xp} XP</span>
            <span>${tracks.grammar.done} / ${tracks.grammar.total} points</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderLevelTabs(grammarCounts) {
  const tabs = [
    { id: 'N5', label: 'N5', meta: `${grammarCounts.N5.done}/${grammarCounts.N5.total}`, pct: Math.round((grammarCounts.N5.done / Math.max(1, grammarCounts.N5.total)) * 100) },
    { id: 'N4', label: 'N4', meta: `${grammarCounts.N4.done}/${grammarCounts.N4.total}`, pct: Math.round((grammarCounts.N4.done / Math.max(1, grammarCounts.N4.total)) * 100) },
    { id: 'N3', label: 'N3', meta: `${grammarCounts.N3.done}/${grammarCounts.N3.total}`, pct: Math.round((grammarCounts.N3.done / Math.max(1, grammarCounts.N3.total)) * 100) },
    { id: 'ALL', label: 'All', meta: `${grammarCounts.done}/${grammarCounts.total}`, pct: Math.round((grammarCounts.done / Math.max(1, grammarCounts.total)) * 100) }
  ];

  return `
    <div class="roadmap-level-grid" role="tablist" aria-label="JLPT level">
      ${tabs.map(t => `
        <button type="button" role="tab" aria-selected="${activeLevel === t.id}" class="roadmap-level-card level-${t.id.toLowerCase()} ${activeLevel === t.id ? 'active' : ''}" data-rm-level="${t.id}">
          <div class="roadmap-level-row">
            <strong>${t.label}</strong>
            <span>${t.meta}</span>
          </div>
          <div class="xp-bar-track is-mini"><div class="xp-bar-fill" style="width: ${t.pct}%;"></div></div>
        </button>
      `).join('')}
    </div>
  `;
}

function renderChapters() {
  const q = searchQuery.trim().toLowerCase();
  const chapters = GRAMMAR_ROADMAP.filter(ch => activeLevel === 'ALL' || ch.level === activeLevel);
  const blocks = [];

  for (const ch of chapters) {
    const filtered = ch.items.filter(item => {
      const done = Boolean(grammarProgress[item.id]);
      if (activeStatus === 'todo' && done) return false;
      if (activeStatus === 'done' && !done) return false;
      if (!q) return true;
      return `${item.pattern} ${item.meaning} ${item.desc} ${item.jp} ${item.en}`.toLowerCase().includes(q);
    });
    if (!filtered.length) continue;

    const chDone = ch.items.filter(i => grammarProgress[i.id]).length;
    const chAllDone = chDone === ch.items.length;

    const rowsHtml = filtered.map(item => {
      const done = Boolean(grammarProgress[item.id]);
      const expanded = expandedIds.has(item.id);
      const xpVal = GRAMMAR_LEVEL_XP[ch.level] || 25;
      return `
        <div class="grammar-row ${done ? 'is-done' : ''} ${expanded ? 'is-open' : ''}">
          <div class="grammar-row-main">
            <button type="button" class="grammar-check ${done ? 'checked' : ''}" data-check-id="${escapeHTML(item.id)}" aria-label="Mark ${escapeHTML(item.pattern)} as ${done ? 'not learned' : 'learned'}" aria-pressed="${done}">
              ${done ? '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
            </button>
            <button type="button" class="grammar-row-toggle" data-expand-id="${escapeHTML(item.id)}" aria-expanded="${expanded}">
              <span class="grammar-pattern">${escapeHTML(item.pattern)}</span>
              <span class="grammar-meaning">${escapeHTML(item.meaning)}</span>
              <span class="grammar-row-meta">
                <span class="grammar-xp-chip ${done ? 'is-earned' : ''}">+${xpVal} XP</span>
                <span class="grammar-lv-chip lv-${ch.level.toLowerCase()}">${ch.level}</span>
                <svg class="grammar-chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </span>
            </button>
          </div>
          ${expanded ? `
            <div class="grammar-row-detail">
              <div class="grammar-form-pill">${escapeHTML(item.form)}</div>
              <p class="grammar-desc">${escapeHTML(item.desc)}</p>
              <div class="grammar-example">
                <div class="grammar-ex-jp">${escapeHTML(item.jp)}</div>
                <div class="grammar-ex-en">${escapeHTML(item.en)}</div>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');

    blocks.push(`
      <article class="roadmap-chapter ${chAllDone ? 'is-complete' : ''}">
        <div class="roadmap-rail" aria-hidden="true">
          <span class="roadmap-node ${chAllDone ? 'is-complete' : (chDone > 0 ? 'is-partial' : '')}"></span>
          <span class="roadmap-line"></span>
        </div>
        <div class="roadmap-chapter-content">
          <div class="roadmap-chapter-head">
            <div>
              <span class="roadmap-chapter-lv lv-${ch.level.toLowerCase()}">${ch.level}</span>
              <h3>${escapeHTML(ch.title)}</h3>
            </div>
            <span class="roadmap-chapter-count">${chDone} / ${ch.items.length}</span>
          </div>
          <div class="grammar-list">${rowsHtml}</div>
        </div>
      </article>
    `);
  }

  if (!blocks.length) {
    return `<div class="simple-list-empty"><h3>No grammar points match</h3><p>Try clearing your search or switching filters.</p></div>`;
  }
  return blocks.join('');
}

function render() {
  const root = document.getElementById('view-roadmap');
  if (!root) return;

  const { tracks } = calculateSkillXP();
  const activeSearchFocus = document.activeElement?.id === 'roadmap-search';
  const selStart = activeSearchFocus ? document.activeElement.selectionStart : null;

  root.innerHTML = `
    <div class="view-header roadmap-header">
      <div>
        <h2>Roadmap</h2>
        <p>Track your JLPT journey from N5 to N3. Learn kanji, memorize words, and check grammar points to level up.</p>
      </div>
    </div>

    ${renderHeroXP()}

    ${renderLevelTabs(tracks.grammar)}

    <div class="roadmap-toolbar">
      <div class="roadmap-search-wrap">
        <svg class="search-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <input type="search" id="roadmap-search" value="${escapeHTML(searchQuery)}" placeholder="Search grammar, meaning, or example…" aria-label="Search grammar roadmap">
      </div>
      <div class="roadmap-status-tabs">
        ${['all', 'todo', 'done'].map(st => `<button type="button" class="roadmap-status-btn ${activeStatus === st ? 'active' : ''}" data-rm-status="${st}">${st === 'all' ? 'All' : (st === 'todo' ? 'To learn' : 'Learned')}</button>`).join('')}
      </div>
    </div>

    <div class="roadmap-timeline">
      ${renderChapters()}
    </div>
  `;

  root.querySelectorAll('[data-rm-level]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeLevel = btn.getAttribute('data-rm-level');
      render();
    });
  });

  root.querySelectorAll('[data-rm-status]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeStatus = btn.getAttribute('data-rm-status');
      render();
    });
  });

  root.querySelector('#roadmap-search')?.addEventListener('input', e => {
    searchQuery = e.target.value;
    render();
  });

  root.querySelectorAll('[data-check-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      toggleGrammarPoint(btn.getAttribute('data-check-id'));
    });
  });

  root.querySelectorAll('[data-expand-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-expand-id');
      if (expandedIds.has(id)) expandedIds.delete(id);
      else expandedIds.add(id);
      render();
    });
  });

  if (activeSearchFocus) {
    const input = root.querySelector('#roadmap-search');
    if (input) {
      input.focus();
      if (selStart !== null) input.setSelectionRange(selStart, selStart);
    }
  }
}

export function initRoadmap() {
  grammarProgress = readGrammarProgress();
  render();

  document.addEventListener('app:view-changed', event => {
    if (event.detail?.viewId === 'view-roadmap') render();
  });

  document.addEventListener('app:xp-changed', () => {
    if (document.getElementById('view-roadmap')?.classList.contains('active')) {
      render();
    }
  });
}
