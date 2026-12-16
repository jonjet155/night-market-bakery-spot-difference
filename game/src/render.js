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
  ctx.fillStyle = primary ? '#e4572e' : 'rgba(255,247,224,.94)';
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

function drawPill(ctx, x, y, w, label, value, danger = false) {
  ctx.fillStyle = danger ? '#dc2626' : CREAM;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 58, 16);
  ctx.fill();
  ctx.strokeStyle = danger ? '#7f1d1d' : '#b45309';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = danger ? '#ffffff' : '#92400e';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 20);
  ctx.fillStyle = danger ? '#ffffff' : INK;
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(value, x + w / 2, y + 49);
}

export function drawFoundMarker(ctx, diff, now) {
  const r = Math.min(48, Math.max(27, diff.r * 0.84));
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
  // check badge at the top of the ring
  const bx = diff.x + r * 0.72;
  const by = diff.y - r * 0.72;
  ctx.fillStyle = '#16a34a';
  ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 7, by - 5);
  ctx.stroke();
  ctx.lineCap = 'butt';
  // sparkles so a find feels celebrated even in a still frame
  ctx.fillStyle = '#fde047';
  for (let i = 0; i < 4; i++) {
    const a = now * 0.0012 + i * Math.PI / 2 + diff.x * 0.01;
    const sx = diff.x + Math.cos(a) * (r + 13);
    const sy = diff.y + Math.sin(a) * (r + 13);
    ctx.beginPath();
    ctx.moveTo(sx, sy - 7); ctx.lineTo(sx + 2.5, sy - 2.5); ctx.lineTo(sx + 7, sy);
    ctx.lineTo(sx + 2.5, sy + 2.5); ctx.lineTo(sx, sy + 7); ctx.lineTo(sx - 2.5, sy + 2.5);
    ctx.lineTo(sx - 7, sy); ctx.lineTo(sx - 2.5, sy - 2.5);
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

export function drawPlayScreen(ctx, state) {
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
  const rows = [220, 398, 572];
  rows.forEach((y, row) => {
    const xs = row === 1 ? [1020, 740, 460, 180] : [180, 460, 740, 1020];
    xs.forEach((x) => positions.push({ x, y }));
  });
  return positions;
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
  ctx.strokeStyle = 'rgba(252,211,77,.75)';
  ctx.lineWidth = 6;
  ctx.setLineDash([2, 16]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  positions.forEach((pos, i) => {
    if (i === 0) ctx.moveTo(pos.x, pos.y);
    else {
      const prev = positions[i - 1];
      ctx.quadraticCurveTo((prev.x + pos.x) / 2, (prev.y + pos.y) / 2 + (i % 4 === 0 ? 60 : -26), pos.x, pos.y);
    }
  });
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineCap = 'butt';

  LEVELS.forEach((level, i) => {
    const pos = positions[i];
    const unlocked = level.id <= state.progress.unlocked;
    const isNext = level.id === state.progress.unlocked && !(state.progress.stars[level.id] > 0);
    const isFinal = level.id === 12;
    const r = isFinal ? 52 : 44;
    if (isNext) {
      const pulse = 6 + Math.sin(state.now * 0.005) * 4;
      ctx.strokeStyle = 'rgba(250,204,21,.9)';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(pos.x, pos.y, r + pulse, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = unlocked ? level.palette.wall : '#57529e';
    ctx.beginPath(); ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = isFinal ? '#facc15' : level.palette.awningA;
    ctx.lineWidth = isFinal ? 7 : 5;
    ctx.stroke();
    // the stall icon always shows; locked stalls are dimmed under a
    // violet veil with a small padlock badge in the node's corner
    ctx.save();
    ctx.beginPath(); ctx.arc(pos.x, pos.y, r - 3, 0, Math.PI * 2); ctx.clip();
    if (!unlocked) ctx.globalAlpha = 0.82;
    drawGoodsItem(ctx, level.goods, pos.x, pos.y + 28, 42, level.palette.accent);
    ctx.restore();
    if (!unlocked) {
      ctx.fillStyle = 'rgba(43,38,96,.26)';
      ctx.beginPath(); ctx.arc(pos.x, pos.y, r - 3, 0, Math.PI * 2); ctx.fill();
      const bx = pos.x + r * 0.72;
      const by = pos.y + r * 0.72;
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c7d2fe'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = '#e0e7ff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(bx, by - 2, 5.5, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#e0e7ff';
      ctx.beginPath(); ctx.roundRect(bx - 7.5, by - 2, 15, 11, 3); ctx.fill();
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath(); ctx.arc(bx, by + 3.5, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = unlocked ? INK : '#c7d2fe';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(level.id), pos.x, pos.y - r + 22);
    ctx.fillStyle = unlocked ? '#ffffff' : '#a5b4fc';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    const nameY = pos.y + r + 24;
    ctx.fillText(level.name, pos.x, nameY);
    // slim special-stall label under the name (Twin Hunt / Finale)
    let starsY = nameY + 22;
    if (level.tag) {
      ctx.font = 'bold 14px Georgia, serif';
      const tagW = ctx.measureText(level.tag).width + 22;
      ctx.fillStyle = isFinal ? '#7c2d12' : '#0e7490';
      ctx.beginPath();
      ctx.roundRect(pos.x - tagW / 2, nameY + 6, tagW, 21, 10.5);
      ctx.fill();
      ctx.strokeStyle = isFinal ? '#facc15' : '#67e8f9';
      ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = isFinal ? '#fde68a' : '#ecfeff';
      ctx.fillText(level.tag, pos.x, nameY + 21);
      starsY = nameY + 40;
    }
    const stars = state.progress.stars[level.id] || 0;
    for (let s = 0; s < 3; s++) {
      drawStar(ctx, pos.x - 24 + s * 24, starsY, 10.5, s < stars);
    }
    // gold-time target under the stars of every open stall
    if (unlocked) {
      ctx.fillStyle = '#fcd34d';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Gold ${formatClock(level.goldSeconds)}`, pos.x, starsY + 22);
    }
    if (unlocked) {
      state.buttons.push({ x: pos.x - r, y: pos.y - r, w: r * 2, h: r * 2, action: `level:${level.id}` });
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
  ctx.fillText(result.won ? 'STALL COMPLETE!' : "TIME'S UP!", 36, 62);
  ctx.fillStyle = '#fcd34d';
  ctx.font = 'bold 23px Georgia, serif';
  const resultMode = state.level.mode === 'twin-hunt' ? ' · Twin Hunt' : '';
  ctx.fillText(`Level ${state.level.id} — ${state.level.name}${resultMode}`, 38, 98);

  ctx.save();
  ctx.translate(36, 128);
  ctx.scale(0.94, 0.94);
  drawStallPanel(ctx, state.level, state.level.differences.map((diff) => diff.kind));
  for (const index of state.found) {
    drawFoundMarker(ctx, state.level.differences[index], state.now);
  }
  ctx.restore();
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(33, 125, PANEL_W * 0.94 + 6, PANEL_H * 0.94 + 6, 14);
  ctx.stroke();

  const cardX = 648, cardY = 128, cardW = 596, cardH = 526;
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 24);
  ctx.fill();
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 4; ctx.stroke();

  if (result.won) {
    for (let s = 0; s < 3; s++) {
      drawStar(ctx, cardX + cardW / 2 - 84 + s * 84, cardY + 78, 40, s < result.stars);
    }
    ctx.fillStyle = INK;
    ctx.font = 'bold 27px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(result.stars === 3 ? 'Perfect eyes!' : result.stars === 2 ? 'Sharp hunting!' : 'You found them all!', cardX + cardW / 2, cardY + 150);
  } else {
    ctx.fillStyle = INK;
    ctx.font = 'bold 27px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.found.size} of ${state.level.differences.length} differences found`, cardX + cardW / 2, cardY + 96);
    ctx.font = '21px Georgia, serif';
    ctx.fillText('The market stays open — try once more.', cardX + cardW / 2, cardY + 134);
  }

  // medal row: medal disc + gold target against your time
  const medal = result.won ? (result.medal || medalFor(result.timeUsed, state.level.goldSeconds)) : null;
  const medalColors = { Gold: '#f59e0b', Silver: '#9ca3af', Bronze: '#b45309' };
  const medalRowY = cardY + 168;
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.roundRect(cardX + 36, medalRowY, cardW - 72, 52, 16);
  ctx.fill();
  ctx.strokeStyle = '#e7c98a'; ctx.lineWidth = 2.5; ctx.stroke();
  if (medal) {
    const mx = cardX + 74;
    const my = medalRowY + 28;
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
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  const medalText = medal
    ? `${medal} medal  ·  Gold target ${formatClock(state.level.goldSeconds)}  ·  Your time ${formatClock(result.timeUsed)}`
    : `Gold target ${formatClock(state.level.goldSeconds)}  ·  Your time ${formatClock(result.timeUsed)}`;
  ctx.fillText(medalText, cardX + cardW / 2 + (medal ? 30 : 0), medalRowY + 34);

  const stats = [
    ['SCORE', String(result.score)],
    ['ACCURACY', `${result.accuracy}%`],
    ['BEST CHAIN', `x${result.bestChain ?? state.bestChain ?? 0}`],
    ['MISTAKES', String(state.mistakes)],
  ];
  stats.forEach(([label, value], i) => {
    const x = cardX + 36 + (i % 2) * 272;
    const y = cardY + 232 + Math.floor(i / 2) * 92;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x, y, 252, 84, 16);
    ctx.fill();
    ctx.strokeStyle = '#e7c98a'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 126, y + 30);
    ctx.fillStyle = INK;
    ctx.font = 'bold 38px Georgia, serif';
    ctx.fillText(value, x + 126, y + 72);
  });

  const buttonY = cardY + cardH - 92;
  if (result.won && state.level.id < 12) {
    drawButton(ctx, state, cardX + 36, buttonY, 252, 62, 'NEXT STALL →', 'next', { primary: true, fontSize: 23 });
  } else if (!result.won) {
    drawButton(ctx, state, cardX + 36, buttonY, 252, 62, 'TRY AGAIN', 'restart', { primary: true, fontSize: 23 });
  } else {
    drawButton(ctx, state, cardX + 36, buttonY, 252, 62, 'MARKET MAP', 'map', { primary: true, fontSize: 23 });
  }
  drawButton(ctx, state, cardX + 308, buttonY, 252, 62, result.won && state.level.id < 12 ? 'REPLAY' : 'MAP', result.won && state.level.id < 12 ? 'restart' : 'map', { fontSize: 23 });
  if (result.won && state.level.id < 12) {
    ctx.fillStyle = '#92400e';
    ctx.font = '17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Press M for the market map', cardX + cardW / 2, buttonY - 8);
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
