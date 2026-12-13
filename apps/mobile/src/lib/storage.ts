import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import type { CmsBundle, HunterProfile, WorkoutLogItem } from '../types';

export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://arise-app-barsou.vercel.app';
const HUNTER_KEY = 'arise_hunter_v1';
const CMS_KEY = 'arise_cms_v1';
const QUEUE_KEY = 'arise_log_queue_v1';

export function createInitialHunter(): HunterProfile {
  const today = new Date().toISOString().slice(0, 10);
  const id = `hunt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    onboarded: false,
    email: null,
    lang: 'fr',
    name: 'Sung',
    level: 1,
    xp: 0,
    rankCode: 'E',
    streak: 0,
    lastQuestDate: null,
    stasisUntil: null,
    injuredZones: [],
    stats: { str: 10, agi: 10, vit: 10, end: 10, freePoints: 0 },
    buildType: 'warrior',
    equipment: 'bodyweight',
    goal: 'strength',
    daysPerWeek: 3,
    elixirs: 0,
    manaBoost: false,
    titles: [],
    activeTitle: null,
    dailyDate: today,
    dailyTasks: [],
    dailyClaimed: false,
    penaltyActive: false,
  };
}

export async function loadHunter(): Promise<HunterProfile> {
  const raw = await AsyncStorage.getItem(HUNTER_KEY);
  if (!raw) return createInitialHunter();
  try {
    return JSON.parse(raw) as HunterProfile;
  } catch {
    return createInitialHunter();
  }
}

export async function saveHunter(hunter: HunterProfile): Promise<void> {
  await AsyncStorage.setItem(HUNTER_KEY, JSON.stringify(hunter));
}

export async function loadCachedCms(): Promise<CmsBundle | null> {
  const raw = await AsyncStorage.getItem(CMS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CmsBundle;
  } catch {
    return null;
  }
}

export async function fetchAndCacheCms(): Promise<CmsBundle | null> {
  try {
    const res = await fetch(`${API_URL}/api/cms`);
    if (!res.ok) return null;
    const data = (await res.json()) as CmsBundle;
    await AsyncStorage.setItem(CMS_KEY, JSON.stringify(data));
    return data;
  } catch {
    return null;
  }
}

export async function enqueueWorkoutLog(log: WorkoutLogItem): Promise<void> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  const queue: WorkoutLogItem[] = raw ? JSON.parse(raw) : [];
  queue.push(log);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function syncHunterToCloud(hunter: HunterProfile): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    const logs: WorkoutLogItem[] = raw ? JSON.parse(raw) : [];
    const res = await fetch(`${API_URL}/api/hunter/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hunter: {
          ...hunter,
          deviceModel: Device.modelName || 'Android',
          appVersion: '1.0.0',
        },
        logs,
      }),
    });
    if (res.ok && logs.length > 0) {
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify([]));
    }
    return res.ok;
  } catch {
    return false;
  }
}
