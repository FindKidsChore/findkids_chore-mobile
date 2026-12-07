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
- **Xác thực OTP:** `verify-otp.tsx` đếm ngược 30 giây rồi tự gọi API `otp/send` đúng một lần khi màn hình còn mở. Sau đó chỉ gửi lại khi người dùng bấm nút; mỗi lần gửi thành công cần chờ thêm 30 giây. Không tạo vòng tự động gửi email liên tục.

## 2. Kiến trúc Xác thực (Auth Flow & Sliding Session)

Dự án áp dụng cơ chế **Sliding Session** (Session trượt) Stateless bằng thuật toán Dynamic RSA Key Pair (Sinh khóa động trên RAM máy chủ), loại bỏ hoàn toàn `refreshToken` và `JWT_SECRET` tĩnh truyền thống:

- **Vòng đời Token:** Được gia hạn lên đến 30 ngày (thoải mái cho Mobile).
- **Ngưỡng gia hạn (Threshold):** 20 ngày. Nếu API Backend phát hiện token hiện tại còn sống dưới 20 ngày, Backend sẽ sinh ra khóa mới và gửi token mới vào Response Header `x-token`.
- **Nhiệm vụ của Frontend:** Mọi request gọi đi đều được Response Interceptor trong `axios.ts` giám sát. Nếu Backend trả về Header `x-token`, Interceptor sẽ tự động "hứng" token mới và **lưu đè (Overwrite)** vào `useAuthStore` mà không cần gọi thêm request nào. Việc đổi khóa RSA liên tục giúp tự động đăng xuất các thiết bị cũ mà không cần token blacklist rườm rà.
- Khi App khởi động, Component `_layout.tsx` tự động gọi `/api/v1/auth/me` để đồng bộ user data mới nhất và kích hoạt luồng kiểm tra Sliding Session.

## 3. Những lưu ý kỹ thuật (Gotchas)

- **Hệ thống Design & Styling (NativeWind v4):** Toàn bộ dự án đã được chuyển sang sử dụng NativeWind v4 (Tailwind CSS). Không còn sử dụng `StyleSheet` truyền thống. Các thuộc tính giao diện, layout (như `absoluteFill`), và màu sắc phải được khai báo qua class của Tailwind (ví dụ `className="absolute inset-0 bg-primary"`). Điều này giúp UI đồng bộ với Web và dễ bảo trì hơn.
- **Xác thực Liên kết Tài khoản & Tuổi (Social Link & Birthday):**
  - Khi tham gia gia đình bằng mã mời (`POST /api/v1/auth/join` - API dùng chung cho cả Parent và Kid), API sẽ trả về JWT Token và thông tin User. Nếu trường `email` là `null`, Frontend **BẮT BUỘC** hiển thị luồng Gợi ý Liên kết tài khoản Google/Apple (`POST /api/v1/auth/link-social`). Riêng với Phụ huynh (Parent), hệ thống sẽ ném lỗi 400 Bad Request yêu cầu phải rời gia đình cũ trước khi join bằng mã mời.
  - Trường `birthday` (chuỗi ISO DateTime) là **không bắt buộc (Optional)** đối với luồng đăng ký của Phụ huynh. Khi tạo thành viên (bé) thì chủ gia đình mới phải nhập. Do đó không cần force nhập ngày sinh ở màn hình Đăng ký/Social Login của Phụ huynh.
- **Lỗi Type Mismatch từ API:** Khi làm việc với DTO sinh tự động, API trả về string `Role` có thể bị lỗi type. Phải sử dụng ép kiểu trực tiếp bằng `.toLowerCase() as Role` (như đã áp dụng tại `join.tsx`).
- **Tối ưu Layout (AuthLayout):**
  - Màn nhập mã mời đặt ô nhập trước hướng dẫn, dùng `footer` của `AuthLayout` để giữ nút tham gia phía trên bàn phím. `OtpInput` dùng ô nhập thật có `opacity: 0` để tránh Android hiện lặp chuỗi số dưới các ô minh họa; giữ nguyên vùng chạm và ref để mở lại bàn phím.
  - Trên Android, `KeyboardAvoidingView` với `behavior="height"` thu vùng nội dung khi bàn phím mở; tắt `enableOnAndroid` của `KeyboardAwareScrollView` để tránh cộng khoảng trống bàn phím hai lần. Vùng nội dung bên trong dùng `flexGrow` để form dài vẫn cuộn tới ô cuối và nút thao tác. iOS tiếp tục dùng cơ chế cuộn theo bàn phím của `KeyboardAwareScrollView`.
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
