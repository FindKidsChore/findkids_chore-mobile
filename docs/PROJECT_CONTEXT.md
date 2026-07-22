# FindKids Chore - Mobile App Frontend

Đây là dự án Frontend dành cho nền tảng Di động (iOS / Android) thuộc hệ sinh thái **FindKids Chore** - Ứng dụng quản lý việc nhà và trả thưởng thông minh dành cho gia đình.

## Vai trò của Dự án

Dự án này là giao diện tương tác trực tiếp với người dùng cuối (Phụ huynh và Trẻ em).
- Cho phép phụ huynh thiết lập danh sách việc nhà, cấu hình lặp lại, mua sắm phần thưởng.
- Cho phép trẻ em nhận việc, xác nhận hoàn thành (hỗ trợ minh chứng bằng AI YOLOv8), kiếm Sao vàng để quy đổi.

## Công nghệ sử dụng cốt lõi
- **Framework:** Expo (React Native).
- **Ngôn ngữ:** TypeScript.
- **Điều hướng:** Expo Router (File-based Routing).
- **Quản lý Trạng thái:** Zustand (Client State), TanStack React Query + Orval (Server State & API Caching).
- **Kiến trúc Native:** Custom Dev Client + Native Worklets (xử lý nền bằng C++).

Vui lòng tham khảo file `README.md` để xem chi tiết cây thư mục tài liệu thiết kế.
