package expo.modules.findkidscall

import android.app.Activity
import android.app.KeyguardManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.core.content.ContextCompat

/** Only this call UI is visible over the lock screen. The main app stays behind
 * the keyguard; answering asks Android to unlock before accessing media. */
class IncomingCallActivity : Activity() {
  private val handler = Handler(Looper.getMainLooper())
  private var callId: String? = null
  private var answering = false
  private val changed = object : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) { checkCall() }
  }
  private val expiryCheck = object : Runnable {
    override fun run() {
      checkCall()
      if (!isFinishing) handler.postDelayed(this, 500)
    }
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    @Suppress("DEPRECATION")
    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON or
      WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON)
    ContextCompat.registerReceiver(this, changed, IntentFilter(IncomingCalls.CHANGED), ContextCompat.RECEIVER_NOT_EXPORTED)
    display(intent)
    handler.post(expiryCheck)
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    display(intent)
  }

  private fun checkCall() {
    val call = IncomingCalls.active(this)
    if (call == null || call["callId"] != callId) { finish(); return }
    if ((call["expiresAtMs"]?.toLongOrNull() ?: 0) <= System.currentTimeMillis()) {
      callId?.let { IncomingCalls.close(this, it) }
      finish()
    }
  }

  private fun display(intent: Intent) {
    callId = intent.getStringExtra("callId")
    checkCall()
    if (isFinishing) return
    val call = IncomingCalls.active(this) ?: return
    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
      setPadding(dp(28), dp(48), dp(28), dp(40))
      setBackgroundColor(Color.rgb(16, 24, 39))
      fitsSystemWindows = true
    }
    root.addView(TextView(this).apply {
      text = "☎"
      textSize = 60f
      gravity = Gravity.CENTER
      setTextColor(Color.rgb(163, 230, 53))
      background = GradientDrawable().apply { shape = GradientDrawable.OVAL; setColor(Color.rgb(36, 51, 57)) }
      importantForAccessibility = android.view.View.IMPORTANT_FOR_ACCESSIBILITY_NO
    }, LinearLayout.LayoutParams(dp(112), dp(112)).apply { bottomMargin = dp(28) })
    root.addView(TextView(this).apply {
      text = call["callerName"].orEmpty().ifBlank { IncomingCalls.label(this@IncomingCallActivity, "relative", "Người thân") }
      textSize = 30f
      gravity = Gravity.CENTER
      setTextColor(Color.WHITE)
      typeface = Typeface.DEFAULT_BOLD
      maxLines = 3
    }, LinearLayout.LayoutParams(-1, -2))
    root.addView(TextView(this).apply {
      text = IncomingCalls.label(this@IncomingCallActivity, if (call["callType"] == "VIDEO") "video" else "audio", "Cuộc gọi đến")
      textSize = 18f
      gravity = Gravity.CENTER
      setTextColor(Color.rgb(203, 213, 225))
    }, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(16); bottomMargin = dp(72) })
    val controls = LinearLayout(this).apply { gravity = Gravity.CENTER }
    controls.addView(control("decline", "Từ chối", Color.rgb(244, 63, 94)) {
      callId?.let { IncomingCalls.queueAction(this, it, "REJECT") }
      finish()
    }, LinearLayout.LayoutParams(0, dp(64), 1f).apply { marginEnd = dp(12) })
    controls.addView(control("answer", "Nhận", Color.rgb(163, 230, 53)) { answer() }, LinearLayout.LayoutParams(0, dp(64), 1f))
    root.addView(controls, LinearLayout.LayoutParams(-1, -2))
    setContentView(ScrollView(this).apply {
      isFillViewport = true
      addView(root, android.view.ViewGroup.LayoutParams(-1, -2))
    })
    if (intent.getStringExtra("action") == "ANSWER") answer()
  }

  private fun control(key: String, fallback: String, color: Int, action: () -> Unit) = Button(this).apply {
    text = IncomingCalls.label(this@IncomingCallActivity, key, fallback)
    textSize = 18f
    isAllCaps = false
    setTextColor(Color.rgb(16, 24, 39))
    background = GradientDrawable().apply { cornerRadius = dp(32).toFloat(); setColor(color) }
    setOnClickListener { action() }
  }

  private fun answer() {
    if (answering || isFinishing) return
    answering = true
    val keyguard = getSystemService(KeyguardManager::class.java)
    if (keyguard.isKeyguardLocked && Build.VERSION.SDK_INT >= 26) {
      keyguard.requestDismissKeyguard(this, object : KeyguardManager.KeyguardDismissCallback() {
        override fun onDismissSucceeded() { openApp() }
        override fun onDismissCancelled() { answering = false }
        override fun onDismissError() { answering = false }
      })
    } else if (keyguard.isKeyguardLocked) {
      // API 24-25 has no requestDismissKeyguard. Let the user unlock and use the
      // existing app banner; do not access media while the main app is hidden.
      packageManager.getLaunchIntentForPackage(packageName)?.let { startActivity(it) }
      finish()
    } else openApp()
  }

  private fun openApp() {
    checkCall()
    if (isFinishing) return
    callId?.let { IncomingCalls.queueAction(this, it, "ANSWER") }
    packageManager.getLaunchIntentForPackage(packageName)?.let {
      startActivity(it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP))
    }
    finish()
  }

  private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()

  override fun onDestroy() {
    handler.removeCallbacks(expiryCheck)
    unregisterReceiver(changed)
    super.onDestroy()
  }
}
