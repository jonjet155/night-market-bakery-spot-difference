// render.js — screens and HUD: play, campaign map, result, overlays.
import { LEVELS, totalDifferences } from './levels.js';
import { drawStallPanel, PANEL_W, PANEL_H } from './scene.js';
import { drawGoodsItem } from './goods.js';
import { formatClock, medalFor } from './score.js';
import { totalStars } from './storage.js';

export const STAGE_W = 1280;
export const STAGE_H = 800;
export const PANEL_LEFT = { x: 24, y: 96 };
export const PANEL_RIGHT = { x: 652, y: 96 };
const INK = '#2b1a0e';
const CREAM = '#fff7e0';

function drawNightBackdrop(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  grad.addColorStop(0, '#1b1750');
  grad.addColorStop(0.6, '#2c2470');
  grad.addColorStop(1, '#171238');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

export function drawButton(ctx, state, x, y, w, h, label, action, options = {}) {
  const primary = options.primary;
  ctx.fillStyle = primary ? (options.primaryColor || '#e4572e') : 'rgba(255,247,224,.94)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = primary ? '#7c2d12' : '#b45309';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = primary ? '#ffffff' : INK;
  ctx.font = `bold ${options.fontSize || 21}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  state.buttons.push({ x, y, w, h, action });
}

function drawPill(ctx, x, y, w, label, value, danger = false, h = 58) {
  ctx.fillStyle = danger ? '#dc2626' : CREAM;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = danger ? '#7f1d1d' : '#b45309';
  ctx.lineWidth = 3;
  ctx.stroke();
  const slim = h < 58;
  ctx.fillStyle = danger ? '#ffffff' : '#92400e';
  ctx.font = `bold ${slim ? 13 : 14}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + (slim ? 17 : 20));
  ctx.fillStyle = danger ? '#ffffff' : INK;
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(value, x + w / 2, y + (slim ? 44 : 49));
}

export function drawFoundMarker(ctx, diff, now, big = false) {
  // big = cover staging: ring, badge and check oversized so a find
  // still reads clearly at thumbnail size.
  const r = big
    ? Math.min(56, Math.max(34, diff.r))
    : Math.min(48, Math.max(27, diff.r * 0.84));
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = big ? 12 : 9;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = big ? 7.5 : 5.5;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
  // check badge at the top of the ring
  const bx = diff.x + r * 0.72;
  const by = diff.y - r * 0.72;
  const badgeR = big ? 19 : 14;
  ctx.fillStyle = '#16a34a';
  ctx.beginPath(); ctx.arc(bx, by, badgeR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = big ? 4 : 3; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = big ? 6 : 4; ctx.lineCap = 'round';
  const k = badgeR / 14;
  ctx.beginPath();
  ctx.moveTo(bx - 6 * k, by);
  ctx.lineTo(bx - 1.5 * k, by + 5 * k);
  ctx.lineTo(bx + 7 * k, by - 5 * k);
  ctx.stroke();
  ctx.lineCap = 'butt';
  // sparkles so a find feels celebrated even in a still frame
  ctx.fillStyle = '#fde047';
  const sp = big ? 10 : 7;
  const sp2 = big ? 3.6 : 2.5;
  for (let i = 0; i < 4; i++) {
    const a = now * 0.0012 + i * Math.PI / 2 + diff.x * 0.01;
    const sx = diff.x + Math.cos(a) * (r + (big ? 17 : 13));
    const sy = diff.y + Math.sin(a) * (r + (big ? 17 : 13));
    ctx.beginPath();
    ctx.moveTo(sx, sy - sp); ctx.lineTo(sx + sp2, sy - sp2); ctx.lineTo(sx + sp, sy);
    ctx.lineTo(sx + sp2, sy + sp2); ctx.lineTo(sx, sy + sp); ctx.lineTo(sx - sp2, sy + sp2);
    ctx.lineTo(sx - sp, sy); ctx.lineTo(sx - sp2, sy - sp2);
    ctx.closePath(); ctx.fill();
  }
}

export function drawHintPulse(ctx, diff, now) {
  const phase = (now % 1100) / 1100;
  for (const [radius, alpha] of [[34 + phase * 30, 1 - phase], [34, 0.95]]) {
    ctx.strokeStyle = `rgba(250,204,21,${alpha})`;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.85})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, radius + 5, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawPanelWithMarkers(ctx, state, origin, mutatedKinds, shakeX) {
  ctx.save();
  ctx.translate(origin.x + shakeX, origin.y);
  drawStallPanel(ctx, state.level, mutatedKinds);
  for (const index of state.found) {
    drawFoundMarker(ctx, state.level.differences[index], state.now);
  }
  if (state.hintIndex !== null && state.hintUntil > state.now) {
    drawHintPulse(ctx, state.level.differences[state.hintIndex], state.now);
  }
  ctx.restore();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(origin.x + shakeX - 3, origin.y - 3, PANEL_W + 6, PANEL_H + 6, 14);
  ctx.stroke();
}

// Cover staging panel: the 604x560 scene is scaled to the full panel
// height (648px, x1.157) and centre-cropped sideways, so both pictures
// fill the frame and every difference reads bigger. The crop keeps the
// price board (x>=46) and the moon ring (x<=575) fully inside; only
// empty sky/awning edges are trimmed. Scene colours get a brightness /
// saturation lift; markers are drawn unfiltered and oversized.
const COVER_PANELS = [
  { x: 10, y: 70, w: 623, h: 648 },
  { x: 647, y: 70, w: 623, h: 648 },
];

function drawCoverPanel(ctx, state, rect, mutatedKinds) {
  const scale = rect.h / PANEL_H;
  const offsetX = -50; // display px trimmed from the scene's left edge
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 14);
  ctx.clip();
  ctx.translate(rect.x + offsetX, rect.y);
  ctx.scale(scale, scale);
  ctx.filter = 'brightness(1.05) saturate(1.22) contrast(1.06)';
  drawStallPanel(ctx, state.level, mutatedKinds);
  ctx.filter = 'none';
  for (const index of state.found) {
    drawFoundMarker(ctx, state.level.differences[index], state.now, true);
  }
  ctx.restore();
  ctx.save();
  ctx.shadowColor = 'rgba(245,158,11,.55)';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 16);
  ctx.stroke();
  ctx.restore();
}

