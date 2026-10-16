import { useState } from "react";
import { Alert } from "react-native";

export const useMediaDeviceAction = () => {
  const [isPending, setIsPending] = useState(false);

  const run = async (action: () => Promise<unknown>, errorMessage: string) => {
    if (isPending) return;
    setIsPending(true);
    try {
      await action();
    } catch (error) {
      console.error(errorMessage, error);
      Alert.alert("Không thể đổi thiết bị", errorMessage);
    } finally {
      setIsPending(false);
    }
  };

  return { isPending, run };
};
