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

### Khôi phục phiên sau khi Android đóng tiến trình (17/12/2026)

- Trước đây `useAuthStore` chỉ ở RAM nên đóng tiến trình làm mất phiên của cả PARENT và KID. `authSessionStorage` dùng Expo SecureStore cho token, role và userId; tên/ảnh/biệt danh được tải lại từ `/me`. Không lưu mật khẩu, PIN hay token vào file thường, AsyncStorage hoặc localStorage. Bản Web tiếp tục chỉ giữ phiên trong RAM.
- Kho phiên tách theo API URL để phiên local không bị khôi phục nhầm sang production. Plugin SecureStore loại dữ liệu mã hóa khỏi Android Auto Backup; iOS dùng AFTER_FIRST_UNLOCK để hỗ trợ khởi động từ cuộc gọi khi máy đã được mở khóa ít nhất một lần.
- `AuthSessionGate` chờ đọc kho phiên rồi mới mount điều hướng, query, socket và xử lý thông báo/cuộc gọi. Giữ splash native lúc khởi động; fallback dùng cùng logo/nền splash khi thử lại hoặc Fast Refresh, không có spinner hay dòng “Đang khôi phục phiên đăng nhập”. Lỗi đọc giữ màn thử lại, không coi là đăng xuất. Lỗi ghi có cảnh báo và nút thử lại.
- Ghi token mới từ `x-token` và xóa phiên khi logout/401/thu hồi hồ sơ cùng đi qua hàng đợi; phản hồi/đọc cũ không được khôi phục đè tài khoản mới. Mất mạng hay lỗi 5xx không tự xóa phiên. Phiên khôi phục vẫn phải được backend kiểm tra bằng `/me`; token hết hạn hoặc bị thu hồi vẫn đăng xuất bình thường.
- Đây là thay đổi có thêm module native: cần build/cài APK mới. APK đã phát hành trước thay đổi không tự có tính năng này. Sau cập nhật cần đăng nhập một lần để tạo phiên bền vững.
- Kiểm thử: `node --test tests/auth-session.test.cjs tests/profile-lifecycle.test.cjs tests/incoming-call-actions.test.cjs`, `npx tsc --noEmit`, `npm run lint`. Kiểm tra thiết bị cần cả phụ huynh/bé: Home → mở lại; vuốt đóng/force-stop → mở lại; logout → đóng/mở; thay token; offline → mở lại; phiên bị thu hồi → mở lại. Ghi rõ phần nào đã thực hiện trên máy thật.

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
  - Trên Android, màn có `footer` cố định dùng `KeyboardAvoidingView` với `behavior="height"` để giữ nút phía trên bàn phím; màn không có footer dựa vào `adjustResize`. Tắt `enableOnAndroid` của `KeyboardAwareScrollView` để tránh cộng khoảng trống bàn phím hai lần. Vùng nội dung dùng `flexGrow` và vẫn cuộn được khi form dài. iOS giữ xử lý bàn phím riêng.
  - Mọi màn hình Auth đều phải được bọc trong `<AuthLayout>`. Tham số `extraScrollHeight` truyền vào layout để tinh chỉnh khoảng cách đẩy bàn phím riêng cho từng màn (ví dụ: login cần đẩy nhiều hơn do form dài).
  - Tiêu đề (Title) trong Header cố định được bọc trong một `View` sử dụng `StyleSheet.absoluteFill` kết hợp `alignItems: 'center'`. Để tránh chữ quá dài đè lên nút "Quay lại" (Back btn), chúng ta sử dụng `paddingHorizontal: 100` kết hợp với `numberOfLines={1}`.
- **Tuỳ chỉnh Font:**
  - Giao diện sử dụng kết hợp giữa font mặc định của dự án (**Fredoka**) và font đặc trị cho UI hiện đại (**Inter**).
  - Đối với các nút bấm, đang sử dụng riêng font `Inter_600SemiBold` và `Inter_700Bold`. Cần khai báo trực tiếp tên font này thay vì dùng `fontWeight: 'bold'` để tránh thiết bị bị fallback về font mặc định của hệ thống.
- **Tối ưu UX / UI theo Native Guidelines:**
  - **Vùng chạm (Touch Targets):** Tuân thủ Apple HIG (44pt) và Android Material Design 3 (48dp), các nút bấm phụ (như "Quay lại", "Quên mật khẩu") được thiết lập `paddingVertical: 12` để đảm bảo vùng chạm đủ lớn, tránh bấm trượt.
  - **Tự động Focus:** Luôn sử dụng prop `autoFocus={true}` cho ô `TextInput` đầu tiên của các màn hình nhập liệu (Đăng nhập, Đăng ký) để bàn phím sẵn sàng ngay lập tức.

## 4. Tình trạng (TODOs)

