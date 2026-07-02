# Auth Feature Context

## Mô tả

Tính năng bao gồm các màn hình xác thực người dùng (Đăng nhập, Đăng ký, Quên mật khẩu, Tham gia gia đình). Đóng vai trò là cửa ngõ chính trước khi điều hướng người dùng dựa theo quyền (Role-based navigation).

## Thành phần cốt lõi

- **State Management:** Sử dụng `useAuthStore` (Zustand) để lưu trữ `token` và `role`.
- **Điều hướng (Routing):** Component `RootLayoutNav` trong `app/_layout.tsx` sẽ lắng nghe state từ `useAuthStore` để tự động đẩy người dùng về màn hình phù hợp (`/(parent)` hoặc `/(kid)`) sau khi đăng nhập thành công.
- **Màn hình PIN Lock (`app/pin-lock.tsx`)**: Mặc dù nằm ở gốc `app/`, nhưng nó thuộc luồng Auth. Được dùng để đăng nhập nhanh bằng mã PIN 6 số thay vì email/password. Sử dụng component `CustomNumpad`.
- **UI Components (Tái sử dụng):**
  - `AuthLayout` (`src/components/layout/AuthLayout.tsx`): Bộ khung (Layout Wrapper) chung cho toàn bộ luồng Auth. Xử lý đồng nhất Header dính có hiệu ứng mờ (Animated Shadow) khi cuộn, Nút quay lại, và `KeyboardAwareScrollView` để chống che bàn phím.
  - `BouncingButton`: Nút bấm có hiệu ứng nảy với `react-native-reanimated` và phản hồi rung `expo-haptics`.
  - `TrustBadge`: Khối khiên "Bảo mật & An toàn" xanh lá cây.
  - `OtpInput` & `CustomNumpad`: Các UI nhập số chuyên dụng, dùng cho xác thực email, mã mời và nhập mã PIN.

## Những lưu ý kỹ thuật (Gotchas)

- **Tối ưu Layout (AuthLayout):**
  - Mọi màn hình Auth đều phải được bọc trong `<AuthLayout>`. Tham số `extraScrollHeight` truyền vào layout để tinh chỉnh khoảng cách đẩy bàn phím riêng cho từng màn (ví dụ: login cần đẩy nhiều hơn do form dài).
  - Tiêu đề (Title) trong Header cố định được bọc trong một `View` sử dụng `StyleSheet.absoluteFill` kết hợp `alignItems: 'center'`. Để tránh chữ quá dài đè lên nút "Quay lại" (Back btn), chúng ta sử dụng `paddingHorizontal: 100` kết hợp với `numberOfLines={1}`.
- **Tuỳ chỉnh Font:**
  - Giao diện sử dụng kết hợp giữa font mặc định của dự án (**Fredoka**) và font đặc trị cho UI hiện đại (**Inter**).
  - Đối với các nút bấm, đang sử dụng riêng font `Inter_600SemiBold` và `Inter_700Bold`. Cần khai báo trực tiếp tên font này thay vì dùng `fontWeight: 'bold'` để tránh thiết bị bị fallback về font mặc định của hệ thống.
- **Tối ưu UX / UI theo Native Guidelines:**
  - **Vùng chạm (Touch Targets):** Tuân thủ Apple HIG (44pt) và Android Material Design 3 (48dp), các nút bấm phụ (như "Quay lại", "Quên mật khẩu") được thiết lập `paddingVertical: 12` để đảm bảo vùng chạm đủ lớn, tránh bấm trượt.
  - **Tự động Focus:** Luôn sử dụng prop `autoFocus={true}` cho ô `TextInput` đầu tiên của các màn hình nhập liệu (Đăng nhập, Đăng ký) để bàn phím sẵn sàng ngay lập tức.

## Tình trạng (TODOs)

- Các nút đăng nhập Apple và Google hiện tại mới chỉ là UI (truyền mảng rỗng vào `onPress`). Cần tích hợp thư viện và gọi API xác thực mạng xã hội thực tế.
- **ĐÃ XONG**: Tích hợp luồng API cho việc Tham gia gia đình bằng mã. Đã fix lỗi type mismatch giữa chuỗi trả về từ API và kiểu `Role` trong `useAuthStore` bằng cách `.toLowerCase() as Role` tại `join.tsx`.
- **ĐÃ XONG**: Sửa các lỗi TypeScript liên quan đến `StyleSheet.absoluteFillObject` (thay bằng `absoluteFill`) và sửa đổi Type/Icon của AntDesign trong `login.tsx`.
- **ĐÃ XONG**: Cập nhật `useAuthStore` và `useAuthQueries` để hứng và lưu trữ thông tin `avatarUrl` trả về từ API Login/GetMe, và đã export type `Role`.
- **ĐÃ XONG**: Hoàn thiện toàn bộ luồng **Sliding Session**. Đã bổ sung Response Interceptor trong `axios.ts` để tự động catch `x-token` (gia hạn session). Bổ sung gọi tự động `/api/v1/auth/me` tại `_layout.tsx` khi app khởi động để lấy user data mới nhất và kích hoạt Sliding Session nếu cần. `refreshToken` đã được loại bỏ hoàn toàn.
