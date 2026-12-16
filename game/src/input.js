// input.js — mouse and keyboard, mapped into the 1280 x 800 stage.

export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointerdown', (event) => {
    const point = stagePoint(canvas, event);
    handlers.onPointer(point.x, point.y);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['h', 'p', 'm', 'escape'].includes(key)) {
      event.preventDefault();
      handlers.onKey(key);
    }
  });
}

export function buttonAt(buttons, x, y) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}
