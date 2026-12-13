import type { CmsBundle, ExerciseItem, RankItem, RewardItem } from './default-cms';

const NOTION_VERSION = '2022-06-28';

const DB_IDS = {
  exercises: process.env.NOTION_DB_EXERCISES || '4356c955304f814f9279c6c778ad33d9',
  ranks: process.env.NOTION_DB_RANKS || '4356c955304f811285d1f2fcb15f51f2',
  rewards: process.env.NOTION_DB_REWARDS || '4356c955304f81afacc3fa6bcf4d5c69',
  config: process.env.NOTION_DB_CONFIG || '4356c955304f818895f1e69338877708',
  feedbacks: process.env.NOTION_DB_FEEDBACKS || '4356c955304f81329b66f5d6d46078a3',
};

type NotionProp = Record<string, unknown>;

function textVal(prop: NotionProp | undefined): string {
  if (!prop) return '';
  const arr = (prop.title || prop.rich_text) as Array<{ plain_text?: string }> | undefined;
  if (!Array.isArray(arr)) return '';
  return arr.map((t) => t.plain_text || '').join('');
}

function selectVal(prop: NotionProp | undefined, fallback: string): string {
  const sel = prop?.select as { name?: string } | null | undefined;
  return sel?.name || fallback;
}

function numberVal(prop: NotionProp | undefined, fallback = 0): number {
  return typeof prop?.number === 'number' ? prop.number : fallback;
}

function boolVal(prop: NotionProp | undefined, fallback = false): boolean {
  return typeof prop?.checkbox === 'boolean' ? prop.checkbox : fallback;
}

async function queryDatabase(dbId: string, token: string): Promise<Array<{ properties: Record<string, NotionProp> }>> {
  const res = await fetch(`https://api.notion.com/v1/databases/${dbId}/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ page_size: 100 }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Notion query failed (${dbId}): ${res.status} ${body}`);
  }
  const data = await res.json();
  return data.results || [];
}

export async function fetchNotionCms(): Promise<CmsBundle> {
  const token = process.env.NOTION_TOKEN;
  if (!token) {
    throw new Error('NOTION_TOKEN is missing');
  }

  const [exRows, rankRows, rewardRows, cfgRows] = await Promise.all([
    queryDatabase(DB_IDS.exercises, token),
    queryDatabase(DB_IDS.ranks, token),
    queryDatabase(DB_IDS.rewards, token),
    queryDatabase(DB_IDS.config, token),
  ]);

  const exercises: ExerciseItem[] = exRows
    .map((r) => {
      const p = r.properties;
      return {
        key: textVal(p.Key),
        name: { fr: textVal(p.Name_FR), ko: textVal(p.Name_KO), mn: textVal(p.Name_MN) },
        equipment: selectVal(p.Equipment, 'bodyweight') as ExerciseItem['equipment'],
        bodyZone: selectVal(p.BodyZone, 'upper') as ExerciseItem['bodyZone'],
        stat: selectVal(p.Stat, 'STR') as ExerciseItem['stat'],
        baseReps: numberVal(p.BaseReps, 10),
        unit: selectVal(p.Unit, 'reps') as ExerciseItem['unit'],
        xpPerSet: numberVal(p.XpPerSet, 25),
        active: boolVal(p.Active, true),
      };
    })
    .filter((e) => e.key && e.active);

  const ranks: RankItem[] = rankRows
    .map((r) => {
      const p = r.properties;
      return {
        code: textVal(p.Code),
        order: numberVal(p.Order, 1),
        minLevel: numberVal(p.MinLevel, 1),
        colorHex: textVal(p.ColorHex) || '#94A3B8',
        title: { fr: textVal(p.Title_FR), ko: textVal(p.Title_KO), mn: textVal(p.Title_MN) },
        trialStandard: { fr: textVal(p.TrialStandard_FR), ko: textVal(p.TrialStandard_KO), mn: textVal(p.TrialStandard_MN) },
        trialUpper: { fr: textVal(p.TrialUpper_FR), ko: textVal(p.TrialUpper_KO), mn: textVal(p.TrialUpper_MN) },
        trialLower: { fr: textVal(p.TrialLower_FR), ko: textVal(p.TrialLower_KO), mn: textVal(p.TrialLower_MN) },
        bonusStatPoints: numberVal(p.BonusStatPoints, 3),
      };
    })
    .filter((r) => r.code)
    .sort((a, b) => a.order - b.order);

  const rewards: RewardItem[] = rewardRows
    .map((r) => {
      const p = r.properties;
      return {
        key: textVal(p.Key),
        type: selectVal(p.Type, 'title') as RewardItem['type'],
        rarity: selectVal(p.Rarity, 'common') as RewardItem['rarity'],
        name: { fr: textVal(p.Name_FR), ko: textVal(p.Name_KO), mn: textVal(p.Name_MN) },
        weight: numberVal(p.Weight, 10),
      };
    })
    .filter((r) => r.key);

  const config: CmsBundle['config'] = {};
  for (const r of cfgRows) {
    const p = r.properties;
    const key = textVal(p.Key);
    if (!key) continue;
    config[key] = {
      value: textVal(p.Value),
      active: boolVal(p.Active, false),
      msg: { fr: textVal(p.Msg_FR), ko: textVal(p.Msg_KO), mn: textVal(p.Msg_MN) },
    };
  }

  return { exercises, ranks, rewards, config, syncedAt: new Date().toISOString() };
}

export async function createNotionFeedback(input: {
  subject: string;
  message: string;
  lang: 'fr' | 'ko' | 'mn';
  appVersion: string;
}) {
  const token = process.env.NOTION_TOKEN;
  if (!token) throw new Error('NOTION_TOKEN is missing');

  const res = await fetch('https://api.notion.com/v1/pages', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      parent: { database_id: DB_IDS.feedbacks },
      properties: {
        Subject: { title: [{ text: { content: input.subject.slice(0, 120) } }] },
        Message: { rich_text: [{ text: { content: input.message.slice(0, 1500) } }] },
        Lang: { select: { name: input.lang } },
        AppVersion: { rich_text: [{ text: { content: input.appVersion.slice(0, 32) } }] },
        Status: { select: { name: 'new' } },
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Notion feedback failed: ${res.status} ${body}`);
  }
}
