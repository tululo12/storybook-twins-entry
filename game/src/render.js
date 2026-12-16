// Storybook Twins — procedural storybook renderer.
// One clearing, two giant expressive faces in the foreground, a tidy
// layered backdrop. Everything is drawn in panel units (496 x 568);
// drawPanel scales the unit space into whatever rectangle it is given.

import { PANEL_W, PANEL_H, OUTLINE, seededRandom } from './data.js';

function circle(ctx, x, y, r, fill, strokeWidth = 0) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (strokeWidth) {
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
  }
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0, strokeWidth = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (strokeWidth) {
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
  }
}

function softShadow(ctx, x, y, rx, ry) {
  ellipse(ctx, x, y, rx, ry, 'rgba(94, 52, 24, 0.20)');
}

function bigEye(ctx, x, y, r) {
  circle(ctx, x, y, r, '#ffffff', 4);
  circle(ctx, x, y + r * 0.12, r * 0.62, '#3a2317');
  circle(ctx, x - r * 0.22, y - r * 0.18, r * 0.26, '#ffffff');
  circle(ctx, x + r * 0.3, y + r * 0.34, r * 0.13, '#ffffff');
}

function blush(ctx, x, y, r) {
  ellipse(ctx, x, y, r, r * 0.62, 'rgba(244, 130, 140, 0.55)');
}

