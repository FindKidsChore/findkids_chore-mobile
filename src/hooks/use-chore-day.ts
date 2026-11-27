import { useEffect, useState } from "react";
import { AppState } from "react-native";

import { choreWindow } from "../utils/chore-day";
export { choreWindow, instanceIds } from "../utils/chore-day";
export function useChoreToday() {
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const refresh = () =>
      setToday((previous) => {
        const now = new Date();
        return previous.toDateString() === now.toDateString() ? previous : now;
      });
    const timer = setTimeout(
      refresh,
      Math.max(1, Date.parse(choreWindow(today).dateTo) - Date.now()),
    );
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [today]);
  return today;
}
