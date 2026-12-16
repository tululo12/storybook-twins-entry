// Storybook Twins — bootstrap and frame loop.

import { drawScene } from './hud.js';
import { state, tick } from './logic.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) stageShot(shotName);

attachInput(canvas);

// Exposed for the headless playtest harness; harmless in normal play.
window.STORYBOOK = { state };

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  tick(dt);
  drawScene(ctx, state.frozen ? 1000 : now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
