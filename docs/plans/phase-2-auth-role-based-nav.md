# Giai đoạn 2: Xác thực & Luồng Điều hướng (Auth & Role-based Nav)

*Mục tiêu: Đưa người dùng (Phụ huynh hoặc Trẻ) vào đúng không gian của mình trên cùng một ứng dụng Mobile.*

1. **Khởi tạo & Đăng nhập (Mobile):**
   - Màn hình Onboarding 3 bước chung cho gia đình.
   - Nút phân luồng: "Tôi là Phụ huynh" (Đăng nhập Google/Apple) vs "Con là Em bé" (Nhập mã Code 6 số).

2. **Điều hướng theo Vai trò (Role-based Navigation):**
   - Phân tách Route: Luồng Tab-bar của Bé (Việc nhà, Cửa hàng) khác hoàn toàn với Luồng Tab-bar của Phụ huynh (Duyệt việc, Quản lý).

3. **Khóa bảo mật (Security Gate):**
   - Triển khai màn hình Mã PIN 4 số (Parental Lock) ngăn trẻ em tự ý chuyển sang giao diện quản trị của bố mẹ.
