import { cardState, selectionState } from './state.js';
import { getCardDeck, getCardFolder, escapeHTML, matchesDeckSelection, formatDeckSelectionLabel, generateUUID } from './utils.js';
import { isCardDue, isCardNew, createDefaultFSRSStats } from '../fsrs.js';
import { switchView, showToast } from './ui.js';
import { initSettingsTabs, initSectionTabs } from './tabs.js';
import { calculateStreak } from './dashboard.js';
import * as db from '../db.js';

const DECK_PAGE_SIZE = 40;
let deckLimit = DECK_PAGE_SIZE;

/**
 * Converts a selection key ("all", "folder:X", "deck:F / D", "deck:D")
 * into { folder, deck } args matching openExportModal(folder, deck).
 */
function parseSelectionToFolderDeck(selection = 'all') {
  if (!selection || selection === 'all') return { folder: undefined, deck: undefined };
  if (selection.startsWith('folder:')) return { folder: selection.slice(7), deck: 'all' };
  const raw = selection.startsWith('deck:') ? selection.slice(5) : selection;
  const parts = raw.split(' / ');
  if (parts.length > 1) return { folder: parts[0], deck: parts.slice(1).join(' / ') };
  return { folder: '', deck: raw };
}

/**
 * Classifies a card's mastery state accurately for deck progress bars.
 */
function classifyCardMastery(card) {
  if (isCardNew(card)) return 'new';
  const stats = card.fsrs_stats;
  if (stats && stats.state >= 2 && Number(stats.stability || 0) >= 21) return 'mastered';
  return 'learning';
}

/**
 * Collects unique deck display labels from active cards.
 */
function collectDeckLabels() {
  const decks = new Map();
  for (const card of cardState.allCards) {
    if (card.deleted) continue;
    const folder = getCardFolder(card);
    const deck = getCardDeck(card);
    const label = folder ? `${folder} / ${deck}` : deck;
    decks.set(`deck:${label}`, { label, folder, deck });
  }
  return [...decks.entries()].sort((a, b) => a[1].label.localeCompare(b[1].label));
}

function closeAllDropdowns() {
  document.querySelectorAll('.deck-overflow-menu, .hero-deck-dropdown').forEach(m => m.classList.add('hidden'));
  document.getElementById('btn-hero-deck-pill')?.setAttribute('aria-expanded', 'false');
}

/**
 * Updates the Center Stage Hero Card Stack on the Today view.
 */
