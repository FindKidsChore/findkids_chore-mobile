import { requireOptionalNativeModule, NativeModule } from "expo-modules-core";
import { Platform } from "react-native";
import type { CallSession } from "../store/useCallStore";

export interface NativeCallAction {
  callId: string;
  recipientId: string;
  action: "ANSWER" | "REJECT";
  expiresAtMs: string;
}

type CallEvents = {
  onCallEvent: (event: {
    event: "incoming" | "ended" | "action";
    callId: string;
  }) => void;
};

declare class IncomingCallModule extends NativeModule<CallEvents> {
  configure(
    userId: string | null,
    labels: Record<string, string>,
  ): Promise<void>;
  showIncoming(callId: string): Promise<void>;
  dismiss(callId: string): Promise<void>;
  getActiveCall(): Promise<{ callId: string } | null>;
  getPendingAction(): Promise<NativeCallAction | null>;
  completeAction(callId: string): Promise<void>;
  getPermissions(): Promise<{
    notifications: boolean;
    channel: boolean;
    fullScreen: boolean;
  }>;
  shouldPromptForFullScreen(): Promise<boolean>;
  openSettings(): Promise<void>;
}

export const nativeIncomingCall =
  Platform.OS === "android"
    ? requireOptionalNativeModule<IncomingCallModule>("FindKidsIncomingCall")
    : null;

export function dismissNativeCall(callId: string) {
  void nativeIncomingCall?.dismiss(callId).catch(() => {
    console.warn("Không thể đóng thông báo cuộc gọi.");
  });
}

export function showNativeIncomingCall(session: CallSession) {
  // Only surface calls registered by an actual FCM push. A socket-only incoming
  // event must not bypass the account's server-side push notification preference.
  void nativeIncomingCall
    ?.showIncoming(session.callId)
    .catch(() =>
      console.warn("Không thể hiển thị cuộc gọi trên màn hình khóa."),
    );
}