function drawCoverScreen(ctx, state) {
  drawNightBackdrop(ctx);
  const glow = ctx.createRadialGradient(640, 400, 80, 640, 400, 760);
  glow.addColorStop(0, 'rgba(255,176,66,.15)');
  glow.addColorStop(1, 'rgba(255,176,66,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const total = state.level.differences.length;
  const foundCount = state.found.size;
  const remaining = total - foundCount;

  // slim header: title/subtitle left, counter pills right, one row
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('NIGHT MARKET BAKERY', 14, 36);
  ctx.fillStyle = '#fcd34d';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`Spot the Difference  ·  Level ${state.level.id} — ${state.level.name}`, 16, 61);
  drawPill(ctx, 548, 8, 256, 'FOUND', `${foundCount}/${total} · ${remaining} TO GO`, false, 52);
  drawPill(ctx, 816, 8, 128, 'TIME', formatClock(state.timeLeft), state.timeLeft < 30, 52);
  drawPill(ctx, 956, 8, 132, 'SCORE', String(state.score), false, 52);
  drawButton(ctx, state, 1100, 8, 166, 52, state.muted ? 'SOUND OFF' : 'SOUND ON', 'mute', { fontSize: 17 });

  const allKinds = state.level.differences.map((diff) => diff.kind);
  drawCoverPanel(ctx, state, COVER_PANELS[0], []);
  drawCoverPanel(ctx, state, COVER_PANELS[1], allKinds);

  // slim footer: instruction + progress pips left, actions right
  ctx.fillStyle = '#e0e7ff';
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Click a difference in either picture. A wrong click costs 5 seconds.', 14, 748);
  for (let i = 0; i < total; i++) {
    const x = 27 + i * 38;
    ctx.fillStyle = state.found.has(i) ? '#22c55e' : 'rgba(255,255,255,.22)';
    ctx.beginPath(); ctx.arc(x, 774, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.5; ctx.stroke();
    if (state.found.has(i)) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 6, 774); ctx.lineTo(x - 1.5, 780); ctx.lineTo(x + 7, 767);
      ctx.stroke();
      ctx.lineCap = 'butt';
    }
  }
  ctx.fillStyle = '#a5b4fc';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`Mistakes ${state.mistakes}   ·   Keys: H hint · P pause · M map`, 300, 780);
  drawButton(ctx, state, 700, 730, 150, 52, `HINT (${state.hintsLeft})`, 'hint', { primary: state.hintsLeft > 0 });
  drawButton(ctx, state, 862, 730, 112, 52, 'PAUSE', 'pause');
  drawButton(ctx, state, 986, 730, 112, 52, 'MAP', 'map');
  drawButton(ctx, state, 1110, 730, 156, 52, 'RESTART', 'restart', { fontSize: 17 });
}

