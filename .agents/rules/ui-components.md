---
trigger: manual
---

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

## 4. Quy Tắc Tái Sử Dụng Giao Diện (Reference Matching Rule)

- Khi User yêu cầu "tham khảo giao diện X" (VD: "Nhiệm vụ mới", "Phần thưởng mới"):
  - BẮT BUỘC phải sao chép chính xác 100% **cấu trúc layout**, **mã màu nền**, **font chữ**, **nút bấm**, **padding (đặc biệt là safe area insets)** của giao diện tham chiếu đó.
  - BẮT BUỘC tái sử dụng lại các Component chung (VD: `IconPickerModal.tsx`, `DropdownMenu.tsx`) nếu cơ chế tương tác tương đương, thay vì tạo mới Component khác (như `AvatarSelectionModal`).
  - TUYỆT ĐỐI KHÔNG tự ý thêm, bớt hoặc thay đổi bất kỳ thành phần cấu trúc nào của giao diện trừ phi User yêu cầu rõ ràng thay đổi các field nhập liệu (VD: màn hình mẫu có 10 field nhưng màn hình mới chỉ cần 2 field thì chỉ giữ 2 field, không làm hỏng form layout).
