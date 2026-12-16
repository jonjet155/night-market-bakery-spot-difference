// storage.js — campaign progress kept in localStorage.
const KEY = 'night-market-bakery-progress-v1';

export function emptyProgress() {
  return { unlocked: 1, stars: {}, bestScore: {} };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw);
    return {
      unlocked: Math.max(1, Math.min(12, parsed.unlocked || 1)),
      stars: parsed.stars || {},
      bestScore: parsed.bestScore || {},
    };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Private browsing may refuse storage; the game still plays.
  }
}

export function recordLevelResult(progress, levelId, stars, score) {
  const previousStars = progress.stars[levelId] || 0;
  progress.stars[levelId] = Math.max(previousStars, stars);
  progress.bestScore[levelId] = Math.max(progress.bestScore[levelId] || 0, score);
  progress.unlocked = Math.max(progress.unlocked, Math.min(12, levelId + 1));
  saveProgress(progress);
  return progress;
}

export function totalStars(progress) {
  return Object.values(progress.stars).reduce((sum, n) => sum + n, 0);
}
