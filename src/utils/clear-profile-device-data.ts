import * as Notifications from "expo-notifications";
import { removePetPreferences } from "../components/pet-streak/pet-preferences";
import { useAuthStore } from "../store/useAuthStore";

export async function clearProfileDeviceData(userId: string) {
  try {
    removePetPreferences(userId);
  } catch {
    /* already removed */
  }
  try {
    const alarms = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      alarms
        .filter((alarm) => alarm.identifier.startsWith("findkids:"))
        .map((alarm) => {
          const current = useAuthStore.getState().userId;
          // A new login must never have its reminders cleared by an old async cleanup.
          if (current && current !== userId) return;
          return Notifications.cancelScheduledNotificationAsync(
            alarm.identifier,
          );
        }),
    );
  } catch {
    /* notification APIs may be unavailable on web */
  }
}