function drawSky(ctx, level, variant) {
  const grad = ctx.createLinearGradient(0, 0, 0, 380);
  grad.addColorStop(0, level.sky[0]);
  grad.addColorStop(0.55, level.sky[1]);
  grad.addColorStop(1, level.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Golden light pooling from the sun corner.
  const glow = ctx.createRadialGradient(402, 90, 10, 402, 90, 330);
  glow.addColorStop(0, level.glow);
  glow.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  if (variant('rainbow') === 'A') {
    const bands = ['#ef6f6c', '#f7a54d', '#f9d976', '#7fc97f', '#6fb7d6'];
    ctx.lineCap = 'round';
    bands.forEach((color, i) => {
      ctx.beginPath();
      ctx.arc(128, 306, 198 - i * 17, Math.PI * 1.02, Math.PI * 1.98);
      ctx.lineWidth = 16;
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.85;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  }

  if (variant('sunmoon') === 'A') {
    // Sun with soft triangular rays.
    ctx.fillStyle = '#f7b733';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const x1 = 402 + Math.cos(a) * 52;
      const y1 = 90 + Math.sin(a) * 52;
      const x2 = 402 + Math.cos(a + 0.16) * 76;
      const y2 = 90 + Math.sin(a + 0.16) * 76;
      const x3 = 402 + Math.cos(a - 0.16) * 76;
      const y3 = 90 + Math.sin(a - 0.16) * 76;
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
      ctx.closePath(); ctx.fill();
    }
    circle(ctx, 402, 90, 46, '#ffd93d', 5);
    bigEye(ctx, 386, 84, 8);
    bigEye(ctx, 418, 84, 8);
    ctx.beginPath();
    ctx.arc(402, 96, 14, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 5; ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round';
    ctx.stroke();
    blush(ctx, 372, 104, 10);
    blush(ctx, 432, 104, 10);
  } else {
    // Crescent moon with a sleepy face and stars: a true two-arc crescent
    // so the sky gradient shows through the bite.
    ctx.beginPath();
    ctx.arc(402, 90, 48, Math.PI * 0.32, Math.PI * 1.68);
    ctx.arc(426, 76, 39, Math.PI * 1.52, Math.PI * 0.48, true);
    ctx.closePath();
    ctx.fillStyle = '#f6e7b8';
    ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = OUTLINE; ctx.stroke();
    ctx.beginPath();
    ctx.arc(380, 92, 10, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.lineWidth = 5; ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round';
    ctx.stroke();
    blush(ctx, 372, 112, 9);
    [[330, 52], [452, 150], [356, 158]].forEach(([x, y]) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 === 0 ? 13 : 6;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#ffd93d';
      ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = OUTLINE; ctx.stroke();
    });
  }

  // Round storybook clouds.
  const cloud = (x, y, s) => {
    ctx.fillStyle = 'rgba(255, 250, 238, 0.95)';
    [[0, 0, 34], [-34, 8, 24], [34, 8, 26], [0, 12, 30]].forEach(([dx, dy, r]) => {
      ctx.beginPath();
      ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    });
  };
  cloud(96, 66, 1);
  cloud(248, 44, 0.72);
}

function hill(ctx, baseY, amp, color, seed) {
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  ctx.lineTo(0, baseY);
  ctx.bezierCurveTo(120, baseY - amp, 240, baseY + amp * 0.6, 360, baseY - amp * 0.4);
  ctx.bezierCurveTo(430, baseY - amp * 0.9, 470, baseY - amp * 0.2, PANEL_W, baseY + amp * 0.3);
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  // Soft facets: broad translucent wedges, like cut-paper layers.
  const rand = seededRandom(seed);
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 7; i++) {
    const x = rand() * PANEL_W;
    const y = baseY + rand() * 90;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 90 + rand() * 90, y + 26);
    ctx.lineTo(x + 30, y + 74);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? 'rgba(255,255,240,0.10)' : 'rgba(40,90,40,0.10)';
    ctx.fill();
  }
  ctx.restore();
}

function drawBackdrop(ctx, level, variant) {
  hill(ctx, 300, 42, level.hillFar, 11);
  hill(ctx, 362, 36, level.hillMid, 23);

  // Winding path from the mushroom house to the front of the clearing.
  ctx.beginPath();
  ctx.moveTo(96, 452);
  ctx.bezierCurveTo(150, 492, 210, 500, 248, 568);
  ctx.lineTo(330, 568);
  ctx.bezierCurveTo(286, 506, 196, 486, 150, 452);
  ctx.closePath();
  ctx.fillStyle = '#eed9ae';
  ctx.fill();

  hill(ctx, 452, 30, level.hillNear, 37);
  // Repaint the path over the near hill so it reads as one trail.
  ctx.beginPath();
  ctx.moveTo(150, 470);
  ctx.bezierCurveTo(206, 502, 232, 522, 248, 568);
  ctx.lineTo(330, 568);
  ctx.bezierCurveTo(292, 516, 232, 492, 196, 466);
  ctx.closePath();
  ctx.fillStyle = '#f2e0b6';
  ctx.fill();

  drawMushroomHouse(ctx, variant);
  drawBigTree(ctx, level, variant);
}

function drawMushroomHouse(ctx, variant) {
  softShadow(ctx, 98, 456, 74, 14);
  // Stem body.
  ctx.beginPath();
  ctx.moveTo(52, 452);
  ctx.quadraticCurveTo(48, 384, 66, 356);
  ctx.lineTo(130, 356);
  ctx.quadraticCurveTo(148, 384, 144, 452);
  ctx.closePath();
  ctx.fillStyle = '#fff1dc';
  ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = OUTLINE; ctx.stroke();
  // Arched door and a round lit window.
  ctx.beginPath();
  ctx.moveTo(80, 452);
  ctx.lineTo(80, 412);
  ctx.arc(98, 412, 18, Math.PI, 0);
  ctx.lineTo(116, 452);
  ctx.closePath();
  ctx.fillStyle = '#a9744f';
  ctx.fill();
  ctx.lineWidth = 4; ctx.stroke();
  circle(ctx, 108, 428, 4, '#ffd93d');
  circle(ctx, 66, 392, 13, '#ffe9a8', 4);
  ctx.beginPath();
  ctx.moveTo(53, 392); ctx.lineTo(79, 392);
  ctx.moveTo(66, 379); ctx.lineTo(66, 405);
  ctx.lineWidth = 3; ctx.strokeStyle = OUTLINE; ctx.stroke();
  // Cap roof: red with cream spots, or violet with cream spots.
  const cap = variant('roof') === 'A' ? '#e4572e' : '#7b5ea7';
  ctx.beginPath();
  ctx.arc(98, 362, 76, Math.PI, 0);
  ctx.quadraticCurveTo(98, 384, 22, 362);
  ctx.closePath();
  ctx.fillStyle = cap;
  ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = OUTLINE; ctx.stroke();
  [[62, 322, 13], [104, 300, 16], [140, 330, 11], [86, 344, 9], [128, 352, 8]]
    .forEach(([x, y, r]) => circle(ctx, x, y, r, 'rgba(255, 246, 226, 0.95)'));
  // Chimney with a curl of smoke.
  ctx.fillStyle = '#c98a5e';
  ctx.fillRect(136, 292, 18, 34);
  ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE;
  ctx.strokeRect(136, 292, 18, 34);
  circle(ctx, 148, 278, 10, 'rgba(255,252,244,0.9)');
  circle(ctx, 160, 262, 13, 'rgba(255,252,244,0.8)');
  circle(ctx, 176, 244, 16, 'rgba(255,252,244,0.65)');
}

function drawBigTree(ctx, level, variant) {
  softShadow(ctx, 428, 474, 66, 13);
  // Trunk with a long branch reaching toward the middle of the clearing.
  ctx.beginPath();
  ctx.moveTo(414, 472);
  ctx.quadraticCurveTo(420, 392, 424, 330);
  ctx.quadraticCurveTo(356, 306, 252, 304);
  ctx.quadraticCurveTo(240, 304, 242, 316);
  ctx.quadraticCurveTo(340, 324, 420, 348);
  ctx.quadraticCurveTo(436, 404, 444, 472);
  ctx.closePath();
  ctx.fillStyle = '#8a5a3b';
  ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = OUTLINE; ctx.stroke();
  // Bark strokes.
  ctx.beginPath();
  ctx.moveTo(428, 452); ctx.quadraticCurveTo(424, 410, 428, 372);
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(70, 40, 22, 0.55)'; ctx.stroke();

  // Layered round canopy.
  const blobs = [[420, 232, 76], [362, 270, 54], [464, 274, 46], [398, 196, 52]];
  blobs.forEach(([x, y, r], i) => {
    circle(ctx, x, y, r, i % 2 ? '#5da85f' : '#6fbc67', 5);
  });
  blobs.forEach(([x, y, r]) => {
    circle(ctx, x - r * 0.34, y - r * 0.36, r * 0.34, 'rgba(255, 255, 220, 0.20)');
  });

  // Fruit: glossy red apples or deep violet plums.
  const fruit = variant('fruit') === 'A'
    ? { body: '#e23b3b', shine: '#ffb3a7' }
    : { body: '#6d4c9f', shine: '#c4aee0' };
  [[392, 214], [446, 200], [420, 262], [368, 282], [462, 286], [404, 300]]
    .forEach(([x, y]) => {
      circle(ctx, x, y, 16, fruit.body, 4);
      circle(ctx, x - 5, y - 6, 5, fruit.shine);
      ctx.beginPath();
      ctx.moveTo(x, y - 15);
      ctx.quadraticCurveTo(x + 3, y - 24, x + 9, y - 26);
      ctx.lineWidth = 4; ctx.strokeStyle = '#5b3a29'; ctx.lineCap = 'round';
      ctx.stroke();
      ellipse(ctx, x + 13, y - 22, 9, 5, '#7fc97f', -0.5, 3);
    });

  drawOwl(ctx, variant);
}

function drawOwl(ctx, variant) {
  // Perched on the branch, body centre (298, 240), feet on y = 306.
  softShadow(ctx, 300, 312, 44, 8);
  ellipse(ctx, 298, 242, 54, 64, '#a9744f', 0, 6);
  // Ear tufts.
  [[258, 196], [338, 196]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.moveTo(x - 14, y + 16);
    ctx.lineTo(x, y - 22);
    ctx.lineTo(x + 16, y + 14);
    ctx.closePath();
    ctx.fillStyle = '#a9744f';
    ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = OUTLINE; ctx.stroke();
  });
  // Cream belly with scalloped feather arcs.
  ellipse(ctx, 298, 268, 36, 40, '#f7e3c3');
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(140, 95, 55, 0.6)';
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.beginPath();
      ctx.arc(278 + col * 20, 250 + row * 20, 9, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
  // Wings tucked at the sides.
  ellipse(ctx, 248, 258, 16, 38, '#8a5a3b', 0.25, 5);
  ellipse(ctx, 348, 258, 16, 38, '#8a5a3b', -0.25, 5);

  if (variant('owleyes') === 'A') {
    bigEye(ctx, 276, 222, 19);
    bigEye(ctx, 320, 222, 19);
  } else {
    // Fast asleep: two contented downward arcs.
    ctx.lineWidth = 6; ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round';
    [276, 320].forEach((x) => {
      ctx.beginPath();
      ctx.arc(x, 214, 16, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    });
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillStyle = '#7b5ea7';
    ctx.fillText('z', 344, 196);
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('z', 362, 168);
  }
  // Little diamond beak and feet gripping the branch.
  ctx.beginPath();
  ctx.moveTo(298, 238); ctx.lineTo(310, 250); ctx.lineTo(298, 262); ctx.lineTo(286, 250);
  ctx.closePath();
  ctx.fillStyle = '#f7a54d';
  ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.stroke();
  blush(ctx, 262, 246, 11);
  blush(ctx, 334, 246, 11);
  ctx.lineWidth = 5; ctx.strokeStyle = '#f7a54d'; ctx.lineCap = 'round';
  [282, 314].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(x - 9, 308); ctx.lineTo(x + 9, 308);
    ctx.stroke();
  });
}

