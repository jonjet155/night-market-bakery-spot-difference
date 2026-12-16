// goods.js — little vector goods for every stall shelf.
// Each painter draws one item centred at x, standing on baseY.

const INK = '#3b2314';

function outline(ctx, width = 2.5) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function drawBread(ctx, x, baseY, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, baseY - s * 0.32, s * 0.52, s * 0.34, 0, Math.PI, 0);
  ctx.lineTo(x + s * 0.52, baseY);
  ctx.lineTo(x - s * 0.52, baseY);
  ctx.closePath();
  ctx.fill(); outline(ctx);
  ctx.strokeStyle = 'rgba(255,244,214,.9)';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * s * 0.26 - 5, baseY - s * 0.52);
    ctx.lineTo(x + i * s * 0.26 + 5, baseY - s * 0.34);
    ctx.stroke();
  }
}

export function drawCoffeeCup(ctx, x, baseY, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.4, baseY - s * 0.62);
  ctx.lineTo(x + s * 0.4, baseY - s * 0.62);
  ctx.lineTo(x + s * 0.3, baseY - s * 0.08);
  ctx.lineTo(x - s * 0.3, baseY - s * 0.08);
  ctx.closePath(); ctx.fill(); outline(ctx);
  ctx.beginPath();
  ctx.arc(x + s * 0.48, baseY - s * 0.36, s * 0.17, -1.2, 1.2);
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#5b3418';
  ctx.beginPath();
  ctx.ellipse(x, baseY - s * 0.62, s * 0.4, s * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,40,.55)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 6, baseY - s * 0.78);
  ctx.quadraticCurveTo(x - 12, baseY - s * 0.95, x - 4, baseY - s * 1.08);
  ctx.stroke();
}

export function drawFruit(ctx, x, baseY, s, color) {
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.55, baseY - s * 0.3);
  ctx.lineTo(x + s * 0.55, baseY - s * 0.3);
  ctx.lineTo(x + s * 0.42, baseY);
  ctx.lineTo(x - s * 0.42, baseY);
  ctx.closePath(); ctx.fill(); outline(ctx);
  const spots = [[-0.3, -0.42], [0, -0.55], [0.3, -0.42], [-0.15, -0.3], [0.16, -0.3]];
  for (const [dx, dy] of spots) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + dx * s, baseY + dy * s, s * 0.19, 0, Math.PI * 2);
    ctx.fill(); outline(ctx, 2);
    ctx.fillStyle = 'rgba(255,255,255,.65)';
    ctx.beginPath();
    ctx.arc(x + dx * s - 4, baseY + dy * s - 5, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.ellipse(x + 8, baseY - s * 0.78, 9, 4.5, -0.5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSatay(ctx, x, baseY, s, color) {
  ctx.fillStyle = '#334155';
  ctx.fillRect(x - s * 0.55, baseY - s * 0.22, s * 1.1, s * 0.22);
  outline(ctx);
  for (let i = -1; i <= 1; i++) {
    const sx = x + i * s * 0.3;
    ctx.strokeStyle = '#d6a35c'; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(sx - 8, baseY - s * 0.2);
    ctx.lineTo(sx + 10, baseY - s * 1.02);
    ctx.stroke();
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = j === 1 ? '#f59e0b' : color;
      ctx.save();
      ctx.translate(sx + 2 + j * 3, baseY - s * (0.45 + j * 0.22));
      ctx.rotate(0.35);
      ctx.fillRect(-9, -8, 18, 16);
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.strokeRect(-9, -8, 18, 16);
      ctx.restore();
    }
  }
}

export function drawToy(ctx, x, baseY, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, baseY - s * 0.42, s * 0.42, 0, Math.PI * 2);
  ctx.fill(); outline(ctx);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, baseY - s * 0.42, s * 0.42, -0.7, 0.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, baseY - s * 0.42, s * 0.42, Math.PI - 0.7, Math.PI + 0.7);
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(x, baseY - s * 0.42, s * 0.15, 0, Math.PI * 2);
  ctx.fill(); outline(ctx, 2);
}

export function drawFlowerPot(ctx, x, baseY, s, color) {
  ctx.fillStyle = '#c2410c';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.34, baseY - s * 0.42);
  ctx.lineTo(x + s * 0.34, baseY - s * 0.42);
  ctx.lineTo(x + s * 0.26, baseY);
  ctx.lineTo(x - s * 0.26, baseY);
  ctx.closePath(); ctx.fill(); outline(ctx);
  ctx.strokeStyle = '#15803d'; ctx.lineWidth = 4;
  for (const dx of [-0.22, 0, 0.22]) {
    ctx.beginPath();
    ctx.moveTo(x, baseY - s * 0.42);
    ctx.quadraticCurveTo(x + dx * s, baseY - s * 0.7, x + dx * s * 1.3, baseY - s * 0.86);
    ctx.stroke();
    drawBlossom(ctx, x + dx * s * 1.3, baseY - s * 0.9, s * 0.17, color);
  }
}

export function drawBlossom(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
}

