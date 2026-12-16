// shots.js — deterministic staging for the four screenshots (?shot=...).
// Each shot freezes the clock and effects so the render is reproducible.

export function requestedShot() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

export function applyShotStaging(state, shot, startLevel) {
  if (!shot) return false;
  state.frozen = true;
  state.now = 4200;
  if (shot === 'cover') {
    // Cover clarity layout: panels zoomed to fill the frame, slim
    // header/footer, oversized found rings (render.js cover branch).
    state.coverLayout = true;
    startLevel(1);
    state.found = new Set([0, 1, 2]);
    state.timeLeft = 84;
    state.score = 360;
    state.mistakes = 0;
    state.hintsLeft = 3;
  } else if (shot === 'campaign') {
    state.screen = 'campaign';
    state.progress = {
      unlocked: 6,
      stars: { 1: 3, 2: 3, 3: 2, 4: 3, 5: 2 },
      bestScore: {},
    };
  } else if (shot === 'hard') {
    // Toy Shop, not a second bakery: the contact sheet already shows
    // the Bakery on the cover, so this shot sells scene variety —
    // violet awning, toy balls, balloons, teddy, toy train.
    startLevel(5);
    state.found = new Set([2, 4, 5]);
    state.timeLeft = 24;
    state.score = 610;
    state.mistakes = 2;
    state.chain = 3;
    state.bestChain = 3;
    state.hintsLeft = 2;
    state.hintIndex = 1;
    state.hintUntil = state.now + 60000;
  } else if (shot === 'result') {
    // Satay Grill, not a second bakery: the cover already shows the
    // Bakery and the hard shot the Toy Shop, so the result sells a
    // fourth world — warm bamboo wall, red lanterns, grill fire.
    startLevel(4);
    state.found = new Set(state.level.differences.map((_, i) => i));
    state.mistakes = 0;
    state.score = 1180;
    state.chain = 6;
    state.bestChain = 6;
    state.screen = 'result';
    state.result = {
      won: true, stars: 3, score: 1180, accuracy: 100, timeUsed: 48,
      bestChain: 6, medal: 'Gold',
    };
  } else {
    return false;
  }
  return true;
}
