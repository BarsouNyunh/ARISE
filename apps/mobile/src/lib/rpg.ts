import type { BuildType, ExerciseItem, HunterProfile, RankItem, RewardItem } from '../types';

const BUILD_PRIORITY: Record<BuildType, Array<ExerciseItem['stat']>> = {
  tank: ['STR', 'VIT', 'END', 'AGI'],
  warrior: ['STR', 'AGI', 'VIT', 'END'],
  assassin: ['AGI', 'END', 'STR', 'VIT'],
  endurance: ['END', 'VIT', 'AGI', 'STR'],
};

export function xpForNextLevel(level: number): number {
  return 100 + 35 * Math.max(0, level - 1);
}

export function applyXp(level: number, xp: number, gained: number) {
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

export function isStasisActive(hunter: HunterProfile): boolean {
  if (!hunter.stasisUntil) return false;
  return new Date(hunter.stasisUntil).getTime() > Date.now();
}

export function filterSafeExercises(exercises: ExerciseItem[], hunter: HunterProfile): ExerciseItem[] {
  const allowedEquip =
    hunter.equipment === 'gym'
      ? ['bodyweight', 'dumbbells', 'gym']
      : hunter.equipment === 'dumbbells'
      ? ['bodyweight', 'dumbbells']
      : ['bodyweight'];

  const order = BUILD_PRIORITY[hunter.buildType || 'warrior'];

  return exercises
    .filter((ex) => {
      if (!ex.active) return false;
      if (!allowedEquip.includes(ex.equipment)) return false;
      if (hunter.injuredZones.includes(ex.bodyZone)) return false;
      return true;
    })
    .sort((a, b) => {
      // Prefer equipment matching current location first (e.g. gym exercises when in gym)
      const equipScore = (e: ExerciseItem) => (e.equipment === hunter.equipment ? 0 : 1);
      const eqDiff = equipScore(a) - equipScore(b);
      if (eqDiff !== 0) return eqDiff;
      return order.indexOf(a.stat) - order.indexOf(b.stat);
    });
}

export function generateDailyTasks(exercises: ExerciseItem[], hunter: HunterProfile) {
  if (isStasisActive(hunter)) {
    const mob = exercises.find((e) => e.bodyZone === 'mobility') || exercises[0];
    return mob
      ? [{ exerciseKey: mob.key, target: mob.baseReps, progress: 0, unit: mob.unit, xp: 30, stat: mob.stat }]
      : [];
  }

  const safe = filterSafeExercises(exercises, hunter).filter((e) => e.bodyZone !== 'mobility');
  const pool = safe.length >= 3 ? safe : exercises.slice(0, 3);
  const scale = 1 + Math.min(1.5, (hunter.level - 1) * 0.04);

  return pool.slice(0, 3).map((ex) => ({
    exerciseKey: ex.key,
    target: Math.max(5, Math.round(ex.baseReps * scale)),
    progress: 0,
    unit: ex.unit,
    xp: ex.xpPerSet * 2,
    stat: ex.stat,
  }));
}

export function getNextRank(hunter: HunterProfile, ranks: RankItem[]): RankItem | null {
  const sorted = [...ranks].sort((a, b) => a.order - b.order);
  const currentIdx = sorted.findIndex((r) => r.code === hunter.rankCode);
  if (currentIdx === -1 || currentIdx >= sorted.length - 1) return null;
  const next = sorted[currentIdx + 1];
  return hunter.level >= next.minLevel ? next : null;
}

export function pickWeightedReward(rewards: RewardItem[]): RewardItem | null {
  if (rewards.length === 0) return null;
  const total = rewards.reduce((acc, r) => acc + Math.max(1, r.weight), 0);
  let roll = Math.random() * total;
  for (const r of rewards) {
    roll -= Math.max(1, r.weight);
    if (roll <= 0) return r;
  }
  return rewards[0];
}
