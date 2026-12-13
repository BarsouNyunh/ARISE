import type { CmsBundle } from '../types';

export const FALLBACK_CMS: CmsBundle = {
  exercises: [
    { key: 'pushups', name: { fr: 'Pompes', ko: '푸시업', mn: 'Суниалт' }, equipment: 'bodyweight', bodyZone: 'upper', stat: 'STR', baseReps: 12, unit: 'reps', xpPerSet: 25, active: true },
    { key: 'squats', name: { fr: 'Squats au poids du corps', ko: '맨몸 스쿼트', mn: 'Биеийн жингийн суулт' }, equipment: 'bodyweight', bodyZone: 'lower', stat: 'STR', baseReps: 15, unit: 'reps', xpPerSet: 25, active: true },
    { key: 'plank', name: { fr: 'Gainage planche', ko: '플랭크', mn: 'Планк барих' }, equipment: 'bodyweight', bodyZone: 'core', stat: 'VIT', baseReps: 45, unit: 'sec', xpPerSet: 25, active: true },
    { key: 'burpees', name: { fr: 'Burpees', ko: '버피 테스트', mn: 'Берпи' }, equipment: 'bodyweight', bodyZone: 'cardio', stat: 'END', baseReps: 10, unit: 'reps', xpPerSet: 35, active: true },
    { key: 'mobility_flow', name: { fr: 'Mobilité douce', ko: '가벼운 스트레칭', mn: 'Зөөлөн сунгалт' }, equipment: 'bodyweight', bodyZone: 'mobility', stat: 'VIT', baseReps: 180, unit: 'sec', xpPerSet: 20, active: true },
  ],
  ranks: [
    { code: 'E', order: 1, minLevel: 1, colorHex: '#94A3B8', title: { fr: 'Chasseur Éveillé', ko: '각성한 헌터', mn: 'Сэрсэн Анчин' }, trialStandard: { fr: '15 Pompes + 20 Squats + 45s Gainage', ko: '푸시업 15 + 스쿼트 20 + 플랭크 45초', mn: '15 суниалт + 20 суулт + 45с планк' }, trialUpper: { fr: '15 Pompes + 45s Gainage', ko: '푸시업 15 + 플랭크 45초', mn: '15 суниалт + 45с планк' }, trialLower: { fr: '20 Squats + 2 min Marche', ko: '스쿼트 20 + 걷기 2분', mn: '20 суулт + 2 мин алхалт' }, bonusStatPoints: 3 },
    { code: 'D', order: 2, minLevel: 10, colorHex: '#10B981', title: { fr: 'Survivant du Donjon', ko: '던전 생존자', mn: 'Гяндангийн Амьд Үлдэгч' }, trialStandard: { fr: '30 Pompes + 40 Squats + 60s Gainage', ko: '푸시업 30 + 스쿼트 40 + 플랭크 60초', mn: '30 суниалт + 40 суулт + 60с планк' }, trialUpper: { fr: '35 Pompes + 20 Dips + 60s Gainage', ko: '푸시업 35 + 딥스 20 + 플랭크 60초', mn: '35 суниалт + 20 дипс + 60с планк' }, trialLower: { fr: '45 Squats + 30 Fentes + 5 min Cardio', ko: '스쿼트 45 + 런지 30 + 유산소 5분', mn: '45 суулт + 30 ланж + 5 мин кардио' }, bonusStatPoints: 5 },
  ],
  rewards: [
    { key: 'elixir_rest', type: 'elixir', rarity: 'rare', name: { fr: 'Élixir de Repos', ko: '휴식 엘릭서', mn: 'Амралтын Эликсир' }, weight: 40 },
    { key: 'mana_overload', type: 'mana_boost', rarity: 'rare', name: { fr: 'Surcharge de Mana (XP x1.5)', ko: '마나 과부하 (XP x1.5)', mn: 'Мана Хүчдэл (XP x1.5)' }, weight: 40 },
    { key: 'title_iron_wolf', type: 'title', rarity: 'common', name: { fr: "Titre : Loup d'Acier", ko: '칭호: 강철 늑대', mn: 'Цол: Төмөр Чоно' }, weight: 20 },
  ],
  config: {},
  syncedAt: new Date().toISOString(),
};
