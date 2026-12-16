// main.js — state machine and game loop for Night Market Bakery.
import { levelById } from './levels.js';
import { PANEL_W, PANEL_H } from './scene.js';
import {
  drawPlayScreen, drawCampaignScreen, drawResultScreen, drawPauseOverlay,
  PANEL_LEFT, PANEL_RIGHT,
} from './render.js';
import { attachInput, buttonAt } from './input.js';
import { createSoundBox } from './audio.js';
import { loadProgress, recordLevelResult } from './storage.js';
import {
  pointsForFind, applyPenalty, completionBonus, awardStars, accuracyPercent,
  chainBonusSeconds, medalFor,
  WRONG_CLICK_PENALTY, WRONG_CLICK_SECONDS, HINT_PENALTY,
} from './score.js';
import { requestedShot, applyShotStaging } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const sound = createSoundBox();

const state = {
  screen: 'campaign',
  progress: loadProgress(),
  level: levelById(1),
  found: new Set(),
  score: 0,
  mistakes: 0,
  streak: 0,
  chain: 0,
  bestChain: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 180,
  hintIndex: null,
  hintUntil: 0,
  shakeUntil: 0,
  wrongMarks: [],
  particles: [],
  buttons: [],
  paused: false,
  muted: false,
  result: null,
  now: 0,
  frozen: false,
};

export function startLevel(levelId) {
  state.level = levelById(levelId);
  state.screen = 'play';
  state.found = new Set();
  state.score = 0;
  state.mistakes = 0;
  state.streak = 0;
  state.chain = 0;
  state.bestChain = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.timeLeft = state.level.seconds;
  state.hintIndex = null;
  state.hintUntil = 0;
  state.wrongMarks = [];
  state.particles = [];
  state.paused = false;
  state.result = null;
}

export function findDifferenceAt(panelX, panelY) {
  let best = -1;
  let bestDistance = Infinity;
  state.level.differences.forEach((diff, index) => {
    if (state.found.has(index)) return;
    const distance = Math.hypot(panelX - diff.x, panelY - diff.y);
    if (distance <= diff.r && distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}

function burstParticles(panelOrigin, diff) {
  const colors = ['#facc15', '#4ade80', '#f472b6', '#38bdf8', '#ffffff'];
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    state.particles.push({
      x: panelOrigin.x + diff.x,
      y: panelOrigin.y + diff.y,
      vx: Math.cos(angle) * (0.5 + (i % 4) * 0.22),
      vy: Math.sin(angle) * (0.5 + (i % 3) * 0.22) - 0.35,
      color: colors[i % colors.length],
      at: state.now,
    });
  }
}

function finishLevel(won) {
  // chain bonuses add time back, so clamp: a fast finish never goes negative
  const timeUsed = Math.max(0, state.level.seconds - Math.max(0, state.timeLeft));
  if (won) {
    state.score += completionBonus(state.timeLeft);
    const stars = awardStars(state.mistakes, state.hintsUsed);
    recordLevelResult(state.progress, state.level.id, stars, state.score);
    state.result = {
      won: true, stars, score: state.score,
      accuracy: accuracyPercent(state.found.size, state.mistakes), timeUsed,
      bestChain: state.bestChain,
      medal: medalFor(timeUsed, state.level.goldSeconds),
    };
    sound.playWin();
  } else {
    state.result = {
      won: false, stars: 0, score: state.score,
      accuracy: accuracyPercent(state.found.size, state.mistakes), timeUsed,
      bestChain: state.bestChain, medal: null,
    };
    sound.playWrong();
  }
  state.screen = 'result';
  state.paused = false;
}

function registerFind(index, panelOrigin) {
  const diff = state.level.differences[index];
  state.found.add(index);
  state.score += pointsForFind(state.streak);
  state.streak += 1;
  state.chain += 1;
  state.bestChain = Math.max(state.bestChain, state.chain);
  state.timeLeft += chainBonusSeconds(state.chain);
  if (state.hintIndex === index) state.hintUntil = 0;
  burstParticles(panelOrigin, diff);
  sound.playFind(state.streak);
  if (state.found.size === state.level.differences.length) finishLevel(true);
}

function registerMistake(x, y) {
  state.mistakes += 1;
  state.streak = 0;
  state.chain = 0;
  state.score = applyPenalty(state.score, WRONG_CLICK_PENALTY);
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_CLICK_SECONDS);
  state.shakeUntil = state.now + 380;
  state.wrongMarks.push({ x, y, at: state.now });
  sound.playWrong();
  if (state.timeLeft <= 0) finishLevel(false);
}

export function useHint() {
  if (state.screen !== 'play' || state.paused || state.hintsLeft <= 0) return;
  const remaining = state.level.differences
    .map((_, index) => index)
    .filter((index) => !state.found.has(index));
  if (remaining.length === 0) return;
  state.hintIndex = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintUntil = state.now + 2600;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.chain = 0;
  state.score = applyPenalty(state.score, HINT_PENALTY);
  sound.playHint();
}

function handleAction(action) {
  sound.playClick();
  if (action.startsWith('level:')) startLevel(Number(action.slice(6)));
  else if (action === 'hint') useHint();
  else if (action === 'pause') state.paused = true;
  else if (action === 'resume') state.paused = false;
  else if (action === 'map') { state.screen = 'campaign'; state.paused = false; }
  else if (action === 'restart') startLevel(state.level.id);
  else if (action === 'next') startLevel(Math.min(12, state.level.id + 1));
  else if (action === 'mute') state.muted = sound.toggleMute();
}

function panelClick(x, y) {
  for (const origin of [PANEL_LEFT, PANEL_RIGHT]) {
    const panelX = x - origin.x;
    const panelY = y - origin.y;
    if (panelX >= 0 && panelX <= PANEL_W && panelY >= 0 && panelY <= PANEL_H) {
      const index = findDifferenceAt(panelX, panelY);
      if (index >= 0) registerFind(index, origin);
      else registerMistake(x, y);
      return true;
    }
  }
  return false;
}

attachInput(canvas, {
  onPointer(x, y) {
    const button = buttonAt(state.buttons, x, y);
    if (button) {
      handleAction(button.action);
      return;
    }
    if (state.screen === 'play' && !state.paused) panelClick(x, y);
  },
  onKey(key) {
    if (key === 'h') useHint();
    else if (key === 'p' && state.screen === 'play') state.paused = !state.paused;
    else if (key === 'm') { state.screen = 'campaign'; state.paused = false; }
    else if (key === 'escape') state.paused = false;
  },
});

applyShotStaging(state, requestedShot(), startLevel);

let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.1, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  if (!state.frozen) {
    state.now = timestamp;
    if (state.screen === 'play' && !state.paused) {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        finishLevel(false);
      }
    }
    state.wrongMarks = state.wrongMarks.filter((mark) => state.now - mark.at < 800);
    state.particles = state.particles.filter((p) => state.now - p.at < 900);
  }
  state.buttons = [];
  if (state.screen === 'campaign') drawCampaignScreen(ctx, state);
  else if (state.screen === 'result') drawResultScreen(ctx, state);
  else drawPlayScreen(ctx, state);
  if (state.paused && state.screen === 'play') drawPauseOverlay(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
