import { useEffect, useState } from "react";

const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
    .toString()
    .padStart(2, "0")}`;
};

export const useCallTimer = (connectedAt: number | null) => {
  const [duration, setDuration] = useState("00:00");

  useEffect(() => {
    if (!connectedAt) {
      setDuration("00:00");
      return;
    }

    // Đồng hồ dựa trên timestamp chung để không bị trôi khi JS thread chậm.
    const updateDuration = () => {
      const seconds = Math.max(
        0,
        Math.floor((Date.now() - connectedAt) / 1000),
      );
      setDuration(formatDuration(seconds));
    };
    updateDuration();
    const interval = setInterval(updateDuration, 1_000);
    return () => clearInterval(interval);
  }, [connectedAt]);

  return duration;
};
