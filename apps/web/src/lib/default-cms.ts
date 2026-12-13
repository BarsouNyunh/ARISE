export interface ExerciseItem {
  key: string;
  name: { fr: string; ko: string; mn: string };
  equipment: 'bodyweight' | 'dumbbells' | 'gym';
  bodyZone: 'upper' | 'lower' | 'core' | 'cardio' | 'mobility';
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

export const DEFAULT_CMS: CmsBundle = {
  exercises: [
    { key: 'pushups', name: { fr: 'Pompes', ko: '푸시업', mn: 'Суниалт' }, equipment: 'bodyweight', bodyZone: 'upper', stat: 'STR', baseReps: 12, unit: 'reps', xpPerSet: 25, active: true },
    { key: 'squats', name: { fr: 'Squats au poids du corps', ko: '맨몸 스쿼트', mn: 'Биеийн жингийн суулт' }, equipment: 'bodyweight', bodyZone: 'lower', stat: 'STR', baseReps: 15, unit: 'reps', xpPerSet: 25, active: true },
    { key: 'lunges', name: { fr: 'Fentes alternées', ko: '런지', mn: 'Хөл тавилт (Ланж)' }, equipment: 'bodyweight', bodyZone: 'lower', stat: 'AGI', baseReps: 12, unit: 'reps', xpPerSet: 25, active: true },
    { key: 'plank', name: { fr: 'Gainage planche', ko: '플랭크', mn: 'Планк барих' }, equipment: 'bodyweight', bodyZone: 'core', stat: 'VIT', baseReps: 45, unit: 'sec', xpPerSet: 25, active: true },
    { key: 'burpees', name: { fr: 'Burpees', ko: '버피 테스트', mn: 'Берпи' }, equipment: 'bodyweight', bodyZone: 'cardio', stat: 'END', baseReps: 10, unit: 'reps', xpPerSet: 35, active: true },
    { key: 'mobility_flow', name: { fr: 'Mobilité douce & Étirements', ko: '가벼운 스트레칭 & 가동성', mn: 'Зөөлөн сунгалт & хөдөлгөөн' }, equipment: 'bodyweight', bodyZone: 'mobility', stat: 'VIT', baseReps: 180, unit: 'sec', xpPerSet: 20, active: true },
  ],
  ranks: [
    { code: 'E', order: 1, minLevel: 1, colorHex: '#94A3B8', title: { fr: 'Chasseur Éveillé', ko: '각성한 헌터', mn: 'Сэрсэн Анчин' }, trialStandard: { fr: '15 Pompes + 20 Squats + 45s Gainage', ko: '푸시업 15회 + 스쿼트 20회 + 플랭크 45초', mn: '15 суниалт + 20 суулт + 45с планк' }, trialUpper: { fr: '15 Pompes + 45s Gainage coudes', ko: '푸시업 15회 + 플랭크 45초', mn: '15 суниалт + 45с тохойн планк' }, trialLower: { fr: '20 Squats + 2 min Marche rapide', ko: '스쿼트 20회 + 빠른 걷기 2분', mn: '20 суулт + 2 мин хурдан алхалт' }, bonusStatPoints: 3 },
    { code: 'D', order: 2, minLevel: 10, colorHex: '#10B981', title: { fr: 'Survivant du Donjon', ko: '던전 생존자', mn: 'Гяндангийн Амьд Үлдэгч' }, trialStandard: { fr: '30 Pompes + 40 Squats + 60s Gainage', ko: '푸시업 30회 + 스쿼트 40회 + 플랭크 60초', mn: '30 суниалт + 40 суулт + 60с планк' }, trialUpper: { fr: '35 Pompes + 20 Dips + 60s Gainage', ko: '푸시업 35회 + 딥스 20회 + 플랭크 60초', mn: '35 суниалт + 20 дипс + 60с планк' }, trialLower: { fr: '45 Squats + 30 Fentes + 5 min Cardio', ko: '스쿼트 45회 + 런지 30회 + 유산소 5분', mn: '45 суулт + 30 хөл тавилт + 5 мин кардио' }, bonusStatPoints: 5 },
    { code: 'C', order: 3, minLevel: 22, colorHex: '#38BDF8', title: { fr: "Chasseur d'Élite", ko: '정예 헌터', mn: 'Шилдэг Анчин' }, trialStandard: { fr: '50 Pompes + 60 Squats + 25 Burpees', ko: '푸시업 50회 + 스쿼트 60회 + 버피 25회', mn: '50 суниалт + 60 суулт + 25 берпи' }, trialUpper: { fr: '55 Pompes + 30 Dips + 90s Gainage', ko: '푸시업 55회 + 딥스 30회 + 플랭크 90초', mn: '55 суниалт + 30 дипс + 90с планк' }, trialLower: { fr: '70 Squats + 40 Fentes + 8 min Cardio', ko: '스쿼트 70회 + 런지 40회 + 유산소 8분', mn: '70 суулт + 40 хөл тавилт + 8 мин кардио' }, bonusStatPoints: 7 },
    { code: 'B', order: 4, minLevel: 35, colorHex: '#3B82F6', title: { fr: 'Maître de Raid', ko: '레이드 마스터', mn: 'Рэйд Мастер' }, trialStandard: { fr: '75 Pompes + 90 Squats + 40 Burpees', ko: '푸시업 75회 + 스쿼트 90회 + 버피 40회', mn: '75 суниалт + 90 суулт + 40 берпи' }, trialUpper: { fr: '80 Pompes + 45 Dips + 2 min Gainage', ko: '푸시업 80회 + 딥스 45회 + 플랭크 2분', mn: '80 суниалт + 45 дипс + 2 мин планк' }, trialLower: { fr: '100 Squats + 60 Fentes + 12 min Cardio', ko: '스쿼트 100회 + 런지 60회 + 유산소 12분', mn: '100 суулт + 60 хөл тавилт + 12 мин кардио' }, bonusStatPoints: 10 },
    { code: 'A', order: 5, minLevel: 50, colorHex: '#8B5CF6', title: { fr: 'Seigneur de Guerre', ko: '전쟁 군주', mn: 'Дайны Эзэн' }, trialStandard: { fr: '100 Pompes + 120 Squats + 50 Burpees', ko: '푸시업 100회 + 스쿼트 120회 + 버피 50회', mn: '100 суниалт + 120 суулт + 50 берпи' }, trialUpper: { fr: '100 Pompes + 60 Dips + 2m30 Gainage', ko: '푸시업 100회 + 딥스 60회 + 플랭크 2분 30초', mn: '100 суниалт + 60 дипс + 2м30 планк' }, trialLower: { fr: '130 Squats + 80 Fentes + 15 min Cardio', ko: '스쿼트 130회 + 런지 80회 + 유산소 15분', mn: '130 суулт + 80 хөл тавилт + 15 мин кардио' }, bonusStatPoints: 12 },
    { code: 'S', order: 6, minLevel: 70, colorHex: '#F59E0B', title: { fr: 'Chasseur National', ko: '국가권력급 헌터', mn: 'Үндэсний Анчин' }, trialStandard: { fr: '130 Pompes + 150 Squats + 65 Burpees', ko: '푸시업 130회 + 스쿼트 150회 + 버피 65회', mn: '130 суниалт + 150 суулт + 65 берпи' }, trialUpper: { fr: '130 Pompes + 80 Dips + 3 min Gainage', ko: '푸시업 130회 + 딥스 80회 + 플랭크 3분', mn: '130 суниалт + 80 дипс + 3 мин планк' }, trialLower: { fr: '160 Squats + 100 Fentes + 20 min Cardio', ko: '스쿼트 160회 + 런지 100회 + 유산소 20분', mn: '160 суулт + 100 хөл тавилт + 20 мин кардио' }, bonusStatPoints: 15 },
    { code: 'SS', order: 7, minLevel: 85, colorHex: '#F43F5E', title: { fr: 'Légende Écarlate', ko: '진홍의 전설', mn: 'Улаан Домог' }, trialStandard: { fr: '160 Pompes + 180 Squats + 80 Burpees', ko: '푸시업 160회 + 스쿼트 180회 + 버피 80회', mn: '160 суниалт + 180 суулт + 80 берпи' }, trialUpper: { fr: '160 Pompes + 100 Dips + 3m30 Gainage', ko: '푸시업 160회 + 딥스 100회 + 플랭크 3분 30초', mn: '160 суниалт + 100 дипс + 3м30 планк' }, trialLower: { fr: '200 Squats + 120 Fentes + 25 min Cardio', ko: '스쿼트 200회 + 런지 120회 + 유산소 25분', mn: '200 суулт + 120 хөл тавилт + 25 мин кардио' }, bonusStatPoints: 20 },
    { code: 'SSS', order: 8, minLevel: 100, colorHex: '#A855F7', title: { fr: 'Monarque des Ombres', ko: '그림자 군주', mn: 'Сүүдрийн Хаан' }, trialStandard: { fr: '200 Pompes + 220 Squats + 100 Burpees', ko: '푸시업 200회 + 스쿼트 220회 + 버피 100회', mn: '200 суниалт + 220 суулт + 100 берпи' }, trialUpper: { fr: '200 Pompes + 120 Dips + 4 min Gainage', ko: '푸시업 200회 + 딥스 120회 + 플랭크 4분', mn: '200 суниалт + 120 дипс + 4 мин планк' }, trialLower: { fr: '250 Squats + 150 Fentes + 30 min Cardio', ko: '스쿼트 250회 + 런지 150회 + 유산소 30분', mn: '250 суулт + 150 хөл тавилт + 30 мин кардио' }, bonusStatPoints: 30 },
  ],
  rewards: [
    { key: 'elixir_rest', type: 'elixir', rarity: 'rare', name: { fr: 'Élixir de Repos (Protège 1 jour)', ko: '휴식 엘릭서 (스트릭 1회 보호)', mn: 'Амралтын Эликсир (1 өдөр хамгаална)' }, weight: 35 },
    { key: 'mana_overload', type: 'mana_boost', rarity: 'rare', name: { fr: 'Surcharge de Mana (XP x1.5)', ko: '마나 과부하 (다음 운동 XP 1.5배)', mn: 'Мана Хүчдэл (XP x1.5)' }, weight: 35 },
    { key: 'title_iron_wolf', type: 'title', rarity: 'common', name: { fr: "Titre : Loup d'Acier", ko: '칭호: 강철 늑대', mn: 'Цол: Төмөр Чоно' }, weight: 15 },
    { key: 'title_limit_breaker', type: 'title', rarity: 'rare', name: { fr: 'Titre : Briseur de Limites', ko: '칭호: 한계 돌파자', mn: 'Цол: Хязгаар Эвдэгч' }, weight: 10 },
    { key: 'title_monarch', type: 'title', rarity: 'monarch', name: { fr: 'Titre : Monarque Éveillé', ko: '칭호: 각성한 군주', mn: 'Цол: Сэрсэн Хаан' }, weight: 5 },
  ],
  config: {
    system_banner: {
      value: 'info',
      active: true,
      msg: {
        fr: 'Bienvenue Chasseur. Vos quêtes quotidiennes sont prêtes.',
        ko: '헌터님 환영합니다. 일일 퀘스트가 도착했습니다.',
        mn: 'Анчинд тавтай морил. Өдрийн даалгавар бэлэн боллоо.',
      },
    },
    min_apk_version: {
      value: '1.0.0',
      active: false,
      msg: {
        fr: 'Une mise à jour critique est requise pour continuer.',
        ko: '계속하려면 필수 업데이트가 필요합니다.',
        mn: 'Үргэлжлүүлэхийн тулд шинэчлэлт шаардлагатай.',
      },
    },
  },
  syncedAt: new Date().toISOString(),
};
