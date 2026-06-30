# Mobile UI/UX Design Standards

When designing and developing the mobile application (React Native / Expo) for Android and iOS, adhere to the following global standards based on Apple's Human Interface Guidelines (HIG) and Google's Material Design.

## 1. Core Principles
- **iOS:** Focus on subtlety, depth, translucency, and natural gestures.
- **Android:** Focus on material surfaces, shadows, dynamic colors, and ripple effects.

## 2. Keyboard Handling
- **The Problem:** The virtual keyboard can obscure inputs and critical buttons.
- **Rules:**
  - Wrap screens containing inputs in `<KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>`.
  - Combine with `<ScrollView>` or `<TouchableWithoutFeedback onPress={Keyboard.dismiss}>` so users can easily dismiss the keyboard by tapping outside.
  - Critical Call-to-Action (CTA) buttons (like Submit, Login) should remain visible above the keyboard when it is active.

## 3. Safe Area & Notches
- **The Problem:** Devices have notches, dynamic islands, curved corners, and home indicators that can obscure UI elements.
- **Rules:**
  - Always wrap the main content inside a `<SafeAreaView>`.
  - Backgrounds and images can bleed to the edges (ignore safe area), but interactive elements (buttons, text, inputs) must remain within the safe area bounds.

## 4. Touch Targets
- **The Problem:** Fingers are imprecise; small touch targets lead to accidental taps and a frustrating experience.
- **Rules:**
  - **Minimum Touch Target:** All interactive elements (buttons, icons, links) must have a minimum touch area of **48x48 dp** (Material standard) or **44x44 pt** (HIG standard).
  - Use padding around smaller icons to meet this requirement without making the icon visually too large.

## 5. Navigation & Gestures
- **Back Navigation:**
  - **Android:** Supports hardware/system back button and edge-to-edge swipe. Ensure the app properly handles hardware back press events.
  - **iOS:** No hardware back button. Always provide a clear `< Back` button in the top-left corner of the header. Users also expect the left-to-right swipe gesture to go back.
- **Bottom Tabs:**
  - Keep between 3 to 5 tabs.
  - Clearly indicate the active tab (using color, filled vs outlined icon, or a label).

## 6. Typography & Contrast
- Ensure high contrast between text and background. Avoid low-contrast gray text on light backgrounds.
- If implementing Dark Mode, do not use pure white text (#FFFFFF) on pure black backgrounds (#000000). Use off-white on dark grays (e.g., #121212) to reduce eye strain.
