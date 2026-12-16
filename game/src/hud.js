// Storybook Twins — page background, HUD, cover and end-state banners.
// The twin panels fill the frame in every phase; text rides on top.

import {
  VIEW_W, VIEW_H, PANEL_X, PANEL_Y, PANEL_W, PANEL_H,
  COVER_PANEL_Y, COVER_PANEL_H, OUTLINE, INK, CREAM, diffById, seededRandom,
} from './data.js';
import { drawPanel } from './render.js';
import { state, level, variantFor } from './logic.js';

const TITLE_FONT = 'Georgia, "Times New Roman", serif';

export function drawPage(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#f7e3ba');
  grad.addColorStop(1, '#eecfa0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const rand = seededRandom(1234);
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = rand() > 0.5
      ? 'rgba(255, 250, 235, 0.16)'
      : 'rgba(140, 90, 40, 0.08)';
    ctx.fillRect(rand() * VIEW_W, rand() * VIEW_H, 2.4, 2.4);
  }
}

function ring(ctx, panel, diff, color, width) {
  const x = PANEL_X[panel] + diff.x;
  const y = PANEL_Y + diff.y;
  ctx.beginPath();
  ctx.arc(x, y, diff.r * 0.82, 0, Math.PI * 2);
  ctx.lineWidth = width + 5;
  ctx.strokeStyle = 'rgba(255, 250, 238, 0.9)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, diff.r * 0.82, 0, Math.PI * 2);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function drawRings(ctx, now) {
  for (const id of level().diffs) {
    const diff = diffById(id);
    if (state.found.has(id)) {
      ring(ctx, 0, diff, '#27ae60', 7);
      ring(ctx, 1, diff, '#27ae60', 7);
    } else if (state.phase === 'defeat') {
      ring(ctx, 0, diff, '#ff6b5e', 7);
      ring(ctx, 1, diff, '#ff6b5e', 7);
    }
  }
  if (state.phase === 'play' && state.hintId && now < state.hintUntil) {
    const diff = diffById(state.hintId);
    const pulse = 1 + Math.sin(now / 160) * 0.14;
    for (let panel = 0; panel < 2; panel++) {
      ctx.beginPath();
      ctx.arc(
        PANEL_X[panel] + diff.x,
        PANEL_Y + diff.y,
        diff.r * 0.82 * pulse,
        0, Math.PI * 2,
      );
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#f7b733';
      ctx.stroke();
    }
  }
  for (const mark of state.wrongMarks) {
    if (now > mark.until) continue;
    const x = PANEL_X[mark.panel] + mark.x;
    const y = PANEL_Y + mark.y;
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#e23b3b';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 18); ctx.lineTo(x + 18, y + 18);
    ctx.moveTo(x + 18, y - 18); ctx.lineTo(x - 18, y + 18);
    ctx.stroke();
  }
}

function heart(ctx, x, y, size, filled) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.85);
  ctx.bezierCurveTo(x - size * 1.25, y + size * 0.1, x - size * 0.72, y - size * 0.85, x, y - size * 0.28);
  ctx.bezierCurveTo(x + size * 0.72, y - size * 0.85, x + size * 1.25, y + size * 0.1, x, y + size * 0.85);
  ctx.closePath();
  ctx.fillStyle = filled ? '#e23b3b' : 'rgba(120, 80, 50, 0.25)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
}

function chip(ctx, cx, cy, text, bg, fg, fontSize) {
  ctx.font = `bold ${fontSize}px ${TITLE_FONT}`;
  const w = ctx.measureText(text).width + 44;
  const h = fontSize + 22;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
}