function drawFox(ctx, variant) {
  softShadow(ctx, 142, 556, 104, 16);
  // Pointed ears with cream inners.
  const ear = (x, dir) => {
    ctx.beginPath();
    ctx.moveTo(x, 398);
    ctx.quadraticCurveTo(x + dir * 6, 322, x + dir * 34, 296);
    ctx.quadraticCurveTo(x + dir * 58, 344, x + dir * 62, 392);
    ctx.closePath();
    ctx.fillStyle = '#f08a3c';
    ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = OUTLINE; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + dir * 16, 384);
    ctx.quadraticCurveTo(x + dir * 22, 336, x + dir * 36, 320);
    ctx.quadraticCurveTo(x + dir * 46, 352, x + dir * 48, 382);
    ctx.closePath();
    ctx.fillStyle = '#ffe3c2';
    ctx.fill();
  };
  ear(58, 1);
  ear(222, -1);
  // Giant round face, cropped by the bottom of the panel.
  ellipse(ctx, 140, 452, 100, 92, '#f59a4a', 0, 6);
  // Cream muzzle sweeping up both cheeks.
  ctx.beginPath();
  ctx.moveTo(48, 470);
  ctx.quadraticCurveTo(84, 540, 140, 542);
  ctx.quadraticCurveTo(196, 540, 232, 470);
  ctx.quadraticCurveTo(196, 502, 140, 500);
  ctx.quadraticCurveTo(84, 502, 48, 470);
  ctx.closePath();
  ctx.fillStyle = '#fff1dc';
  ctx.fill();
  // Tuft of hair between the ears.
  ctx.beginPath();
  ctx.moveTo(112, 368);
  ctx.quadraticCurveTo(126, 336, 142, 362);
  ctx.quadraticCurveTo(156, 334, 170, 368);
  ctx.quadraticCurveTo(142, 354, 112, 368);
  ctx.closePath();
  ctx.fillStyle = '#e4572e';
  ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.stroke();

  bigEye(ctx, 102, 440, 18);
  bigEye(ctx, 178, 440, 18);
  // Brows raised in delight.
  ctx.lineWidth = 6; ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round';
  [[102, -1], [178, 1]].forEach(([x, dir]) => {
    ctx.beginPath();
    ctx.arc(x, 416, 20, Math.PI * (dir < 0 ? 1.15 : 1.35), Math.PI * (dir < 0 ? 1.65 : 1.85));
    ctx.stroke();
  });
  ellipse(ctx, 140, 484, 15, 11, '#4a2c1a');
  circle(ctx, 135, 480, 4, '#ffffff');
  ctx.beginPath();
  ctx.arc(124, 492, 16, 0.1 * Math.PI, 0.75 * Math.PI);
  ctx.arc(156, 492, 16, 0.25 * Math.PI, 0.9 * Math.PI);
  ctx.lineWidth = 5; ctx.strokeStyle = OUTLINE; ctx.stroke();
  blush(ctx, 70, 486, 19);
  blush(ctx, 210, 486, 19);

  // Scarf: poppy red or river blue, with a striped tail.
  const scarf = variant('scarf') === 'A'
    ? { main: '#e23b3b', stripe: '#ffd93d' }
    : { main: '#2e86c1', stripe: '#aee3f5' };
  ctx.beginPath();
  ctx.moveTo(52, 522);
  ctx.quadraticCurveTo(140, 552, 228, 522);
  ctx.lineTo(228, 556);
  ctx.quadraticCurveTo(140, 584, 52, 556);
  ctx.closePath();
  ctx.fillStyle = scarf.main;
  ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = OUTLINE; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(196, 540);
  ctx.lineTo(232, 540);
  ctx.lineTo(226, 568);
  ctx.lineTo(192, 562);
  ctx.closePath();
  ctx.fillStyle = scarf.main;
  ctx.fill();
  ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(194, 552); ctx.lineTo(229, 554);
  ctx.lineWidth = 7; ctx.strokeStyle = scarf.stripe; ctx.stroke();
}

