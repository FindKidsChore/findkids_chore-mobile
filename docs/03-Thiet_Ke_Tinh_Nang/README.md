# Thiết kế tính năng Frontend

Mỗi thư mục `UC_*` mô tả một use case ở phía ứng dụng Mobile theo cùng quy ước với repository Backend:

- `code_flow.md`: bản đồ mã nguồn, luồng xử lý và nhánh lỗi.
- `activity_diagram.puml`: luồng hoạt động từ góc nhìn người dùng.
- `sequence_diagram.puml`: tương tác giữa UI, state, API, Socket.IO và SDK.
- `class_diagram.puml`: quan hệ giữa screen, hook, store, service và component.
- `mechanism_*.md`: giải thích chuyên sâu một cơ chế kỹ thuật quan trọng.

## Danh sách use case

- [Giao, xác nhận và nộp nhiệm vụ](UC_ChoreManagement/code_flow.md) — Luồng phụ huynh giao cho nhiều bé, xác nhận trực tiếp và luồng bé nghe phản hồi AI.
- [Thống kê từng bé và lịch sử sao](UC_ChildStatistics/code_flow.md) — Báo cáo theo hồ sơ, lọc kết quả và tải lại.

- [`UC_Chat_VideoCall`](UC_Chat_VideoCall/code_flow.md): gọi thoại/video gia đình bằng Socket.IO, LiveKit và Zustand.
