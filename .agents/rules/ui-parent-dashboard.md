# UI/UX SKILL: BẢNG ĐIỀU KHIỂN PHỤ HUYNH (PARENT DASHBOARD)

## 1. Nền tảng (Platform)

- Dành riêng cho **Web (Next.js - Parent Route)**.

## 2. Quy tắc Giao diện (Layout & Styling)

- **Tổng quan (Analytics):** Sử dụng `Tailwind CSS` Grid/Flex để chia cột các thẻ thống kê (Số việc hoàn thành, Tổng sao đã cấp, Cảnh báo lạm phát sao).
- **Màu sắc:** Dù là giao diện quản trị nhưng KHÔNG dùng màu Admin khô khan (Xám đen). Phải dùng theme Pastel nhẹ nhàng (Dashboard mang tính gia đình).
- **Form Nhập liệu:** Khi phụ huynh tạo Việc nhà mới, bắt buộc dùng `React Hook Form` kết hợp `Zod`. Hiển thị lỗi (Validation error) bằng chữ màu đỏ hoặc cam bên dưới ô input.

## 3. Hoạt ảnh & Khóa bảo mật (Security & Interactions)

- **Parental Lock (Mã PIN):** Trước khi vào Dashboard, phải hiển thị Modal nhập mã PIN 4 số. Dùng `Framer Motion` để làm hiệu ứng rung lắc (Shake) nếu phụ huynh nhập sai PIN.
- **Phản hồi duyệt việc (Review UX):** Khi phụ huynh bấm [Từ chối việc nhà], Modal phải trượt ra (Slide in) yêu cầu nhập lời nhắc (`parent_feedback`).