function drawRabbit(ctx, variant) {
  softShadow(ctx, 374, 556, 92, 15);
  // Long ears, cream with pink inners.
  const ear = (x, rot) => {
    ellipse(ctx, x, 352, 25, 66, '#f7ead9', rot, 6);
    ellipse(ctx, x, 356, 12, 46, '#f6b8c1', rot);
  };
  ear(330, -0.18);
  ear(414, 0.18);

  if (variant('bow') === 'A' || variant('bow') === 'B') {
    // Bow at the tip of the right ear: rose pink or violet.
    const bow = variant('bow') === 'A' ? '#ef5d8f' : '#8e6cc8';
    const bx = 428;
    const by = 302;
    [[-1], [1]].forEach(([dir]) => {
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + dir * 34, by - 24, bx + dir * 38, by);
      ctx.quadraticCurveTo(bx + dir * 34, by + 24, bx, by);
      ctx.closePath();
      ctx.fillStyle = bow;
      ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = OUTLINE; ctx.stroke();
    });
    circle(ctx, bx, by, 11, bow, 5);
    circle(ctx, bx - 3, by - 3, 3.5, '#ffffff');
  }

  ellipse(ctx, 372, 466, 82, 76, '#fbf2e2', 0, 6);
  // Forehead tuft.
  ctx.beginPath();
  ctx.moveTo(348, 398);
  ctx.quadraticCurveTo(360, 372, 374, 394);
  ctx.quadraticCurveTo(388, 372, 398, 400);
  ctx.quadraticCurveTo(372, 388, 348, 398);
  ctx.closePath();
  ctx.fillStyle = '#f7ead9';
  ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.stroke();

  bigEye(ctx, 342, 456, 16);
  bigEye(ctx, 402, 456, 16);
  // Lashes.
  ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round';
  [[326, 442, -1], [418, 442, 1]].forEach(([x, y, dir]) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dir * 10, y - 8);
    ctx.stroke();
  });
  ellipse(ctx, 372, 486, 10, 7, '#ef5d8f', 0, 3);
  ctx.beginPath();
  ctx.moveTo(372, 493);
  ctx.quadraticCurveTo(372, 502, 360, 504);
  ctx.moveTo(372, 493);
  ctx.quadraticCurveTo(372, 502, 384, 504);
  ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.stroke();
  // Two front teeth.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(362, 502, 20, 18);
  ctx.lineWidth = 3.5; ctx.strokeRect(362, 502, 20, 18);
  ctx.beginPath();
  ctx.moveTo(372, 502); ctx.lineTo(372, 520);
  ctx.stroke();
  blush(ctx, 312, 492, 16);
  blush(ctx, 432, 492, 16);

  drawHeldTreat(ctx, variant);
}

