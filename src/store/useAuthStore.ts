import { create } from "zustand";

export const APP_ROLES = {
  PARENT: "PARENT",
  KID: "KID",
} as const;

export type Role = (typeof APP_ROLES)[keyof typeof APP_ROLES] | null;

interface AuthState {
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
  ) => void;
  updateToken: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  role: null,
  userId: null,
  name: null,
  avatarUrl: null,
  parentAlias: null,
  setAuth: (token, role, userId, name, avatarUrl, parentAlias) =>
    set({
      token,
      role,
      userId,
      name: name || null,
      avatarUrl: avatarUrl || null,
      parentAlias: parentAlias ?? null,
    }),
  updateToken: (token) => set({ token }),
  logout: () =>
    set({
      token: null,
      role: null,
      userId: null,
      name: null,
      avatarUrl: null,
      parentAlias: null,
    }),
}));
