const { withAndroidManifest } = require("expo/config-plugins");

// One FCM entry point: the subclass delegates ordinary pushes and token refreshes
// to Expo, but renders call pushes natively without starting the JS runtime.
module.exports = (config) =>
  withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;
    manifest.$["xmlns:tools"] = "http://schemas.android.com/tools";
    const application = manifest.application[0];
    const name =
      "expo.modules.notifications.service.ExpoFirebaseMessagingService";
    application.service ??= [];
    application.service = application.service.filter(
      (service) => service.$["android:name"] !== name,
    );
    application.service.push({
      $: { "android:name": name, "tools:node": "remove" },
    });
    return mod;
  });
