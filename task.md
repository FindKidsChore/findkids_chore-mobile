# Hoàn thiện WebRTC LiveKit Call

- [x] Đọc context, audit code hiện tại và chốt kế hoạch FE–BE.
- [x] Xác nhận nhánh `feature/webrtc-livekit-call`.
- [x] Hoàn thiện signaling Socket.IO và lifecycle LiveKit.
- [x] Cập nhật context/tài liệu kỹ thuật liên quan.
- [x] Chạy TypeScript, lint và test phù hợp.
- [ ] Kiểm thử cuộc gọi audio/video trên hai thiết bị thật.
- [x] Tổng kết thay đổi; không commit/push khi chưa được yêu cầu.

## Tối ưu UI/UX cuộc gọi

- [x] Rà soát UX và chốt kế hoạch tối ưu.
- [x] Xác nhận tiếp tục trên nhánh `feature/webrtc-livekit-call`.
- [x] Sửa dữ liệu người đối diện và chống thao tác gọi/nhận lặp.
- [x] Tách màn hình gọi thành component và hook nhỏ hơn 200 dòng.
- [x] Hoàn thiện dark surface, safe area, timer, camera flip và animation.
- [x] Bổ sung accessibility, touch target và haptic feedback.
- [x] Cập nhật context kỹ thuật.
- [x] Chạy TypeScript, lint và kiểm tra diff.
- [x] Tổng kết; không commit/push khi chưa được yêu cầu.

## Audit hoàn thiện tính năng

- [x] Rà soát lại lifecycle FE–BE và các race condition.
- [x] Đồng bộ kết thúc cuộc gọi khi back gesture hoặc unmount.
- [x] Chặn thao tác thiết bị lặp và xử lý lỗi mic/camera thân thiện.
- [x] Bảo đảm atomic lock khi khởi tạo/nhận cuộc gọi trên Redis.
- [x] Bổ sung test signaling cạnh tranh.
- [x] Chạy lại toàn bộ typecheck, lint, build và test mục tiêu.
- [x] Cập nhật context/tài liệu sau audit.

## Call Production Readiness

- [x] Tạo nhánh `feature/call-production-readiness`.
- [x] Khôi phục call session và heartbeat khi app/socket reconnect.
- [x] Đăng ký push token và xử lý deep link incoming call.
- [x] Thêm call history và missed-call UI.
- [x] Hiển thị trạng thái reconnect trong phòng gọi.
- [ ] Chuẩn bị cấu hình native call/Picture-in-Picture khả thi với Expo.
- [x] Cập nhật context, chạy typecheck/lint và kiểm tra diff.

## Tài liệu trình bày Chat & LiveKit Call

- [x] Đối chiếu báo cáo chuyên sâu phía Backend và code FE hiện tại.
- [x] Viết báo cáo công nghệ, kiến trúc, vấn đề và giải pháp phía Mobile.
- [x] Bổ sung state/sequence diagram, bản đồ file và checklist test thiết bị.
- [x] Bổ sung kịch bản demo, câu hỏi hội đồng và giới hạn production.
- [x] Chạy formatter, kiểm tra liên kết và tổng kết thay đổi.
- [x] Chuẩn hóa cấu trúc theo Backend: `03-Thiet_Ke_Tinh_Nang` và `04-Bao_Cao_Chuyen_Sau`.
- [x] Bổ sung activity, sequence, class diagram và tài liệu cơ chế Mobile call lifecycle.

## Group Call & Android Push Readiness

- [x] Phân biệt `DIRECT` và `GROUP` trong call session.
- [x] Hiển thị participant grid cho conference audio/video.
- [x] Cho phép thành viên group vào/rời độc lập mà không kết thúc phòng.
- [x] Khôi phục lời mời khi conference vẫn đang diễn ra.
- [x] Cấu hình Expo Notifications plugin và xử lý native token rotation.
- [ ] Liên kết `google-services.json` và tạo Android development build.
- [ ] Tích hợp full-screen incoming call/ConnectionService sau khi FCM build hoạt động.
- [ ] Kiểm thử conference và push trên thiết bị thật.
