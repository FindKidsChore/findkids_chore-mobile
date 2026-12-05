import {
  getNotificationsControllerGetPushPreferencesQueryKey,
  useNotificationsControllerGetPushPreferences,
} from "../api/push-preferences/push-preferences";
import { APP_ROLES, useAuthStore } from "../store/useAuthStore";

export function usePushPreferences() {
  const userId = useAuthStore((state) => state.userId);
  const role = useAuthStore((state) => state.role);
  return useNotificationsControllerGetPushPreferences({
    query: {
      queryKey: [
        ...getNotificationsControllerGetPushPreferencesQueryKey(),
        userId,
      ],
      enabled: !!userId && role === APP_ROLES.PARENT,
      refetchOnMount: "always",
    },
  });
}
