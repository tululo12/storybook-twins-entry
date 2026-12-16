// Storybook Twins — honest screenshot presets.
// Each preset drives the real game: real chapter start, real taps through
// tapAt, real heart loss. The clock is frozen so frames are stable.

import { PANEL_X, PANEL_Y, diffById } from './data.js';
import { state, level, startChapter, toCover, tapAt } from './logic.js';

function tapDiff(id, panel = 1) {
  const d = diffById(id);
  return tapAt(PANEL_X[panel] + d.x, PANEL_Y + d.y, 1000);
}

// A tap on plain sky or hillside: costs a heart, exactly like a player's.
function tapEmptySpot(panel, x, y) {
  return tapAt(PANEL_X[panel] + x, PANEL_Y + y, 1000);
}

export function stageShot(name) {
  state.frozen = true;
  if (name === 'cover') {
    toCover();
    return true;
  }
  if (name === 'play') {
    startChapter(0, false);
    const picks = level().diffs;
    tapDiff(picks[0], 1);
    tapDiff(picks[1], 0);
    tapDiff(picks[2], 1);
    state.timeLeft = 64;
    return true;
  }
  if (name === 'victory') {
    startChapter(0, false);
    for (const id of level().diffs) tapDiff(id, 1);
    return true;
  }
  if (name === 'defeat') {
    startChapter(0, false);
    tapDiff(level().diffs[0], 1);
    tapDiff(level().diffs[1], 0);
    tapEmptySpot(0, 248, 120);
    tapEmptySpot(1, 60, 150);
    tapEmptySpot(0, 440, 420);
    state.wrongMarks = [];
    state.timeLeft = 41;
    return true;
  }
  state.frozen = false;
  return false;
}
