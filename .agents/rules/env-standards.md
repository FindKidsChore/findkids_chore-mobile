# QUY TẮC QUẢN LÝ BIẾN MÔI TRƯỜNG (ENVIRONMENT VARIABLES STANDARDS)

Việc quản lý cấu hình tập trung và an toàn là cực kỳ quan trọng đối với Frontend (Next.js và React Native/Expo). AI và Lập trình viên **BẮT BUỘC** tuân thủ các quy tắc sau:

## 1. Luôn Cập nhật file `.env.example`

- BẤT CỨ KHI NÀO thêm, sửa hoặc xóa một biến môi trường trong các file `.env` (như `.env.local`, `.env.development`, `.env.production`), **BẮT BUỘC** phải đồng bộ thay đổi đó (chỉ thêm key, bỏ value thật) vào file `.env.example`.
- Điều này giúp các thành viên trong team biết cần cấu hình những gì khi setup dự án.

## 2. Phân Biệt Biến Public và Private

- **Next.js (Web):** Các biến cần truy cập được từ phía Client (Trình duyệt) **BẮT BUỘC** phải bắt đầu bằng `NEXT_PUBLIC_` (VD: `NEXT_PUBLIC_API_URL`). Các biến không có prefix này sẽ chỉ chạy trên môi trường Node.js (Server).
- **Expo (Mobile):** Các biến cần dùng trong app React Native **BẮT BUỘC** phải bắt đầu bằng `EXPO_PUBLIC_` (VD: `EXPO_PUBLIC_API_URL`).

## 3. Validation Cấu hình bằng Zod

- Tránh sử dụng trực tiếp `process.env.VAR_NAME` ở mọi nơi.
- Hệ thống Frontend (đặc biệt là web Next.js) nên sử dụng một module gom cấu hình chung và validate các biến môi trường bằng **Zod**, giúp báo lỗi ngay khi build nếu thiếu cấu hình.

## 4. Bảo mật Thông tin Nhạy cảm (Secrets Security)

- KHÔNG BAO GIỜ được nhúng các secret keys (như khóa bí mật của Stripe, AWS secret keys, hay JWT Secret) vào mã nguồn Client.
- Các secret key chỉ được phép sử dụng ở tầng Server (Ví dụ: Next.js API Routes / Server Actions) và tuyệt đối không bao giờ prefix bằng `NEXT_PUBLIC_`.
