import { useCallback, useEffect } from "react";
import { AppState } from "react-native";
import { useAchievementsControllerMe } from "../api/achievements/achievements";
import { useAuthStore } from "../store/useAuthStore";
import { useSocket } from "./useSocket";

export function useAchievements() {
  const kidId = useAuthStore((s) => s.userId);
  const role = useAuthStore((s) => s.role);
  const query = useAchievementsControllerMe({
    query: {
      queryKey: ["/api/v1/achievements/me", kidId],
      enabled: role === "KID" && !!kidId,
      retry: 1,
    },
  });
  const { refetch } = query;
  const refresh = useCallback(() => {
    if (role === "KID") void refetch();
  }, [refetch, role]);
  const { socket } = useSocket();
  useEffect(() => {
    const onEvent = (event: { kidId?: string }) => {
      if (event.kidId === kidId) refresh();
    };
    socket?.on("achievement_progress_updated", onEvent);
    socket?.on("achievement_unlocked", onEvent);
    socket?.on("chore_updated", onEvent);
    socket?.on("reward_redeemed", onEvent);
    socket?.on("connect", refresh);
    const app = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      socket?.off("achievement_progress_updated", onEvent);
      socket?.off("achievement_unlocked", onEvent);
      socket?.off("chore_updated", onEvent);
      socket?.off("reward_redeemed", onEvent);
      socket?.off("connect", refresh);
      app.remove();
    };
  }, [kidId, refresh, socket]);
  return query;
}
