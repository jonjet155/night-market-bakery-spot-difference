// score.js — points, penalties and the one-to-three star verdict.

export const POINTS_PER_FIND = 100;
export const WRONG_CLICK_PENALTY = 25;
export const WRONG_CLICK_SECONDS = 5;
export const HINT_PENALTY = 50;
export const TIME_BONUS_PER_SECOND = 5;
// Chain: finds in a row (no wrong click, no hint between them) pay
// +2 seconds from the second find of the run onwards.
export const CHAIN_BONUS_SECONDS = 2;

export function chainBonusSeconds(chain) {
  return chain >= 2 ? CHAIN_BONUS_SECONDS : 0;
}

// Medal from finishing time against the level's gold target:
// at or under gold is Gold, within 1.6x gold is Silver, any other
// finish is Bronze.
export function medalFor(timeUsed, goldSeconds) {
  if (timeUsed <= goldSeconds) return 'Gold';
  if (timeUsed <= goldSeconds * 1.6) return 'Silver';
  return 'Bronze';
}

export function pointsForFind(streak) {
  return POINTS_PER_FIND + Math.min(streak, 6) * 10;
}

export function applyPenalty(score, penalty) {
  return Math.max(0, score - penalty);
}

export function completionBonus(secondsLeft) {
  return Math.max(0, Math.floor(secondsLeft)) * TIME_BONUS_PER_SECOND;
}

export function awardStars(mistakes, hintsUsed) {
  if (mistakes <= 1 && hintsUsed === 0) return 3;
  if (mistakes <= 3 && hintsUsed <= 1) return 2;
  return 1;
}

export function accuracyPercent(found, mistakes) {
  const clicks = found + mistakes;
  if (clicks === 0) return 100;
  return Math.round((found / clicks) * 100);
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
