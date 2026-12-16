// selftest.mjs — headless checks for level data and scoring rules.
import assert from 'node:assert/strict';
import { LEVELS, totalDifferences } from '../game/src/levels.js';
import { PANEL_W, PANEL_H } from '../game/src/scene.js';
import {
  awardStars, accuracyPercent, pointsForFind, completionBonus, formatClock,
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

console.log(`selftest OK: 12 levels, ${totalDifferences()} differences, scoring sane`);
