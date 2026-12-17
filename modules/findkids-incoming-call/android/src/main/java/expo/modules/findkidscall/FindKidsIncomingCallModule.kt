package expo.modules.findkidscall

import android.app.NotificationManager
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class FindKidsIncomingCallModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("FindKidsIncomingCall")
    Events("onCallEvent")
    OnCreate {
      IncomingCalls.listener = { event -> sendEvent("onCallEvent", event) }
    }
    OnDestroy { IncomingCalls.listener = null }
    AsyncFunction("configure") { userId: String?, labels: Map<String, String> ->
      IncomingCalls.configure(requireNotNull(appContext.reactContext), userId, labels)
    }
    AsyncFunction("showIncoming") { callId: String ->
      val context = requireNotNull(appContext.reactContext)
      IncomingCalls.active(context)?.takeIf { it["callId"] == callId }?.let { IncomingCalls.receive(context, it) }
    }
    AsyncFunction("dismiss") { callId: String ->
      IncomingCalls.close(requireNotNull(appContext.reactContext), callId)
    }
    AsyncFunction("getPendingAction") { IncomingCalls.pendingAction(requireNotNull(appContext.reactContext)) }
    AsyncFunction("getActiveCall") {
      val context = requireNotNull(appContext.reactContext)
      IncomingCalls.active(context)?.let { call ->
        if ((call["expiresAtMs"]?.toLongOrNull() ?: 0) > System.currentTimeMillis()) call
        else { call["callId"]?.let { IncomingCalls.close(context, it) }; null }
      }
    }
    AsyncFunction("completeAction") { callId: String ->
      IncomingCalls.completeAction(requireNotNull(appContext.reactContext), callId)
    }
    AsyncFunction("getPermissions") {
      val context = requireNotNull(appContext.reactContext)
      IncomingCalls.ensureChannel(context)
      val manager = context.getSystemService(NotificationManager::class.java)
      mapOf("notifications" to manager.areNotificationsEnabled(),
        "channel" to (Build.VERSION.SDK_INT < 26 || manager.getNotificationChannel(IncomingCalls.CHANNEL)?.importance != NotificationManager.IMPORTANCE_NONE),
        "fullScreen" to (Build.VERSION.SDK_INT < 34 || manager.canUseFullScreenIntent()))
    }
    AsyncFunction("openSettings") {
      val context = requireNotNull(appContext.reactContext)
      val manager = context.getSystemService(NotificationManager::class.java)
      val appSettings = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:${context.packageName}"))
      val intent = when {
        !manager.areNotificationsEnabled() && Build.VERSION.SDK_INT >= 26 ->
          Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
        Build.VERSION.SDK_INT >= 34 && !manager.canUseFullScreenIntent() ->
          Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:${context.packageName}"))
        Build.VERSION.SDK_INT >= 26 ->
          Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName).putExtra(Settings.EXTRA_CHANNEL_ID, IncomingCalls.CHANNEL)
        else -> appSettings
      }
      context.startActivity((if (intent.resolveActivity(context.packageManager) != null) intent else appSettings).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }
    AsyncFunction("shouldPromptForFullScreen") {
      val context = requireNotNull(appContext.reactContext)
      val manager = context.getSystemService(NotificationManager::class.java)
      val store = context.getSharedPreferences("findkids-incoming-call", android.content.Context.MODE_PRIVATE)
      val prompt = Build.VERSION.SDK_INT >= 34 && !manager.canUseFullScreenIntent() && !store.getBoolean("permissionPrompted", false)
      if (prompt) store.edit().putBoolean("permissionPrompted", true).apply()
      prompt
    }
  }
}
