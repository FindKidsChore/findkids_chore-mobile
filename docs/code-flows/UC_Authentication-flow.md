# Tài Liệu Luồng Code: Xác Thực và Điều Hướng (Authentication & Role-based Nav)

## 1. Tên Tính Năng và Component Chính
Tính năng Xác thực của hệ thống đóng vai trò phân luồng người dùng (Phụ huynh / Trẻ em) thông qua Role-based Navigation. Các component chính bao gồm:
- **`JoinScreen`**: (Xem [join.tsx: L13-L183](../../apps/mobile/app/(auth)/join.tsx#L13-L183)) Xử lý tham gia bằng mã OTP.
- **`LoginScreen`**: (Xem [login.tsx: L10-L150](../../apps/mobile/app/(auth)/login.tsx#L10-L150)) Xử lý đăng nhập truyền thống và mạng xã hội.
- **`useAuthStore`**: (Xem [useAuthStore.ts: L15-L23](../../apps/mobile/src/store/useAuthStore.ts#L15-L23)) Lưu trữ trạng thái xác thực toàn cục (Token, Role).

## 2. Giải Thích Kỹ Thuật (Cho Hội Đồng)
- **Role Casting an toàn:** Khi Backend trả về `data.user.role` dưới dạng chuỗi (string), frontend ép kiểu thông qua phương thức `.toLowerCase() as Role` (Xem [join.tsx: L66](../../apps/mobile/app/(auth)/join.tsx#L66)) để đảm bảo tính an toàn kiểu dữ liệu (Type Safety) của Zustand Store, ngăn ngừa lỗi mismatch nếu Backend trả về dạng chữ in hoa như `"PARENT"`.
- **Zustand State Management:** `useAuthStore` sử dụng thư viện Zustand để cung cấp global state, tránh việc phải dùng Context API với cấu trúc lồng nhau (Provider Hell), giúp truy xuất trực tiếp `setAuth` để thay đổi trạng thái xác thực trên mọi component (Xem [useAuthStore.ts: L15-L23](../../apps/mobile/src/store/useAuthStore.ts#L15-L23)).
- **Absolute Fill:** Thay vì dùng `StyleSheet.absoluteFillObject` có thể gây lỗi Type, mã nguồn dùng `StyleSheet.absoluteFill` chuẩn mực (Xem [login.tsx: L141](../../apps/mobile/app/(auth)/login.tsx#L141)).

## 3. Luồng Gọi Code (Call Flow)
- **Bước 1 (User Tương tác):** Người dùng nhập mã OTP gồm 6 chữ số vào component `OtpInput` trên màn hình `JoinScreen`.
- **Bước 2 (Trigger API):** Khi độ dài mã đạt 6 ký tự và người dùng bấm tham gia, hàm `handleJoin` (Xem [join.tsx: L39-L77](../../apps/mobile/app/(auth)/join.tsx#L39-L77)) được gọi. API mutation (`useAuthControllerKidJoin`) gửi request lên server.
- **Bước 3 (Xử lý Kết quả):** Khi thành công, hàm `onSuccess` sẽ chạy. Nó cập nhật global state thông qua `setAuth` (nhận Token và Role từ Payload).
- **Bước 4 (Điều hướng Tự động):** Sau khi State Auth được cập nhật, `expo-router` sẽ tự động chuyển màn hình sang `/(kid)/chores` hoặc Layout Root (`_layout.tsx`) sẽ dựa vào sự thay đổi của `Role` để tự động điều hướng nếu cần thiết.
