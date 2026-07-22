import { create } from 'zustand';

interface Chore {
  id: string;
  title: string;
  rewardStars: number;
  status: 'pending' | 'completed' | 'approved' | 'rejected';
}

interface ChoreState {
  chores: Chore[];
  setChores: (chores: Chore[]) => void;
  updateChoreStatus: (id: string, status: Chore['status']) => void;
}

export const useChoreStore = create<ChoreState>((set) => ({
  chores: [],
  setChores: (chores) => set({ chores }),
  updateChoreStatus: (id, status) =>
    set((state) => ({
      chores: state.chores.map((c) => (c.id === id ? { ...c, status } : c)),
    })),
}));