export function drawNoodleBowl(ctx, x, baseY, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, baseY - s * 0.5, s * 0.52, 0.15, Math.PI - 0.15);
  ctx.closePath(); ctx.fill(); outline(ctx);
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.ellipse(x, baseY - s * 0.52, s * 0.5, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fill(); outline(ctx, 2);
  ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3;
  for (const dx of [-16, -5, 7]) {
    ctx.beginPath();
    ctx.arc(x + dx, baseY - s * 0.55, 7, Math.PI, 0);
    ctx.stroke();
  }
  ctx.strokeStyle = '#92400e'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 12, baseY - s * 0.6);
  ctx.lineTo(x + 34, baseY - s * 1.05);
  ctx.moveTo(x + 22, baseY - s * 0.58);
  ctx.lineTo(x + 44, baseY - s * 0.98);
  ctx.stroke();
  ctx.fillStyle = '#22c55e';
  ctx.beginPath(); ctx.arc(x - 14, baseY - s * 0.58, 6, 0, Math.PI * 2); ctx.fill();
}

export function drawCandyJar(ctx, x, baseY, s, color) {
  ctx.fillStyle = 'rgba(224,242,254,.85)';
  ctx.beginPath();
  ctx.roundRect(x - s * 0.38, baseY - s * 0.85, s * 0.76, s * 0.85, 10);
  ctx.fill(); outline(ctx);
  const candies = [[-0.18, -0.2], [0.05, -0.18], [0.2, -0.32], [-0.08, -0.4], [0.14, -0.55], [-0.18, -0.58], [0, -0.7]];
  candies.forEach(([dx, dy], i) => {
    ctx.fillStyle = i % 2 ? '#facc15' : color;
    ctx.beginPath();
    ctx.arc(x + dx * s, baseY + dy * s, s * 0.13, 0, Math.PI * 2);
    ctx.fill(); outline(ctx, 1.8);
  });
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(x - s * 0.42, baseY - s * 0.98, s * 0.84, s * 0.15);
  outline(ctx, 2);
}

export function drawBookStack(ctx, x, baseY, s, color) {
  const rows = [[0.95, color], [0.8, '#f59e0b'], [0.66, '#0f766e']];
  rows.forEach(([w, c], i) => {
    const y = baseY - (i + 1) * s * 0.24;
    ctx.fillStyle = c;
    ctx.fillRect(x - s * w * 0.5, y, s * w, s * 0.22);
    outline(ctx, 2);
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(x - s * w * 0.5 + 5, y + 3, 7, s * 0.22 - 6);
  });
}

export function drawIceCream(ctx, x, baseY, s, color) {
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.34, baseY - s * 0.55);
  ctx.lineTo(x + s * 0.34, baseY - s * 0.55);
  ctx.lineTo(x, baseY);
  ctx.closePath(); ctx.fill(); outline(ctx);
  ctx.strokeStyle = 'rgba(120,53,15,.6)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 12, baseY - s * 0.42); ctx.lineTo(x + 4, baseY - s * 0.12);
  ctx.moveTo(x + 12, baseY - s * 0.42); ctx.lineTo(x - 4, baseY - s * 0.12);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, baseY - s * 0.72, s * 0.38, 0, Math.PI * 2); ctx.fill(); outline(ctx);
  ctx.fillStyle = '#e11d48';
  ctx.beginPath(); ctx.arc(x + 6, baseY - s * 1.08, 7, 0, Math.PI * 2); ctx.fill(); outline(ctx, 2);
}

export function drawSpiceSack(ctx, x, baseY, s, color) {
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.42, baseY);
  ctx.quadraticCurveTo(x - s * 0.5, baseY - s * 0.55, x - s * 0.34, baseY - s * 0.62);
  ctx.lineTo(x + s * 0.34, baseY - s * 0.62);
  ctx.quadraticCurveTo(x + s * 0.5, baseY - s * 0.55, x + s * 0.42, baseY);
  ctx.closePath(); ctx.fill(); outline(ctx);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, baseY - s * 0.64, s * 0.36, s * 0.16, 0, Math.PI, 0);
  ctx.closePath(); ctx.fill(); outline(ctx, 2);
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.font = `bold ${Math.round(s * 0.3)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('~', x, baseY - s * 0.18);
}

const PAINTERS = {
  bread: drawBread, coffee: drawCoffeeCup, fruit: drawFruit, satay: drawSatay,
  toy: drawToy, flower: drawFlowerPot, noodle: drawNoodleBowl,
  candy: drawCandyJar, book: drawBookStack, icecream: drawIceCream,
  spice: drawSpiceSack,
};

export const GOODS_COLORS = [
  '#e8a04c', '#ef4444', '#f59e0b', '#22c55e', '#38bdf8', '#f472b6', '#a78bfa',
];

export function drawGoodsItem(ctx, goods, x, baseY, size, color) {
  const paint = PAINTERS[goods] || drawBread;
  paint(ctx, x, baseY, size, color);
}

export function drawSignIcon(ctx, goods, x, y, size, color) {
  drawGoodsItem(ctx, goods, x, y + size * 0.55, size, color);
}
