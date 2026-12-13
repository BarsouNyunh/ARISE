import assert from 'node:assert/strict';

function xpForNextLevel(level) {
  return 100 + 35 * Math.max(0, level - 1);
}

function applyXp(level, xp, gained) {
  let nextLevel = level;
  let nextXp = xp + Math.max(0, Math.round(gained));
  let levelUps = 0;
  while (nextXp >= xpForNextLevel(nextLevel)) {
    nextXp -= xpForNextLevel(nextLevel);
    nextLevel += 1;
    levelUps += 1;
  }
  return { level: nextLevel, xp: nextXp, levelUps };
}

assert.equal(xpForNextLevel(1), 100);
assert.equal(xpForNextLevel(2), 135);
const res1 = applyXp(1, 0, 100);
assert.deepEqual(res1, { level: 2, xp: 0, levelUps: 1 });
const res2 = applyXp(1, 50, 200);
assert.deepEqual(res2, { level: 3, xp: 15, levelUps: 2 });
console.log('RPG progression self-check passed');
