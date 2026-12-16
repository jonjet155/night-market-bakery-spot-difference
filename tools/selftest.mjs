// selftest.mjs — headless checks for level data and scoring rules.
import assert from 'node:assert/strict';
import { LEVELS, totalDifferences } from '../game/src/levels.js';
import { PANEL_W, PANEL_H } from '../game/src/scene.js';
import {
  awardStars, accuracyPercent, pointsForFind, completionBonus, formatClock,
  chainBonusSeconds, medalFor, CHAIN_BONUS_SECONDS,
} from '../game/src/score.js';

assert.equal(LEVELS.length, 12, 'campaign has 12 levels');
assert.equal(totalDifferences(), 72, 'campaign hides exactly 72 differences');

const seenNames = new Set();
for (const level of LEVELS) {
  assert.ok(!seenNames.has(level.name), `duplicate level name ${level.name}`);
  seenNames.add(level.name);
  assert.ok(level.differences.length >= 5 && level.differences.length <= 7,
    `level ${level.id} has 5-7 differences`);
  assert.ok(level.seconds >= 150 && level.seconds <= 210,
    `level ${level.id} timer in range`);
  const kinds = new Set();
  for (const diff of level.differences) {
    assert.ok(!kinds.has(diff.kind), `level ${level.id} repeats kind ${diff.kind}`);
    kinds.add(diff.kind);
    assert.ok(diff.x > 0 && diff.x < PANEL_W, `level ${level.id} ${diff.kind} x inside panel`);
    assert.ok(diff.y > 0 && diff.y < PANEL_H, `level ${level.id} ${diff.kind} y inside panel`);
    assert.ok(diff.r >= 26 && diff.r <= 70, `level ${level.id} ${diff.kind} radius fair`);
    assert.ok(diff.label.length > 3, `level ${level.id} ${diff.kind} labelled`);
  }
  // differences must not sit on top of each other
  for (let i = 0; i < level.differences.length; i++) {
    for (let j = i + 1; j < level.differences.length; j++) {
      const a = level.differences[i];
      const b = level.differences[j];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      assert.ok(distance > 56, `level ${level.id} ${a.kind}/${b.kind} too close (${distance})`);
    }
  }
}

assert.deepEqual(LEVELS.map((l) => l.differences.length),
  [7, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 7], 'difference pattern');
assert.equal(awardStars(0, 0), 3);
assert.equal(awardStars(1, 0), 3);
assert.equal(awardStars(2, 1), 2);
assert.equal(awardStars(5, 2), 1);
assert.equal(accuracyPercent(7, 0), 100);
assert.equal(accuracyPercent(3, 1), 75);
assert.equal(pointsForFind(0), 100);
assert.ok(pointsForFind(3) > pointsForFind(0), 'streak pays more');
assert.equal(completionBonus(84), 420);
assert.equal(formatClock(84), '1:24');
assert.equal(formatClock(24), '0:24');

// gold targets: defined per level, well inside the clock, tighter late
for (const level of LEVELS) {
  assert.ok(level.goldSeconds >= 40 && level.goldSeconds <= 75,
    `level ${level.id} gold target in range`);
  assert.ok(level.goldSeconds < level.seconds / 2,
    `level ${level.id} gold target is a real stretch`);
}
assert.ok(LEVELS[10].goldSeconds < LEVELS[4].goldSeconds, 'late gold targets tighten');
assert.equal(medalFor(62, 70), 'Gold');
assert.equal(medalFor(70, 70), 'Gold');
assert.equal(medalFor(90, 70), 'Silver');
assert.equal(medalFor(150, 70), 'Bronze');

// chain pays +2s from the second find in a row, nothing before
assert.equal(CHAIN_BONUS_SECONDS, 2);
assert.equal(chainBonusSeconds(0), 0);
assert.equal(chainBonusSeconds(1), 0);
assert.equal(chainBonusSeconds(2), 2);
assert.equal(chainBonusSeconds(5), 2);

// Twin Hunt: levels 4 and 8 only, exactly two twin differences each
for (const level of LEVELS) {
  const twins = level.differences.filter((diff) => diff.kind.startsWith('twin'));
  if (level.id === 4 || level.id === 8) {
    assert.equal(level.mode, 'twin-hunt', `level ${level.id} is Twin Hunt`);
    assert.equal(level.tag, 'TWIN HUNT');
    assert.equal(twins.length, 2, `level ${level.id} hides two odd twins`);
  } else {
    assert.equal(twins.length, 0, `level ${level.id} has no twin differences`);
  }
}
assert.equal(LEVELS[11].tag, 'FINALE · 7 TO FIND');
assert.equal(LEVELS[11].differences.length, 7, 'finale hides seven');

console.log(`selftest OK: 12 levels, ${totalDifferences()} differences, scoring sane`);
