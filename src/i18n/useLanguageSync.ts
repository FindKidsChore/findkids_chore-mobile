import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { AppState } from "react-native";
import {
  authControllerUpdateLanguage,
  getAuthControllerGetMeQueryKey,
} from "../api/language/language";
import type { AuthUserDto } from "../api/language/schemas";
import { APP_ROLES, useAuthStore } from "../store/useAuthStore";
import { getLanguage, isLanguage, rememberLanguage } from "./locale";

export function useLanguageSync(
  profile: AuthUserDto | undefined,
  dataUpdatedAt: number,
) {
  const userId = useAuthStore((state) => state.userId);
  const role = useAuthStore((state) => state.role);
  const client = useQueryClient();

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active" && userId && role === APP_ROLES.PARENT) {
        void client.invalidateQueries({
          queryKey: getAuthControllerGetMeQueryKey(),
        });
      }
    });
    return () => subscription.remove();
  }, [client, role, userId]);

  const profileId = profile?.id;
  const saved = profile?.language;
  useEffect(() => {
    if (role !== APP_ROLES.PARENT || !userId || userId !== profileId) return;
    if (isLanguage(saved)) {
      rememberLanguage(userId, saved);
      return;
    }
    if (saved !== null) return;

    let active = true;
    const key = getAuthControllerGetMeQueryKey();
    void authControllerUpdateLanguage({
      language: getLanguage(),
      initialize: true,
    })
      .then((result) => {
        if (
          !active ||
          useAuthStore.getState().userId !== userId ||
          !isLanguage(result.language)
        )
          return;
        const current = client.getQueryData<AuthUserDto>(key);
        if (current?.id !== userId || isLanguage(current.language)) return;
        rememberLanguage(userId, result.language);
        client.setQueryData<AuthUserDto>(key, (current) =>
          current?.id === userId
            ? { ...current, language: result.language }
            : current,
        );
      })
      .catch(() => {
        // Keep the local default and retry when the profile is fetched again.
      });
    return () => {
      active = false;
    };
  }, [client, profileId, role, saved, userId, dataUpdatedAt]);
}
