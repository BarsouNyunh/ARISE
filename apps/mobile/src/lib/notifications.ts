import * as Notifications from 'expo-notifications';
import type { Lang } from '../types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function scheduleSystemReminders(lang: Lang, dailyClaimed: boolean) {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;

    await Notifications.cancelAllScheduledNotificationsAsync();

    const urgencyMsg =
      lang === 'ko'
        ? '[시스템] 일일 퀘스트 마감 임박! 2시간 30분 남았습니다.'
        : lang === 'mn'
        ? '[СИСТЕМ] Өдрийн даалгавар дуусахад 2 цаг 30 мин үлдлээ!'
        : '[SYSTEM] Quête du jour bientôt expirée ! Sauve ton streak.';

    if (!dailyClaimed) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'ARISE SYSTEM', body: urgencyMsg },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: 21,
          minute: 30,
        },
      });
    }
  } catch {
    // Ignore on unsupported simulators/devices
  }
}
