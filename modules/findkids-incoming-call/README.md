# Android incoming calls on the lock screen

This local Expo module owns the Android incoming call notification and a small,
app-private native activity that can appear above the keyguard and turn the screen
on. The app's existing React Native banner and LiveKit call room remain responsible
for foreground calling and media. Only the native incoming-call UI appears over the
lock screen. Answering asks Android to dismiss the keyguard before opening the main
app; a secure screen lock may require fingerprint/PIN. Declining does not unlock or
open the main app.

## Delivery and state

- `CallMessagingService` subclasses Expo's FCM service. Ordinary push notifications
  and FCM token refreshes still use Expo. The config plugin removes the original
  messaging service to leave one deterministic FCM entry point.
- Core includes the original 60-second ring deadline. Worker sends Android call
  events as high-priority data messages (no global `notification` property), so FCM
  calls the native receiver while the app is backgrounded. iOS incoming alerts keep
  their APNs alert; call terminal events are silent. Old Android app versions still
  have Expo-compatible notification data during rollout.
- Channel `incoming-calls-v2` uses call audio, vibration, PUBLIC visibility, CallStyle
  actions and a full-screen PendingIntent. The new channel avoids inheriting the old
  channel's immutable sound settings. Android decides whether full-screen UI is
  allowed. Without that access, a call notification with actions remains available.
- Duplicate socket/push events share `callId`. Terminal tombstones suppress late
  incoming pushes for three minutes. Notification and native activity expire at the
  original ring deadline. A late terminal event closes only its matching call.
- Recipient identity is synchronized on login/account change and cleared on logout.
  Native app-private preferences hold at most one call/action and bounded tombstones;
  no JWT, PIN or media credential is stored in this module.
- Answer actions wait for the authenticated JS session and connected socket, then
  re-fetch the call and validate again after media permission prompts. Decline
  actions use authenticated `POST /chat/call/:callId/reject` without waiting for
  Socket connectivity or another session fetch. Server-side family/invitation
  authorization remains authoritative. Pending declines are only cleared after
  HTTP acknowledgment; transient network errors retry within the ring deadline.
  An unrelated local call does not block declining this native invitation.
- Android 14+ full-screen access is explained once, with a button to system settings.
  Parent notification settings also link to this system page for later changes.

## Build and rollout

1. Run `npx expo prebuild --platform android --no-install`, then create a new native
   APK/development build through the project's normal build process. Metro reload or
   an OTA JavaScript update cannot add this module. Do not use Expo Go for validation.
2. Install/open the new build, log in, allow notifications and full-screen call
   access when prompted. Calls also follow the account's server push preference.
3. Deploy the paired Core/Worker changes through the usual release process. Worker
   changes are required to wake the native receiver reliably when the socket is no
   longer running. Core must also expose `POST /chat/call/:callId/reject` before
   installing the HTTP-decline client. No database migration is needed.

## Verification

Automated checks:

```text
node --test tests/call-session.test.cjs tests/incoming-call-actions.test.cjs
npx tsc --noEmit
npm run lint
cd android
gradlew :findkids-incoming-call:testDebugUnitTest :app:processDebugMainManifest
```

Device tests still required on the actual Android brands/versions:

| Case                                          | Expected                                                                                             |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| A logged in, foreground; B calls audio/video  | Existing app banner, correct caller identity; one call session                                       |
| A logged in, Home then screen locked; B calls | Screen turns on with native caller name/type and Answer/Decline, if full-screen access is allowed    |
| Answer with fingerprint/PIN screen lock       | Android unlock flow, then one permission-checked call join with the caller's avatar                  |
| Decline while locked, Socket disconnected     | Native UI/ringtone close, authenticated HTTP rejects, caller leaves waiting screen without unlocking |
| B cancels before A answers                    | A's matching activity/notification close; a delayed incoming push does not reopen them               |
| Nobody answers for 60 seconds                 | Native screen, sound and notification disappear; caller records timeout                              |
| Notification/full-screen access denied        | No crash; system settings remain reachable; permitted call notification is the fallback              |
| Mic/camera denied                             | App explains missing permission; no media joins without permission                                   |
| Duplicate push/socket, then a second call     | No duplicate ringing/actions and no old cleanup closes the second call                               |
| Account logout/switch                         | No previous recipient call UI or action is used by the new account                                   |
| Group call, another member joins              | Other invited members can still answer; one member's action does not end the group                   |

The requested supported case is a locked screen with an authenticated app session.
The current app keeps auth only in memory. If Android kills the entire process,
native call presentation can still work from registered recipient metadata, but
answer/reject signaling must wait for a new authenticated app session. This module
does not introduce credential persistence or promise force-stop delivery.
