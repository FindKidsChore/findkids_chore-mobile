package expo.modules.findkidscall

import org.junit.Assert.*
import org.junit.Test

class CallEnvelopeTest {
  private val call = mapOf("type" to "INCOMING_CALL", "callId" to "call-1", "recipientId" to "receiver", "callType" to "AUDIO", "expiresAtMs" to "61000")

  @Test fun acceptsUnexpiredAudioAndVideoForTheRegisteredRecipient() {
    assertTrue(CallEnvelope.canRing(call, "receiver", 1000))
    assertTrue(CallEnvelope.canRing(call + ("callType" to "VIDEO"), "receiver", 1000))
  }

  @Test fun rejectsExpiredOrMalformedDeadlines() {
    assertFalse(CallEnvelope.canRing(call, "receiver", 61000))
    assertFalse(CallEnvelope.canRing(call + ("expiresAtMs" to "NaN"), "receiver", 1000))
    assertFalse(CallEnvelope.canRing(call + ("expiresAtMs" to "9000000"), "receiver", 1000))
  }

  @Test fun isolatesRecipientAndSignedOutDevice() {
    assertFalse(CallEnvelope.canRing(call, "other-user", 1000))
    assertFalse(CallEnvelope.canRing(call, null, 1000))
  }

  @Test fun terminalAndInvalidTypesNeverRing() {
    CallEnvelope.terminalTypes.forEach { assertFalse(CallEnvelope.canRing(call + ("type" to it), "receiver", 1000)) }
    assertFalse(CallEnvelope.canRing(call + ("callType" to "INVALID"), "receiver", 1000))
    assertFalse(CallEnvelope.canRing(call + ("callId" to ""), "receiver", 1000))
  }
}
