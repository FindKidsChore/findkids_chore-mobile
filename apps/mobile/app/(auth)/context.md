# Auth Feature Context

## Mô tả
Tính năng bao gồm các màn hình xác thực người dùng (Đăng nhập, Đăng nhập qua mạng xã hội, Tham gia gia đình). Đóng vai trò là cửa ngõ chính trước khi điều hướng người dùng dựa theo quyền (Role-based navigation).

## Thành phần cốt lõi
- **State Management:** Sử dụng `useAuthStore` (Zustand) để lưu trữ `token` và `role`. 
- **Điều hướng (Routing):** Component `RootLayoutNav` trong `app/_layout.tsx` sẽ lắng nghe state từ `useAuthStore` để tự động đẩy người dùng về màn hình phù hợp (`/(parent)` hoặc `/(kid)`) sau khi đăng nhập thành công.
- **UI Components:** 
  - `BouncingButton` (nút bấm có hiệu ứng nảy với `react-native-reanimated` và phản hồi rung `expo-haptics`).
- **Luồng Quên Mật Khẩu (Mới):** 
  - Gồm màn hình Nhập Email (`forgot-password.tsx`) và màn hình Xác nhận OTP 6 số (`verify-otp.tsx`). 
  - Giao diện kế thừa chuẩn từ `sign-in.tsx` và `join.tsx`. Tương lai cần cập nhật luồng API thực tế và bổ sung màn hình Đặt lại mật khẩu mới.

## Những lưu ý kỹ thuật (Gotchas)
- **Kiểu dữ liệu Style:** Prop `style` trong `BouncingButton` được định nghĩa là `StyleProp<ViewStyle>` và `StyleProp<TextStyle>` để cho phép truyền mảng styles linh hoạt (tránh lỗi TS khi gộp nhiều styles).
- **Tuỳ chỉnh Font:** 
  - Giao diện sử dụng kết hợp giữa font mặc định của dự án (**Fredoka**) và font đặc trị cho UI hiện đại (**Inter**).
  - Đối với các nút đăng nhập (Apple, Google) và "Tham Gia Gia Đình Bằng Mã" đang sử dụng riêng font `Inter_600SemiBold` và `Inter_700Bold`. Cần khai báo trực tiếp tên font này thay vì dùng `fontWeight: 'bold'` để tránh bị thiết bị fallback về font mặc định của hệ thống.
  - Đã tích hợp cấu hình load font Inter trong `AppProvider`.
- **Hiệu ứng Animation:** Đã tinh chỉnh hiệu ứng `withSpring` của nút bấm (scale về `0.96` và opacity về `0.9`) để tạo cảm giác chạm tinh tế, không bị lún quá sâu gây mất tự nhiên.
- **Quản lý Form & Bàn phím:** Đồng bộ sử dụng `KeyboardAwareScrollView` cho tất cả các trang nhập liệu (Đăng nhập, Đăng ký, Nhập mã) để tự động xử lý bàn phím che khuất. Chú ý tính toán thuộc tính `extraScrollHeight`. 
  - **Lưu ý (Known Issue):** Tại trang Đăng nhập (`sign-in.tsx`), đang set `extraScrollHeight={320}` để đẩy toàn bộ form và nút "Đăng ký ngay" lên trên bàn phím. Mức này hoạt động tốt lúc bàn phím vừa bật lên, tuy nhiên nó tạo ra một khoảng trống ảo khá lớn ở dưới cùng (nếu người dùng chủ động vuốt xuống thêm). Tạm thời giữ nguyên mức 320 này do đáp ứng được UI tự động đẩy layout ban đầu.
- **Quản lý Header & Shadow:**
  - Tiêu đề (Title) trong Header cố định luôn được bọc trong một `View` sử dụng `StyleSheet.absoluteFill` kết hợp `alignItems: 'center'` để đảm bảo căn giữa hoàn hảo, bất chấp nút "Quay lại" bên trái có dài hay ngắn.
  - Áp dụng hiệu ứng đổ bóng mờ ảo (Animated Shadow) khi người dùng cuộn nội dung. Bóng này được kết nối với `Animated.event` thông qua `onScroll` của trang.
- **Tối ưu UX / UI theo Native Guidelines:**
  - **Vùng chạm (Touch Targets):** Tuân thủ Apple HIG (44pt) và Android Material Design 3 (48dp), các nút bấm phụ (như "Quay lại", "Quên mật khẩu") được thiết lập `paddingVertical: 12` để đảm bảo vùng chạm đủ lớn, tránh bấm trượt.
  - **Tự động Focus:** Luôn sử dụng prop `autoFocus={true}` cho ô `TextInput` đầu tiên của các màn hình nhập liệu (Đăng nhập, Đăng ký) để bàn phím sẵn sàng ngay lập tức.

## Tình trạng (TODOs)
- Các nút đăng nhập Apple và Google hiện tại mới chỉ là UI (truyền mảng rỗng vào `onPress`). Cần tích hợp thư viện và gọi API xác thực mạng xã hội thực tế.
- Tích hợp luồng API cho việc Tham gia gia đình bằng mã.