function drawHeldTreat(ctx, variant) {
  if (variant('carrot') === 'A') {
    // A carrot as big as the rabbit's head, greens up.
    ctx.save();
    ctx.translate(292, 508);
    ctx.rotate(0.5);
    ctx.beginPath();
    ctx.moveTo(-24, -34);
    ctx.quadraticCurveTo(0, 66, 4, 78);
    ctx.quadraticCurveTo(10, 60, 24, -34);
    ctx.quadraticCurveTo(0, -46, -24, -34);
    ctx.closePath();
    ctx.fillStyle = '#f07f2e';
    ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = OUTLINE; ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(160, 80, 20, 0.7)';
    [[-14, -6, 6], [-8, 22, 10], [-2, 46, 6]].forEach(([x, y, w]) => {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + 3); ctx.stroke();
    });
    ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = '#4e9b47'; ctx.lineCap = 'round';
    [[268, 452], [284, 444], [300, 450]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.moveTo(288, 478);
      ctx.quadraticCurveTo(x, (y + 478) / 2, x, y);
      ctx.stroke();
    });
  } else {
    // A sunflower instead: golden petals around a seed-brown heart.
    const cx = 292;
    const cy = 500;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 34);
    ctx.quadraticCurveTo(cx - 6, cy + 62, cx - 2, 568);
    ctx.lineWidth = 8; ctx.strokeStyle = '#4e9b47'; ctx.lineCap = 'round';
    ctx.stroke();
    ellipse(ctx, cx - 22, cy + 52, 20, 10, '#67ad5c', -0.6, 4);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ellipse(ctx, cx + Math.cos(a) * 40, cy + Math.sin(a) * 40, 20, 11, '#f7b733', a, 4);
    }
    circle(ctx, cx, cy, 30, '#8a5a3b', 5);
    const rand = seededRandom(7);
    for (let i = 0; i < 26; i++) {
      const a = rand() * Math.PI * 2;
      const r = rand() * 22;
      circle(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3, '#5b3a29');
    }
  }
}