export function updateMinimalHome() {
  const root = document.getElementById('subview-dashboard');
  if (!root) return;

  const currentSelection = selectionState.selectedDeck || 'all';
  const scopedCards = cardState.allCards.filter(card => !card.deleted && matchesDeckSelection(card, currentSelection));
  root.classList.toggle('has-no-cards', scopedCards.length === 0);

  const dueCards = scopedCards.filter(card => isCardDue(card));
  const newCards = scopedCards.filter(card => isCardNew(card));
  const due = dueCards.length;
  const newCount = newCards.length;
  const reviewCount = Math.max(0, due - newCount);

  // 1. Focal Metric (Number + Status Title)
  const numEl = document.getElementById('hero-due-large-num');
  if (numEl) {
    numEl.textContent = String(due);
    numEl.classList.toggle('is-complete', due === 0);
  }

  const labelEl = document.getElementById('hero-due-status-title');
  if (labelEl) {
    labelEl.textContent = due === 0 ? "You're all caught up" : (due === 1 ? 'card ready' : 'cards ready');
  }

  // 2. Breakdown Line (e.g. 80 new · 7 review · ~13 min)
  const estMinutes = Math.max(1, Math.round(due * 0.15));
  const breakdownEl = document.getElementById('today-breakdown-line');
  if (breakdownEl) {
    breakdownEl.textContent = due === 0
      ? 'All scheduled reviews completed for today'
      : `${newCount} new · ${reviewCount} review · ~${estMinutes} min`;
  }

  // 3. Primary Start Button
  const startBtn = document.getElementById('btn-start-review');
  if (startBtn) {
    startBtn.classList.toggle('hidden', due === 0);
  }

  // 4. Secondary Action (Practice)
  const practiceBtn = document.getElementById('btn-force-review');
  if (practiceBtn) {
    const slot = document.getElementById(due ? 'practice-secondary-slot' : 'today-primary-actions');
    if (slot && practiceBtn.parentElement !== slot) slot.append(practiceBtn);
    practiceBtn.classList.toggle('btn-primary', due === 0);
    practiceBtn.classList.toggle('btn-text-quiet', due > 0);
    practiceBtn.textContent = due === 0 ? 'Practice a little now' : 'Practice all cards without affecting schedule';
  }

  // 5. Deck Switcher Pill Label
  const pillLabel = document.getElementById('hero-deck-pill-label');
  if (pillLabel) {
    pillLabel.textContent = formatDeckSelectionLabel(currentSelection, 24);
  }

  // 6. Calm Footer Strip (Reviewed Today · Daily Streak · Total Library)
  const todayReviewedEl = document.getElementById('today-reviewed-count');
  const streakEl = document.getElementById('today-streak-count');
  const totalLibraryEl = document.getElementById('today-total-library');

  if (typeof db.getReviewHistory === 'function') {
    db.getReviewHistory().then(history => {
      const todayKey = new Date().toISOString().slice(0, 10);
      const reviewedToday = (history && history[todayKey]) || 0;
      const streakDays = calculateStreak(history || {});
      if (todayReviewedEl) todayReviewedEl.textContent = String(reviewedToday);
      if (streakEl) streakEl.textContent = `${streakDays} ${streakDays === 1 ? 'day' : 'days'}`;
    }).catch(() => {});
  }

  const totalCards = cardState.allCards.filter(c => !c.deleted).length;
  if (totalLibraryEl) totalLibraryEl.textContent = String(totalCards);

  // 7. Sync Native Select & Custom Dropdown Menu
  const select = document.getElementById('today-deck-select');
  if (select) {
    const deckEntries = collectDeckLabels();
    const choices = [['all', 'All Decks'], ...deckEntries.map(([key, info]) => [key, info.label])];
    if (!choices.some(([value]) => value === currentSelection)) {
      choices.push([currentSelection, currentSelection.replace(/^(deck|folder):/, '')]);
    }
    select.replaceChildren();
    for (const [value, name] of choices) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = name;
      select.append(option);
    }
    select.value = currentSelection;
    renderHeroDeckDropdown(choices, currentSelection);
  }
}

/**
 * Renders custom dropdown items for the Today deck switcher.
 */
function renderHeroDeckDropdown(choices, currentSelection) {
  const dropdown = document.getElementById('hero-deck-dropdown-menu');
  if (!dropdown) return;

  dropdown.replaceChildren();

  const dueCounts = new Map();
  let totalDue = 0;
  for (const c of cardState.allCards) {
    if (c.deleted || !isCardDue(c)) continue;
    totalDue++;
    const folder = getCardFolder(c);
    const deck = getCardDeck(c);
    const key = `deck:${folder ? `${folder} / ${deck}` : deck}`;
    dueCounts.set(key, (dueCounts.get(key) || 0) + 1);
  }

  for (const [value, name] of choices) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'dropdown-deck-item';
    if (value === currentSelection) item.classList.add('active');

    const count = value === 'all' ? totalDue : (dueCounts.get(value) || 0);
    item.innerHTML = `<span>${escapeHTML(name)}</span><span class="count-tag">${count} due</span>`;
    item.addEventListener('click', async () => {
      const { setActiveDeckSelection } = await import('./dashboard.js');
      setActiveDeckSelection(value);
      closeAllDropdowns();
    });
    dropdown.appendChild(item);
  }
}

/**
 * Renders clean Deck Cards in the Library view.
 */
