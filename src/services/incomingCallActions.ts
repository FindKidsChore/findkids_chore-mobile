import type { NativeCallAction } from "./nativeIncomingCall";

type Auth = { token: string | null; userId: string | null };
type Session = {
  callId: string;
  status: "RINGING" | "CONNECTED";
  callMode: "DIRECT" | "GROUP";
};

/** Answers wait for signaling; declines use authenticated HTTP and retain their
 * native pending record until the server acknowledges the state transition. */
export function createIncomingActionHandler<T extends Session>(deps: {
  auth: () => Auth;
  connected: () => boolean;
  fetch: (callId: string) => Promise<T>;
  current: () => { callId?: string; status: string };
  answer: (session: T) => void;
  reject: (callId: string) => Promise<unknown> | void;
  complete: (callId: string) => Promise<void>;
  discard?: (callId: string) => void;
  isPending?: (callId: string) => Promise<boolean>;
  now?: () => number;
}) {
  const inFlight = new Set<string>();
  const completed = new Set<string>();
  return async (action: NativeCallAction) => {
    const auth = deps.auth();
    if (!auth.token || !auth.userId) return;
    if (action.action === "ANSWER" && !deps.connected()) return;
    if (inFlight.has(action.callId)) return;
    inFlight.add(action.callId);
    try {
      if (completed.has(action.callId)) {
        await deps.complete(action.callId);
        return;
      }
      if (
        action.recipientId !== auth.userId ||
        !Number.isFinite(Number(action.expiresAtMs)) ||
        Number(action.expiresAtMs) <= (deps.now?.() ?? Date.now())
      ) {
        deps.discard?.(action.callId);
        await deps.complete(action.callId);
        return;
      }
      if (action.action === "REJECT") {
        if (deps.isPending && !(await deps.isPending(action.callId))) return;
        // The endpoint validates invitation/family/status. A different local
        // active call must not prevent declining this native invitation.
        await deps.reject(action.callId);
        if (deps.auth().userId !== auth.userId || !deps.auth().token) return;
        deps.discard?.(action.callId);
        completed.add(action.callId);
        if (completed.size > 32)
          completed.delete(completed.values().next().value!);
        await deps.complete(action.callId);
        return;
      }
      const session = await deps.fetch(action.callId);
      if (deps.isPending && !(await deps.isPending(action.callId))) return;
      if (
        deps.auth().token !== auth.token ||
        deps.auth().userId !== auth.userId ||
        !deps.connected()
      )
        return;
      const current = deps.current();
      if (
        Number(action.expiresAtMs) <= (deps.now?.() ?? Date.now()) ||
        (session.status !== "RINGING" &&
          !(session.status === "CONNECTED" && session.callMode === "GROUP")) ||
        (current.status !== "IDLE" &&
          (current.callId !== action.callId ||
            current.status !== "INCOMING_RINGING"))
      ) {
        deps.discard?.(action.callId);
        await deps.complete(action.callId);
        return;
      }
      if (action.action === "ANSWER") deps.answer(session);
      completed.add(action.callId);
      if (completed.size > 32)
        completed.delete(completed.values().next().value!);
      await deps.complete(action.callId);
    } finally {
      inFlight.delete(action.callId);
    }
  };
}