function drawButterfly(ctx, variant) {
  const wing = variant('butterfly') === 'A'
    ? { main: '#f59a4a', spot: '#e4572e' }
    : { main: '#5dade2', spot: '#2e5aa8' };
  const cx = 252;
  const cy = 322;
  [[-1], [1]].forEach(([dir]) => {
    ellipse(ctx, cx + dir * 30, cy - 16, 32, 22, wing.main, dir * -0.5, 5);
    ellipse(ctx, cx + dir * 26, cy + 18, 26, 18, wing.main, dir * 0.45, 5);
    circle(ctx, cx + dir * 36, cy - 20, 9, wing.spot);
    circle(ctx, cx + dir * 28, cy + 18, 7, '#fff7e8');
  });
  ellipse(ctx, cx, cy, 9, 30, '#5b3a29');
  circle(ctx, cx, cy - 34, 11, '#5b3a29');
  bigEye(ctx, cx - 4, cy - 36, 4.5);
  bigEye(ctx, cx + 5, cy - 36, 4.5);
  ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.lineCap = 'round';
  [[-1], [1]].forEach(([dir]) => {
    ctx.beginPath();
    ctx.moveTo(cx + dir * 4, cy - 44);
    ctx.quadraticCurveTo(cx + dir * 18, cy - 64, cx + dir * 26, cy - 62);
    ctx.stroke();
    circle(ctx, cx + dir * 27, cy - 62, 5, wing.spot, 3);
  });
}

