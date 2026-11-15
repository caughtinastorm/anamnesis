import { cardState, selectionState } from './state.js';
import { getCardDeck, getCardFolder, escapeHTML, matchesDeckSelection, formatDeckSelectionLabel } from './utils.js';
import { isCardDue, isCardNew, getTargetRetention } from '../fsrs.js';
import { switchView, showToast, showModal } from './ui.js';
import { initSettingsTabs, initSectionTabs } from './tabs.js';
import { calculateStreak } from './dashboard.js';
import * as db from '../db.js';

const DECK_PAGE_SIZE = 40;
let deckLimit = DECK_PAGE_SIZE;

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

  // 2. Breakdown Line (e.g. 84 new · 20 review · ~12 min)
  const estMinutes = Math.max(1, Math.round(due * 0.15));
  const breakdownEl = document.getElementById('today-breakdown-line');
  if (breakdownEl) {
    if (due === 0) {
      breakdownEl.textContent = 'All scheduled reviews completed for today';
    } else {
      breakdownEl.textContent = `${newCount} new · ${reviewCount} review · ~${estMinutes} min`;
    }
  }

  // 3. Primary Start Button
  const startBtn = document.getElementById('btn-start-review');
  if (startBtn) {
    startBtn.classList.toggle('hidden', due === 0);
  }

  // 4. Secondary Action (Cram / Practice)
  const practiceBtn = document.getElementById('btn-force-review');
  if (practiceBtn) {
    const slot = document.getElementById(due ? 'practice-secondary-slot' : 'today-primary-actions');
    if (slot && practiceBtn.parentElement !== slot) slot.append(practiceBtn);
    practiceBtn.classList.toggle('btn-primary', due === 0);
    practiceBtn.classList.toggle('btn-text-quiet', due > 0);
    practiceBtn.textContent = due === 0 ? 'Practice a little now' : 'Cram / Practice all cards without affecting schedule';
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

  // Query review history from DB/local data asynchronously
  try {
    if (typeof db.getReviewHistory === 'function') {
      db.getReviewHistory().then(history => {
        const todayKey = new Date().toISOString().slice(0, 10);
        const reviewedToday = (history && history[todayKey]) || 0;
        const streakDays = calculateStreak(history || {});

        if (todayReviewedEl) todayReviewedEl.textContent = String(reviewedToday);
        if (streakEl) streakEl.textContent = `${streakDays} ${streakDays === 1 ? 'day' : 'days'}`;
      }).catch(() => {});
    }
  } catch (err) {
    // Graceful fallback
  }

  const totalCards = cardState.allCards.filter(c => !c.deleted).length;
  if (totalLibraryEl) totalLibraryEl.textContent = String(totalCards);

  // 7. Sync Native Select & Dropdown Menu
  const select = document.getElementById('today-deck-select');
  if (select) {
    const decks = new Map();
    for (const card of cardState.allCards) {
      if (card.deleted) continue;
      const folder = getCardFolder(card), deck = getCardDeck(card);
      const name = folder ? `${folder} / ${deck}` : deck;
      decks.set(`deck:${name}`, name);
    }
    select.replaceChildren();
    const choices = [['all', 'All Decks'], ...[...decks].sort((a,b) => a[1].localeCompare(b[1]))];
    if (!choices.some(([value]) => value === currentSelection)) {
      choices.push([currentSelection, currentSelection.replace(/^(deck|folder):/, '')]);
    }
    for (const [value, name] of choices) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = name;
      select.append(option);
    }
    select.value = currentSelection;

    // Render custom dropdown items
    renderHeroDeckDropdown(choices, currentSelection);
  }
}

/**
 * Renders custom Notion-style dropdown items for the Today deck switcher.
 */
