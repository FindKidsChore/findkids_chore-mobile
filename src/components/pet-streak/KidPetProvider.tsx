import { useQueryClient } from "@tanstack/react-query";
import { useRouter, useSegments } from "expo-router";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState, Keyboard, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  getPetStreakControllerGetStatusQueryKey,
  usePetStreakControllerGetStatus,
  usePetStreakControllerRename,
  usePetStreakControllerRestore,
} from "../../api/pet-streak/pet-streak";
import type { PetStreakStatusDto } from "../../api/pet-streak/schemas";
import { useSocket } from "../../hooks/useSocket";
import { useCallStore } from "../../store/useCallStore";
import { KidPetContext } from "./KidPetContext";
import { getPetArtwork, PetBubble } from "./PetBubble";
import { PetStreakSheet } from "./PetStreakSheet";
import { AchievementCelebration } from "../achievements/AchievementCelebration";
import {
  defaultPetPreferences,
  loadPetPreferences,
  type PetPreferences,
  savePetPreferences,
} from "./pet-preferences";

export const KID_TAB_HEIGHT = 60;
const PET_EDGE_GAP = 8;

export function KidPetProvider({
  kidId,
  children,
}: {
  kidId: string;
  children: ReactNode;
}) {
  const [segments] = useSegments();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [preferences, setPreferences] = useState<PetPreferences>();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [blockers, setBlockers] = useState<Set<object>>(() => new Set());
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const restoreInFlight = useRef(false);
  const callStatus = useCallStore((state) => state.status);
  const { socket } = useSocket();
  const client = useQueryClient();
  const queryKey = [...getPetStreakControllerGetStatusQueryKey(), kidId];
  const { data, isLoading, isError, refetch } = usePetStreakControllerGetStatus(
    {
      query: { queryKey, retry: 1 },
    },
  );
  const {
    mutate: restore,
    reset: resetRestore,
    isPending: restoring,
    isError: restoreError,
  } = usePetStreakControllerRestore();
  const { mutateAsync: rename } = usePetStreakControllerRename();

  const refresh = useCallback(() => {
    void refetch();
  }, [refetch]);
  const open = useCallback(() => {
    resetRestore();
    setDetailsOpen(true);
    refresh();
  }, [refresh, resetRestore]);
  const setBlocked = useCallback((token: object, blocked: boolean) => {
    setBlockers((previous) => {
      if (previous.has(token) === blocked) return previous;
      const next = new Set(previous);
      if (blocked) next.add(token);
      else next.delete(token);
      return next;
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    void loadPetPreferences(kidId).then((saved) => {
      if (mounted) setPreferences((current) => current ?? saved);
    });
    return () => {
      mounted = false;
    };
  }, [kidId]);

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardVisible(true),
    );
    const hide = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardVisible(false),
    );
    const app = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setKeyboardVisible(Keyboard.isVisible());
        refresh();
      }
    });
    return () => {
      show.remove();
      hide.remove();
      app.remove();
    };
  }, [refresh]);

  useEffect(() => {
    if (!socket) return;
    const onChore = (event: { kidId?: string }) => {
      if (event?.kidId === kidId) refresh();
    };
    socket.on("chore_reviewed", onChore);
    socket.on("chore_submitted", onChore);
    socket.on("connect", refresh);
    return () => {
      socket.off("chore_reviewed", onChore);
      socket.off("chore_submitted", onChore);
      socket.off("connect", refresh);
    };
  }, [kidId, refresh, socket]);

  useEffect(() => {
    if (!data) return;
    const delay =
      Date.parse(data.nextTransitionAt) - Date.parse(data.serverTime);
    if (!Number.isFinite(delay)) return;
    const timer = setTimeout(refresh, Math.max(1000, delay + 250));
    return () => clearTimeout(timer);
  }, [data, refresh]);

  const changePreferences = (next: PetPreferences) => {
    setPreferences(next);
    savePetPreferences(kidId, next);
  };
  const current = preferences ?? defaultPetPreferences;
  const artwork = data ? getPetArtwork(data) : undefined;
  const left = insets.left + PET_EDGE_GAP;
  const top = insets.top + PET_EDGE_GAP;
  const right =
    viewport.width - (artwork?.width ?? 0) - insets.right - PET_EDGE_GAP;
  const bottom =
    viewport.height -
    (artwork?.height ?? 0) -
    KID_TAB_HEIGHT -
    insets.bottom -
    PET_EDGE_GAP;
  const surfaceVisible =
    segments === "(kid)" && callStatus === "IDLE" && blockers.size === 0;
  const showBubble =
    surfaceVisible &&
    !detailsOpen &&
    !keyboardVisible &&
    preferences &&
    !preferences.hidden &&
    right >= left &&
    bottom >= top &&
    (data?.state === "ACTIVE" || data?.state === "FROZEN");

  return (
    <KidPetContext.Provider value={{ status: data, open, refresh, setBlocked }}>
      <View
        style={styles.root}
        onLayout={({ nativeEvent: { layout } }) => {
          setViewport({ width: layout.width, height: layout.height });
        }}
      >
        {children}
        <AchievementCelebration
          allowed={surfaceVisible && !detailsOpen && !keyboardVisible}
        />
        {showBubble && data && artwork && (
          <View pointerEvents="box-none" style={styles.overlay}>
            <PetBubble
              pet={data}
              name={data.name ?? ""}
              artwork={artwork}
              position={current.position}
              bounds={{ left, top, right, bottom }}
              onMove={(position) => changePreferences({ ...current, position })}
              onOpen={open}
            />
          </View>
        )}
      </View>
      <PetStreakSheet
        visible={surfaceVisible && detailsOpen}
        status={data}
        loading={isLoading}
        loadError={isError}
        restoring={restoring}
        restoreError={restoreError}
        preferences={preferences}
        onClose={() => setDetailsOpen(false)}
        onOpenTasks={() => {
          setDetailsOpen(false);
          router.navigate("/(kid)/chores");
        }}
        onRetry={refresh}
        onRestore={() => {
          if (
            restoreInFlight.current ||
            data?.state !== "LOST" ||
            !data.restoresRemaining
          )
            return;
          restoreInFlight.current = true;
          restore(undefined, {
            onSuccess: (updated) => {
              client.setQueryData(queryKey, updated);
              void client.invalidateQueries({ queryKey, exact: true });
            },
            onError: refresh,
            onSettled: () => {
              restoreInFlight.current = false;
            },
          });
        }}
        onToggleHidden={() =>
          changePreferences({ ...current, hidden: !current.hidden })
        }
        onRename={async (name) => {
          const updated = await rename({ data: { name } });
          await client.cancelQueries({ queryKey, exact: true });
          client.setQueryData<PetStreakStatusDto>(queryKey, (previous) =>
            previous ? { ...previous, name: updated.name } : previous,
          );
          void client.invalidateQueries({ queryKey, exact: true });
        }}
      />
    </KidPetContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFill, zIndex: 20 },
});
