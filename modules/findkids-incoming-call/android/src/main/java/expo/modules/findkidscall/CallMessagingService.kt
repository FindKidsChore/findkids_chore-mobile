package expo.modules.findkidscall

import com.google.firebase.messaging.RemoteMessage
import expo.modules.notifications.service.ExpoFirebaseMessagingService

class CallMessagingService : ExpoFirebaseMessagingService() {
  override fun onMessageReceived(message: RemoteMessage) {
    val data = message.data
    when (data["type"]) {
      "INCOMING_CALL" -> {
        val envelope = data.toMutableMap()
        // Compatibility with Core builds that predate explicit ring deadlines.
        envelope.putIfAbsent("expiresAtMs", (message.sentTime + CallEnvelope.MAX_RING_MS).toString())
        IncomingCalls.receive(this, envelope)
      }
      in CallEnvelope.terminalTypes -> IncomingCalls.receiveTerminal(this, data)
      else -> super.onMessageReceived(message)
    }
  }
}