function renderHeroDeckDropdown(choices, currentSelection) {
  const dropdown = document.getElementById('hero-deck-dropdown-menu');
  if (!dropdown) return;

  dropdown.replaceChildren();

  // Precompute due count map in single pass O(N)
  const dueCounts = new Map();
  let totalDue = 0;
  for (const c of cardState.allCards) {
    if (c.deleted || !isCardDue(c)) continue;
    totalDue++;
    const folder = getCardFolder(c), deck = getCardDeck(c);
    const key = `deck:${folder ? `${folder} / ${deck}` : deck}`;
    dueCounts.set(key, (dueCounts.get(key) || 0) + 1);
  }

  for (const [value, name] of choices) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'dropdown-deck-item';
    if (value === currentSelection) item.style.fontWeight = '600';

    const count = value === 'all' ? totalDue : (dueCounts.get(value) || 0);

    item.innerHTML = `<span>${escapeHTML(name)}</span><span class="count-tag" style="margin-left: auto; font-size: 11px; color: var(--text-tertiary);">${count} due</span>`;
    item.addEventListener('click', async () => {
      const { setActiveDeckSelection } = await import('./dashboard.js');
      setActiveDeckSelection(value);
      dropdown.classList.add('hidden');
      document.getElementById('btn-hero-deck-pill')?.setAttribute('aria-expanded', 'false');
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
    const folder = getCardFolder(card), deck = getCardDeck(card);
    const key = `${folder}\0${deck}`;
    if (!grouped.has(key)) grouped.set(key, { folder, deck, cards: [] });
    grouped.get(key).cards.push(card);
  }

  list.replaceChildren();
  const query = document.getElementById('simple-deck-search')?.value.trim().toLocaleLowerCase() || '';
  const decks = [...grouped.values()].filter(group => `${group.folder} ${group.deck}`.toLocaleLowerCase().includes(query))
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
      if (c.fsrs_stats) {
        if (c.fsrs_stats.stability > 21) masteredCount++;
        else learningCount++;
      }
    }

    const total = group.cards.length || 1;
    const pctMastered = Math.round((masteredCount / total) * 100);
    const pctLearning = Math.round((learningCount / total) * 100);
    const pctNew = Math.max(0, 100 - pctMastered - pctLearning);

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
        <div class="deck-menu-anchor" style="position: relative;">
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

      <!-- Thin Horizontal Mastery Bar -->
      <div class="mastery-bar-container" title="${pctMastered}% Mastered, ${pctLearning}% Learning, ${pctNew}% New">
        <div class="mastery-segment mastered" style="width: ${pctMastered}%;"></div>
        <div class="mastery-segment learning" style="width: ${pctLearning}%;"></div>
        <div class="mastery-segment new" style="width: ${pctNew}%;"></div>
      </div>

      <div class="deck-card-bottom">
        <span class="deck-due deck-due-pill ${due.length ? 'terracotta' : 'sage'}">${due.length ? due.length + ' ready' : 'Up to date'}</span>
        <button type="button" class="btn ${due.length ? 'btn-primary' : 'btn-secondary'} deck-study">
          ${due.length ? 'Study' : 'Practice'}
          <span class="sr-only"> ${escapeHTML(group.deck)}</span>
        </button>
      </div>
    `;

    // Click on card title opens the card browser filtered to this deck
    cardEl.querySelector('.deck-open').addEventListener('click', async () => {
      const { setBrowserDeckSelection } = await import('./browser.js');
      const { switchDecksTab } = await import('./explorer.js');
      setBrowserDeckSelection(`deck:${group.folder ? group.folder + ' / ' : ''}${group.deck}`);
      switchDecksTab('tab-browser');
    });

    // Study Button Starts Review
    cardEl.querySelector('.deck-study').addEventListener('click', async () => {
      const { startStudySession } = await import('./study.js');
      switchView('view-review');
      startStudySession(!due.length, due.length ? due : group.cards, group.deck, due.length ? true : false);
    });

    // Deck Card Menu
    const menuBtn = cardEl.querySelector('.deck-row-menu-btn');
    const menuDropdown = cardEl.querySelector('.deck-overflow-menu');
    menuBtn?.addEventListener('click', e => {
      e.stopPropagation();
      document.querySelectorAll('.deck-overflow-menu').forEach(m => {
        if (m !== menuDropdown) m.classList.add('hidden');
      });
      menuDropdown?.classList.toggle('hidden');
    });

    // Add Cards to this deck
    cardEl.querySelector('.deck-action-add')?.addEventListener('click', () => {
      menuDropdown?.classList.add('hidden');
      openAddCardModal(`deck:${group.folder ? group.folder + ' / ' : ''}${group.deck}`);
    });

    // Export Deck
    cardEl.querySelector('.deck-action-export')?.addEventListener('click', async () => {
      menuDropdown?.classList.add('hidden');
      const { openExportModal } = await import('./explorer-actions.js');
      openExportModal(`deck:${group.folder ? group.folder + ' / ' : ''}${group.deck}`);
    });

    // Rename Deck
    cardEl.querySelector('.deck-action-rename')?.addEventListener('click', async () => {
      menuDropdown?.classList.add('hidden');
      const { executeRenameDeck } = await import('./explorer-actions.js');
      executeRenameDeck(group.deck, group.folder);
    });

    // Delete Deck
    cardEl.querySelector('.deck-action-delete')?.addEventListener('click', async () => {
      menuDropdown?.classList.add('hidden');
      const { executeDeleteDeck } = await import('./explorer-actions.js');
      executeDeleteDeck(group.deck, group.folder);
    });

    list.append(cardEl);
  }

  // Update Library Header Total Due Count
  const totalDueEl = document.getElementById('library-total-due-count');
  if (totalDueEl) totalDueEl.textContent = String(totalDueInLibrary);

  if (!decks.length) {
    list.innerHTML = query
      ? '<div class="simple-list-empty"><h3>No matching decks</h3><p>Try another deck or folder name.</p></div>'
      : '<div class="simple-list-empty"><h3>A home for your knowledge</h3><p>Add your first card to create a deck.</p><button type="button" class="btn btn-primary" data-open-add>Add a card</button></div>';
  }
}

/**
 * Opens the Unified Add & Import modal.
 */
export function openAddCardModal(defaultDeck = 'Default') {
  const modal = document.getElementById('add-cards-modal');
  if (!modal) {
    // Fallback: switch to tab-add in decks
    switchView('view-decks');
    document.getElementById('deck-tab-add')?.click();
    return;
  }

  const deckInput = document.getElementById('modal-quick-deck');
  if (deckInput) deckInput.value = defaultDeck.replace(/^deck:/, '');

  modal.classList.remove('hidden');
  document.getElementById('modal-quick-front')?.focus();
}

/**
 * Initializes the Modern Editorial UI listeners and controls.
 */
export function initMinimalUI() {
  initSettingsTabs();
  initSectionTabs();

  // Close dropdowns on outside click
  document.addEventListener('click', e => {
    if (!e.target.closest('.deck-pill-wrapper') && !e.target.closest('.deck-menu-anchor') && !e.target.closest('.library-btn-dropdown-wrap')) {
      document.querySelectorAll('.deck-overflow-menu, .hero-deck-dropdown').forEach(m => m.classList.add('hidden'));
      document.getElementById('btn-hero-deck-pill')?.setAttribute('aria-expanded', 'false');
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
    deckOverflowDropdown?.classList.add('hidden');
    const { openExportModal } = await import('./explorer-actions.js');
    openExportModal(selectionState.selectedDeck || 'all');
  });

  // Hero Overflow: Reset Progress
  document.getElementById('menu-action-reset-deck')?.addEventListener('click', async () => {
    deckOverflowDropdown?.classList.add('hidden');
    const { executeResetCardsFSRS } = await import('./dashboard.js');
    executeResetCardsFSRS();
  });

  // Keyboard shortcut: Spacebar starts review on Today
  window.addEventListener('keydown', e => {
    if (e.code === 'Space' && !e.target.matches('input, textarea, select, [contenteditable="true"]')) {
      const todayView = document.getElementById('view-review');
      const studyView = document.getElementById('subview-study');
      if (todayView?.classList.contains('active') && !studyView?.classList.contains('active')) {
        e.preventDefault();
        document.getElementById('btn-start-review')?.click();
      }
    }
    // ⌘K or / opens deck search in Library
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !e.target.matches('input, textarea, select'))) {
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

  // Native select change handler for tests
  document.getElementById('today-deck-select')?.addEventListener('change', async event => {
    const value = event.target.value;
    const { setActiveDeckSelection } = await import('./dashboard.js');
    setActiveDeckSelection(value);
  });

  // Library: Study All Button
  document.getElementById('btn-library-study-all')?.addEventListener('click', async () => {
    const { startStudySession } = await import('./study.js');
    const dueCards = cardState.allCards.filter(c => !c.deleted && isCardDue(c));
    switchView('view-review');
    startStudySession(dueCards.length === 0, dueCards.length ? dueCards : cardState.allCards.filter(c => !c.deleted), 'All Decks');
  });

  // Library: + New dropdown toggle
  const newBtn = document.getElementById('btn-library-new-btn');
  const newDropdown = document.getElementById('library-new-dropdown');
  newBtn?.addEventListener('click', e => {
    e.stopPropagation();
    newDropdown?.classList.toggle('hidden');
  });

  document.getElementById('btn-action-new-deck')?.addEventListener('click', async () => {
    newDropdown?.classList.add('hidden');
    const { executeCreateNewDeck } = await import('./explorer-actions.js');
    executeCreateNewDeck();
  });

  document.getElementById('btn-action-new-folder')?.addEventListener('click', async () => {
    newDropdown?.classList.add('hidden');
    const { executeCreateNewFolder } = await import('./explorer-actions.js');
    executeCreateNewFolder();
  });

  // Promoted "+ Add Cards" Button in Sidebar opens Modal
  document.getElementById('btn-sidebar-add-cards')?.addEventListener('click', () => {
    openAddCardModal();
  });

  // Return to decks from add tab
  document.querySelector('[data-return-decks]')?.addEventListener('click', async () => {
    const { switchDecksTab } = await import('./explorer.js');
    switchDecksTab('tab-collections');
    document.getElementById('deck-tab-collections')?.focus();
  });

  // Global [data-open-add] listener
  document.addEventListener('click', async event => {
    const add = event.target.closest('[data-open-add]');
    if (!add) return;
    const { isStudyBusy, exitStudySession } = await import('./study.js');
    if (isStudyBusy()) return;
    if (exitStudySession() === false) return;
    if (add.id === 'btn-sidebar-add-cards') {
      openAddCardModal();
      return;
    }
    const { switchDecksTab } = await import('./explorer.js');
    switchView('view-decks');
    switchDecksTab('tab-add');
    document.getElementById('quick-front')?.focus();
  });

  // Close Add Cards Modal
  document.getElementById('btn-close-add-modal')?.addEventListener('click', () => {
    document.getElementById('add-cards-modal')?.classList.add('hidden');
  });

  // Add Cards Modal Tab Switcher: Quick Add | Import File
  const modalTabQuick = document.getElementById('modal-tab-quick-add');
  const modalTabImport = document.getElementById('modal-tab-import-file');
  const modalQuickPanel = document.getElementById('modal-quick-add-panel');
  const modalImportPanel = document.getElementById('modal-import-panel');

  modalTabQuick?.addEventListener('click', () => {
    modalTabQuick.classList.add('active');
    modalTabImport?.classList.remove('active');
    modalQuickPanel?.classList.remove('hidden');
    modalImportPanel?.classList.add('hidden');
  });

  modalTabImport?.addEventListener('click', () => {
    modalTabImport.classList.add('active');
    modalTabQuick?.classList.remove('active');
    modalImportPanel?.classList.remove('hidden');
    modalQuickPanel?.classList.add('hidden');
  });

  // Dropzone click & drag/drop
  const dropzone = document.getElementById('modal-dropzone');
  const fileInput = document.getElementById('modal-file-input');

  dropzone?.addEventListener('click', e => {
    if (!e.target.closest('#modal-import-dest-select')) {
      fileInput?.click();
    }
  });

  dropzone?.addEventListener('dragover', e => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone?.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
  });

  dropzone?.addEventListener('drop', async e => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    if (e.dataTransfer.files?.length) {
      handleModalImportFile(e.dataTransfer.files[0]);
    }
  });

  fileInput?.addEventListener('change', () => {
    if (fileInput.files?.length) {
      handleModalImportFile(fileInput.files[0]);
    }
  });

  // Curated Starter Deck inside Modal
  document.getElementById('btn-modal-load-n5-kanji')?.addEventListener('click', async () => {
    const { loadN5KanjiDeck } = await import('./presets.js');
    await loadN5KanjiDeck();
    document.getElementById('add-cards-modal')?.classList.add('hidden');
    showToast('Loaded JLPT N5 Kanji Deck (104 Cards)!', 'success');
  });

  // Quick Add inside Modal
  document.getElementById('btn-modal-save-card')?.addEventListener('click', async () => {
    const front = document.getElementById('modal-quick-front')?.value.trim();
    const back = document.getElementById('modal-quick-back')?.value.trim();
    const deck = document.getElementById('modal-quick-deck')?.value.trim() || 'Default';
    const sub = document.getElementById('modal-quick-sub')?.value.trim() || '';
    const desc = document.getElementById('modal-quick-description')?.value.trim() || '';

    if (!front || !back) {
      showToast('Please provide both question and answer', 'error');
      return;
    }

    const { saveCard } = await import('../db.js');
    const { loadCardsFromDB } = await import('./cards.js');
    const { generateUUID } = await import('./utils.js');

    await saveCard({
      id: generateUUID(),
      front,
      back,
      deck,
      sub,
      description: desc,
      last_modified: Date.now()
    });

    await loadCardsFromDB();
    document.getElementById('modal-quick-front').value = '';
    document.getElementById('modal-quick-back').value = '';
    document.getElementById('add-cards-modal')?.classList.add('hidden');
    showToast(`Card added to ${deck}`, 'success');
  });

  // Preferences: Segmented Review Cap Controls
  document.querySelectorAll('#segmented-review-cap .segmented-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#segmented-review-cap .segmented-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const val = btn.getAttribute('data-cap-val');
      const select = document.getElementById('settings-review-cap');
      if (select && val !== 'custom') {
        select.value = val;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });

  // Preferences: Font Size Controls
  document.querySelectorAll('#segmented-font-size .segmented-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#segmented-font-size .segmented-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const size = btn.getAttribute('data-font-size');
      document.documentElement.setAttribute('data-card-size', size);
      localStorage.setItem('app-card-size', size);
    });
  });

  const savedSize = localStorage.getItem('app-card-size') || 'comfortable';
  document.documentElement.setAttribute('data-card-size', savedSize);
  document.querySelector(`#segmented-font-size [data-font-size="${savedSize}"]`)?.classList.add('active');

  // Preferences: Target Retention Workload Preview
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

  // Link in Insights to Adjust in Preferences
  document.getElementById('link-adjust-target')?.addEventListener('click', e => {
    e.preventDefault();
    switchView('view-settings');
  });
}

/**
 * Handles file drop or selection inside the Add Cards Modal.
 */
async function handleModalImportFile(file) {
  if (!file) return;
  const destSelect = document.getElementById('modal-import-dest-select');
  const targetDeck = destSelect?.value === '__new__' ? 'Default' : (destSelect?.value || 'Default');

  showToast(`Parsing ${file.name}...`, 'info');
  document.getElementById('add-cards-modal')?.classList.add('hidden');

  // Forward to existing import view preview
  switchView('view-import');
  const destDeckEl = document.getElementById('import-dest-deck');
  if (destDeckEl) destDeckEl.value = targetDeck;

  const { processSelectedFile } = await import('./import.js');
  processSelectedFile(file);
}
