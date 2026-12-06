# Cơ chế: Vòng đời cuộc gọi an toàn trên Mobile

## 1. Vấn đề

LiveKit giải quyết việc truyền audio/video nhưng không quản lý toàn bộ trải nghiệm gọi điện của ứng dụng. Nếu chỉ kết nối `LiveKitRoom`, hệ thống vẫn thiếu trạng thái đổ chuông, nhận/từ chối, báo bận, timeout, xử lý notification cũ và cleanup khi người dùng vuốt back hoặc ứng dụng crash.

## 2. State machine làm nguồn dữ liệu duy nhất

`useCallStore` dùng Zustand để giữ `status`, `session`, LiveKit credentials, lỗi và thời điểm kết nối. Mọi màn hình render từ cùng một state machine thay vì tự giữ các boolean rời rạc.

Các trạng thái chính:

- `IDLE`: chưa có cuộc gọi.
- `PREPARING`: đang kiểm tra Socket, quyền và token.
- `OUTGOING_RINGING` / `INCOMING_RINGING`: đang chờ phản hồi.
- `CONNECTING` / `CONNECTED`: đang vào phòng hoặc đã kết nối.
- `REJECTED`, `BUSY`, `MISSED`, `FAILED`, `ENDED`: trạng thái kết thúc có nguyên nhân rõ ràng.

Mỗi Socket event phải có `callId` khớp session hiện tại. Quy tắc này ngăn packet đến trễ của cuộc gọi cũ ghi đè cuộc gọi mới.

## 3. Tách Control Plane và Media Plane

- Socket.IO là Control Plane: phát chuông, accept/reject, busy, cancel và end.
- LiveKit là Media Plane: publish/subscribe camera và microphone.
- REST API là Authorization Plane: cấp token và xác minh call session.

Frontend chỉ chuyển vào phòng khi đã có token. Token được giữ trong Zustand, không đặt trên route URL, nhờ đó tránh lộ credential qua deep link hoặc log điều hướng.

## 4. Cleanup idempotent

`CallRoom` dùng ref để nhớ việc đã phát tín hiệu kết thúc. Khi người dùng nhấn cúp máy, back gesture hoặc component unmount, FE chỉ phát `call_cancel`/`call_end` một lần. Sau đó `LiveKitRoom` disconnect và `AudioSession` được đóng trong cleanup của `CallScreen`.

## 5. Self-healing bằng heartbeat và TTL

Sau khi `CONNECTED`, FE gửi heartbeat mỗi 25 giây. Backend gia hạn Redis TTL 90 giây. Nếu mobile crash hoặc mất mạng lâu, heartbeat tự dừng; TTL hết hạn sẽ giải phóng session và busy lock mà không cần tin rằng client luôn gửi được sự kiện disconnect.

## 6. Khôi phục an toàn từ push

Push notification chỉ mang `callId` và metadata để đánh thức ứng dụng. FE không dùng payload đó như nguồn sự thật. `useCallNotifications` gọi lại API session; chỉ khi Backend xác nhận người dùng là participant và trạng thái còn `RINGING`, Zustand mới chuyển sang `INCOMING_RINGING`.

## 7. Lợi ích

- Tránh state mâu thuẫn giữa nhiều màn hình.
- Không xuất hiện cuộc gọi ma từ notification cũ.
- Không kẹt trạng thái bận sau crash.
- Không phát end/cancel trùng lặp.
- Có thể mở rộng UI mà không trộn logic media với presentation.

## 8. Direct call và group conference

Session có `callMode` để tách hai quy tắc khác nhau. `DIRECT` chỉ cho một thiết bị/người nhận thắng accept lock. `GROUP` cho phép nhiều thành viên gia đình tham gia cùng LiveKit room; `GroupCallGrid` lấy participant và camera track trực tiếp từ SDK để dựng lưới responsive. Khi một thành viên rời group, FE phát `call_leave` thay vì `call_end`, vì vậy các thành viên còn lại không bị ngắt cuộc gọi.
