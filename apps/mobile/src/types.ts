export type Lang = 'fr' | 'ko' | 'mn';
export type Equipment = 'bodyweight' | 'dumbbells' | 'gym';
export type Goal = 'strength' | 'fat_loss' | 'endurance';
export type BuildType = 'warrior' | 'assassin' | 'tank' | 'endurance';
export type BodyZone = 'upper' | 'lower' | 'core' | 'cardio' | 'mobility';
export type StatKey = 'str' | 'agi' | 'vit' | 'end';

export interface HunterProfile {
  id: string;
  onboarded: boolean;
  email: string | null;
  lang: Lang;
  name: string;
  level: number;
  xp: number;
  rankCode: string;
  streak: number;
  lastQuestDate: string | null;
  stasisUntil: string | null;
  injuredZones: BodyZone[];
  stats: {
    str: number;
    agi: number;
    vit: number;
    end: number;
    freePoints: number;
  };
  buildType: BuildType;
  equipment: Equipment;
  goal: Goal;
  daysPerWeek: number;
  elixirs: number;
  manaBoost: boolean;
  titles: string[];
  activeTitle: string | null;
  dailyDate: string;
  dailyTasks: Array<{
    exerciseKey: string;
    target: number;
    progress: number;
    unit: 'reps' | 'sec';
    xp: number;
    stat: 'STR' | 'AGI' | 'VIT' | 'END';
  }>;
  dailyClaimed: boolean;
  penaltyActive: boolean;
}

export interface WorkoutLogItem {
  exerciseKey: string;
  sets: number;
  reps: number;
  weightKg: number;
  xpEarned: number;
  isPr: boolean;
  createdAt: string;
}

export interface ExerciseItem {
  key: string;
  name: { fr: string; ko: string; mn: string };
  equipment: Equipment;
  bodyZone: BodyZone;
  stat: 'STR' | 'AGI' | 'VIT' | 'END';
  baseReps: number;
  unit: 'reps' | 'sec';
  xpPerSet: number;
  active: boolean;
}

export interface RankItem {
  code: string;
  order: number;
  minLevel: number;
  colorHex: string;
  title: { fr: string; ko: string; mn: string };
  trialStandard: { fr: string; ko: string; mn: string };
  trialUpper: { fr: string; ko: string; mn: string };
  trialLower: { fr: string; ko: string; mn: string };
  bonusStatPoints: number;
}

export interface RewardItem {
  key: string;
  type: 'elixir' | 'mana_boost' | 'title';
  rarity: 'common' | 'rare' | 'monarch';
  name: { fr: string; ko: string; mn: string };
  weight: number;
}

export interface CmsBundle {
  exercises: ExerciseItem[];
  ranks: RankItem[];
  rewards: RewardItem[];
  config: Record<string, { value: string; active: boolean; msg: { fr: string; ko: string; mn: string } }>;
  syncedAt: string;
}
