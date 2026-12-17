import { create } from "zustand";
import {
  authSessionStorage,
  type AuthSessionStorage,
  type SavedAuthSession,
} from "../services/authSessionStorage";

export const APP_ROLES = {
  PARENT: "PARENT",
  KID: "KID",
} as const;

export type Role = (typeof APP_ROLES)[keyof typeof APP_ROLES] | null;

interface AuthState {
  hasHydrated: boolean;
  storageError: "restore" | "save" | null;
  token: string | null;
  role: Role;
  userId: string | null;
  name: string | null;
  avatarUrl: string | null;
  parentAlias: string | null;
  setAuth: (
    token: string,
    role: Role,
    userId: string,
    name?: string,
    avatarUrl?: string,
    parentAlias?: string | null,
  ) => Promise<void>;
  updateToken: (token: string) => Promise<void>;
  logout: () => Promise<void>;
  hydrateAuth: () => Promise<void>;
  retryAuthStorage: () => Promise<void>;
}

const emptyAuth = {
  token: null,
  role: null as Role,
  userId: null,
  name: null,
  avatarUrl: null,
  parentAlias: null,
};

export function createAuthStore(storage: AuthSessionStorage) {
  let queue: Promise<unknown> = Promise.resolve();
  let revision = 0;
  let hydration: Promise<void> | null = null;
  const enqueue = <T>(operation: () => Promise<T>): Promise<T> => {
    const next = queue.then(operation);
    queue = next.catch(() => {});
    return next;
  };
  return create<AuthState>((set, get) => {
    const save = () => {
      const version = ++revision;
      const { token, role, userId } = get();
      const session: SavedAuthSession | null =
        token && role && userId ? { token, role, userId } : null;
      return enqueue(() =>
        session ? storage.write(session) : storage.clear(),
      ).then(
        () => {
          if (version === revision) set({ storageError: null });
        },
        () => {
          if (version === revision) set({ storageError: "save" });
        },
      );
    };
    return {
      ...emptyAuth,
      hasHydrated: false,
      storageError: null,
      setAuth: (token, role, userId, name, avatarUrl, parentAlias) => {
        const current = get();
        const changed =
          current.token !== token ||
          current.role !== role ||
          current.userId !== userId;
        set({
          token,
          role,
          userId,
          name: name || null,
          avatarUrl: avatarUrl || null,
          parentAlias: parentAlias ?? null,
          hasHydrated: true,
        });
        return changed ? save() : Promise.resolve();
      },
      updateToken: (token) => {
        if (!get().userId || !get().role || get().token === token)
          return Promise.resolve();
        set({ token });
        return save();
      },
      logout: () => {
        set({ ...emptyAuth, hasHydrated: true, storageError: null });
        return save();
      },
      hydrateAuth: () => {
        if (get().hasHydrated) return Promise.resolve();
        if (hydration) return hydration;
        const version = revision;
        set({ storageError: null });
        hydration = enqueue(() => storage.read())
          .then(
            (session) => {
              if (version !== revision) return;
              set({
                ...emptyAuth,
                ...session,
                hasHydrated: true,
                storageError: null,
              });
            },
            () => {
              if (version === revision) set({ storageError: "restore" });
            },
          )
          .finally(() => {
            hydration = null;
          });
        return hydration;
      },
      retryAuthStorage: () =>
        get().hasHydrated ? save() : get().hydrateAuth(),
    };
  });
}
export const useAuthStore = createAuthStore(authSessionStorage);
