// scene.js — paints one market stall panel, base or mutated.
// The same painter draws both panels; `mutated` is the set of difference
// kinds to apply, so every difference is a real change in the picture.
import { drawGoodsItem, drawBlossom, drawCandyJar, GOODS_COLORS } from './goods.js';

export const PANEL_W = 604;
export const PANEL_H = 560;
const INK = '#33200f';

function seeded(seed) {
  let s = seed * 2654435761 % 4294967296;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawNightSky(ctx, level) {
  const grad = ctx.createLinearGradient(0, 0, 0, 300);
  const dark = level.darkness;
  grad.addColorStop(0, dark > 0.35 ? '#171238' : '#232064');
  grad.addColorStop(0.55, '#3b2a7a');
  grad.addColorStop(1, '#7c4a8a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const rand = seeded(level.id * 97 + 13);
  for (let i = 0; i < 70; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * 170;
    const r = 0.8 + rand() * 1.7;
    ctx.fillStyle = `rgba(255,246,200,${0.35 + rand() * 0.6})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawMoonAndStar(ctx, mutated) {
  if (!mutated.has('star')) {
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 ? 8 : 19;
      const x = 428 + Math.cos(a) * r;
      const y = 52 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (!mutated.has('moon')) {
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(528, 60, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde68a';
    for (const [x, y, r] of [[516, 48, 6], [540, 72, 8], [534, 44, 4]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(520, 58, 4, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(538, 58, 4, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(529, 68, 6, 0.3, Math.PI - 0.3); ctx.stroke();
  }
}

export function drawBuildings(ctx, level, mutated) {
  ctx.fillStyle = '#2a2358';
  ctx.fillRect(52, 66, 118, 150);
  ctx.fillRect(448, 84, 112, 132);
  ctx.fillStyle = '#1e1a45';
  ctx.beginPath();
  ctx.moveTo(44, 68); ctx.lineTo(111, 34); ctx.lineTo(178, 68); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(442, 86); ctx.lineTo(504, 56); ctx.lineTo(566, 86); ctx.closePath(); ctx.fill();
  // chimney and its smoke
  ctx.fillStyle = '#4a3566';
  ctx.fillRect(82, 34, 20, 38);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(82, 34, 20, 38);
  if (!mutated.has('smoke')) {
    ctx.fillStyle = 'rgba(241,245,249,.92)';
    for (const [x, y, r] of [[92, 24, 11], [104, 12, 14], [120, 4, 16]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  const rand = seeded(level.id * 31 + 7);
  for (const bx of [52, 448]) {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const x = bx + 16 + col * 36;
        const y = 84 + row * 40;
        const special = bx === 52 && col === 1 && row === 1;
        const lit = special ? !mutated.has('window') : rand() > 0.35;
        ctx.fillStyle = lit ? '#fbbf24' : '#191540';
        ctx.fillRect(x, y, 22, 26);
        ctx.strokeStyle = 'rgba(10,8,40,.8)'; ctx.lineWidth = 2;
        ctx.strokeRect(x, y, 22, 26);
        if (lit) {
          ctx.strokeStyle = 'rgba(120,70,10,.7)';
          ctx.beginPath();
          ctx.moveTo(x + 11, y); ctx.lineTo(x + 11, y + 26);
          ctx.stroke();
        }
      }
    }
  }
}

export function drawStringLights(ctx, mutated) {
  const bulbXs = [46, 110, 174, 238, 302, 366, 430, 494, 558];
  ctx.strokeStyle = 'rgba(20,14,50,.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= PANEL_W; x += 12) {
    const y = 62 + Math.sin((x / PANEL_W) * Math.PI) * 34;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const colors = ['#fbbf24', '#f472b6', '#38bdf8', '#fbbf24', '#4ade80'];
  bulbXs.forEach((x, i) => {
    const y = 62 + Math.sin((x / PANEL_W) * Math.PI) * 34;
    const off = mutated.has('bulb') && x === 238;
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 9); ctx.stroke();
    if (!off) {
      ctx.fillStyle = colors[i % colors.length] + '55';
      ctx.beginPath(); ctx.arc(x, y + 19, 17, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = off ? '#475569' : colors[i % colors.length];
    ctx.beginPath(); ctx.arc(x, y + 19, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    if (!off) {
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath(); ctx.arc(x - 3, y + 15, 3, 0, Math.PI * 2); ctx.fill();
    }
  });
}

export function drawBunting(ctx, mutated) {
  const flagXs = [56, 112, 168, 224, 280, 336, 392, 448, 504, 560];
  const colors = ['#ef4444', '#f59e0b', '#22c55e', '#38bdf8', '#f472b6'];
  ctx.strokeStyle = 'rgba(20,14,50,.8)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= PANEL_W; x += 12) {
    const y = 100 + Math.sin((x / PANEL_W) * Math.PI) * 18;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  flagXs.forEach((x, i) => {
    if (mutated.has('bunting') && x === 392) return;
    const y = 100 + Math.sin((x / PANEL_W) * Math.PI) * 18;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x - 15, y);
    ctx.lineTo(x + 15, y);
    ctx.lineTo(x, y + 30);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  });
}

export function drawAwning(ctx, level, mutated) {
  const p = level.palette;
  const main = mutated.has('awning') ? '#0ea5a4' : p.awningA;
  const stripes = 12;
  const x0 = 14, x1 = 590, yTop = 132, yBot = 196;
  for (let i = 0; i < stripes; i++) {
    const xa = x0 + (i * (x1 - x0)) / stripes;
    const xb = x0 + ((i + 1) * (x1 - x0)) / stripes;
    ctx.fillStyle = i % 2 ? p.awningB : main;
    ctx.beginPath();
    ctx.moveTo(xa + 14, yTop);
    ctx.lineTo(xb + 14, yTop);
    ctx.lineTo(xb, yBot);
    ctx.lineTo(xa, yBot);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.arc((xa + xb) / 2, yBot, (xb - xa) / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0 + 14, yTop); ctx.lineTo(x1 + 14, yTop);
  ctx.lineTo(x1, yBot); ctx.lineTo(x0, yBot);
  ctx.closePath(); ctx.stroke();
}

export function drawSignBoard(ctx, level, mutated) {
  const p = level.palette;
  ctx.fillStyle = p.sign;
  roundRectPath(ctx, 182, 224, 240, 46, 12);
  ctx.fill();
  ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff7ed';
  ctx.beginPath(); ctx.arc(216, 247, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  if (mutated.has('sign')) {
    drawBlossom(ctx, 216, 247, 13, '#f472b6');
  } else if (level.id === 12) {
    // crescent badge: the midnight stall signs itself with the moon
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(212, 247, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7ed';
    ctx.beginPath(); ctx.arc(219, 242, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(228, 256, 3.5, 0, Math.PI * 2); ctx.fill();
  } else {
    drawGoodsItem(ctx, level.goods, 216, 262, 30, p.accent);
  }
  ctx.fillStyle = '#fff7ed';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(level.sign, 322, 248);
  ctx.textBaseline = 'alphabetic';
}

export function drawStallBody(ctx, level) {
  const p = level.palette;
  ctx.fillStyle = p.wall;
  ctx.fillRect(36, 196, 532, 310);
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.fillRect(36, 196, 532, 60);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.strokeRect(36, 196, 532, 310);
  // posts
  ctx.fillStyle = '#7c4a21';
  ctx.fillRect(30, 188, 14, 330);
  ctx.fillRect(560, 188, 14, 330);
  ctx.strokeRect(30, 188, 14, 330);
  ctx.strokeRect(560, 188, 14, 330);
  // hanging paper lamps inside
  for (const x of [96, 508]) {
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x, 216); ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.ellipse(x, 232, 17, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b45309'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, 232, 8, 14, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

export function drawShelves(ctx, level, mutated) {
  // Twin Hunt stalls stock rows of identical twins; the mutated panel
  // recolours exactly one twin per shelf row.
  const twinHunt = level.mode === 'twin-hunt';
  const twinColor = level.goods === 'satay' ? '#65a30d' : '#2563eb';
  const rows = [
    { base: 330, cols: [0, 1, 2, 3, 4, 5] },
    { base: 408, cols: [0, 1, 2, 3, 4, 5, 6] },
  ];
  for (const row of rows) {
    ctx.fillStyle = level.id === 12 ? '#4c1d95' : '#92400e';
    ctx.fillRect(118, row.base, 448, 10);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.strokeRect(118, row.base, 448, 10);
    for (const col of row.cols) {
      const x = 150 + col * 62;
      if (row.base === 330 && col === 0 && mutated.has('shelfMissing')) continue;
      if (row.base === 408 && col === 2 && mutated.has('goodsMissing')) continue;
      const breadShades = ['#e8a04c', '#d97706', '#b45309', '#f0b35e', '#c47b33', '#e5c07b', '#a16207'];
      const palette = level.goods === 'bread' ? breadShades : GOODS_COLORS;
      let color = palette[(col + (row.base === 330 ? 0 : 3) + level.id) % palette.length];
      if (twinHunt) color = level.palette.accent;
      if (row.base === 330 && col === 4 && mutated.has('twinTop')) color = twinColor;
      if (row.base === 408 && col === 1 && mutated.has('twinBottom')) color = twinColor;
      if (row.base === 330 && col === 3 && mutated.has('goodsColor')) {
        color = level.goods === 'bread' ? '#6b3410' : '#7c3aed';
      }
      drawGoodsItem(ctx, level.goods, x, row.base, 52, color);
    }
  }
  // pantry jar at the end of the top shelf
  const jarColor = mutated.has('jar') ? '#22c55e' : '#e11d48';
  drawCandyJar(ctx, 522, 330, 54, jarColor);
  if (level.id === 12) {
    // midnight shelves carry little jam jars between the loaves
    for (const x of [181, 367, 429]) drawCandyJar(ctx, x, 330, 30, '#7c3aed');
    for (const x of [243, 367, 491]) drawCandyJar(ctx, x, 408, 30, '#db2777');
  }
  // counter row
  ctx.fillStyle = '#7c4a21';
  ctx.fillRect(36, 486, 532, 14);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.strokeRect(36, 486, 532, 14);
  ctx.fillStyle = level.palette.accent;
  ctx.fillRect(36, 500, 532, 8);
  for (let col = 1; col <= 5; col++) {
    if (col === 4 && mutated.has('counterMissing')) continue;
    if (level.id === 12 && col === 5) continue; // teapot's corner at midnight
    const x = 150 + col * 62;
    const breadShades = ['#e8a04c', '#d97706', '#b45309', '#f0b35e', '#c47b33', '#e5c07b', '#a16207'];
    const palette = level.goods === 'bread' ? breadShades : GOODS_COLORS;
    const color = twinHunt ? level.palette.accent : palette[(col * 2 + level.id) % palette.length];
    drawGoodsItem(ctx, level.goods, x, 486, 50, color);
  }
  if (level.id === 12) drawGoodsItem(ctx, level.goods, 150, 486, 50, '#d97706');
}

export function drawTeapot(ctx, level, mutated) {
  // the midnight stall keeps its teapot at the far end of the counter
  const x = level.id === 12 ? 508 : 172, base = 486;
  const body = mutated.has('teapot') ? '#7c3aed' : level.palette.accent;
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x, base - 24, 34, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 30, base - 34);
  ctx.quadraticCurveTo(x - 52, base - 44, x - 54, base - 58);
  ctx.lineTo(x - 38, base - 52);
  ctx.quadraticCurveTo(x - 34, base - 42, x - 24, base - 38);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 38, base - 28, 14, -1.1, 1.1);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath(); ctx.arc(x, base - 52, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  ctx.beginPath(); ctx.ellipse(x - 12, base - 34, 9, 5, -0.5, 0, Math.PI * 2); ctx.fill();
}

export function drawPriceBoard(ctx, level, mutated) {
  ctx.fillStyle = '#1f3d33';
  roundRectPath(ctx, 46, 348, 68, 118, 8);
  ctx.fill();
  ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#fef9c3';
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('TODAY', 80, 376);
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(String(level.price + (mutated.has('price') ? 3 : 0)), 80, 424);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('coins', 80, 448);
}

export function drawFlowerVase(ctx, level, mutated) {
  if (level.id === 12) {
    // a hanging planter on the left post, clear of the price board
    const x = 84;
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, 210); ctx.lineTo(x, 322); ctx.stroke();
    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, 330);
    ctx.quadraticCurveTo(x - 4, 316, x, 304);
    ctx.stroke();
    if (!mutated.has('flower')) drawBlossom(ctx, x, 296, 16, '#f472b6');
    ctx.fillStyle = '#7c3aed';
    ctx.beginPath();
    ctx.moveTo(x - 18, 326);
    ctx.lineTo(x + 18, 326);
    ctx.lineTo(x + 13, 354);
    ctx.lineTo(x - 13, 354);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    return;
  }
  const x = 552, base = 486;
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(x - 13, base - 34);
  ctx.lineTo(x + 13, base - 34);
  ctx.lineTo(x + 17, base);
  ctx.lineTo(x - 17, base);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = '#15803d'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, base - 34);
  ctx.quadraticCurveTo(x - 4, base - 52, x, base - 66);
  ctx.stroke();
  if (!mutated.has('flower')) drawBlossom(ctx, x, base - 74, 15, '#f472b6');
}

export function drawGround(ctx, mutated) {
  ctx.fillStyle = '#312e6e';
  ctx.fillRect(0, 506, PANEL_W, 54);
  ctx.fillStyle = '#3d3890';
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 11; i++) {
      const x = 30 + i * 56 + (row ? 26 : 0);
      const y = 522 + row * 24;
      ctx.beginPath(); ctx.ellipse(x, y, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // woven rug in front of the counter
  const rugColors = ['#be123c', '#f59e0b', '#0f766e', '#f59e0b', '#be123c'];
  rugColors.forEach((c, i) => {
    if (mutated.has('rug') && i === 2) return;
    ctx.fillStyle = c;
    ctx.fillRect(192 + i * 28, 518, 28, 32);
  });
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.strokeRect(192, 518, 140, 32);
}

export function drawBasket(ctx, level, mutated) {
  const x = level.id === 12 ? 512 : 88, base = 552;
  if (!mutated.has('basket')) {
    drawGoodsItem(ctx, level.goods, x - 16, base - 26, 42, '#e8a04c');
    drawGoodsItem(ctx, level.goods, x + 16, base - 26, 42, '#ef4444');
  }
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.moveTo(x - 38, base - 30);
  ctx.lineTo(x + 38, base - 30);
  ctx.lineTo(x + 30, base);
  ctx.lineTo(x - 30, base);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(70,35,5,.65)'; ctx.lineWidth = 2.5;
  for (const dx of [-20, 0, 20]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, base - 30);
    ctx.lineTo(x + dx * 0.8, base);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x - 38, base - 16); ctx.lineTo(x + 38, base - 16); ctx.stroke();
}

export function drawStool(ctx, mutated) {
  const x = mutated.has('chair') ? 332 : 372;
  const base = 552;
  ctx.fillStyle = '#0f766e';
  roundRectPath(ctx, x - 30, base - 42, 60, 13, 6);
  ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = '#7c4a21'; ctx.lineWidth = 7;
  for (const dx of [-20, 20]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, base - 30);
    ctx.lineTo(x + dx * 1.25, base);
    ctx.stroke();
  }
  ctx.strokeStyle = '#92400e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 24, base - 14); ctx.lineTo(x + 24, base - 14); ctx.stroke();
}

export function drawCat(ctx, level, mutated) {
  // at midnight the cat claims the left corner instead
  const home = level.id === 12 ? 118 : 512;
  const x = mutated.has('cat') ? 452 : home;
  const base = 554;
  ctx.strokeStyle = '#d97706'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 26, base - 8);
  ctx.quadraticCurveTo(x + 52, base - 20, x + 46, base - 48);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath(); ctx.ellipse(x, base - 24, 30, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#fff7ed';
  ctx.beginPath(); ctx.ellipse(x, base - 14, 16, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f59e0b';
  for (const dx of [-16, 16]) {
    ctx.beginPath();
    ctx.moveTo(x + dx - 10, base - 66);
    ctx.lineTo(x + dx, base - 86);
    ctx.lineTo(x + dx + 12, base - 64);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.moveTo(x + dx - 4, base - 68);
    ctx.lineTo(x + dx, base - 79);
    ctx.lineTo(x + dx + 6, base - 66);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f59e0b';
  }
  ctx.beginPath(); ctx.arc(x, base - 56, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x - 9, base - 58, 5, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 9, base - 58, 5, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = '#e11d48';
  ctx.beginPath(); ctx.arc(x, base - 50, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(51,32,15,.7)'; ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + side * 12, base - 50);
    ctx.lineTo(x + side * 30, base - 54);
    ctx.moveTo(x + side * 12, base - 46);
    ctx.lineTo(x + side * 30, base - 44);
    ctx.stroke();
  }
  ctx.strokeStyle = '#b45309'; ctx.lineWidth = 4;
  for (const dx of [-14, 0, 14]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, base - 46);
    ctx.lineTo(x + dx, base - 36);
    ctx.stroke();
  }
}

// The Toy Shop gets its own dressing so it reads as a different place,
// not the bakery recoloured: polka-dot wallpaper, a star garland framing
// the sign, balloons on the left post, a teddy on the counter and a toy
// train on the rug. Every prop is identical in both panels and clear of
// the level's difference anchors (sign, shelf, star, teapot, stool, jar).
function starPath(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawToyShopBackdrop(ctx) {
  const dotColors = ['rgba(167,139,250,.4)', 'rgba(244,114,182,.35)', 'rgba(56,189,248,.35)'];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 9; col++) {
      ctx.fillStyle = dotColors[(col + row) % dotColors.length];
      ctx.beginPath();
      ctx.arc(72 + col * 58 + (row % 2) * 29, 302 + row * 78, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // star garlands swagging from the posts to the sign board
  const swags = [[48, 250, 115, 282, 184, 264], [420, 264, 489, 282, 556, 250]];
  const starColors = ['#f472b6', '#38bdf8', '#facc15', '#4ade80'];
  for (const [x0, y0, cx, cy, x1, y1] of swags) {
    ctx.strokeStyle = 'rgba(76,29,149,.75)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      ctx.fillStyle = starColors[i % starColors.length];
      starPath(ctx, x, y + 8, 8);
      ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    }
  }
}

export function drawToyShopProps(ctx) {
  // balloon bunch tied to the left post
  const balloons = [[54, 286, 23, '#ec4899'], [88, 262, 20, '#38bdf8'], [60, 330, 19, '#f59e0b']];
  ctx.strokeStyle = 'rgba(51,32,15,.8)'; ctx.lineWidth = 2;
  for (const [x, y, r] of balloons) {
    ctx.beginPath();
    ctx.moveTo(x, y + r + 4);
    ctx.quadraticCurveTo(x - 6, y + r + 26, 42, 364);
    ctx.stroke();
  }
  for (const [x, y, r, color] of balloons) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.88, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 5, y + r - 1); ctx.lineTo(x + 5, y + r - 1); ctx.lineTo(x, y + r + 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.35, y - r * 0.4, r * 0.22, r * 0.34, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // teddy bear sitting on the counter, clear of the flower vase
  const tx = 502, tBase = 486;
  ctx.fillStyle = '#92400e';
  for (const dx of [-18, 18]) {
    ctx.beginPath(); ctx.ellipse(tx + dx, tBase - 8, 13, 9, dx < 0 ? 0.5 : -0.5, 0, Math.PI * 2);
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(tx + dx * 1.25, tBase - 34, 8, 15, dx < 0 ? 0.7 : -0.7, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(tx, tBase - 26, 20, 24, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath(); ctx.ellipse(tx, tBase - 20, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#92400e';
  for (const dx of [-14, 14]) {
    ctx.beginPath(); ctx.arc(tx + dx, tBase - 74, 8, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath(); ctx.arc(tx + dx, tBase - 74, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#92400e';
  }
  ctx.beginPath(); ctx.arc(tx, tBase - 62, 17, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath(); ctx.ellipse(tx, tBase - 56, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  for (const dx of [-6, 6]) {
    ctx.beginPath(); ctx.arc(tx + dx, tBase - 66, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(tx, tBase - 59, 3.4, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ec4899';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(tx, tBase - 44);
    ctx.lineTo(tx + side * 11, tBase - 50);
    ctx.lineTo(tx + side * 11, tBase - 38);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  }
  // toy train crossing the rug, stopping clear of the stool
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.fillStyle = '#0f766e';
  roundRectPath(ctx, 188, 518, 52, 22, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#db2777';
  roundRectPath(ctx, 222, 500, 20, 40, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(227, 506, 11, 12); ctx.strokeRect(227, 506, 11, 12);
  ctx.fillStyle = '#334155';
  ctx.fillRect(196, 500, 10, 18); ctx.strokeRect(196, 500, 10, 18);
  ctx.fillRect(193, 496, 16, 6); ctx.strokeRect(193, 496, 16, 6);
  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.arc(214, 514, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7c3aed';
  roundRectPath(ctx, 250, 522, 48, 18, 4); ctx.fill(); ctx.stroke();
  for (const [x, color] of [[262, '#ef4444'], [278, '#38bdf8'], [292, '#f59e0b']]) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, 518, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(240, 534); ctx.lineTo(250, 534); ctx.stroke();
  for (const x of [202, 228, 264, 288]) {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(x, 546, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(x, 546, 3.2, 0, Math.PI * 2); ctx.fill();
  }
}

// The Satay Grill gets its own dressing so it reads as a different
// world at thumbnail size, not the bakery recoloured: a warm bamboo
// wall lit by grill-fire glow, in the same bright value family as the
// Bakery's cream and the Toy Shop's lilac, ketupat and chilli strings
// hanging by the sign, red paper lanterns, and a charcoal grill cart
// with skewers over glowing
// coals in front of the counter. Every prop is identical in both
// panels and clear of the level's difference anchors (chimney smoke,
// chalk price, cat, counter skewers, the two twin skewers). No extra
// smoke: the chimney smoke is itself a difference here.
function drawKetupat(ctx, x, y) {
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x, y - 24); ctx.stroke();
  ctx.fillStyle = '#65a30d';
  ctx.beginPath();
  ctx.moveTo(x, y - 24); ctx.lineTo(x + 18, y); ctx.lineTo(x, y + 24); ctx.lineTo(x - 18, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(54,83,20,.8)'; ctx.lineWidth = 2;
  for (const t of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(x - 18 + Math.abs(t) * 18, y + t * 24);
    ctx.lineTo(x + 18 - Math.abs(t) * 18, y + t * 24);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + t * 18, y - 24 + Math.abs(t) * 24);
    ctx.lineTo(x + t * 18, y + 24 - Math.abs(t) * 24);
    ctx.stroke();
  }
  ctx.strokeStyle = '#65a30d'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + 24); ctx.lineTo(x - 5, y + 38);
  ctx.moveTo(x, y + 24); ctx.lineTo(x + 5, y + 38);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

export function drawSatayBackdrop(ctx) {
  // warm bamboo wall: sun-bleached slats in the same bright value
  // family as the other stalls' interiors, deepening toward the
  // counter so the orange skewers and red lanterns still pop
  const grad = ctx.createLinearGradient(0, 196, 0, 506);
  grad.addColorStop(0, '#fbe7bd');
  grad.addColorStop(0.6, '#f3d9a4');
  grad.addColorStop(1, '#e9c78a');
  ctx.fillStyle = grad;
  ctx.fillRect(36, 196, 532, 310);
  for (let i = 0; i < 14; i++) {
    const x = 36 + i * 38;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.20)' : 'rgba(146,64,14,.07)';
    ctx.fillRect(x, 196, 38, 310);
    ctx.strokeStyle = 'rgba(122,82,32,.38)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x, 506); ctx.stroke();
    ctx.strokeStyle = 'rgba(146,64,14,.28)';
    for (const y of [252, 330, 408]) {
      ctx.beginPath(); ctx.moveTo(x + 3, y + (i % 3) * 9); ctx.lineTo(x + 35, y + (i % 3) * 9); ctx.stroke();
    }
  }
  // grill-fire glow washing up the wall behind the shelves
  const glow = ctx.createRadialGradient(302, 470, 40, 302, 470, 380);
  glow.addColorStop(0, 'rgba(255,138,42,.30)');
  glow.addColorStop(0.55, 'rgba(255,110,30,.13)');
  glow.addColorStop(1, 'rgba(255,110,30,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(36, 196, 532, 310);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.strokeRect(36, 196, 532, 310);
  // ketupat hanging either side of the sign board
  drawKetupat(ctx, 150, 252);
  drawKetupat(ctx, 454, 252);
  // chilli-and-garlic strings down both posts
  for (const [x, bottom] of [[58, 332], [546, 266]]) {
    ctx.strokeStyle = 'rgba(20,14,8,.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 202); ctx.lineTo(x, bottom); ctx.stroke();
    for (let y = 218, i = 0; y < bottom; y += 24, i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(x - 5, y - 8);
        ctx.quadraticCurveTo(x + 9, y - 2, x + 3, y + 12);
        ctx.quadraticCurveTo(x - 3, y + 2, x - 5, y - 8);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(x - 6, y - 11, 9, 5);
      } else {
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath(); ctx.ellipse(x, y + 2, 7.5, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.strokeStyle = 'rgba(146,64,14,.6)';
        ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 11); ctx.stroke();
      }
    }
  }
}

export function drawSatayProps(ctx) {
  // red paper lanterns where the other stalls hang plain lamps
  for (const x of [96, 508]) {
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x, 214); ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x - 10, 212, 20, 7);
    ctx.strokeRect(x - 10, 212, 20, 7);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.ellipse(x, 240, 27, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(127,29,29,.75)'; ctx.lineWidth = 2;
    for (const rx of [9, 18]) {
      ctx.beginPath(); ctx.ellipse(x, 240, rx, 22, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.ellipse(x - 9, 232, 6, 9, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x - 10, 260, 20, 7);
    ctx.strokeStyle = INK; ctx.strokeRect(x - 10, 260, 20, 7);
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath(); ctx.moveTo(x + dx, 267); ctx.lineTo(x + dx, 284); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  // the grill cart in front of the counter: charcoal trough, glowing
  // coals, flame tongues and a row of skewers over the fire. It stops
  // short of the cat's corner and sits above the stool and basket.
  const gx0 = 124, gx1 = 420;
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.moveTo(gx0, 496); ctx.lineTo(gx1, 496); ctx.lineTo(gx1 - 14, 524); ctx.lineTo(gx0 + 14, 524);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#44403c';
  ctx.fillRect(gx0 - 4, 490, gx1 - gx0 + 8, 9);
  ctx.strokeRect(gx0 - 4, 490, gx1 - gx0 + 8, 9);
  // firelight halo spilling off the coals onto the counter front
  const fireGlow = ctx.createRadialGradient(272, 492, 20, 272, 492, 210);
  fireGlow.addColorStop(0, 'rgba(255,150,50,.45)');
  fireGlow.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = fireGlow;
  ctx.beginPath(); ctx.ellipse(272, 490, 205, 42, 0, 0, Math.PI * 2); ctx.fill();
  // glowing coals along the trough
  for (let i = 0; i < 16; i++) {
    const x = gx0 + 16 + i * 17.5;
    ctx.fillStyle = i % 3 === 0 ? '#fbbf24' : i % 3 === 1 ? '#f97316' : '#dc2626';
    ctx.beginPath(); ctx.ellipse(x, 493, 9, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // flame tongues licking up between the skewers, kept below the
  // counter row so the missing-skewer difference stays clean
  for (let i = 0; i < 9; i++) {
    const x = gx0 + 30 + i * 32;
    const h = x > 340 ? 13 + (i % 3) * 3 : 21 + (i % 3) * 6;
    ctx.fillStyle = 'rgba(249,115,22,.92)';
    ctx.beginPath();
    ctx.moveTo(x - 8, 492);
    ctx.quadraticCurveTo(x - 7, 492 - h * 0.6, x, 492 - h);
    ctx.quadraticCurveTo(x + 7, 492 - h * 0.6, x + 8, 492);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(x - 4, 492);
    ctx.quadraticCurveTo(x - 3, 492 - h * 0.4, x, 492 - h * 0.62);
    ctx.quadraticCurveTo(x + 3, 492 - h * 0.4, x + 4, 492);
    ctx.closePath(); ctx.fill();
  }
  // skewers laid across the coals, handles toward the customer
  for (let i = 0; i < 7; i++) {
    const x = gx0 + 34 + i * 42;
    ctx.strokeStyle = '#d6a35c'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 16, 478); ctx.lineTo(x + 20, 502); ctx.stroke();
    ctx.lineCap = 'butt';
    for (let j = 0; j < 3; j++) {
      const t = j / 2;
      const mx = x - 12 + t * 20;
      const my = 481 + t * 13;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(0.6);
      ctx.fillStyle = j === 1 ? '#b45309' : '#ea580c';
      ctx.fillRect(-8, -7, 16, 14);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      ctx.strokeRect(-8, -7, 16, 14);
      ctx.restore();
    }
  }
  // one big spoked cart wheel, clear of the basket and the stool
  const wx = 164, wy = 534;
  ctx.fillStyle = '#292524';
  ctx.beginPath(); ctx.arc(wx, wy, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + 0.4;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + Math.cos(a) * 18, wy + Math.sin(a) * 18);
    ctx.stroke();
  }
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath(); ctx.arc(wx, wy, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
}

// Paints a whole panel at the current transform origin.
export function drawStallPanel(ctx, level, mutatedKinds) {
  const mutated = mutatedKinds instanceof Set ? mutatedKinds : new Set(mutatedKinds);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  drawNightSky(ctx, level);
  drawBuildings(ctx, level, mutated);
  drawMoonAndStar(ctx, mutated);
  drawStringLights(ctx, mutated);
  drawBunting(ctx, mutated);
  drawStallBody(ctx, level);
  if (level.id === 4) drawSatayBackdrop(ctx);
  if (level.id === 5) drawToyShopBackdrop(ctx);
  drawShelves(ctx, level, mutated);
  drawTeapot(ctx, level, mutated);
  drawPriceBoard(ctx, level, mutated);
  drawFlowerVase(ctx, level, mutated);
  drawSignBoard(ctx, level, mutated);
  drawAwning(ctx, level, mutated);
  drawGround(ctx, mutated);
  if (level.id === 4) drawSatayProps(ctx);
  if (level.id === 5) drawToyShopProps(ctx);
  drawBasket(ctx, level, mutated);
  drawStool(ctx, mutated);
  drawCat(ctx, level, mutated);
  if (level.darkness > 0.3) {
    const depth = level.id === 12 ? 0.95 : 0.55;
    ctx.fillStyle = `rgba(10,8,46,${(level.darkness - 0.3) * depth})`;
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    const glow = ctx.createRadialGradient(302, 330, 60, 302, 330, 430);
    glow.addColorStop(0, 'rgba(255,190,80,.20)');
    glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  }
  ctx.restore();
}
