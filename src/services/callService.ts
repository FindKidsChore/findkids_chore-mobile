import * as ImagePicker from "expo-image-picker";
import { requestRecordingPermissionsAsync } from "expo-audio";

import type { CallType } from "../store/useCallStore";

export interface LiveKitTokenResponse {
  token: string;
  wsUrl: string;
}

export const createCallId = (userId: string): string =>
  `${Date.now()}-${userId}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * Xin quyền trước khi phát signaling để thiết bị nhận không bị đổ chuông
 * cho một cuộc gọi mà caller không thể mở microphone/camera.
 */
export const requestCallPermissions = async (
  callType: CallType,
): Promise<boolean> => {
  const microphonePermission = await requestRecordingPermissionsAsync();
  if (!microphonePermission.granted) return false;

  if (callType === "VIDEO") {
    const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
    if (!cameraPermission.granted) return false;
  }

  return true;
};
