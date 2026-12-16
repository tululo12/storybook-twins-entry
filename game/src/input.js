// Storybook Twins — pointer and keyboard input.
// Taps land on either twin panel; Enter starts and advances chapters.

import { VIEW_W, VIEW_H } from './data.js';
import { state, tapAt, useHint, advance, restartChapter } from './logic.js';

export function attachInput(canvas) {
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const vx = ((event.clientX - rect.left) / rect.width) * VIEW_W;
    const vy = ((event.clientY - rect.top) / rect.height) * VIEW_H;
    if (state.phase === 'play') {
      tapAt(vx, vy, performance.now());
    } else if (vy > 60) {
      // Taps below the title strip start or advance the story.
      advance();
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'enter' || key === ' ') {
      if (state.phase !== 'play') advance();
      event.preventDefault();
    } else if (key === 'h') {
      useHint(performance.now());
    } else if (key === 'r') {
      restartChapter();
    }
  });
}