### Sửa lộ modal khi đóng/mở bàn phím Android (16/12/2026)

- Stack Auth mặc định dùng màn `card` có nền trắng; chỉ route `login` (sheet chọn cách đăng nhập) dùng `transparentModal`. Form sign-in và các form Auth không được thừa hưởng nền trong suốt của sheet.
- `AuthLayout` để các màn không có footer trên Android tự xử lý `adjustResize` theo cấu hình native hiện có. Màn có footer dùng `KeyboardAvoidingView` để giữ vùng thao tác phía trên bàn phím; không bật thêm cơ chế cuộn theo bàn phím của thư viện trên Android.
- Đã tái hiện trên Samsung A51 bằng video: các nút Google/Email của sheet phía sau từng lộ ra khi bàn phím trượt. Sau sửa, xem lại các khung hình mở/đóng bàn phím không còn lộ sheet. Nút quay lại vẫn trở về sheet chọn cách đăng nhập. TypeScript/lint qua; chưa kiểm tra iOS.

### Giao diện Đăng nhập với logo và nút cố định (16/12/2026)

- Màn `sign-in` thay khối khiên bảo mật bằng logo `assets/icon.png` và tên ứng dụng. Khi bàn phím mở hoặc màn hình thấp, logo và tiêu đề thu gọn thành một hàng, khoảng cách form giảm để ưu tiên ô nhập.
- Nút Đăng nhập và liên kết Đăng ký ngay nằm trong `footer` của `AuthLayout`; form Email, Mật khẩu và Quên mật khẩu vẫn cuộn được. `titleContent` cho phép màn này cung cấp phần logo riêng.
- Đã kiểm tra trên Samsung A51: khi bàn phím mở, Email, Mật khẩu, Quên mật khẩu, Đăng nhập và Đăng ký ngay đều nhìn thấy; bấm Đăng ký ngay chuyển được sang form Đăng ký. TypeScript/lint qua; chưa kiểm tra iOS.

### Giao diện Đăng ký với logo và nút cố định (16/12/2026)

- Màn `sign-up` dùng logo và cách thu gọn tiêu đề khi mở bàn phím giống Đăng nhập. Nút Đăng ký ngay và liên kết Đăng nhập nằm trong `footer` của `AuthLayout`; bốn ô nhập nằm trong vùng cuộn riêng.
- Nút đăng ký bị vô hiệu hóa khi đang gửi để tránh bấm lặp. Giữ nguyên kiểm tra dữ liệu và luồng xác thực OTP.
- Đã kiểm tra trên Samsung A51: logo hiển thị; khi bàn phím mở, nút đăng ký và liên kết đăng nhập vẫn nhìn thấy; cuộn được tới Mật khẩu và Xác nhận mật khẩu. TypeScript/lint qua; chưa kiểm tra iOS.

### Giao diện Quên mật khẩu với logo và nút cố định (16/12/2026)

- Màn `forgot-password` hiển thị logo ứng dụng, tiêu đề và hướng dẫn nhập email; logo và khoảng cách form thu gọn khi mở bàn phím. Nút Tiếp tục chuyển vào `footer` của `AuthLayout`, bỏ khoảng đẩy bàn phím riêng 320px.
- Nút Tiếp tục có trạng thái mờ và bị vô hiệu hóa khi Email trống; giữ nguyên điều hướng OTP hiện có.
- Đã kiểm tra trên Samsung A51 khi mở bàn phím: logo, hướng dẫn, ô Email và nút Tiếp tục đều nhìn thấy. TypeScript/lint qua; chưa kiểm tra iOS.

### Giao diện Nhập mã xác nhận với logo và nút cố định (16/12/2026)

- Màn `verify-otp` bổ sung logo, tên ứng dụng và tiêu đề thu gọn khi bàn phím mở. Hướng dẫn email, sáu ô OTP, đếm ngược và gửi lại mã nằm trong vùng cuộn; nút Xác nhận nằm trong `footer` của `AuthLayout`.
- Bỏ khoảng đẩy 320px và thao tác tự cuộn xuống cuối khi mở bàn phím. Nút Xác nhận có trạng thái mờ khi chưa đủ sáu số hoặc đang gửi; chặn thao tác lặp khi đang xác nhận. Giữ nguyên cơ chế gửi lại mã và xử lý kết quả OTP.
- Đã kiểm tra trên Samsung A51 với bàn phím số mở: logo, sáu ô OTP, đếm ngược và nút Xác nhận đều nhìn thấy. TypeScript/lint qua; chưa kiểm tra iOS.

- Tích hợp đăng nhập Apple và Google. Cần gọi API xác thực mạng xã hội thực tế (hiện tại mới chỉ là UI truyền rỗng vào `onPress`).
