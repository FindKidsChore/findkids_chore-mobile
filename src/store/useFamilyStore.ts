import { create } from 'zustand';

interface FamilyMember {
  id: string;
  name: string;
  role: 'parent' | 'kid';
  stars?: number;
  avatarUrl?: string;
}

interface FamilyState {
  familyId: string | null;
  members: FamilyMember[];
  setFamily: (familyId: string, members: FamilyMember[]) => void;
}

export const useFamilyStore = create<FamilyState>((set) => ({
  familyId: null,
  members: [],
  setFamily: (familyId, members) => set({ familyId, members }),
}));