export function renderSimpleDecks() {
  const list = document.getElementById('simple-deck-list');
  if (!list) return;

  const grouped = new Map();
  for (const card of cardState.allCards) {
    if (card.deleted) continue;
    const folder = getCardFolder(card);
    const deck = getCardDeck(card);
    const key = `${folder}\0${deck}`;
    if (!grouped.has(key)) grouped.set(key, { folder, deck, cards: [] });
    grouped.get(key).cards.push(card);
  }

  list.replaceChildren();
  const query = document.getElementById('simple-deck-search')?.value.trim().toLocaleLowerCase() || '';
  const decks = [...grouped.values()]
    .filter(group => `${group.folder} ${group.deck}`.toLocaleLowerCase().includes(query))
    .sort((a, b) => a.deck.localeCompare(b.deck) || a.folder.localeCompare(b.folder));

  const count = document.getElementById('simple-deck-count');
  if (count) count.textContent = `${decks.length} ${decks.length === 1 ? 'deck' : 'decks'}${query ? ' found' : ''}`;

  const more = document.getElementById('simple-deck-more');
  more?.classList.toggle('hidden', decks.length <= deckLimit);

  const status = document.getElementById('simple-deck-page-status');
  if (status) status.textContent = decks.length > DECK_PAGE_SIZE ? `Showing ${Math.min(deckLimit, decks.length)} of ${decks.length} decks` : '';

  let totalDueInLibrary = 0;

  for (const group of decks.slice(0, deckLimit)) {
    const due = group.cards.filter(c => isCardDue(c));
    totalDueInLibrary += due.length;

    let masteredCount = 0;
    let learningCount = 0;
    for (const c of group.cards) {
      const bucket = classifyCardMastery(c);
      if (bucket === 'mastered') masteredCount++;
      else if (bucket === 'learning') learningCount++;
    }

    const total = group.cards.length || 1;
    const pctMastered = Math.round((masteredCount / total) * 100);
    const pctLearning = Math.round((learningCount / total) * 100);
    const pctNew = Math.max(0, 100 - pctMastered - pctLearning);
    const selectionKey = `deck:${group.folder ? `${group.folder} / ` : ''}${group.deck}`;

    const cardEl = document.createElement('article');
    cardEl.className = 'simple-deck-row';
    cardEl.innerHTML = `
      <div class="deck-card-top">
        <div class="deck-card-info">
          <button type="button" class="deck-open">
            <strong>${escapeHTML(group.deck)}</strong>
            <span>${group.folder ? escapeHTML(group.folder) + ' · ' : ''}${group.cards.length} ${group.cards.length === 1 ? 'card' : 'cards'}</span>
          </button>
        </div>
        <div class="deck-menu-anchor">
          <button type="button" class="btn-icon-overflow deck-row-menu-btn" title="Deck options" aria-label="Deck options">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
              <circle cx="5" cy="12" r="2"></circle>
              <circle cx="12" cy="12" r="2"></circle>
              <circle cx="19" cy="12" r="2"></circle>
            </svg>
          </button>
          <div class="deck-overflow-menu hidden" role="menu">
            <button type="button" class="menu-action-item deck-action-add" role="menuitem">Add Cards</button>
            <button type="button" class="menu-action-item deck-action-export" role="menuitem">Export Deck</button>
            <button type="button" class="menu-action-item deck-action-rename" role="menuitem">Rename</button>
            <button type="button" class="menu-action-item danger deck-action-delete" role="menuitem">Delete</button>
          </div>
        </div>
      </div>

      <div class="mastery-bar-container" title="${pctMastered}% Mastered, ${pctLearning}% Learning, ${pctNew}% New">
        <div class="mastery-segment mastered" style="width: ${pctMastered}%;"></div>
        <div class="mastery-segment learning" style="width: ${pctLearning}%;"></div>
        <div class="mastery-segment new" style="width: ${pctNew}%;"></div>
      </div>

      <div class="deck-card-bottom">
        <span class="deck-due deck-due-pill ${due.length ? 'terracotta' : 'sage'}">${due.length ? `${due.length} ready` : 'Up to date'}</span>
        <button type="button" class="btn ${due.length ? 'btn-primary' : 'btn-secondary'} deck-study">
          ${due.length ? 'Study' : 'Practice'}
          <span class="sr-only"> ${escapeHTML(group.deck)}</span>
        </button>
      </div>
    `;

    cardEl.querySelector('.deck-open').addEventListener('click', async () => {
      const { setBrowserDeckSelection } = await import('./browser.js');
      const { switchDecksTab } = await import('./explorer.js');
      setBrowserDeckSelection(selectionKey);
      switchDecksTab('tab-browser');
    });

    cardEl.querySelector('.deck-study').addEventListener('click', async () => {
      const { startStudySession } = await import('./study.js');
      switchView('view-review');
      startStudySession(!due.length, due.length ? due : group.cards, group.deck, Boolean(due.length));
    });

    const menuBtn = cardEl.querySelector('.deck-row-menu-btn');
    const menuDropdown = cardEl.querySelector('.deck-overflow-menu');
    menuBtn?.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = menuDropdown?.classList.contains('hidden');
      closeAllDropdowns();
      if (willOpen) menuDropdown?.classList.remove('hidden');
    });

    cardEl.querySelector('.deck-action-add')?.addEventListener('click', () => {
      closeAllDropdowns();
      openAddCardModal(selectionKey);
    });

    cardEl.querySelector('.deck-action-export')?.addEventListener('click', async () => {
      closeAllDropdowns();
      const { openExportModal } = await import('./explorer-actions.js');
      openExportModal(group.folder, group.deck);
    });

    cardEl.querySelector('.deck-action-rename')?.addEventListener('click', async () => {
      closeAllDropdowns();
      const { promptRenameDeck } = await import('./explorer-actions.js');
      promptRenameDeck(group.folder, group.deck);
    });

    cardEl.querySelector('.deck-action-delete')?.addEventListener('click', async () => {
      closeAllDropdowns();
      const { promptDeleteDeck } = await import('./explorer-actions.js');
      promptDeleteDeck(group.folder, group.deck, group.cards.length);
    });

    list.append(cardEl);
  }

  const totalDueEl = document.getElementById('library-total-due-count');
  if (totalDueEl) totalDueEl.textContent = String(totalDueInLibrary);

  if (!decks.length) {
    list.innerHTML = query
      ? '<div class="simple-list-empty"><h3>No matching decks.</h3><p>Try another deck or folder name.</p></div>'
      : '<div class="simple-list-empty"><h3>A home for your knowledge</h3><p>Add your first card to create a deck.</p><button type="button" class="btn btn-primary" data-open-add>Add a card</button></div>';
  }
}

