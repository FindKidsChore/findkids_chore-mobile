# FindKids Chore - Mobile App Frontend

Đây là dự án Frontend dành cho nền tảng Di động (iOS / Android) thuộc hệ sinh thái **FindKids Chore** - Ứng dụng quản lý việc nhà và trả thưởng thông minh dành cho gia đình.

## Vai trò của Dự án

Dự án này là giao diện tương tác trực tiếp với người dùng cuối (Phụ huynh và Trẻ em).

- Phụ huynh có thể giao nhiệm vụ một lần hoặc lặp lại cho nhiều bé, duyệt minh chứng, xác nhận hoàn thành trực tiếp và quản lý phần thưởng. [Luồng nhiệm vụ](03-Thiet_Ke_Tinh_Nang/UC_ChoreManagement/code_flow.md)
- Bé nộp nhiệm vụ, gửi ảnh khi được yêu cầu và nhận sao khi nhiệm vụ được duyệt. Bé có thể nghe phản hồi AI khi hồ sơ bật Lồng tiếng.
- Phụ huynh mở báo cáo từ hồ sơ bé. Lịch sử sao có bộ lọc cho nhiệm vụ, phần thưởng và điều chỉnh số dư. [Luồng thống kê và lịch sử](03-Thiet_Ke_Tinh_Nang/UC_ChildStatistics/code_flow.md)

## Công nghệ sử dụng cốt lõi

- **Framework:** Expo (React Native).
- **Ngôn ngữ:** TypeScript.
- **Điều hướng:** Expo Router (File-based Routing).
- **Quản lý Trạng thái:** Zustand (Client State), TanStack React Query + Orval (Server State & API Caching).
- **Kiến trúc Native:** Custom Dev Client + Native Worklets (xử lý nền bằng C++).

Vui lòng tham khảo file `README.md` để xem chi tiết cây thư mục tài liệu thiết kế.