function drawSignpost(ctx, variant) {
  softShadow(ctx, 240, 558, 40, 9);
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(232, 486, 14, 76);
  ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE;
  ctx.strokeRect(232, 486, 14, 76);
  // Rounded board carrying a heart or a star.
  ctx.beginPath();
  ctx.roundRect(196, 458, 86, 52, 14);
  ctx.fillStyle = '#c98a5e';
  ctx.fill();
  ctx.lineWidth = 5; ctx.stroke();
  const cx = 239;
  const cy = 484;
  if (variant('signpost') === 'A') {
    ctx.beginPath();
    ctx.moveTo(cx, cy + 20);
    ctx.bezierCurveTo(cx - 30, cy - 2, cx - 20, cy - 24, cx, cy - 10);
    ctx.bezierCurveTo(cx + 20, cy - 24, cx + 30, cy - 2, cx, cy + 20);
    ctx.closePath();
    ctx.fillStyle = '#e23b3b';
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 23 : 10;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffd93d';
  }
  ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.stroke();
}

function drawGroundDetails(ctx) {
  // Tidy rows of storybook flowers and grass tufts on the near hill.
  const rand = seededRandom(41);
  const petals = ['#ef5d8f', '#ffd93d', '#ffffff', '#f59a4a'];
  for (let i = 0; i < 26; i++) {
    const x = 18 + rand() * 460;
    const y = 470 + rand() * 88;
    if (x > 210 && x < 350 && y > 500) continue; // keep the path clear
    const color = petals[i % petals.length];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, color);
    }
    circle(ctx, x, y, 4, '#f7b733');
  }
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(38, 96, 44, 0.75)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const x = 14 + rand() * 468;
    const y = 462 + rand() * 96;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 4, y - 14, x - 9, y - 18);
    ctx.moveTo(x + 5, y);
    ctx.quadraticCurveTo(x + 6, y - 15, x + 12, y - 19);
    ctx.stroke();
  }
}

function finishPanel(ctx) {
  // Fine paper speckle and a gentle vignette, like a printed page.
  const rand = seededRandom(97);
  for (let i = 0; i < 420; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * PANEL_H;
    ctx.fillStyle = rand() > 0.5
      ? 'rgba(255, 250, 235, 0.10)'
      : 'rgba(120, 70, 30, 0.07)';
    ctx.fillRect(x, y, 2.2, 2.2);
  }
  const vig = ctx.createRadialGradient(248, 270, 240, 248, 290, 470);
  vig.addColorStop(0, 'rgba(90, 45, 15, 0)');
  vig.addColorStop(1, 'rgba(90, 45, 15, 0.20)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

// variants: function(id) -> 'A' | 'B' for this panel.
export function drawPanel(ctx, ox, oy, w, h, level, variant) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(ox, oy, w, h, 18);
  ctx.clip();
  ctx.translate(ox, oy);
  ctx.scale(w / PANEL_W, h / PANEL_H);
  drawSky(ctx, level, variant);
  drawBackdrop(ctx, level, variant);
  drawGroundDetails(ctx);
  drawButterfly(ctx, variant);
  drawFox(ctx, variant);
  drawRabbit(ctx, variant);
  drawSignpost(ctx, variant);
  finishPanel(ctx);
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(ox, oy, w, h, 18);
  ctx.lineWidth = 6;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
}