/**
 * Populates the destination selector inside the Add Cards modal.
 */
function populateModalImportDestinations() {
  const select = document.getElementById('modal-import-dest-select');
  if (!select) return;
  const entries = collectDeckLabels();
  select.replaceChildren();
  const def = document.createElement('option');
  def.value = 'Default';
  def.textContent = 'Default Deck';
  select.append(def);
  for (const [, info] of entries) {
    if (info.label === 'Default') continue;
    const opt = document.createElement('option');
    opt.value = info.label;
    opt.textContent = info.label;
    select.append(opt);
  }
}

/**
 * Opens the Unified Add & Import modal.
 */
export function openAddCardModal(defaultDeck = 'Default') {
  const modal = document.getElementById('add-cards-modal');
  if (!modal) return;

  populateModalImportDestinations();

  const deckInput = document.getElementById('modal-quick-deck');
  if (deckInput) deckInput.value = defaultDeck.replace(/^deck:/, '');

  modal.classList.remove('hidden');
  document.getElementById('modal-quick-front')?.focus();
}

function closeAddCardModal() {
  document.getElementById('add-cards-modal')?.classList.add('hidden');
}

/**
 * Initializes segmented controls in Preferences with the real HTML data attributes
 * and syncs their initial active state from localStorage.
 */
