// Storybook Twins — game state and rules.
// Phases: 'cover' -> 'play' -> 'victory' | 'defeat', three chapters,
// score carries across chapters, hearts and the clock do not.

import { LEVELS, diffById, PANEL_X, PANEL_Y, PANEL_W, PANEL_H } from './data.js';

export const state = {
  phase: 'cover',
  levelIndex: 0,
  found: new Set(),
  hearts: 3,
  timeLeft: LEVELS[0].seconds,
  score: 0,
  hintsUsed: 0,
  wrongClicks: 0,
  defeatReason: '',
  shakeUntil: 0,
  wrongMarks: [],
  hintId: null,
  hintUntil: 0,
  frozen: false,
};

export function level() {
  return LEVELS[state.levelIndex];
}

// Left panel always shows variant A; the right panel flips the seven
// differences this chapter picked and keeps A for the rest.
export function variantFor(panelIndex) {
  const picked = new Set(level().diffs);
  return (id) => (panelIndex === 1 && picked.has(id) ? 'B' : 'A');
}

export function startChapter(index, keepScore) {
  state.levelIndex = index;
  state.found = new Set();
  state.hearts = 3;
  state.timeLeft = LEVELS[index].seconds;
  state.wrongMarks = [];
  state.hintId = null;
  state.defeatReason = '';
  if (!keepScore) {
    state.score = 0;
    state.hintsUsed = 0;
    state.wrongClicks = 0;
  }
  state.phase = 'play';
}

export function toCover() {
  state.phase = 'cover';
  state.levelIndex = 0;
  state.found = new Set();
  state.hearts = 3;
  state.timeLeft = LEVELS[0].seconds;
  state.wrongMarks = [];
  state.hintId = null;
}

// Convert a view-space tap to panel units, or null outside both panels.
export function panelPoint(vx, vy) {
  for (let i = 0; i < 2; i++) {
    const x = vx - PANEL_X[i];
    const y = vy - PANEL_Y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) {
      return { panel: i, x, y };
    }
  }
  return null;
}

function finishChapter() {
  state.score += Math.max(0, Math.floor(state.timeLeft)) * 2;
  state.phase = 'victory';
}

function lose(reason) {
  state.defeatReason = reason;
  state.phase = 'defeat';
}

// Returns 'found' | 'already' | 'wrong' | 'ignored'.
export function tapAt(vx, vy, now) {
  if (state.phase !== 'play') return 'ignored';
  const point = panelPoint(vx, vy);
  if (!point) return 'ignored';

  let nearest = null;
  let nearestDist = Infinity;
  for (const id of level().diffs) {
    const d = diffById(id);
    const dist = Math.hypot(point.x - d.x, point.y - d.y);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = d;
    }
  }

  if (nearest && nearestDist <= nearest.r) {
    if (state.found.has(nearest.id)) return 'already';
    state.found.add(nearest.id);
    state.score += 100;
    if (state.hintId === nearest.id) state.hintId = null;
    if (state.found.size >= level().diffs.length) finishChapter();
    return 'found';
  }

  state.hearts -= 1;
  state.wrongClicks += 1;
  state.shakeUntil = now + 320;
  state.wrongMarks.push({ panel: point.panel, x: point.x, y: point.y, until: now + 900 });
  if (state.hearts <= 0) lose('No hearts left');
  return 'wrong';
}

export function useHint(now) {
  if (state.phase !== 'play') return false;
  const missing = level().diffs.filter((id) => !state.found.has(id));
  if (!missing.length) return false;
  state.hintId = missing[0];
  state.hintUntil = now + 2600;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 60);
  return true;
}

export function tick(dtSeconds) {
  if (state.phase !== 'play' || state.frozen) return;
  state.timeLeft -= dtSeconds;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    lose('Time ran out');
  }
}

export function restartChapter() {
  if (state.phase === 'play' || state.phase === 'defeat') {
    startChapter(state.levelIndex, true);
  }
}

export function advance() {
  if (state.phase === 'cover') {
    startChapter(0, false);
  } else if (state.phase === 'victory') {
    if (state.levelIndex < LEVELS.length - 1) {
      startChapter(state.levelIndex + 1, true);
    } else {
      toCover();
    }
  } else if (state.phase === 'defeat') {
    startChapter(state.levelIndex, true);
  }
}
