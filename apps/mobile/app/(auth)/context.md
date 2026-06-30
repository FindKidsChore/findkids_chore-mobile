# Auth Feature Context

## Mô tả
Tính năng bao gồm các màn hình xác thực người dùng (Đăng nhập, Đăng nhập qua mạng xã hội, Tham gia gia đình). Đóng vai trò là cửa ngõ chính trước khi điều hướng người dùng dựa theo quyền (Role-based navigation).

## Thành phần cốt lõi
- **State Management:** Sử dụng `useAuthStore` (Zustand) để lưu trữ `token` và `role`. 
- **Điều hướng (Routing):** Component `RootLayoutNav` trong `app/_layout.tsx` sẽ lắng nghe state từ `useAuthStore` để tự động đẩy người dùng về màn hình phù hợp (`/(parent)` hoặc `/(kid)`) sau khi đăng nhập thành công.
- **UI Components:** 
  - `BouncingButton` (nút bấm có hiệu ứng nảy với `react-native-reanimated` và phản hồi rung `expo-haptics`).

## Những lưu ý kỹ thuật (Gotchas)
- **Kiểu dữ liệu Style:** Prop `style` trong `BouncingButton` được định nghĩa là `StyleProp<ViewStyle>` và `StyleProp<TextStyle>` để cho phép truyền mảng styles linh hoạt (tránh lỗi TS khi gộp nhiều styles).
- **Tuỳ chỉnh Font:** 
  - Giao diện sử dụng kết hợp giữa font mặc định của dự án (**Fredoka**) và font đặc trị cho UI hiện đại (**Inter**).
  - Đối với các nút đăng nhập (Apple, Google) và "Tham Gia Gia Đình Bằng Mã" đang sử dụng riêng font `Inter_600SemiBold` và `Inter_700Bold`. Cần khai báo trực tiếp tên font này thay vì dùng `fontWeight: 'bold'` để tránh bị thiết bị fallback về font mặc định của hệ thống.
  - Đã tích hợp cấu hình load font Inter trong `AppProvider`.
- **Hiệu ứng Animation:** Đã tinh chỉnh hiệu ứng `withSpring` của nút bấm (scale về `0.96` và opacity về `0.9`) để tạo cảm giác chạm tinh tế, không bị lún quá sâu gây mất tự nhiên.

## Tình trạng (TODOs)
- Các nút đăng nhập Apple và Google hiện tại mới chỉ là UI (truyền mảng rỗng vào `onPress`). Cần tích hợp thư viện và gọi API xác thực mạng xã hội thực tế.
- Tích hợp luồng API cho việc Tham gia gia đình bằng mã.
