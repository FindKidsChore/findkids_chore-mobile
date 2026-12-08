package expo.modules.findkidscall

/** Pure protocol rules, shared by FCM and the JS/socket fallback. */
internal object CallEnvelope {
  const val MAX_RING_MS = 60_000L
  const val TOMBSTONE_MS = 180_000L
  val terminalTypes = setOf("CALL_CANCELLED", "CALL_ENDED", "CALL_ANSWERED_ELSEWHERE")

  fun canRing(data: Map<String, String>, userId: String?, now: Long): Boolean {
    val expiry = data["expiresAtMs"]?.toLongOrNull() ?: return false
    return !userId.isNullOrBlank() && data["recipientId"] == userId &&
      data["type"] == "INCOMING_CALL" &&
      !data["callId"].isNullOrBlank() && data.getValue("callId").length <= 200 &&
      data["callType"] in setOf("AUDIO", "VIDEO") &&
      expiry > now && expiry <= now + MAX_RING_MS + 5_000
  }
}