export function drawPlayScreen(ctx, state) {
  if (state.coverLayout) {
    drawCoverScreen(ctx, state);
    return;
  }
  drawNightBackdrop(ctx);
  const total = state.level.differences.length;
  const foundCount = state.found.size;
  const remaining = total - foundCount;

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 37px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('NIGHT MARKET BAKERY', 24, 44);
  ctx.fillStyle = '#fcd34d';
  ctx.font = 'bold 21px Georgia, serif';
  const modeSuffix = state.level.mode === 'twin-hunt' ? ' · Twin Hunt' : '';
  ctx.fillText(`Spot the Difference  ·  Level ${state.level.id} — ${state.level.name}${modeSuffix}`, 26, 74);

  drawPill(ctx, 560, 14, 252, 'FOUND', `${foundCount}/${total} · ${remaining} TO GO`);
  drawPill(ctx, 826, 14, 128, 'TIME', formatClock(state.timeLeft), state.timeLeft < 30);
  drawPill(ctx, 968, 14, 138, 'SCORE', String(state.score));
  drawButton(ctx, state, 1120, 14, 136, 58, state.muted ? 'SOUND OFF' : 'SOUND ON', 'mute', { fontSize: 17 });

  const shakeX = state.shakeUntil > state.now
    ? Math.sin(state.now * 0.09) * 7 * ((state.shakeUntil - state.now) / 380)
    : 0;
  const allKinds = state.level.differences.map((diff) => diff.kind);
  drawPanelWithMarkers(ctx, state, PANEL_LEFT, [], shakeX);
  drawPanelWithMarkers(ctx, state, PANEL_RIGHT, allKinds, shakeX);

  // wrong-click marks fade over both panels' click spot
  for (const mark of state.wrongMarks) {
    const age = state.now - mark.at;
    if (age > 750) continue;
    ctx.strokeStyle = `rgba(220,38,38,${1 - age / 750})`;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mark.x - 15, mark.y - 15); ctx.lineTo(mark.x + 15, mark.y + 15);
    ctx.moveTo(mark.x + 15, mark.y - 15); ctx.lineTo(mark.x - 15, mark.y + 15);
    ctx.stroke();
    ctx.lineCap = 'butt';
  }
  // celebration particles
  for (const p of state.particles) {
    const age = (state.now - p.at) / 850;
    if (age > 1) continue;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 1 - age;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age * 90, p.y + p.vy * age * 90 + age * age * 60, 5 - age * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // footer: instruction, progress pips, action buttons
  ctx.fillStyle = '#e0e7ff';
  ctx.font = '20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Click a difference in either picture. A wrong click costs 5 seconds.', 24, 700);
  ctx.fillStyle = '#a5b4fc';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`Mistakes ${state.mistakes}   ·   Keys: H hint · P pause · M map`, 24, 730);
  for (let i = 0; i < total; i++) {
    const x = 24 + i * 34;
    ctx.fillStyle = state.found.has(i) ? '#22c55e' : 'rgba(255,255,255,.22)';
    ctx.beginPath(); ctx.arc(x + 11, 762, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2; ctx.stroke();
    if (state.found.has(i)) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 5, 762); ctx.lineTo(x + 9.5, 767); ctx.lineTo(x + 17, 756);
      ctx.stroke();
      ctx.lineCap = 'butt';
    }
  }
  // slim chain indicator beside the pips, only while a chain is paying out
  if (state.chain >= 2) {
    const chainX = 24 + total * 34 + 16;
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.roundRect(chainX, 746, 196, 32, 16);
    ctx.fill();
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#dcfce7';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`CHAIN x${state.chain} · +2s`, chainX + 98, 768);
  }
  drawButton(ctx, state, 700, 682, 168, 56, `HINT (${state.hintsLeft})`, 'hint', { primary: state.hintsLeft > 0 });
  drawButton(ctx, state, 882, 682, 118, 56, 'PAUSE', 'pause');
  drawButton(ctx, state, 1014, 682, 118, 56, 'MAP', 'map');
  drawButton(ctx, state, 1146, 682, 110, 56, 'RESTART', 'restart', { fontSize: 17 });
  ctx.fillStyle = '#a5b4fc';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Hint costs 50 points', 1256, 762);
}

