# Tài liệu Thiết kế Frontend (FE Docs)

Chào mừng bạn đến với hệ thống tài liệu dành cho Frontend Mobile App. Các tài liệu ở đây được tổ chức chuyên sâu vào kiến trúc và luồng xử lý trên nền tảng di động.

## 📂 Mục lục

- `PROJECT_CONTEXT.md`: Giới thiệu tổng quan và vai trò của Mobile App trong hệ thống.
- `onboarding/`: Cẩm nang thiết lập và khởi chạy ứng dụng (Mạng LAN, Custom Dev Client, Xử lý lỗi APK).
- `architecture/`: Tài liệu kiến trúc cấp cao (Expo Router, Zustand, React Query).
- `03-Thiet_Ke_Tinh_Nang/`: Code flow, sơ đồ PlantUML và cơ chế kỹ thuật theo từng use case, đồng bộ quy ước với Backend.
- `04-Bao_Cao_Chuyen_Sau/`: Báo cáo theo module để review và trình bày trước hội đồng.
- `presentations/`: Các kịch bản báo cáo cũ về hiệu năng UI và UX Gatekeeper.
- `code-flows/`: Các code flow cũ; tài liệu mới ưu tiên cấu trúc `03-Thiet_Ke_Tinh_Nang`.

## Nhiệm vụ, thống kê và sao

- [Giao, xác nhận và nộp nhiệm vụ](03-Thiet_Ke_Tinh_Nang/UC_ChoreManagement/code_flow.md) — Giao cho nhiều bé, xác nhận hoàn thành và nghe phản hồi AI.
- [Thống kê từng bé và lịch sử sao](03-Thiet_Ke_Tinh_Nang/UC_ChildStatistics/code_flow.md) — Báo cáo theo hồ sơ và các bộ lọc giao dịch.

## Tài liệu Chat và Video Call

- [`04-Bao_Cao_Chuyen_Sau/12-module-chat-livekit-mobile.md`](04-Bao_Cao_Chuyen_Sau/12-module-chat-livekit-mobile.md): Báo cáo chuyên sâu, kiến trúc, giải pháp và kịch bản trình bày.
- [`03-Thiet_Ke_Tinh_Nang/UC_Chat_VideoCall/code_flow.md`](03-Thiet_Ke_Tinh_Nang/UC_Chat_VideoCall/code_flow.md): Bản đồ file, sequence flow và checklist kiểm thử hai thiết bị.
- [`03-Thiet_Ke_Tinh_Nang/UC_Chat_VideoCall/mechanism_mobile_call_lifecycle.md`](03-Thiet_Ke_Tinh_Nang/UC_Chat_VideoCall/mechanism_mobile_call_lifecycle.md): Cơ chế state machine, cleanup, heartbeat và push recovery.

_Lưu ý: Các sơ đồ luồng dữ liệu (Sequence Diagram, Activity Diagram) chi tiết được lưu trữ tập trung tại kho tài liệu của Backend để đảm bảo tính đồng nhất hệ thống._
