import { useEffect } from "react";
import { Alert, AppState } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { useGlobalSearchParams, usePathname, useRouter } from "expo-router";
import { useSocket } from "./useSocket";
import { useAuthStore } from "../store/useAuthStore";
import { useCallStore } from "../store/useCallStore";
import { sessionEvents } from "../utils/session-events";
import { clearProfileDeviceData } from "../utils/clear-profile-device-data";
import { getAuthControllerGetMeQueryKey } from "../api/language/language";
import { useTranslation } from "../i18n/useTranslation";

export function useProfileLifecycle() {
  const { socket } = useSocket();
  const token = useAuthStore((s) => s.token);
  const userId = useAuthStore((s) => s.userId);
  const client = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const viewedId =
    pathname === "/kid-profile"
      ? String(params.kidId ?? params.id ?? "")
      : pathname === "/parent-profile"
        ? String(params.parentId ?? "")
        : "";
  const { language } = useTranslation();
  useEffect(() => {
    if (!token || !userId) return;
    const expire = (expected: string, deleted = false) => {
      if (useAuthStore.getState().token !== expected) return;
      // Synchronous auth reset prevents duplicate 401/socket callbacks from acting.
      useAuthStore.getState().logout();
      useCallStore.getState().resetCallState();
      void client.cancelQueries();
      client.clear();
      void clearProfileDeviceData(userId);
      router.replace("/(auth)/sign-in");
      Alert.alert(
        language === "vi" ? "Phiên đăng nhập đã kết thúc" : "Session ended",
        language === "vi"
          ? deleted
            ? "Hồ sơ này đã bị xóa khỏi gia đình."
            : "Vui lòng đăng nhập lại để tiếp tục."
          : deleted
            ? "This profile has been removed from the family."
            : "Please sign in again to continue.",
      );
    };
    const onDeleted = (event: { userId?: string }) => {
      if (event.userId === userId) expire(token, true);
    };
    const onRevoked = (event: { userId?: string }) => {
      if (event.userId === userId) expire(token);
    };
    const onFamily = (event: { userId?: string }) => {
      if (event.userId === userId) {
        expire(token, true);
        return;
      }
      if (event.userId)
        client.removeQueries({
          predicate: (query) =>
            JSON.stringify(query.queryKey).includes(event.userId!),
        });
      void client.invalidateQueries();
      if (viewedId && viewedId === event.userId)
        router.replace("/family-settings");
    };
    const refresh = () => {
      if (useAuthStore.getState().token !== token) return;
      void client.refetchQueries({
        queryKey: getAuthControllerGetMeQueryKey(),
        type: "active",
      });
      void client.invalidateQueries();
    };
    socket?.on("profile_deleted", onDeleted);
    socket?.on("session_revoked", onRevoked);
    socket?.on("family_member_deleted", onFamily);
    socket?.on("connect", refresh);
    const app = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    const unsubscribe = sessionEvents.subscribe(expire);
    return () => {
      socket?.off("profile_deleted", onDeleted);
      socket?.off("session_revoked", onRevoked);
      socket?.off("family_member_deleted", onFamily);
      socket?.off("connect", refresh);
      app.remove();
      unsubscribe();
    };
  }, [client, language, router, socket, token, userId, viewedId]);
}
