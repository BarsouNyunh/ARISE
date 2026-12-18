import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  Alert,
  Platform,
  StatusBar as RNStatusBar,
} from 'react-native';
import { SafeAreaProvider, initialWindowMetrics, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { Flame, Snowflake, Zap, Dumbbell, User, ShieldAlert, Gift } from 'lucide-react-native';
import type { BodyZone, BuildType, CmsBundle, Equipment, Goal, HunterProfile, Lang, RewardItem, StatKey } from './src/types';
import { T } from './src/i18n/translations';
import { BuildSilhouette } from './src/components/BuildSilhouette';
import { FALLBACK_CMS } from './src/lib/fallbackCms';
import {
  API_URL,
  enqueueWorkoutLog,
  fetchAndCacheCms,
  loadCachedCms,
  loadHunter,
  saveHunter,
  syncHunterToCloud,
} from './src/lib/storage';
import {
  applyXp,
  filterSafeExercises,
  generateDailyTasks,
  getNextRank,
  isStasisActive,
  pickWeightedReward,
  xpForNextLevel,
} from './src/lib/rpg';
import { scheduleSystemReminders } from './src/lib/notifications';
import { RewardModal } from './src/components/RewardModal';

type TabKey = 'quests' | 'workout' | 'profile';

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const insets = useSafeAreaInsets();
  const safeStyle = {
    paddingTop: Platform.OS === 'android' ? Math.max(insets.top, RNStatusBar.currentHeight || 36) : insets.top,
    paddingBottom: Platform.OS === 'android' ? (insets.bottom > 0 ? insets.bottom : 48) : insets.bottom,
    paddingLeft: insets.left,
    paddingRight: insets.right,
  };
  const [hunter, setHunter] = useState<HunterProfile | null>(null);
  const [cms, setCms] = useState<CmsBundle>(FALLBACK_CMS);
  const [tab, setTab] = useState<TabKey>('quests');

  // Reward ritual modal state
  const [rewardVisible, setRewardVisible] = useState(false);
  const [rewardXp, setRewardXp] = useState(0);
  const [rewardLevelUp, setRewardLevelUp] = useState(false);
  const [chestReward, setChestReward] = useState<RewardItem | null>(null);

  // Rehab modal state
  const [rehabVisible, setRehabVisible] = useState(false);

  // Active workout state
  const [activeWorkout, setActiveWorkout] = useState(false);
  const [sessionSets, setSessionSets] = useState<Record<string, number>>({});
  const [restSeconds, setRestSeconds] = useState(0);

  // Email OTP & Feedback state
  const [emailInput, setEmailInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [fbSubject, setFbSubject] = useState('');
  const [fbMessage, setFbMessage] = useState('');

  useEffect(() => {
    (async () => {
      const [h, cached] = await Promise.all([loadHunter(), loadCachedCms()]);
      const activeCms = cached || FALLBACK_CMS;
      setCms(activeCms);

      const today = new Date().toISOString().slice(0, 10);
      let updated = { ...h };
      if (updated.onboarded && updated.dailyDate !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const missedYesterday = updated.lastQuestDate !== yesterday && updated.streak > 0 && !isStasisActive(updated);
        if (missedYesterday && updated.elixirs > 0) {
          updated.elixirs -= 1;
        } else if (missedYesterday) {
          updated.penaltyActive = true;
        }
        updated.dailyDate = today;
        updated.dailyClaimed = false;
        updated.dailyTasks = generateDailyTasks(activeCms.exercises, updated);
        await saveHunter(updated);
      }

      setHunter(updated);
      scheduleSystemReminders(updated.lang, updated.dailyClaimed);

      const fresh = await fetchAndCacheCms();
      if (fresh) {
        setCms(fresh);
      }
      if (updated.onboarded) {
        syncHunterToCloud(updated);
      }
    })();
  }, []);

  useEffect(() => {
    if (restSeconds <= 0) return;
    const id = setTimeout(() => setRestSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [restSeconds]);

  const persistHunter = async (next: HunterProfile) => {
    setHunter(next);
    await saveHunter(next);
    syncHunterToCloud(next);
  };

  const safeExercises = useMemo(
    () => (hunter ? filterSafeExercises(cms.exercises, hunter) : []),
    [cms.exercises, hunter]
  );

  if (!hunter) {
    return (
      <View style={[styles.root, safeStyle]}>
        <StatusBar style="light" />
      </View>
    );
  }

  const t = T[hunter.lang];
  const currentRank = cms.ranks.find((r) => r.code === hunter.rankCode) || cms.ranks[0];
  const nextRank = getNextRank(hunter, cms.ranks);
  const stasis = isStasisActive(hunter);

  // ONBOARDING (Language + 4-tap Awakening)
  if (!hunter.onboarded) {
    return (
      <View style={[styles.root, safeStyle]}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={styles.onboardContainer}>
          <Text style={styles.sysTag}>{t.systemTag}</Text>
          <Text style={styles.label}>{t.chooseLang}</Text>
          <View style={styles.row}>
            {(['fr', 'ko', 'mn'] as Lang[]).map((code) => (
              <TouchableOpacity
                key={code}
                style={[styles.chip, hunter.lang === code && styles.chipActive]}
                onPress={() => {
                  Haptics.selectionAsync();
                  setHunter({ ...hunter, lang: code });
                }}
              >
                <Text style={styles.chipText}>
                  {code === 'fr' ? '🇫🇷 FR' : code === 'ko' ? '🇰🇷 KO' : '🇲🇳 MN'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>{t.hunterName}</Text>
          <TextInput
            style={styles.input}
            value={hunter.name}
            onChangeText={(v) => setHunter({ ...hunter, name: v })}
            placeholder="Sung"
            placeholderTextColor="#64748B"
          />

          <Text style={styles.label}>{t.buildLabel}</Text>
          <View style={styles.buildGrid}>
            {(
              [
                ['warrior', t.buildWarrior, t.buildWarriorDesc],
                ['assassin', t.buildAssassin, t.buildAssassinDesc],
                ['tank', t.buildTank, t.buildTankDesc],
                ['endurance', t.buildEndurance, t.buildEnduranceDesc],
              ] as Array<[BuildType, string, string]>
            ).map(([b, title, desc]) => {
              const active = hunter.buildType === b;
              return (
                <TouchableOpacity
                  key={b}
                  style={[styles.buildCard, active && styles.chipActive]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setHunter({ ...hunter, buildType: b });
                  }}
                >
                  <BuildSilhouette build={b} active={active} size={62} />
                  <Text style={styles.buildTitle}>{title}</Text>
                  <Text style={styles.buildDesc}>{desc}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>{t.goalLabel}</Text>
          <View style={styles.row}>
            {(
              [
                ['strength', t.goalStrength],
                ['fat_loss', t.goalFatLoss],
                ['endurance', t.goalEndurance],
              ] as Array<[Goal, string]>
            ).map(([g, label]) => (
              <TouchableOpacity
                key={g}
                style={[styles.chip, hunter.goal === g && styles.chipActive]}
                onPress={() => setHunter({ ...hunter, goal: g })}
              >
                <Text style={styles.chipText}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>{t.equipLabel}</Text>
          <View style={styles.row}>
            {(
              [
                ['bodyweight', t.equipBody],
                ['dumbbells', t.equipDb],
                ['gym', t.equipGym],
              ] as Array<[Equipment, string]>
            ).map(([eq, label]) => (
              <TouchableOpacity
                key={eq}
                style={[styles.chip, hunter.equipment === eq && styles.chipActive]}
                onPress={() => setHunter({ ...hunter, equipment: eq })}
              >
                <Text style={styles.chipText}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              const awakened: HunterProfile = {
                ...hunter,
                onboarded: true,
                dailyTasks: generateDailyTasks(cms.exercises, hunter),
              };
              persistHunter(awakened);
              scheduleSystemReminders(awakened.lang, false);
            }}
          >
            <Text style={styles.primaryBtnText}>{t.awakenBtn}</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  const openRewardRitual = (xpAmount: number, withChest: boolean, extraState?: Partial<HunterProfile>) => {
    const mult = hunter.manaBoost ? 1.5 : 1;
    const finalXp = Math.round(xpAmount * mult);
    const { level, xp, levelUps } = applyXp(hunter.level, hunter.xp, finalXp);
    const freePoints = hunter.stats.freePoints + levelUps * 3;
    const rolled = withChest ? pickWeightedReward(cms.rewards) : null;

    const updated: HunterProfile = {
      ...hunter,
      ...extraState,
      level,
      xp,
      manaBoost: false,
      stats: { ...hunter.stats, freePoints },
    };
    persistHunter(updated);
    setRewardXp(finalXp);
    setRewardLevelUp(levelUps > 0);
    setChestReward(rolled);
    setRewardVisible(true);
  };

  const handleTaskTap = (index: number) => {
    if (hunter.dailyClaimed) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const tasks = [...hunter.dailyTasks];
    const item = tasks[index];
    const step = item.unit === 'sec' ? 15 : 5;
    tasks[index] = { ...item, progress: Math.min(item.target, item.progress + step) };
    persistHunter({ ...hunter, dailyTasks: tasks });
  };

  const allDailyDone =
    hunter.dailyTasks.length > 0 && hunter.dailyTasks.every((task) => task.progress >= task.target);

  const handleClaimDaily = () => {
    if (!allDailyDone || hunter.dailyClaimed) return;
    const today = new Date().toISOString().slice(0, 10);
    const totalXp = hunter.dailyTasks.reduce((acc, item) => acc + item.xp, 0);
    scheduleSystemReminders(hunter.lang, true);
    openRewardRitual(totalXp, true, {
      dailyClaimed: true,
      penaltyActive: false,
      lastQuestDate: today,
      streak: stasis ? hunter.streak : hunter.streak + 1,
    });
  };

  const handleCompletePromotion = () => {
    if (!nextRank) return;
    openRewardRitual(150, true, {
      rankCode: nextRank.code,
      stats: {
        ...hunter.stats,
        freePoints: hunter.stats.freePoints + nextRank.bonusStatPoints,
      },
    });
  };

  const toggleInjury = (zone: BodyZone) => {
    const exists = hunter.injuredZones.includes(zone);
    const injuredZones = exists
      ? hunter.injuredZones.filter((z) => z !== zone)
      : [...hunter.injuredZones, zone];
    const next = { ...hunter, injuredZones };
    next.dailyTasks = generateDailyTasks(cms.exercises, next);
    persistHunter(next);
  };

  const banner = cms.config.system_banner;
  const xpNeeded = xpForNextLevel(hunter.level);
  const xpPct = Math.min(100, Math.round((hunter.xp / xpNeeded) * 100));

  return (
    <View style={[styles.root, safeStyle]}>
      <StatusBar style="light" />

      {/* Compact Hunter Header */}
      <View style={styles.header}>
        <View style={[styles.rankBadge, { borderColor: currentRank?.colorHex || '#38BDF8' }]}>
          <Text style={[styles.rankText, { color: currentRank?.colorHex || '#38BDF8' }]}>
            {hunter.rankCode}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.headerName}>
              {hunter.name} · LV.{hunter.level}
            </Text>
            <View style={styles.streakBox}>
              {stasis ? <Snowflake size={14} color="#38BDF8" /> : <Flame size={14} color="#F59E0B" />}
              <Text style={styles.streakText}>{hunter.streak}j</Text>
            </View>
          </View>
          <View style={styles.xpTrack}>
            <View style={[styles.xpFill, { width: `${xpPct}%` }]} />
          </View>
        </View>
      </View>

      {banner?.active && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{banner.msg[hunter.lang]}</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.content}>
        {tab === 'quests' && (
          <>
            {stasis && (
              <View style={styles.stasisCard}>
                <Text style={styles.stasisText}>{t.stasisActive}</Text>
              </View>
            )}

            <View style={[styles.panel, hunter.penaltyActive && styles.panelDanger]}>
              <View style={styles.rowBetween}>
                <Text style={[styles.sysTag, hunter.penaltyActive && { color: '#F43F5E' }]}>
                  {hunter.penaltyActive ? t.penaltyTitle : t.dailyQuestTitle}
                </Text>
                <TouchableOpacity onPress={() => setRehabVisible(true)}>
                  <Text style={styles.rehabLink}>{t.rehabBtn}</Text>
                </TouchableOpacity>
              </View>

              {hunter.penaltyActive && <Text style={styles.muted}>{t.penaltyDesc}</Text>}

              {hunter.dailyTasks.map((task, idx) => {
                const ex = cms.exercises.find((e) => e.key === task.exerciseKey);
                const done = task.progress >= task.target;
                return (
                  <TouchableOpacity
                    key={task.exerciseKey}
                    style={[styles.taskRow, done && styles.taskRowDone]}
                    onPress={() => handleTaskTap(idx)}
                  >
                    <Text style={styles.taskName}>{ex?.name[hunter.lang] || task.exerciseKey}</Text>
                    <Text style={styles.taskCount}>
                      {task.progress} / {task.target} {task.unit}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                style={[styles.primaryBtn, (!allDailyDone || hunter.dailyClaimed) && styles.btnDisabled]}
                disabled={!allDailyDone || hunter.dailyClaimed}
                onPress={handleClaimDaily}
              >
                <Text style={styles.primaryBtnText}>
                  {hunter.dailyClaimed ? t.questClaimed : t.claimReward}
                </Text>
              </TouchableOpacity>
            </View>

            {nextRank && !stasis && (
              <View style={[styles.panel, { borderColor: '#8B5CF6' }]}>
                <Text style={[styles.sysTag, { color: '#C4B5FD' }]}>
                  [ {t.promoAvailable} : {nextRank.code} ]
                </Text>
                <Text style={styles.taskName}>
                  {hunter.injuredZones.includes('lower')
                    ? nextRank.trialUpper[hunter.lang]
                    : hunter.injuredZones.includes('upper')
                    ? nextRank.trialLower[hunter.lang]
                    : nextRank.trialStandard[hunter.lang]}
                </Text>
                <TouchableOpacity
                  style={[styles.primaryBtn, { backgroundColor: '#8B5CF6', marginTop: 12 }]}
                  onPress={handleCompletePromotion}
                >
                  <Text style={[styles.primaryBtnText, { color: '#FFFFFF' }]}>{t.startPromo}</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {tab === 'workout' && (
          <View style={styles.panel}>
            <View style={styles.rowBetween}>
              <Text style={styles.sysTag}>[ {t.workoutTitle} ]</Text>
              {hunter.manaBoost && <Text style={styles.manaTag}>{t.manaActive}</Text>}
            </View>

            <View style={styles.row}>
              {(
                [
                  ['bodyweight', t.equipBody],
                  ['dumbbells', t.equipDb],
                  ['gym', t.equipGym],
                ] as Array<[Equipment, string]>
              ).map(([eq, label]) => (
                <TouchableOpacity
                  key={eq}
                  style={[styles.chip, { paddingVertical: 6, paddingHorizontal: 10 }, hunter.equipment === eq && styles.chipActive]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    persistHunter({ ...hunter, equipment: eq });
                  }}
                >
                  <Text style={[styles.chipText, { fontSize: 12 }]}>{label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {restSeconds > 0 && (
              <View style={styles.restBox}>
                <Text style={styles.restText}>
                  {t.restTimer} : {restSeconds}s
                </Text>
              </View>
            )}

            {safeExercises.slice(0, 4).map((ex) => {
              const sets = sessionSets[ex.key] || 0;
              return (
                <View key={ex.key} style={styles.workoutCard}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.taskName}>{ex.name[hunter.lang]}</Text>
                      <Text style={styles.muted}>
                        {ex.baseReps} {ex.unit} · +{ex.xpPerSet} XP/set · {ex.stat}
                      </Text>
                    </View>
                    <Text style={styles.setBadge}>{sets} sets</Text>
                  </View>

                  {activeWorkout && (
                    <TouchableOpacity
                      style={styles.tapSetBtn}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        setSessionSets((prev) => ({ ...prev, [ex.key]: (prev[ex.key] || 0) + 1 }));
                        setRestSeconds(60);
                      }}
                    >
                      <Text style={styles.tapSetText}>{t.tapSet}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}

            {!activeWorkout ? (
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                  setActiveWorkout(true);
                  setSessionSets({});
                }}
              >
                <Text style={styles.primaryBtnText}>{t.startWorkout}</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: '#8B5CF6' }]}
                onPress={async () => {
                  let totalXp = 0;
                  for (const ex of safeExercises.slice(0, 4)) {
                    const sets = sessionSets[ex.key] || 0;
                    if (sets > 0) {
                      const xpEarned = sets * ex.xpPerSet;
                      totalXp += xpEarned;
                      await enqueueWorkoutLog({
                        exerciseKey: ex.key,
                        sets,
                        reps: ex.baseReps,
                        weightKg: 0,
                        xpEarned,
                        isPr: sets >= 4,
                        createdAt: new Date().toISOString(),
                      });
                    }
                  }
                  setActiveWorkout(false);
                  setRestSeconds(0);
                  if (totalXp > 0) {
                    openRewardRitual(totalXp, false);
                  }
                }}
              >
                <Text style={[styles.primaryBtnText, { color: '#FFFFFF' }]}>{t.finishWorkout}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {tab === 'profile' && (
          <>
            <View style={styles.panel}>
              <Text style={styles.sysTag}>
                {hunter.name} · {currentRank?.title[hunter.lang]}
              </Text>
              {hunter.activeTitle && <Text style={styles.manaTag}>👑 {hunter.activeTitle}</Text>}
              <View style={styles.statGrid}>
                {(['str', 'agi', 'vit', 'end'] as StatKey[]).map((k) => (
                  <View key={k} style={styles.statCard}>
                    <Text style={styles.muted}>{k.toUpperCase()}</Text>
                    <Text style={styles.statVal}>{hunter.stats[k]}</Text>
                  </View>
                ))}
              </View>
              <Text style={[styles.muted, { marginTop: 10 }]}>
                <Gift size={12} color="#38BDF8" /> {t.elixirsLabel}: {hunter.elixirs}/2
              </Text>
            </View>

            <View style={styles.panel}>
              <Text style={styles.label}>{t.buildLabel}</Text>
              <View style={styles.buildGrid}>
                {(
                  [
                    ['warrior', t.buildWarrior, t.buildWarriorDesc],
                    ['assassin', t.buildAssassin, t.buildAssassinDesc],
                    ['tank', t.buildTank, t.buildTankDesc],
                    ['endurance', t.buildEndurance, t.buildEnduranceDesc],
                  ] as Array<[BuildType, string, string]>
                ).map(([b, title, desc]) => {
                  const active = (hunter.buildType || 'warrior') === b;
                  return (
                    <TouchableOpacity
                      key={b}
                      style={[styles.buildCard, active && styles.chipActive]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        persistHunter({ ...hunter, buildType: b });
                      }}
                    >
                      <BuildSilhouette build={b} active={active} size={54} />
                      <Text style={styles.buildTitle}>{title}</Text>
                      <Text style={styles.buildDesc}>{desc}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.panel}>
              <Text style={styles.label}>{t.langSetting}</Text>
              <View style={styles.row}>
                {(['fr', 'ko', 'mn'] as Lang[]).map((code) => (
                  <TouchableOpacity
                    key={code}
                    style={[styles.chip, hunter.lang === code && styles.chipActive]}
                    onPress={() => persistHunter({ ...hunter, lang: code })}
                  >
                    <Text style={styles.chipText}>{code.toUpperCase()}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.panel}>
              <Text style={styles.label}>{t.saveEmail}</Text>
              {hunter.email ? (
                <Text style={styles.bannerText}>✓ {hunter.email}</Text>
              ) : (
                <>
                  <TextInput
                    style={styles.input}
                    value={emailInput}
                    onChangeText={setEmailInput}
                    placeholder="hunter@email.com"
                    placeholderTextColor="#64748B"
                    autoCapitalize="none"
                  />
                  {otpSent && (
                    <TextInput
                      style={[styles.input, { marginTop: 8 }]}
                      value={otpInput}
                      onChangeText={setOtpInput}
                      placeholder="123456"
                      placeholderTextColor="#64748B"
                      keyboardType="number-pad"
                    />
                  )}
                  <TouchableOpacity
                    style={[styles.primaryBtn, { marginTop: 10 }]}
                    onPress={async () => {
                      if (!otpSent) {
                        const r = await fetch(`${API_URL}/api/auth/send-otp`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ email: emailInput, hunterId: hunter.id }),
                        });
                        if (r.ok) setOtpSent(true);
                        else Alert.alert('Error', 'Email service unavailable');
                      } else {
                        const r = await fetch(`${API_URL}/api/auth/verify-otp`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ email: emailInput, code: otpInput, hunterId: hunter.id }),
                        });
                        if (r.ok) {
                          persistHunter({ ...hunter, email: emailInput.trim().toLowerCase() });
                          setOtpSent(false);
                        } else {
                          Alert.alert('Error', 'Invalid code');
                        }
                      }
                    }}
                  >
                    <Text style={styles.primaryBtnText}>{otpSent ? t.verifyCode : t.sendCode}</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>

            <View style={styles.panel}>
              <Text style={styles.label}>{t.feedbackTitle}</Text>
              <TextInput
                style={styles.input}
                value={fbSubject}
                onChangeText={setFbSubject}
                placeholder="Sujet / Subject"
                placeholderTextColor="#64748B"
              />
              <TextInput
                style={[styles.input, { marginTop: 8, minHeight: 70 }]}
                value={fbMessage}
                onChangeText={setFbMessage}
                placeholder="Message..."
                placeholderTextColor="#64748B"
                multiline
              />
              <TouchableOpacity
                style={[styles.primaryBtn, { marginTop: 10 }]}
                onPress={async () => {
                  const r = await fetch(`${API_URL}/api/feedback`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      hunterId: hunter.id,
                      subject: fbSubject,
                      message: fbMessage,
                      lang: hunter.lang,
                      appVersion: '1.0.0',
                    }),
                  });
                  if (r.ok) {
                    setFbSubject('');
                    setFbMessage('');
                    Alert.alert('SYSTEM', 'OK ✓');
                  } else {
                    Alert.alert('SYSTEM', 'Limit / Error');
                  }
                }}
              >
                <Text style={styles.primaryBtnText}>{t.sendFeedback}</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>

      {/* 3-Tab Bar */}
      <View style={styles.tabBar}>
        {(
          [
            ['quests', t.tabQuests, Zap],
            ['workout', t.tabWorkout, Dumbbell],
            ['profile', t.tabProfile, User],
          ] as Array<[TabKey, string, React.ComponentType<{ size?: number; color?: string }>]>
        ).map(([key, label, Icon]) => {
          const active = tab === key;
          return (
            <TouchableOpacity key={key} style={styles.tabItem} onPress={() => setTab(key)}>
              <Icon size={20} color={active ? '#38BDF8' : '#64748B'} />
              <Text style={[styles.tabLabel, active && { color: '#38BDF8' }]}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Rehab / Stasis Modal */}
      <Modal visible={rehabVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.panel}>
            <View style={styles.rowBetween}>
              <Text style={styles.sysTag}>{t.rehabTitle}</Text>
              <ShieldAlert size={18} color="#F59E0B" />
            </View>
            <Text style={styles.muted}>{t.rehabDisclaimer}</Text>

            <View style={[styles.row, { marginVertical: 14 }]}>
              {(
                [
                  ['upper', t.zoneUpper],
                  ['lower', t.zoneLower],
                  ['core', t.zoneCore],
                ] as Array<[BodyZone, string]>
              ).map(([z, label]) => {
                const active = hunter.injuredZones.includes(z);
                return (
                  <TouchableOpacity
                    key={z}
                    style={[styles.chip, active && { borderColor: '#F43F5E', backgroundColor: 'rgba(244,63,94,0.18)' }]}
                    onPress={() => toggleInjury(z)}
                  >
                    <Text style={styles.chipText}>{label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[styles.chip, stasis && styles.chipActive, { marginBottom: 14 }]}
              onPress={() => {
                const nextStasis = stasis ? null : new Date(Date.now() + 7 * 86400000).toISOString();
                const next = { ...hunter, stasisUntil: nextStasis };
                next.dailyTasks = generateDailyTasks(cms.exercises, next);
                persistHunter(next);
              }}
            >
              <Text style={styles.chipText}>❄️ {t.stasisToggle}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.primaryBtn} onPress={() => setRehabVisible(false)}>
              <Text style={styles.primaryBtnText}>{t.close}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <RewardModal
        visible={rewardVisible}
        hunter={hunter}
        xpGained={rewardXp}
        leveledUp={rewardLevelUp}
        chestReward={chestReward}
        onAllocateStat={(stat) => {
          if (hunter.stats.freePoints <= 0) return;
          persistHunter({
            ...hunter,
            stats: {
              ...hunter.stats,
              [stat]: hunter.stats[stat] + 1,
              freePoints: hunter.stats.freePoints - 1,
            },
          });
        }}
        onChestOpened={(reward) => {
          if (reward.type === 'elixir') {
            persistHunter({ ...hunter, elixirs: Math.min(2, hunter.elixirs + 1) });
          } else if (reward.type === 'mana_boost') {
            persistHunter({ ...hunter, manaBoost: true });
          } else if (reward.type === 'title') {
            const title = reward.name[hunter.lang];
            const titles = hunter.titles.includes(title) ? hunter.titles : [...hunter.titles, title];
            persistHunter({ ...hunter, titles, activeTitle: title });
          }
        }}
        onClose={() => setRewardVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#06080F' },
  onboardContainer: { padding: 20, paddingTop: 12, paddingBottom: 32, gap: 12 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  rankBadge: {
    width: 40,
    height: 40,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0D1322',
  },
  rankText: { fontWeight: '800', fontSize: 16 },
  headerName: { color: '#F8FAFC', fontWeight: '700', fontSize: 14 },
  streakBox: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  streakText: { color: '#E2E8F0', fontWeight: '700', fontSize: 13 },
  xpTrack: { height: 6, backgroundColor: '#1E293B', borderRadius: 3, marginTop: 6, overflow: 'hidden' },
  xpFill: { height: '100%', backgroundColor: '#38BDF8' },
  banner: { backgroundColor: 'rgba(56,189,248,0.12)', paddingVertical: 8, paddingHorizontal: 16 },
  bannerText: { color: '#7DD3FC', fontSize: 12, fontWeight: '600' },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  panel: {
    backgroundColor: '#0D1322',
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.35)',
    borderRadius: 6,
    padding: 16,
    gap: 10,
  },
  panelDanger: { borderColor: '#F43F5E' },
  sysTag: { color: '#38BDF8', fontWeight: '700', fontSize: 12, letterSpacing: 1 },
  rehabLink: { color: '#94A3B8', fontSize: 12, textDecorationLine: 'underline' },
  stasisCard: {
    backgroundColor: 'rgba(56,189,248,0.14)',
    borderWidth: 1,
    borderColor: '#38BDF8',
    borderRadius: 6,
    padding: 10,
  },
  stasisText: { color: '#BAE6FD', fontWeight: '700', fontSize: 12, textAlign: 'center' },
  taskRow: {
    backgroundColor: '#06080F',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 6,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskRowDone: { borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.08)' },
  taskName: { color: '#F1F5F9', fontSize: 14, fontWeight: '600', flex: 1, paddingRight: 8 },
  taskCount: { color: '#38BDF8', fontWeight: '700', fontSize: 13 },
  workoutCard: {
    backgroundColor: '#06080F',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 6,
    padding: 12,
    gap: 10,
  },
  setBadge: { color: '#38BDF8', fontWeight: '700', fontSize: 13 },
  tapSetBtn: {
    backgroundColor: 'rgba(56,189,248,0.18)',
    borderWidth: 1,
    borderColor: '#38BDF8',
    borderRadius: 6,
    paddingVertical: 14,
    alignItems: 'center',
  },
  tapSetText: { color: '#38BDF8', fontWeight: '800', fontSize: 14 },
  restBox: { backgroundColor: '#1E1B4B', padding: 10, borderRadius: 6, alignItems: 'center' },
  restText: { color: '#C4B5FD', fontWeight: '800', fontSize: 15 },
  manaTag: { color: '#C4B5FD', fontSize: 12, fontWeight: '700' },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statCard: {
    width: '48%',
    backgroundColor: '#06080F',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 6,
    padding: 12,
  },
  statVal: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 4 },
  label: { color: '#CBD5E1', fontWeight: '700', fontSize: 13 },
  muted: { color: '#94A3B8', fontSize: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#1E293B',
    backgroundColor: '#0D1322',
  },
  chipActive: { borderColor: '#38BDF8', backgroundColor: 'rgba(56,189,248,0.16)' },
  chipText: { color: '#F1F5F9', fontWeight: '600', fontSize: 13 },
  buildGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  buildCard: {
    width: '48%',
    backgroundColor: '#0D1322',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 6,
    padding: 10,
    alignItems: 'center',
    gap: 4,
  },
  buildTitle: { color: '#F8FAFC', fontWeight: '800', fontSize: 13 },
  buildDesc: { color: '#94A3B8', fontSize: 11, textAlign: 'center' },
  input: {
    backgroundColor: '#06080F',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 6,
    padding: 12,
    color: '#FFFFFF',
  },
  primaryBtn: {
    backgroundColor: '#38BDF8',
    borderRadius: 6,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.4 },
  primaryBtnText: { color: '#06080F', fontWeight: '800', fontSize: 14 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    backgroundColor: '#06080F',
    paddingVertical: 10,
  },
  tabItem: { flex: 1, alignItems: 'center', gap: 4 },
  tabLabel: { color: '#64748B', fontSize: 11, fontWeight: '600' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(2,4,10,0.88)', justifyContent: 'center', padding: 20 },
});
