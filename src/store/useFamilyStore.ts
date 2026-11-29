import { create } from "zustand";

interface FamilyMember {
  id: string;
  name: string;
  role: "parent" | "kid";
  stars?: number;
  avatarUrl?: string;
}

interface FamilyState {
  familyId: string | null;
  members: FamilyMember[];
  selectedKidId: string | null;
  pendingOnboardingInvite: { kidId: string; kidName: string } | null;
  setFamily: (familyId: string, members: FamilyMember[]) => void;
  setSelectedKidId: (id: string | null) => void;
  setPendingOnboardingInvite: (
    invite: FamilyState["pendingOnboardingInvite"],
  ) => void;
}

export const useFamilyStore = create<FamilyState>((set) => ({
  familyId: null,
  members: [],
  selectedKidId: null,
  pendingOnboardingInvite: null,
  setFamily: (familyId, members) => set({ familyId, members }),
  setSelectedKidId: (id) => set({ selectedKidId: id }),
  setPendingOnboardingInvite: (pendingOnboardingInvite) =>
    set({ pendingOnboardingInvite }),
}));
