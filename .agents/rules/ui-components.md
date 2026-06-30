# QUY TẮC THIẾT KẾ UI/UX (UI COMPONENTS RULES)

## 1. Phong Cách Kẹo Ngọt (Candy-style)

- Bắt buộc tham chiếu toàn bộ quy tắc tại file `ui-design-system.md` (Màu sắc, Font chữ, Âm thanh, Bo góc).
- Các góc (border-radius) phải được bo tròn mềm mại (VD: `rounded-2xl`, `rounded-full`).
- Bắt buộc dùng bảng màu hệ thống: Kem Sữa, Star Gold, Chore Mint. Không dùng màu Enterprise.

## 2. Web (Next.js)

- KHÔNG DÙNG: Material UI, Ant Design, Bootstrap.
- ĐƯỢC DÙNG: Tailwind CSS cho dàn trang (Flex, Grid). Vanilla CSS/CSS Modules cho hoạt ảnh phức tạp. Radix UI cho component lõi chưa style.
- Hoạt ảnh: Dùng `Framer Motion` cho việc chuyển trang, nảy nút bấm (Bouncing buttons) hoặc lật thẻ.

## 3. Mobile (React Native Expo)

- KHÔNG DÙNG: Các UI framework nặng nề không hỗ trợ Reanimated.
- ĐƯỢC DÙNG: `StyleSheet` mặc định, `expo-image` để load ảnh siêu tốc.
- Hoạt ảnh: BẮT BUỘC dùng `React Native Reanimated (v3)` cho mọi tương tác vuốt (Swipe), thả tim, cuộn màn hình.
- Nền tảng: Phải luôn có `SafeAreaProvider` và dùng `KeyboardAvoidingView` để bọc layout. Bóng đổ phải có cả `shadow` (iOS) và `elevation` (Android).
