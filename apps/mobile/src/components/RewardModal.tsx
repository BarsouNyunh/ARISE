import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, Pressable, Animated, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { HunterProfile, Lang, RewardItem, StatKey } from '../types';
import { T } from '../i18n/translations';

interface Props {
  visible: boolean;
  hunter: HunterProfile;
  xpGained: number;
  leveledUp: boolean;
  chestReward: RewardItem | null;
  onAllocateStat: (stat: StatKey) => void;
  onChestOpened: (reward: RewardItem) => void;
  onClose: () => void;
}

export function RewardModal({
  visible,
  hunter,
  xpGained,
  leveledUp,
  chestReward,
  onAllocateStat,
  onChestOpened,
  onClose,
}: Props) {
  const [opened, setOpened] = useState(false);
  const holdAnim = useRef(new Animated.Value(0)).current;
  const lang: Lang = hunter.lang;
  const t = T[lang];

  useEffect(() => {
    if (!visible) {
      setOpened(false);
      holdAnim.setValue(0);
      return;
    }

    // Crescendo haptic feedback on Quest Clear
    const timers: ReturnType<typeof setTimeout>[] = [];
    [0, 90, 170, 240].forEach((ms) => {
      timers.push(setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), ms));
    });
    timers.push(
      setTimeout(
        () =>
          Haptics.notificationAsync(
            leveledUp ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning
          ),
        340
      )
    );
    return () => timers.forEach(clearTimeout);
  }, [visible, leveledUp, holdAnim]);

  const startHold = () => {
    if (opened || !chestReward) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.timing(holdAnim, {
      toValue: 1,
      duration: 900,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setOpened(true);
        onChestOpened(chestReward);
      }
    });
  };

  const cancelHold = () => {
    if (opened) return;
    holdAnim.stopAnimation();
    Animated.timing(holdAnim, { toValue: 0, duration: 180, useNativeDriver: false }).start();
  };

  const barWidth = holdAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={[styles.panel, leveledUp && styles.panelLevelUp]}>
          <Text style={styles.tag}>{leveledUp ? t.levelUp : t.questClear}</Text>
          <Text style={styles.xp}>+{xpGained} XP</Text>
          <Text style={styles.sub}>
            LV.{hunter.level} · {hunter.rankCode}
          </Text>

          {hunter.stats.freePoints > 0 && (
            <View style={styles.statsBox}>
              <Text style={styles.statsHeader}>
                {t.distributeStats}: {hunter.stats.freePoints}
              </Text>
              <View style={styles.statGrid}>
                {(['str', 'agi', 'vit', 'end'] as StatKey[]).map((key) => (
                  <TouchableOpacity
                    key={key}
                    style={styles.statBtn}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      onAllocateStat(key);
                    }}
                  >
                    <Text style={styles.statLabel}>
                      {key.toUpperCase()} {hunter.stats[key]}
                    </Text>
                    <Text style={styles.plus}>+</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {chestReward && (
            <View style={styles.chestBox}>
              {!opened ? (
                <Pressable onPressIn={startHold} onPressOut={cancelHold} style={styles.holdBtn}>
                  <Animated.View style={[styles.holdFill, { width: barWidth }]} />
                  <Text style={styles.holdText}>🎁 {t.holdChest}</Text>
                </Pressable>
              ) : (
                <View style={styles.revealedBox}>
                  <Text style={styles.revealedTag}>{t.chestOpened}</Text>
                  <Text style={styles.revealedName}>{chestReward.name[lang]}</Text>
                </View>
              )}
            </View>
          )}

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>{t.close}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(2,4,10,0.88)', justifyContent: 'center', padding: 20 },
  panel: {
    backgroundColor: '#0D1322',
    borderWidth: 1,
    borderColor: '#38BDF8',
    borderRadius: 8,
    padding: 22,
    alignItems: 'center',
  },
  panelLevelUp: { borderColor: '#8B5CF6' },
  tag: { color: '#38BDF8', fontWeight: '700', fontSize: 13, letterSpacing: 1.5, marginBottom: 8 },
  xp: { color: '#FFFFFF', fontSize: 34, fontWeight: '800' },
  sub: { color: '#94A3B8', fontSize: 14, marginTop: 4, marginBottom: 16 },
  statsBox: { width: '100%', borderTopWidth: 1, borderTopColor: '#1E293B', paddingTop: 14, marginBottom: 16 },
  statsHeader: { color: '#38BDF8', fontSize: 13, fontWeight: '700', marginBottom: 10, textAlign: 'center' },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  statBtn: {
    width: '48%',
    backgroundColor: '#06080F',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: { color: '#E2E8F0', fontWeight: '600', fontSize: 13 },
  plus: { color: '#38BDF8', fontWeight: '800', fontSize: 18 },
  chestBox: { width: '100%', marginBottom: 16 },
  holdBtn: {
    backgroundColor: '#1E1B4B',
    borderWidth: 1,
    borderColor: '#8B5CF6',
    borderRadius: 6,
    overflow: 'hidden',
    paddingVertical: 16,
    alignItems: 'center',
  },
  holdFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: 'rgba(139,92,246,0.45)' },
  holdText: { color: '#F5F3FF', fontWeight: '700', fontSize: 13 },
  revealedBox: {
    backgroundColor: 'rgba(139,92,246,0.18)',
    borderWidth: 1,
    borderColor: '#8B5CF6',
    borderRadius: 6,
    padding: 14,
    alignItems: 'center',
  },
  revealedTag: { color: '#C4B5FD', fontSize: 11, fontWeight: '700', marginBottom: 4 },
  revealedName: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  closeBtn: {
    width: '100%',
    backgroundColor: '#38BDF8',
    borderRadius: 6,
    paddingVertical: 13,
    alignItems: 'center',
  },
  closeText: { color: '#06080F', fontWeight: '800', fontSize: 14 },
});
