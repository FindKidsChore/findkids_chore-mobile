# Auth Feature Context

## Mô tả

Tính năng bao gồm các màn hình xác thực người dùng (Đăng nhập, Đăng ký, Quên mật khẩu, Tham gia gia đình). Đóng vai trò là cửa ngõ chính trước khi điều hướng người dùng dựa theo quyền (Role-based navigation).

## 1. Thành phần cốt lõi

- **State Management:** Sử dụng `useAuthStore` (Zustand) để lưu trữ `token`, `role`, và `avatarUrl`. Kiểu dữ liệu `Role` đã được export để dùng chung toàn dự án. Cập nhật Avatar liên tục thông qua API `/api/v1/auth/me`.
- **Tích hợp API Tham gia Gia đình:** Xử lý việc tham gia gia đình bằng mã mời.
- **Điều hướng (Routing):** Component `RootLayoutNav` trong `app/_layout.tsx` sẽ lắng nghe state từ `useAuthStore` để tự động đẩy người dùng về màn hình phù hợp (`/(parent)` hoặc `/(kid)`) sau khi đăng nhập thành công.
- **Màn hình PIN Lock (`app/pin-lock.tsx`)**: Mặc dù nằm ở gốc `app/`, nhưng nó thuộc luồng Auth. Được dùng để đăng nhập nhanh bằng mã PIN 6 số thay vì email/password. Sử dụng component `CustomNumpad`.
- **UI Components (Tái sử dụng):**
  - `AuthLayout` (`src/components/layout/AuthLayout.tsx`): Bộ khung (Layout Wrapper) chung cho toàn bộ luồng Auth. Xử lý đồng nhất Header dính có hiệu ứng mờ (Animated Shadow) khi cuộn, Nút quay lại, và `KeyboardAwareScrollView` để chống che bàn phím.
  - `BouncingButton`: Nút bấm có hiệu ứng nảy với `react-native-reanimated` và phản hồi rung `expo-haptics`.
  - `TrustBadge`: Khối khiên "Bảo mật & An toàn" xanh lá cây.
  - `OtpInput` & `CustomNumpad`: Các UI nhập số chuyên dụng, dùng cho xác thực email, mã mời và nhập mã PIN.

## 2. Kiến trúc Xác thực (Auth Flow & Sliding Session)

Dự án áp dụng cơ chế **Sliding Session** (Session trượt) Stateless bằng JWT kết hợp Response Interceptor, loại bỏ hoàn toàn `refreshToken` truyền thống:
- Mọi request gọi đi đều được Response Interceptor trong `axios.ts` giám sát.
- Nếu Backend trả về Header `x-token` (do JWT cũ sắp hết hạn), Interceptor sẽ tự động "hứng" token mới và ghi đè vào `useAuthStore` mà không cần gọi thêm request nào.
- Khi App khởi động, Component `_layout.tsx` tự động gọi `/api/v1/auth/me` để đồng bộ user data mới nhất và kích hoạt Sliding Session nếu cần.

## 3. Những lưu ý kỹ thuật (Gotchas)

- **Hệ thống Design & Styling (NativeWind v4):** Toàn bộ dự án đã được chuyển sang sử dụng NativeWind v4 (Tailwind CSS). Không còn sử dụng `StyleSheet` truyền thống. Các thuộc tính giao diện, layout (như `absoluteFill`), và màu sắc phải được khai báo qua class của Tailwind (ví dụ `className="absolute inset-0 bg-primary"`). Điều này giúp UI đồng bộ với Web và dễ bảo trì hơn.
- **Lỗi Type Mismatch từ API:** Khi làm việc với DTO sinh tự động, API trả về string `Role` có thể bị lỗi type. Phải sử dụng ép kiểu trực tiếp bằng `.toLowerCase() as Role` (như đã áp dụng tại `join.tsx`).
- **Tối ưu Layout (AuthLayout):**
  - Mọi màn hình Auth đều phải được bọc trong `<AuthLayout>`. Tham số `extraScrollHeight` truyền vào layout để tinh chỉnh khoảng cách đẩy bàn phím riêng cho từng màn (ví dụ: login cần đẩy nhiều hơn do form dài).
  - Tiêu đề (Title) trong Header cố định được bọc trong một `View` sử dụng `StyleSheet.absoluteFill` kết hợp `alignItems: 'center'`. Để tránh chữ quá dài đè lên nút "Quay lại" (Back btn), chúng ta sử dụng `paddingHorizontal: 100` kết hợp với `numberOfLines={1}`.
- **Tuỳ chỉnh Font:**
  - Giao diện sử dụng kết hợp giữa font mặc định của dự án (**Fredoka**) và font đặc trị cho UI hiện đại (**Inter**).
  - Đối với các nút bấm, đang sử dụng riêng font `Inter_600SemiBold` và `Inter_700Bold`. Cần khai báo trực tiếp tên font này thay vì dùng `fontWeight: 'bold'` để tránh thiết bị bị fallback về font mặc định của hệ thống.
- **Tối ưu UX / UI theo Native Guidelines:**
  - **Vùng chạm (Touch Targets):** Tuân thủ Apple HIG (44pt) và Android Material Design 3 (48dp), các nút bấm phụ (như "Quay lại", "Quên mật khẩu") được thiết lập `paddingVertical: 12` để đảm bảo vùng chạm đủ lớn, tránh bấm trượt.
  - **Tự động Focus:** Luôn sử dụng prop `autoFocus={true}` cho ô `TextInput` đầu tiên của các màn hình nhập liệu (Đăng nhập, Đăng ký) để bàn phím sẵn sàng ngay lập tức.

## 4. Tình trạng (TODOs)

- Tích hợp đăng nhập Apple và Google. Cần gọi API xác thực mạng xã hội thực tế (hiện tại mới chỉ là UI truyền rỗng vào `onPress`).
