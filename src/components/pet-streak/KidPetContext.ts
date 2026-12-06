import { useFocusEffect } from "expo-router";
import { createContext, useCallback, useContext, useRef } from "react";
import type { PetStreakStatusDto } from "../../api/pet-streak/schemas";

interface KidPetContextValue {
  status?: PetStreakStatusDto;
  open: () => void;
  refresh: () => void;
  setBlocked: (token: object, blocked: boolean) => void;
}

export const KidPetContext = createContext<KidPetContextValue | null>(null);

export const useKidPet = () => useContext(KidPetContext);

export function useKidPetBlock(blocked: boolean) {
  const setBlocked = useContext(KidPetContext)?.setBlocked;
  const token = useRef({}).current;
  useFocusEffect(
    useCallback(() => {
      if (!blocked || !setBlocked) return;
      setBlocked(token, true);
      return () => setBlocked(token, false);
    }, [blocked, setBlocked, token]),
  );
}
