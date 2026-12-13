export function xpForNextLevel(level: number): number {
  return 100 + 35 * Math.max(0, level - 1);
}

export function applyXpGain(currentLevel: number, currentXp: number, gainedXp: number) {
  let level = currentLevel;
  let xp = currentXp + Math.max(0, Math.round(gainedXp));
  let leveledUp = false;

  while (xp >= xpForNextLevel(level)) {
    xp -= xpForNextLevel(level);
    level += 1;
    leveledUp = true;
  }

  return { level, xp, leveledUp };
}
