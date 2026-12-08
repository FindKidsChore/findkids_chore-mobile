package expo.modules.findkidscall

import android.app.ActivityManager
import android.app.ActivityOptions
import android.app.KeyguardManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.Person
import org.json.JSONObject

/** No credentials are persisted here. Native UI actions are revalidated by the
 * authenticated JS session before signaling or fetching any media credentials. */
internal object IncomingCalls {
  const val CHANNEL = "incoming-calls-v2"
  const val CHANGED = "expo.modules.findkidscall.STATE_CHANGED"
  private const val NOTIFICATION_ID = 7401
  private const val PREFS = "findkids-incoming-call"
  var listener: ((Map<String, String>) -> Unit)? = null

  private fun prefs(context: Context) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
  private fun decode(json: String?): Map<String, String>? = try {
    json?.let { value -> JSONObject(value).let { obj -> obj.keys().asSequence().associateWith { obj.getString(it) } } }
  } catch (_: Exception) { null }

  @Synchronized fun configure(context: Context, userId: String?, labels: Map<String, String>) {
    val store = prefs(context)
    if (store.getString("userId", null) != userId) {
      active(context)?.get("callId")?.let { cancelNotification(context, it) }
      store.edit().clear().apply()
      changed(context)
    }
    store.edit().putString("userId", userId).putString("labels", JSONObject(labels).toString()).apply()
    ensureChannel(context)
  }

  fun label(context: Context, key: String, fallback: String): String =
    decode(prefs(context).getString("labels", null))?.get(key) ?: fallback