export function drawHud(ctx) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = OUTLINE;
  ctx.fillRect(0, 56, VIEW_W, 4);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = `bold 27px ${TITLE_FONT}`;
  ctx.fillText('STORYBOOK TWINS', 18, 29);

  chip(ctx, 512, 28, `FOUND ${state.found.size}/7`, '#e4572e', '#fff7e8', 24);

  for (let i = 0; i < 3; i++) {
    heart(ctx, 648 + i * 44, 28, 17, i < state.hearts);
  }

  const seconds = Math.max(0, Math.ceil(state.timeLeft));
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  ctx.textAlign = 'left';
  ctx.font = `bold 28px ${TITLE_FONT}`;
  ctx.fillStyle = seconds <= 10 && state.phase === 'play' ? '#e23b3b' : INK;
  ctx.fillText(clock, 792, 29);

  ctx.textAlign = 'right';
  ctx.fillStyle = INK;
  ctx.fillText(String(state.score), 1006, 22);
  ctx.font = `15px ${TITLE_FONT}`;
  ctx.fillStyle = '#8a5a3b';
  ctx.fillText('H hint · R restart', 1006, 46);
}

function drawTwinPanels(ctx, now) {
  const shake = now < state.shakeUntil
    ? Math.sin(now / 28) * 5
    : 0;
  ctx.save();
  ctx.translate(shake, 0);
  drawPanel(ctx, PANEL_X[0], PANEL_Y, PANEL_W, PANEL_H, level(), variantFor(0));
  drawPanel(ctx, PANEL_X[1], PANEL_Y, PANEL_W, PANEL_H, level(), variantFor(1));
  drawRings(ctx, now);
  ctx.restore();
}

export function drawCover(ctx) {
  drawPage(ctx);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 78px ${TITLE_FONT}`;
  ctx.fillStyle = 'rgba(255, 247, 232, 0.9)';
  ctx.fillText('STORYBOOK TWINS', VIEW_W / 2 + 3, 55);
  ctx.fillStyle = INK;
  ctx.fillText('STORYBOOK TWINS', VIEW_W / 2, 52);
  chip(ctx, VIEW_W / 2, 108, 'SPOT 7 DIFFERENCES', '#e4572e', '#fff7e8', 25);

  const w = (PANEL_W * COVER_PANEL_H) / PANEL_H;
  for (let panel = 0; panel < 2; panel++) {
    const x = PANEL_X[panel] + (PANEL_W - w) / 2;
    drawPanel(ctx, x, COVER_PANEL_Y, w, COVER_PANEL_H, level(), variantFor(panel));
  }

  // Magnifier resting over the seam between the twins.
  const mx = VIEW_W / 2;
  const my = 556;
  ctx.beginPath();
  ctx.moveTo(mx + 26, my + 26);
  ctx.lineTo(mx + 58, my + 58);
  ctx.lineWidth = 15;
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx, my, 40, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(190, 230, 245, 0.35)';
  ctx.fill();
  ctx.lineWidth = 11;
  ctx.strokeStyle = '#5b3a29';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx - 15, my - 17, 17, Math.PI * 0.9, Math.PI * 1.55);
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.stroke();
}

function endBanner(ctx, headline, lines, accent) {
  const w = 600;
  const h = 176;
  const x = (VIEW_W - w) / 2;
  const y = 168;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 26);
  ctx.fillStyle = 'rgba(255, 247, 232, 0.92)';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 58px ${TITLE_FONT}`;
  ctx.fillStyle = accent;
  ctx.fillText(headline, VIEW_W / 2, y + 56);
  ctx.font = `24px ${TITLE_FONT}`;
  ctx.fillStyle = INK;
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW_W / 2, y + 112 + i * 34);
  });
}

export function drawScene(ctx, now) {
  if (state.phase === 'cover') {
    drawCover(ctx);
    return;
  }
  drawPage(ctx);
  drawTwinPanels(ctx, now);
  drawHud(ctx);
  if (state.phase === 'victory') {
    const last = state.levelIndex >= 2;
    endBanner(
      ctx,
      'ALL 7 SPOTTED!',
      [
        `${level().name} complete · Score ${state.score}`,
        last ? 'The story ends — tap to read it again' : 'Tap or press Enter for the next chapter',
      ],
      '#27ae60',
    );
  } else if (state.phase === 'defeat') {
    endBanner(
      ctx,
      state.defeatReason === 'No hearts left' ? 'NO HEARTS LEFT' : 'TIME RAN OUT',
      [
        `Found ${state.found.size}/7 · the coral rings show the rest`,
        'Tap or press Enter to try this chapter again',
      ],
      '#e23b3b',
    );
  }
}
