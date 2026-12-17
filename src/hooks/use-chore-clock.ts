import { useEffect, useState } from "react";
import { AppState } from "react-native";

// Refresh at the minute boundary and when returning from the background.
export function useChoreClock(visible: boolean) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!visible) return;
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      clearTimeout(timer);
      setNow(new Date());
      timer = setTimeout(refresh, 60000 - (Date.now() % 60000) + 5);
    };
    refresh();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [visible]);
  return now;
}
