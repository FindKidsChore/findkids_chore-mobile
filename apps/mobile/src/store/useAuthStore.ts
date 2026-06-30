import { create } from 'zustand';

type Role = 'parent' | 'kid' | null;

interface AuthState {
  token: string | null;
  role: Role;
  userId: string | null;
  setAuth: (token: string, role: Role, userId: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  role: null,
  userId: null,
  setAuth: (token, role, userId) => set({ token, role, userId }),
  logout: () => set({ token: null, role: null, userId: null }),
}));
