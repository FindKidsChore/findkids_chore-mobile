package expo.modules.findkidscall

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class CallActionReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    intent.getStringExtra("callId")?.let { IncomingCalls.queueAction(context, it, "REJECT") }
  }
}