function initPreferencesSegmentedControls() {
  const capSelect = document.getElementById('settings-review-cap');
  const capButtons = [...document.querySelectorAll('#segmented-review-cap .segmented-btn')];
  const savedCap = localStorage.getItem('app-review-cap') ?? '10';

  const syncCapButtons = value => {
    const matched = capButtons.some(btn => btn.getAttribute('data-cap') === value);
    capButtons.forEach(btn => {
      const cap = btn.getAttribute('data-cap');
      btn.classList.toggle('active', matched ? cap === value : cap === 'custom');
    });
  };
  syncCapButtons(savedCap);

  capButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-cap');
      if (!val || val === 'custom') {
        capSelect?.classList.remove('sr-only');
        capSelect?.focus();
        syncCapButtons('custom');
        return;
      }
      capSelect?.classList.add('sr-only');
      syncCapButtons(val);
      if (capSelect) {
        capSelect.value = val;
        capSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });

  capSelect?.addEventListener('change', () => syncCapButtons(capSelect.value));

  const sizeButtons = [...document.querySelectorAll('#segmented-font-size .segmented-btn')];
  const savedSize = localStorage.getItem('app-card-size') || 'comfortable';
  document.documentElement.setAttribute('data-card-size', savedSize);

  const syncSizeButtons = size => {
    sizeButtons.forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-size') === size));
  };
  syncSizeButtons(savedSize);

  sizeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const size = btn.getAttribute('data-size');
      if (!size) return;
      document.documentElement.setAttribute('data-card-size', size);
      localStorage.setItem('app-card-size', size);
      syncSizeButtons(size);
    });
  });

  const retentionSlider = document.getElementById('settings-target-retention');
  const workloadPreview = document.getElementById('retention-workload-preview');
  if (retentionSlider && workloadPreview) {
    const updatePreview = () => {
      const val = parseInt(retentionSlider.value, 10);
      const minEst = Math.round(10 + (val - 80) * 0.8);
      workloadPreview.textContent = `~${Math.max(5, minEst)} min/day`;
    };
    retentionSlider.addEventListener('input', updatePreview);
    updatePreview();
  }
}

/**
 * Initializes the Modern Editorial UI listeners and controls.
 */
