/**
 * anamnesis — Unified XP, Leveling & 3-Skill Tracks Engine
 *
 * Computes live XP directly from real persisted learner progress:
 * - Kanji Track   : Kanji Lab radicals & kanji stages
 * - Words Track   : Kanji Lab vocabulary stages + main FSRS flashcard reviews
 * - Grammar Track : Checked JLPT N5 / N4 / N3 roadmap points
 */

import { KANJI_CURRICULUM } from './kanji-data.js';
import { ALL_GRAMMAR_ITEMS, GRAMMAR_LEVEL_XP } from './grammar-data.js';
import { cardState } from './state.js';

export const KANJI_PROGRESS_KEY = 'anamnesis_kanji_progress_v1';
export const GRAMMAR_PROGRESS_KEY = 'anamnesis_grammar_progress_v1';

const RANK_TITLES = [
  [1, 'Beginner'],
  [3, 'Foundations'],
  [5, 'Explorer'],
  [8, 'Apprentice'],
  [12, 'Journeyman'],
  [17, 'Scholar'],
  [24, 'Master']
];

export function readGrammarProgress() {
  try {
    const raw = localStorage.getItem(GRAMMAR_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function writeGrammarProgress(map) {
  try {
    localStorage.setItem(GRAMMAR_PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

export function readKanjiProgress() {
  try {
    const raw = localStorage.getItem(KANJI_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Computes level + progress within the current level using a smooth quadratic curve.
 */
export function computeLevelFromXP(totalXp = 0, step = 50) {
  const xp = Math.max(0, Math.floor(totalXp));
  const level = Math.floor(Math.sqrt(xp / step)) + 1;
  const floorXp = (level - 1) * (level - 1) * step;
  const nextXp = level * level * step;
  const current = xp - floorXp;
  const needed = Math.max(1, nextXp - floorXp);
  const pct = Math.min(100, Math.round((current / needed) * 100));
  return { xp, level, floorXp, nextXp, current, needed, pct };
}

export function getRankTitle(level = 1) {
  let title = 'Beginner';
  for (const [minLv, name] of RANK_TITLES) {
    if (level >= minLv) title = name;
  }
  return title;
}

/**
 * Returns overall XP, level, and the 3 separate skill tracks: Kanji, Words, Grammar.
 */
export function calculateSkillXP() {
  const kanjiProg = readKanjiProgress();
  const grammarProg = readGrammarProgress();

  // 1. Kanji Track (Radicals + Kanji in Kanji Lab)
  let kanjiXp = 0;
  let radicalsLearned = 0;
  let kanjiLearned = 0;
  let vocabLearned = 0;
  let vocabXp = 0;

  for (const item of KANJI_CURRICULUM) {
    const rec = kanjiProg[item.id];
    const stage = rec?.stage || 0;
    if (stage < 2) continue;
    const extraStages = stage - 2;
    if (item.type === 'radical') {
      radicalsLearned++;
      kanjiXp += 15 + extraStages * 10;
    } else if (item.type === 'kanji') {
      kanjiLearned++;
      kanjiXp += 30 + extraStages * 20;
    } else if (item.type === 'vocab') {
      vocabLearned++;
      vocabXp += 25 + extraStages * 15;
    }
  }

  // 2. Words Track also rewards FSRS flashcard deck progress
  const activeCards = (cardState.allCards || []).filter(c => !c.deleted);
  let reviewedCards = 0;
  let masteredCards = 0;
  let cardXp = 0;
  for (const card of activeCards) {
    const stats = card.fsrs_stats;
    if (!stats) continue;
    const reps = Number(stats.repetitions || 0);
    if (reps > 0) {
      reviewedCards++;
      cardXp += Math.min(reps, 5) * 6;
      if (stats.state >= 2 && Number(stats.stability || 0) >= 21) {
        masteredCards++;
        cardXp += 15;
      }
    }
  }
  vocabXp += cardXp;

  // 3. Grammar Track (checked N5 / N4 / N3 points)
  let grammarXp = 0;
  const grammarCounts = {
    total: ALL_GRAMMAR_ITEMS.length,
    done: 0,
    N5: { done: 0, total: 0 },
    N4: { done: 0, total: 0 },
    N3: { done: 0, total: 0 }
  };

  for (const item of ALL_GRAMMAR_ITEMS) {
    grammarCounts[item.level].total++;
    if (grammarProg[item.id]) {
      grammarCounts[item.level].done++;
      grammarCounts.done++;
      grammarXp += GRAMMAR_LEVEL_XP[item.level] || 25;
    }
  }

  const totalXp = kanjiXp + vocabXp + grammarXp;
  const overall = computeLevelFromXP(totalXp, 50);

  return {
    overall: { ...overall, rank: getRankTitle(overall.level) },
    tracks: {
      kanji: {
        ...computeLevelFromXP(kanjiXp, 40),
        radicalsLearned,
        kanjiLearned
      },
      words: {
        ...computeLevelFromXP(vocabXp, 40),
        vocabLearned,
        reviewedCards,
        masteredCards
      },
      grammar: {
        ...computeLevelFromXP(grammarXp, 40),
        ...grammarCounts
      }
    }
  };
}

export function emitXpChanged(delta = 0, label = '') {
  if (typeof document !== 'undefined') {
    document.dispatchEvent(new CustomEvent('app:xp-changed', { detail: { delta, label } }));
  }
}