function drawStar(ctx, x, y, r, filled) {
  ctx.fillStyle = filled ? '#facc15' : 'rgba(255,255,255,.25)';
  ctx.strokeStyle = filled ? '#b45309' : 'rgba(255,255,255,.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 ? r * 0.48 : r;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

export function campaignNodePositions() {
  const positions = [];
  const rows = [262, 438, 608];
  rows.forEach((y, row) => {
    const xs = row === 1 ? [1020, 740, 460, 180] : [180, 460, 740, 1020];
    xs.forEach((x) => positions.push({ x, y }));
  });
  return positions;
}

// One unmistakable awning colour per stall, so the map reads as twelve
// different worlds at a glance (campaign screen only; level palettes
// inside the stalls themselves are untouched).
const CAMPAIGN_AWNINGS = [
  '#f2622e', '#0f766e', '#22a447', '#d61f26', '#7c3aed', '#c026d3',
  '#e8a812', '#0284c7', '#1d4ed8', '#f472b6', '#a34a12', '#4338ca',
];

// A mini market stall: striped scalloped awning, lit interior with the
// goods big in the window, wooden counter and posts. Locked stalls keep
// their colours and goods under a light night veil plus a padlock.
function drawMiniStall(ctx, level, pos, unlocked, isNext, now) {
  const { x, y } = pos;
  const awning = CAMPAIGN_AWNINGS[level.id - 1];
  const isFinal = level.id === 12;
  // warm halo in the stall's own colour
  const halo = ctx.createRadialGradient(x, y - 8, 10, x, y - 8, 150);
  halo.addColorStop(0, awning + '38');
  halo.addColorStop(1, awning + '00');
  ctx.fillStyle = halo;
  ctx.fillRect(x - 150, y - 158, 300, 300);
  // ground shadow on the street terrace
  ctx.fillStyle = 'rgba(8,6,30,.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 34, 104, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  if (isNext) {
    const pulse = 5 + Math.sin(now * 0.005) * 3.5;
    ctx.strokeStyle = 'rgba(250,204,21,.95)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(x - 112 - pulse, y - 70 - pulse, 224 + pulse * 2, 106 + pulse * 2, 18);
    ctx.stroke();
  }
  // lit interior
  const interior = ctx.createLinearGradient(0, y - 30, 0, y + 30);
  interior.addColorStop(0, '#fff3d6');
  interior.addColorStop(1, level.palette.wall);
  ctx.fillStyle = interior;
  ctx.fillRect(x - 88, y - 30, 176, 60);
  // back shelf line and two hanging mini lanterns inside
  ctx.strokeStyle = 'rgba(146,64,14,.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 88, y + 2); ctx.lineTo(x + 88, y + 2); ctx.stroke();
  for (const dx of [-70, 70]) {
    ctx.strokeStyle = 'rgba(90,50,20,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + dx, y - 30); ctx.lineTo(x + dx, y - 20); ctx.stroke();
    ctx.fillStyle = awning + '55';
    ctx.beginPath(); ctx.arc(x + dx, y - 13, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(x + dx, y - 13, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  }
  // goods in the window: one big centrepiece, two smaller flanking it
  drawGoodsItem(ctx, level.goods, x - 56, y + 20, 31, level.palette.accent);
  drawGoodsItem(ctx, level.goods, x + 56, y + 20, 31, level.palette.accent);
  drawGoodsItem(ctx, level.goods, x, y + 22, 54, level.palette.accent);
  // wooden posts
  ctx.fillStyle = '#6b3a17';
  ctx.fillRect(x - 96, y - 34, 9, 68);
  ctx.fillRect(x + 87, y - 34, 9, 68);
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.strokeRect(x - 96, y - 34, 9, 68);
  ctx.strokeRect(x + 87, y - 34, 9, 68);
  // counter with plank lines and a trim in the awning colour
  ctx.fillStyle = '#8a5426';
  ctx.fillRect(x - 100, y + 18, 200, 16);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.strokeRect(x - 100, y + 18, 200, 16);
  ctx.strokeStyle = 'rgba(59,35,20,.55)'; ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 100 + i * 33, y + 19);
    ctx.lineTo(x - 100 + i * 33, y + 33);
    ctx.stroke();
  }
  ctx.fillStyle = awning;
  ctx.fillRect(x - 100, y + 18, 200, 5);
  // striped awning with a scalloped hem
  const awnTop = y - 62, awnBot = y - 30, awnHalf = 106;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - awnHalf, awnBot);
  ctx.lineTo(x - awnHalf + 16, awnTop);
  ctx.lineTo(x + awnHalf - 16, awnTop);
  ctx.lineTo(x + awnHalf, awnBot);
  ctx.closePath();
  ctx.clip();
  const stripes = 9;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? '#fff6e3' : awning;
    ctx.fillRect(x - awnHalf + (i * awnHalf * 2) / stripes, awnTop - 2,
      (awnHalf * 2) / stripes + 1, awnBot - awnTop + 4);
  }
  ctx.restore();
  ctx.strokeStyle = isFinal ? '#facc15' : INK;
  ctx.lineWidth = isFinal ? 4 : 3;
  ctx.beginPath();
  ctx.moveTo(x - awnHalf, awnBot);
  ctx.lineTo(x - awnHalf + 16, awnTop);
  ctx.lineTo(x + awnHalf - 16, awnTop);
  ctx.lineTo(x + awnHalf, awnBot);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const cx = x - awnHalf + 12 + i * 23.5;
    ctx.fillStyle = i % 2 ? '#fff6e3' : awning;
    ctx.beginPath();
    ctx.arc(cx, awnBot, 11.5, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }
  // level number badge on the awning's top-left corner
  ctx.fillStyle = isFinal ? '#facc15' : CREAM;
  ctx.beginPath(); ctx.arc(x - 92, y - 58, 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(level.id), x - 92, y - 52);
  if (!unlocked) {
    // night veil: colours and goods stay visible, just dimmed
    ctx.fillStyle = 'rgba(24,20,64,.40)';
    ctx.beginPath();
    ctx.roundRect(x - 108, y - 64, 216, 100, 14);
    ctx.fill();
    const bx = x + 92, by = y + 28;
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath(); ctx.arc(bx, by, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c7d2fe'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = '#e0e7ff'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(bx, by - 2, 6, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#e0e7ff';
    ctx.beginPath(); ctx.roundRect(bx - 8, by - 2, 16, 12, 3); ctx.fill();
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath(); ctx.arc(bx, by + 4, 2.6, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawCampaignScreen(ctx, state) {
  drawNightBackdrop(ctx);
  // warm market glow behind the street, then two rooftop layers:
  // far silhouettes in violet, near ones almost black (static parallax)
  const glow = ctx.createRadialGradient(640, 430, 80, 640, 430, 720);
  glow.addColorStop(0, 'rgba(255,176,66,.16)');
  glow.addColorStop(1, 'rgba(255,176,66,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // stars and a crescent moon so the night sky is alive, not flat violet
  ctx.fillStyle = '#fef9c3';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 149) % 1260 + 10;
    const sy = 120 + ((i * 97) % 560);
    ctx.globalAlpha = 0.25 + ((i * 37) % 55) / 100;
    ctx.beginPath(); ctx.arc(sx, sy, i % 7 === 0 ? 2.4 : 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(84, 66, 27, -1.2, 1.2, true);
  ctx.quadraticCurveTo(62, 66, 84 + 27 * Math.cos(-1.2), 66 + 27 * Math.sin(-1.2));
  ctx.closePath();
  ctx.fill();
  const farRoofs = [[-20, 648, 240], [200, 622, 210], [400, 656, 250], [640, 628, 220], [850, 652, 240], [1080, 624, 230]];
  ctx.fillStyle = '#2a2266';
  for (const [x, y, w] of farRoofs) {
    ctx.fillRect(x, y, w, 800 - y);
    ctx.beginPath();
    ctx.moveTo(x - 8, y); ctx.lineTo(x + w / 2, y - 42); ctx.lineTo(x + w + 8, y);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#fbbf24';
  for (let i = 0; i < 30; i++) {
    const x = (i * 211) % 1240 + 14;
    const y = 652 + ((i * 53) % 58);
    ctx.globalAlpha = 0.22 + ((i * 29) % 40) / 100;
    ctx.fillRect(x, y, 7, 10);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#141038';
  const roofs = [[0, 706, 220], [190, 734, 260], [430, 700, 240], [650, 738, 280], [910, 704, 220], [1110, 732, 200]];
  for (const [x, y, w] of roofs) {
    ctx.fillRect(x, y, w, 800 - y);
    ctx.beginPath();
    ctx.moveTo(x - 6, y); ctx.lineTo(x + w / 2, y - 30); ctx.lineTo(x + w + 6, y);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#fbbf24';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % 1240 + 18;
    const y = 720 + ((i * 67) % 62);
    ctx.globalAlpha = 0.35 + ((i * 29) % 60) / 100;
    ctx.fillRect(x, y, 9, 12);
  }
  ctx.globalAlpha = 1;
  // two strings of hanging lamps: a small dim far string up high and
  // the bright near string below the title
  const bulbColors = ['#fbbf24', '#f472b6', '#38bdf8', '#4ade80'];
  ctx.strokeStyle = 'rgba(10,8,40,.55)'; ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let x = 0; x <= STAGE_W; x += 16) {
    const y = 146 + Math.sin((x / STAGE_W) * Math.PI * 2 + 1.2) * 9;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < 21; i++) {
    const x = 30 + i * 62;
    const y = 146 + Math.sin((x / STAGE_W) * Math.PI * 2 + 1.2) * 9;
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = bulbColors[i % 4];
    ctx.beginPath(); ctx.arc(x, y + 9, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(10,8,40,.8)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= STAGE_W; x += 16) {
    const y = 118 + Math.sin((x / STAGE_W) * Math.PI * 2) * 13;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < 17; i++) {
    const x = 40 + i * 75;
    const y = 118 + Math.sin((x / STAGE_W) * Math.PI * 2) * 13;
    ctx.fillStyle = bulbColors[i % 4] + '44';
    ctx.beginPath(); ctx.arc(x, y + 13, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = bulbColors[i % 4];
    ctx.beginPath(); ctx.arc(x, y + 13, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NIGHT MARKET BAKERY', 640, 62);
  ctx.fillStyle = '#fcd34d';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Spot the Difference — walk the market street, stall by stall', 640, 98);
  ctx.fillStyle = 'rgba(20,16,64,.82)';
  ctx.beginPath();
  ctx.roundRect(190, 136, 900, 38, 19);
  ctx.fill();
  ctx.fillStyle = '#e0e7ff';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('How to play: two pictures, a few sneaky changes. Click each change before the clock runs out!', 640, 161);
  drawPill(ctx, 1096, 16, 160, 'STARS', `${totalStars(state.progress)} / 36`);

  const positions = campaignNodePositions();
  const rowYs = [positions[0].y, positions[4].y, positions[8].y];
  // three terraced market streets: warm cobbled bands the stalls stand
  // on, with the name/stars plaque on the terrace face below each stall
  for (const ry of rowYs) {
    const band = ctx.createLinearGradient(0, ry + 24, 0, ry + 88);
    band.addColorStop(0, '#4a3060');
    band.addColorStop(0.18, '#3d2752');
    band.addColorStop(1, '#2a1c40');
    ctx.fillStyle = band;
    ctx.fillRect(0, ry + 24, STAGE_W, 64);
    ctx.fillStyle = 'rgba(255,190,90,.5)';
    ctx.fillRect(0, ry + 24, STAGE_W, 3);
    ctx.fillStyle = 'rgba(255,214,150,.10)';
    for (let i = 0; i < 44; i++) {
      const cx = (i * 127 + ry) % 1250 + 14;
      const cy = ry + 36 + ((i * 41) % 48);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 13, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // string lights along the street edge
    for (let i = 0; i < 32; i++) {
      ctx.fillStyle = bulbColors[i % 4];
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.arc(20 + i * 40, ry + 31, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // lantern poles in the gaps between stalls
    for (const px of [36, 320, 600, 880, 1244]) {
      ctx.strokeStyle = '#241a3d';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(px, ry + 30); ctx.lineTo(px, ry - 52); ctx.stroke();
      const lampGlow = ctx.createRadialGradient(px, ry - 60, 2, px, ry - 60, 34);
      lampGlow.addColorStop(0, 'rgba(251,191,36,.55)');
      lampGlow.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = lampGlow;
      ctx.fillRect(px - 34, ry - 94, 68, 68);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(px, ry - 60, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#241a3d';
      ctx.beginPath();
      ctx.moveTo(px - 11, ry - 66); ctx.lineTo(px, ry - 76); ctx.lineTo(px + 11, ry - 66);
      ctx.closePath(); ctx.fill();
    }
  }
  // golden stepping dots where the street turns down to the next terrace
  ctx.fillStyle = 'rgba(252,211,77,.85)';
  for (const [tx, ty] of [[1020, rowYs[0]], [180, rowYs[1]]]) {
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(tx, ty + 88 + i * 15, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  LEVELS.forEach((level, i) => {
    const pos = positions[i];
    const unlocked = level.id <= state.progress.unlocked;
    const isNext = level.id === state.progress.unlocked && !(state.progress.stars[level.id] > 0);
    const isFinal = level.id === 12;
    drawMiniStall(ctx, level, pos, unlocked, isNext, state.now);
    // special-stall sign board above the awning (Twin Hunt / Finale)
    if (level.tag) {
      ctx.font = 'bold 15px Georgia, serif';
      const tagW = ctx.measureText(level.tag).width + 26;
      ctx.strokeStyle = '#241a3d'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(pos.x - tagW / 2 + 12, pos.y - 80);
      ctx.lineTo(pos.x - tagW / 2 + 12, pos.y - 58);
      ctx.moveTo(pos.x + tagW / 2 - 12, pos.y - 80);
      ctx.lineTo(pos.x + tagW / 2 - 12, pos.y - 58);
      ctx.stroke();
      ctx.fillStyle = isFinal ? '#7c2d12' : '#0e7490';
      ctx.beginPath();
      ctx.roundRect(pos.x - tagW / 2, pos.y - 84, tagW, 25, 12.5);
      ctx.fill();
      ctx.strokeStyle = isFinal ? '#facc15' : '#67e8f9';
      ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = isFinal ? '#fde68a' : '#ecfeff';
      ctx.textAlign = 'center';
      ctx.fillText(level.tag, pos.x, pos.y - 67);
    }
    // name plaque on the terrace face
    ctx.fillStyle = unlocked ? '#ffffff' : '#c3cbfa';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(level.name, pos.x, pos.y + 54);
    // stars and the gold-time target share one line under the name
    const stars = state.progress.stars[level.id] || 0;
    const starsY = pos.y + 74;
    if (unlocked) {
      for (let s = 0; s < 3; s++) {
        drawStar(ctx, pos.x - 68 + s * 24, starsY, 10.5, s < stars);
      }
      ctx.fillStyle = '#fcd34d';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Gold ${formatClock(level.goldSeconds)}`, pos.x - 2, starsY + 6);
      ctx.textAlign = 'center';
    } else {
      for (let s = 0; s < 3; s++) {
        drawStar(ctx, pos.x - 24 + s * 24, starsY, 10.5, s < stars);
      }
    }
    if (unlocked) {
      state.buttons.push({ x: pos.x - 108, y: pos.y - 66, w: 216, h: 104, action: `level:${level.id}` });
    }
  });

  // slim scale strip, campaign screen only
  ctx.fillStyle = 'rgba(255,247,224,.92)';
  ctx.beginPath();
  ctx.roundRect(290, 748, 700, 36, 18);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`12 levels  ·  ${totalDifferences()} differences  ·  3 hints each  ·  beat the clock`, 640, 772);
}

export function drawResultScreen(ctx, state) {
  drawNightBackdrop(ctx);
  const result = state.result;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(result.won ? 'STALL COMPLETE!' : "TIME'S UP!", 28, 46);
  ctx.fillStyle = '#fcd34d';
  ctx.font = 'bold 23px Georgia, serif';
  const resultMode = state.level.mode === 'twin-hunt' ? ' · Twin Hunt' : '';
  ctx.fillText(`Level ${state.level.id} — ${state.level.name}${resultMode}`, 30, 82);

  // The panel and the score card fill the frame together, like the
  // play and campaign screens: no empty navy band under either one.
  // The scene scales up to the full content height and the card
  // takes the remaining width. The height leaves room for the found
  // rings to sparkle past the panel edge without leaving the frame.
  const contentY = 108, contentH = 656;
  const panelScale = contentH / PANEL_H;
  ctx.save();
  ctx.translate(24, contentY);
  ctx.scale(panelScale, panelScale);
  drawStallPanel(ctx, state.level, state.level.differences.map((diff) => diff.kind));
  for (const index of state.found) {
    drawFoundMarker(ctx, state.level.differences[index], state.now);
  }
  ctx.restore();
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(21, contentY - 3, PANEL_W * panelScale + 6, contentH + 6, 14);
  ctx.stroke();

  const cardX = 760, cardY = contentY, cardW = 496, cardH = contentH;
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 24);
  ctx.fill();
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 4; ctx.stroke();

  if (result.won) {
    for (let s = 0; s < 3; s++) {
      drawStar(ctx, cardX + cardW / 2 - 88 + s * 88, cardY + 92, 42, s < result.stars);
    }
    ctx.fillStyle = INK;
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(result.stars === 3 ? 'Perfect eyes!' : result.stars === 2 ? 'Sharp hunting!' : 'You found them all!', cardX + cardW / 2, cardY + 178);
  } else {
    ctx.fillStyle = INK;
    ctx.font = 'bold 27px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.found.size} of ${state.level.differences.length} differences found`, cardX + cardW / 2, cardY + 110);
    ctx.font = '21px Georgia, serif';
    ctx.fillText('The market stays open — try once more.', cardX + cardW / 2, cardY + 150);
  }

  // medal row: medal disc + gold target against your time
  const medal = result.won ? (result.medal || medalFor(result.timeUsed, state.level.goldSeconds)) : null;
  const medalColors = { Gold: '#f59e0b', Silver: '#9ca3af', Bronze: '#b45309' };
  const medalRowY = cardY + 206;
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.roundRect(cardX + 28, medalRowY, cardW - 56, 68, 16);
  ctx.fill();
  ctx.strokeStyle = '#e7c98a'; ctx.lineWidth = 2.5; ctx.stroke();
  if (medal) {
    const mx = cardX + 66;
    const my = medalRowY + 36;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(mx - 11, my - 16); ctx.lineTo(mx - 2, my - 8); ctx.lineTo(mx - 7, my + 4); ctx.lineTo(mx - 14, my - 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(mx + 11, my - 16); ctx.lineTo(mx + 2, my - 8); ctx.lineTo(mx + 7, my + 4); ctx.lineTo(mx + 14, my - 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = medalColors[medal];
    ctx.beginPath(); ctx.arc(mx, my + 2, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mx, my + 2, 11.5, 0, Math.PI * 2); ctx.stroke();
    drawStar(ctx, mx, my + 2, 8, true);
  }
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  const medalTextX = cardX + cardW / 2 + (medal ? 34 : 0);
  if (medal) {
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(`${medal} medal`, medalTextX, medalRowY + 29);
  }
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`Gold target ${formatClock(state.level.goldSeconds)}  ·  Your time ${formatClock(result.timeUsed)}`, medalTextX, medalRowY + (medal ? 56 : 42));

  const stats = [
    ['SCORE', String(result.score)],
    ['ACCURACY', `${result.accuracy}%`],
    ['BEST CHAIN', `x${result.bestChain ?? state.bestChain ?? 0}`],
    ['MISTAKES', String(state.mistakes)],
  ];
  stats.forEach(([label, value], i) => {
    const x = cardX + 28 + (i % 2) * 228;
    const y = cardY + 306 + Math.floor(i / 2) * 114;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x, y, 212, 96, 16);
    ctx.fill();
    ctx.strokeStyle = '#e7c98a'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 106, y + 34);
    ctx.fillStyle = INK;
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText(value, x + 106, y + 80);
  });

  const buttonY = cardY + cardH - 96;
  // deeper burnt orange than the play-screen primary so the white
  // label clears 4.5:1 contrast on this card
  const primaryOpts = { primary: true, primaryColor: '#c2410c', fontSize: 21 };
  if (result.won && state.level.id < 12) {
    drawButton(ctx, state, cardX + 28, buttonY, 212, 68, 'NEXT STALL →', 'next', primaryOpts);
  } else if (!result.won) {
    drawButton(ctx, state, cardX + 28, buttonY, 212, 68, 'TRY AGAIN', 'restart', primaryOpts);
  } else {
    drawButton(ctx, state, cardX + 28, buttonY, 212, 68, 'MARKET MAP', 'map', primaryOpts);
  }
  drawButton(ctx, state, cardX + 256, buttonY, 212, 68, result.won && state.level.id < 12 ? 'REPLAY' : 'MAP', result.won && state.level.id < 12 ? 'restart' : 'map', { fontSize: 21 });
  if (result.won && state.level.id < 12) {
    ctx.fillStyle = '#92400e';
    ctx.font = '17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Press M for the market map', cardX + cardW / 2, buttonY - 14);
  }
}

export function drawPauseOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(12,10,44,.72)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const x = 440, y = 210, w = 400, h = 380;
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 24);
  ctx.fill();
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, y + 72);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#92400e';
  ctx.fillText('The kettle is on. Take a breath.', 640, y + 108);
  drawButton(ctx, state, x + 60, y + 140, 280, 58, 'RESUME', 'resume', { primary: true });
  drawButton(ctx, state, x + 60, y + 216, 280, 58, 'RESTART LEVEL', 'restart');
  drawButton(ctx, state, x + 60, y + 292, 280, 58, 'MARKET MAP', 'map');
}
