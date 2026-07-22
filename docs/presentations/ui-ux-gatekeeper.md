# Điều hướng & Cơ chế Bảo mật (Frontend Mobile)

Tài liệu này ghi chú lại kiến trúc điều hướng (Routing) và cơ chế khóa màn hình bằng mã PIN.

## 1. File-based Routing với Expo Router

Dự án sử dụng **Expo Router** (tương tự như Next.js) thay cho `React Navigation` truyền thống.

- Các trang màn hình được định nghĩa bằng cấu trúc thư mục bên trong `app/`.
- Hỗ trợ tốt Deep Linking (bấm link từ ngoài trình duyệt mở thẳng vào trong app).

**Cấu trúc Layout chính (`app/_layout.tsx`):**
Sử dụng `<Stack>` để quản lý luồng màn hình.
- Các màn hình thông thường (như `settings.tsx`, `set-pin.tsx`) sẽ trượt ngang/dọc đè lên nhau.
- Thư mục `(parent)` và `(kid)` chứa cấu trúc Tab Navigation phía dưới đáy màn hình.

## 2. Cơ chế Gatekeeper (Khóa bảo mật bằng PIN)

Để ngăn trẻ em tự ý sửa thiết lập phần thưởng hoặc thay đổi giờ giấc, hệ thống có một màn hình "chốt chặn": **Mã PIN bảo mật**.

### Sự khác biệt giữa `set-pin.tsx` và `pin-lock.tsx`:
- **`set-pin.tsx` (Tạo mã PIN):** Nằm ngoài cùng ở `app/set-pin.tsx`. Là một Stack Screen bình thường (được đẩy trượt ngang từ màn hình Settings). Có chức năng tạo/đổi mã PIN mới. Đảm bảo tự động Focus bàn phím mượt mà và gọi `Keyboard.dismiss()` khi quay lại, tránh lỗi "kẹt bàn phím" ở màn hình Settings.
- **`pin-lock.tsx` (Hỏi mã PIN):** Đóng vai trò là Gatekeeper. Được cấu hình dưới dạng **Modal** (`presentation: 'modal'`) trong `_layout.tsx`. Khi truy cập vùng nhạy cảm, app sẽ gọi modal này trượt từ dưới lên.
  - Nếu nhập sai: Rung phản hồi (Haptics), hiện lỗi.
  - Nếu nhập đúng: Tự động gọi `router.back()` (đóng Modal) để cho phép đi tiếp vào trang đích.

Cơ chế chặn này hoạt động độc lập ở giao diện, không phải chờ Server trả về, mang lại trải nghiệm mượt mà và an toàn ngay lập tức.