  fun ensureChannel(context: Context) {
    if (Build.VERSION.SDK_INT < 26) return
    val channel = NotificationChannel(CHANNEL, label(context, "channel", "Cuộc gọi đến"), NotificationManager.IMPORTANCE_HIGH)
    channel.lockscreenVisibility = android.app.Notification.VISIBILITY_PUBLIC
    channel.enableVibration(true)
    channel.vibrationPattern = longArrayOf(0, 500, 250, 500)
    channel.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE), AudioAttributes.Builder()
      .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
    context.getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
  }

  fun active(context: Context): Map<String, String>? = decode(prefs(context).getString("active", null))

  private fun tombstones(context: Context): Map<String, String> =
    decode(prefs(context).getString("closed", null)).orEmpty().filterValues { (it.toLongOrNull() ?: 0) > System.currentTimeMillis() }

  @Synchronized fun receive(context: Context, data: Map<String, String>) {
    val now = System.currentTimeMillis()
    if (!CallEnvelope.canRing(data, prefs(context).getString("userId", null), now)) return
    val id = data.getValue("callId")
    if (tombstones(context).containsKey(id)) return
    val previous = active(context)
    if (previous != null && previous["callId"] != id && (previous["expiresAtMs"]?.toLongOrNull() ?: 0) > now) return
    prefs(context).edit().putString("active", JSONObject(data).toString()).apply()
    val state = ActivityManager.RunningAppProcessInfo().also { ActivityManager.getMyMemoryState(it) }
    val locked = context.getSystemService(KeyguardManager::class.java).isKeyguardLocked
    val background = state.importance != ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND
    if ((locked || background) && prefs(context).getString("shown", null) != id) {
      showNotification(context, data)
    }
    listener?.invoke(mapOf("event" to "incoming", "callId" to id))
  }

  @Synchronized fun receiveTerminal(context: Context, data: Map<String, String>) {
    if (data["recipientId"] != prefs(context).getString("userId", null)) return
    val id = data["callId"] ?: return
    close(context, id)
    listener?.invoke(mapOf("event" to "ended", "callId" to id))
  }

  @Synchronized fun close(context: Context, id: String) {
    val store = prefs(context)
    val closed = tombstones(context).toMutableMap()
    closed[id] = (System.currentTimeMillis() + CallEnvelope.TOMBSTONE_MS).toString()
    val editor = store.edit().putString("closed", JSONObject(closed.entries.toList().takeLast(64).associate { it.toPair() }).toString())
    if (active(context)?.get("callId") == id) editor.remove("active").remove("shown")
    if (pendingAction(context)?.get("callId") == id) editor.remove("pending")
    editor.apply()
    cancelNotification(context, id)
    changed(context)
  }

  @Synchronized fun queueAction(context: Context, id: String, action: String) {
    val call = active(context) ?: return
    if (call["callId"] != id || (call["expiresAtMs"]?.toLongOrNull() ?: 0) <= System.currentTimeMillis()) return
    // close suppresses duplicate socket/FCM delivery. Preserve the action until JS acknowledges it.
    close(context, id)
    val pending = call + mapOf("action" to action)
    prefs(context).edit().putString("pending", JSONObject(pending).toString()).apply()
    listener?.invoke(mapOf("event" to "action", "callId" to id))
  }

  fun pendingAction(context: Context): Map<String, String>? {
    val pending = decode(prefs(context).getString("pending", null)) ?: return null
    if ((pending["expiresAtMs"]?.toLongOrNull() ?: 0) <= System.currentTimeMillis()) {
      prefs(context).edit().remove("pending").apply()
      return null
    }
    return pending
  }

  @Synchronized fun completeAction(context: Context, id: String) {
    if (pendingAction(context)?.get("callId") == id) prefs(context).edit().remove("pending").apply()
  }

  private fun changed(context: Context) {
    context.sendBroadcast(Intent(CHANGED).setPackage(context.packageName))
  }

  private fun cancelNotification(context: Context, id: String) {
    context.getSystemService(NotificationManager::class.java).cancel(id, NOTIFICATION_ID)
  }

  private fun activityIntent(context: Context, id: String, action: String): PendingIntent {
    val intent = Intent(context, IncomingCallActivity::class.java)
      .setAction("findkids.call.$id.$action").putExtra("callId", id).putExtra("action", action)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
    val options = if (Build.VERSION.SDK_INT >= 35) ActivityOptions.makeBasic().apply {
      // Only immutable, explicit, app-private call intents receive this privilege.
      setPendingIntentCreatorBackgroundActivityStartMode(ActivityOptions.MODE_BACKGROUND_ACTIVITY_START_ALLOWED)
    }.toBundle() else null
    return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE, options)
  }

  private fun showNotification(context: Context, data: Map<String, String>) {
    ensureChannel(context)
    val manager = context.getSystemService(NotificationManager::class.java)
    if (!manager.areNotificationsEnabled() || (Build.VERSION.SDK_INT >= 26 && manager.getNotificationChannel(CHANNEL)?.importance == NotificationManager.IMPORTANCE_NONE)) return
    val id = data.getValue("callId")
    val open = activityIntent(context, id, "OPEN")
    val answer = activityIntent(context, id, "ANSWER")
    val reject = PendingIntent.getBroadcast(context, 0, Intent(context, CallActionReceiver::class.java)
      .setAction("findkids.call.$id.REJECT").putExtra("callId", id), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    val person = Person.Builder().setName(data["callerName"].orEmpty().ifBlank { label(context, "relative", "Người thân") }).setImportant(true).build()
    val notification = NotificationCompat.Builder(context, CHANNEL)
      .setSmallIcon(context.resources.getIdentifier("notification_icon", "drawable", context.packageName).takeIf { it != 0 } ?: context.applicationInfo.icon)
      .setContentTitle(person.name)
      .setContentText(label(context, if (data["callType"] == "VIDEO") "video" else "audio", "Cuộc gọi đến"))
      .setStyle(NotificationCompat.CallStyle.forIncomingCall(person, reject, answer))
      .setCategory(NotificationCompat.CATEGORY_CALL).setPriority(NotificationCompat.PRIORITY_MAX)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC).setOngoing(true).setAutoCancel(false)
      .setOnlyAlertOnce(true).setColor(Color.rgb(163, 230, 53))
      .setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE))
      .setVibrate(longArrayOf(0, 500, 250, 500))
      .setContentIntent(open).setTimeoutAfter((data.getValue("expiresAtMs").toLong() - System.currentTimeMillis()).coerceAtLeast(1))
    if (Build.VERSION.SDK_INT < 34 || manager.canUseFullScreenIntent()) notification.setFullScreenIntent(open, true)
    try {
      val built = notification.build().apply { flags = flags or android.app.Notification.FLAG_INSISTENT }
      manager.notify(id, NOTIFICATION_ID, built)
      prefs(context).edit().putString("shown", id).apply()
    } catch (_: SecurityException) {
      // Permission can be revoked between the check and notify.
    }
  }
}