export function initMinimalUI() {
  initSettingsTabs();
  initSectionTabs();
  initPreferencesSegmentedControls();

  // Close dropdowns on outside click
  document.addEventListener('click', e => {
    if (!e.target.closest('.deck-pill-wrapper') && !e.target.closest('.deck-menu-anchor') && !e.target.closest('.library-btn-dropdown-wrap')) {
      closeAllDropdowns();
    }
  });

  // Hero Deck Switcher Pill Toggle
  const deckPillBtn = document.getElementById('btn-hero-deck-pill');
  const deckDropdown = document.getElementById('hero-deck-dropdown-menu');
  deckPillBtn?.addEventListener('click', e => {
    e.stopPropagation();
    const isExpanded = !deckDropdown?.classList.contains('hidden');
    deckDropdown?.classList.toggle('hidden');
    deckPillBtn.setAttribute('aria-expanded', String(!isExpanded));
    document.getElementById('hero-deck-overflow-dropdown')?.classList.add('hidden');
  });

  // Hero Deck Overflow Button Toggle
  const deckOverflowBtn = document.getElementById('btn-hero-deck-overflow');
  const deckOverflowDropdown = document.getElementById('hero-deck-overflow-dropdown');
  deckOverflowBtn?.addEventListener('click', e => {
    e.stopPropagation();
    deckOverflowDropdown?.classList.toggle('hidden');
    deckDropdown?.classList.add('hidden');
  });

  // Hero Overflow: Export Deck
  document.getElementById('menu-action-download-deck')?.addEventListener('click', async () => {
    closeAllDropdowns();
    const { openExportModal } = await import('./explorer-actions.js');
    const { folder, deck } = parseSelectionToFolderDeck(selectionState.selectedDeck || 'all');
    openExportModal(folder, deck);
  });

  // Hero Overflow: Reset Progress
  document.getElementById('menu-action-reset-deck')?.addEventListener('click', async () => {
    closeAllDropdowns();
    const { promptResetCurrentSelectionFSRS } = await import('./dashboard.js');
    promptResetCurrentSelectionFSRS();
  });

  // Keyboard shortcuts: Space starts review on Today, Cmd/Ctrl+K or / focuses deck search, Esc closes add modal
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const addModal = document.getElementById('add-cards-modal');
      if (addModal && !addModal.classList.contains('hidden')) {
        closeAddCardModal();
        return;
      }
      closeAllDropdowns();
    }
    if (e.code === 'Space' && !e.target.matches('input, textarea, select, button, [contenteditable="true"]')) {
      const todayView = document.getElementById('view-review');
      const studyView = document.getElementById('subview-study');
      const anyModalOpen = Boolean(document.querySelector('.modal-overlay:not(.hidden)'));
      if (!anyModalOpen && todayView?.classList.contains('active') && !studyView?.classList.contains('active')) {
        e.preventDefault();
        document.getElementById('btn-start-review')?.click();
      }
    }
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !e.target.matches('input, textarea, select, [contenteditable="true"]'))) {
      const search = document.getElementById('simple-deck-search');
      if (search) {
        e.preventDefault();
        switchView('view-decks');
        search.focus();
      }
    }
  });

  // Search input debouncer
  let searchTimer;
  document.getElementById('simple-deck-search')?.addEventListener('input', () => {
    clearTimeout(searchTimer);
    deckLimit = DECK_PAGE_SIZE;
    searchTimer = setTimeout(renderSimpleDecks, 120);
  });

  document.getElementById('simple-deck-more')?.addEventListener('click', () => {
    deckLimit += DECK_PAGE_SIZE;
    renderSimpleDecks();
  });

  // Native select change handler
  document.getElementById('today-deck-select')?.addEventListener('change', async event => {
    const value = event.target.value;
    const { setActiveDeckSelection } = await import('./dashboard.js');
    setActiveDeckSelection(value);
  });

  // Library: Study All Button
  document.getElementById('btn-library-study-all')?.addEventListener('click', async () => {
    const { startStudySession } = await import('./study.js');
    const allActive = cardState.allCards.filter(c => !c.deleted);
    const dueCards = allActive.filter(c => isCardDue(c));
    switchView('view-review');
    startStudySession(dueCards.length === 0, dueCards.length ? dueCards : allActive, 'All Decks', dueCards.length > 0);
  });

  // Library: + New dropdown toggle
  const newBtn = document.getElementById('btn-library-new-btn');
  const newDropdown = document.getElementById('library-new-dropdown');
  newBtn?.addEventListener('click', e => {
    e.stopPropagation();
    const willOpen = newDropdown?.classList.contains('hidden');
    closeAllDropdowns();
    if (willOpen) newDropdown?.classList.remove('hidden');
  });

  document.getElementById('btn-action-new-deck')?.addEventListener('click', async () => {
    closeAllDropdowns();
    const { promptCreateDeck } = await import('./explorer-actions.js');
    promptCreateDeck();
  });

  document.getElementById('btn-action-new-folder')?.addEventListener('click', async () => {
    closeAllDropdowns();
    const { promptCreateFolder } = await import('./explorer-actions.js');
    promptCreateFolder();
  });

  // Return to decks from add tab
  document.querySelector('[data-return-decks]')?.addEventListener('click', async () => {
    const { switchDecksTab } = await import('./explorer.js');
    switchDecksTab('tab-collections');
    document.getElementById('deck-tab-collections')?.focus();
  });

  // Global [data-open-add] listener (single source of truth)
  document.addEventListener('click', async event => {
    const add = event.target.closest('[data-open-add]');
    if (!add) return;
    const { isStudyBusy, exitStudySession } = await import('./study.js');
    if (isStudyBusy()) return;
    if (exitStudySession() === false) return;
    if (add.id === 'btn-sidebar-add-cards' || add.id === 'btn-mobile-add-cards') {
      openAddCardModal();
      return;
    }
    const { switchDecksTab } = await import('./explorer.js');
    switchView('view-decks');
    switchDecksTab('tab-add');
    document.getElementById('quick-front')?.focus();
  });

  // Close Add Cards Modal via button or backdrop click
  document.getElementById('btn-close-add-modal')?.addEventListener('click', closeAddCardModal);
  document.getElementById('add-cards-modal')?.addEventListener('click', e => {
    if (e.target.id === 'add-cards-modal') closeAddCardModal();
  });

  // Add Cards Modal Tab Switcher: Quick Add | Import File
  const modalTabQuick = document.getElementById('modal-tab-quick-add');
  const modalTabImport = document.getElementById('modal-tab-import-file');
  const modalQuickPanel = document.getElementById('modal-quick-add-panel');
  const modalImportPanel = document.getElementById('modal-import-panel');

  const selectModalTab = mode => {
    const isQuick = mode === 'quick';
    modalTabQuick?.classList.toggle('active', isQuick);
    modalTabQuick?.setAttribute('aria-selected', String(isQuick));
    modalTabImport?.classList.toggle('active', !isQuick);
    modalTabImport?.setAttribute('aria-selected', String(!isQuick));
    modalQuickPanel?.classList.toggle('hidden', !isQuick);
    modalImportPanel?.classList.toggle('hidden', isQuick);
  };

  modalTabQuick?.addEventListener('click', () => selectModalTab('quick'));
  modalTabImport?.addEventListener('click', () => selectModalTab('import'));

  // Dropzone click & drag/drop
  const dropzone = document.getElementById('modal-dropzone');
  const fileInput = document.getElementById('modal-file-input');

  dropzone?.addEventListener('click', e => {
    if (!e.target.closest('#modal-import-dest-select')) fileInput?.click();
  });

  dropzone?.addEventListener('dragover', e => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone?.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
  });

  dropzone?.addEventListener('drop', e => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files?.length) handleModalImportFile(e.dataTransfer.files[0]);
  });

  fileInput?.addEventListener('change', () => {
    if (fileInput.files?.length) {
      handleModalImportFile(fileInput.files[0]);
      fileInput.value = '';
    }
  });

  // Curated Starter Deck inside Modal
  document.getElementById('btn-modal-load-n5-kanji')?.addEventListener('click', async () => {
    const { loadN5KanjiDeck } = await import('./presets.js');
    await loadN5KanjiDeck({ notify: true });
    closeAddCardModal();
  });

  // Quick Add inside Modal
  document.getElementById('btn-modal-save-card')?.addEventListener('click', async () => {
    const front = document.getElementById('modal-quick-front')?.value.trim();
    const back = document.getElementById('modal-quick-back')?.value.trim();
    const rawDeck = document.getElementById('modal-quick-deck')?.value.trim() || 'Default';
    const sub = document.getElementById('modal-quick-sub')?.value.trim() || '';
    const desc = document.getElementById('modal-quick-description')?.value.trim() || '';

    if (!front || !back) {
      showToast('Please provide both question and answer', 'error');
      return;
    }

    const { folder, deck } = parseSelectionToFolderDeck(rawDeck);
    const { loadCardsFromDB } = await import('./cards.js');
    await db.saveCard({
      id: generateUUID(),
      front,
      back,
      folder: folder || '',
      deck: deck || 'Default',
      sub,
      description: desc,
      fsrs_stats: createDefaultFSRSStats(),
      last_modified: Date.now()
    });

    await loadCardsFromDB();
    const frontEl = document.getElementById('modal-quick-front');
    const backEl = document.getElementById('modal-quick-back');
    const subEl = document.getElementById('modal-quick-sub');
    const descEl = document.getElementById('modal-quick-description');
    if (frontEl) frontEl.value = '';
    if (backEl) backEl.value = '';
    if (subEl) subEl.value = '';
    if (descEl) descEl.value = '';
    closeAddCardModal();
    showToast(`Card added to ${deck || 'Default'}`, 'success');
  });
}

/**
 * Handles file drop or selection inside the Add Cards Modal.
 */
async function handleModalImportFile(file) {
  if (!file) return;
  const destSelect = document.getElementById('modal-import-dest-select');
  const rawDest = destSelect?.value === '__new__' ? 'Default' : (destSelect?.value || 'Default');
  const { folder, deck } = parseSelectionToFolderDeck(rawDest);

  closeAddCardModal();
  const { setImportDestination, processImportFile } = await import('./import.js');
  setImportDestination(folder || '', deck || 'Default');
  await processImportFile(file);
}
