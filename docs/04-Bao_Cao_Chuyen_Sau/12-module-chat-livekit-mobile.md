# Báo cáo chuyên sâu Frontend: Chat và cuộc gọi LiveKit

## 1. Bài toán phía ứng dụng di động

Ứng dụng FindKids Chore cần cho phép cha mẹ và trẻ gọi thoại hoặc video trong phạm vi gia đình. Ở phía mobile, bài toán không chỉ là hiển thị video. Ứng dụng còn phải quản lý quyền camera/micrô, chuông gọi, nhận hoặc từ chối, mạng chập chờn, nhiều thiết bị cùng tài khoản, push notification và giải phóng tài nguyên native.

Ba yêu cầu quan trọng nhất là:

1. Luồng gọi phải nhất quán, không thể vừa ở trạng thái gọi đến vừa ở trạng thái đã kết thúc.
2. Media không đi qua NestJS để tránh tải băng thông lớn; thiết bị kết nối trực tiếp LiveKit SFU.
3. Khi app không ở foreground, người dùng vẫn có thể mở notification và chỉ khôi phục cuộc gọi nếu phiên còn hợp lệ.

## 2. Công nghệ sử dụng

| Công nghệ                        | Vai trò                                                |
| -------------------------------- | ------------------------------------------------------ |
| Expo + React Native + TypeScript | Nền tảng ứng dụng mobile và type safety                |
| Expo Router                      | Điều hướng tới phòng gọi và lịch sử cuộc gọi           |
| Zustand                          | State machine cuộc gọi dùng chung toàn ứng dụng        |
| Socket.IO Client                 | Signaling thời gian thực: gọi, nhận, từ chối, kết thúc |
| LiveKit React Native             | Truyền audio/video qua WebRTC SFU                      |
| React Query                      | Tải và cache lịch sử cuộc gọi                          |
| Expo Notifications               | Quyền thông báo, native device token, mở app từ push   |
| Reanimated                       | Animation banner cuộc gọi đến                          |
| NativeWind                       | Giao diện responsive, dark surface và touch target     |

## 3. Kiến trúc tổng thể

Frontend tách cuộc gọi thành ba lớp độc lập:

```mermaid
flowchart LR
    UI[Chat UI / Incoming Banner / Call Screen]
    Store[Zustand Call State Machine]
    Signal[Socket.IO Signaling]
    API[REST API]
    LK[LiveKit SFU]
    Push[Native Push Notification]

    UI <--> Store
    Store <--> Signal
    UI --> API
    API --> Store
    UI <--> LK
    Push --> API
    Push --> Store
```

- **Control Plane:** Socket.IO quyết định ai đang gọi, ai nhận, bận, từ chối hoặc kết thúc.
- **Authorization Plane:** REST API cấp LiveKit token và xác minh session khi mở notification.
- **Media Plane:** LiveKit truyền camera và micrô trực tiếp, không đẩy media qua NestJS.
- **Presentation Plane:** Zustand giữ trạng thái; các component chỉ render theo trạng thái hiện hành.

Việc tách lớp giúp lỗi media không làm sai signaling và giảm coupling giữa giao diện với giao thức mạng.

## 4. State machine cuộc gọi

`useCallStore` là nguồn dữ liệu duy nhất cho vòng đời cuộc gọi:

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> PREPARING: Chọn Audio/Video
    PREPARING --> OUTGOING_RINGING: Có quyền + token
    IDLE --> INCOMING_RINGING: Socket/Push hợp lệ
    INCOMING_RINGING --> CONNECTING: Nhấn nhận
    OUTGOING_RINGING --> CONNECTED: Người nhận accept
    CONNECTING --> CONNECTED: Signaling xác nhận
    OUTGOING_RINGING --> BUSY
    OUTGOING_RINGING --> REJECTED
    OUTGOING_RINGING --> MISSED: Timeout 30 giây
    CONNECTED --> ENDED
    CONNECTED --> FAILED
    BUSY --> IDLE
    REJECTED --> IDLE
    MISSED --> IDLE
    FAILED --> IDLE
    ENDED --> IDLE
```

State machine ngăn double-call và giúp mọi màn hình hiểu cùng một trạng thái. `callId` được dùng để bỏ qua event cũ hoặc event thuộc cuộc gọi khác.

## 5. Luồng gọi đi

1. Người dùng chọn gọi thoại hoặc video tại `app/chat/[id].tsx`.
2. FE chuyển sang `PREPARING`, kiểm tra Socket và xin quyền thiết bị.
3. FE gọi REST API lấy LiveKit token trước khi phát chuông để tránh “cuộc gọi ma”.
4. Khi có token, FE phát `call_initiate` và chuyển sang `/call`.
5. `LiveKitRoom` kết nối SFU; `use-call-signaling` nhận `call_accepted`, `call_busy` hoặc `call_rejected`.
6. Nếu sau 30 giây không có người nhận, FE phát `call_cancel` với lý do `MISSED`.

## 6. Luồng gọi đến và push notification

Khi app đang hoạt động, `call_incoming` cập nhật Zustand và `IncomingCallBanner` xuất hiện trên layout gốc. Banner xin quyền camera/micrô trước khi lấy token và phát `call_accept`.

Khi người dùng mở app từ push:

1. `useCallNotifications` đọc `callId` từ notification.
2. FE gọi `GET /chat/call/session/:callId` thay vì tin trực tiếp dữ liệu push.
3. Backend kiểm tra JWT, quyền participant và TTL Redis.
4. FE chỉ dựng lại banner nếu session vẫn ở trạng thái `RINGING`.

Cách này xử lý stale notification: nếu cuộc gọi đã bị hủy hoặc hết hạn, ứng dụng không hiển thị màn hình nhận cuộc gọi sai.

## 7. Quản lý media và tài nguyên native

`app/call.tsx` chịu trách nhiệm mở/đóng `AudioSession`. `LiveKitRoom` bật audio mặc định và chỉ bật video cho cuộc gọi `VIDEO`.

Các tùy chọn `adaptiveStream` và `dynacast` giúp hạn chế tài nguyên không cần thiết. `CallRoom` dùng track của LiveKit để phân biệt video local và remote, đồng thời cung cấp:

- Bật/tắt micrô.
- Bật/tắt camera.
- Chuyển camera trước/sau.
- Cúp máy và cleanup khi back/unmount.
- Hiển thị thời lượng và trạng thái reconnect.

Mọi thao tác thiết bị được khóa trong lúc đang chạy để tránh người dùng bấm liên tục gây race condition.

## 8. Độ bền khi mạng yếu hoặc app bị đóng

- Khi LiveKit chuyển sang `reconnecting`, UI hiển thị “Mạng yếu, đang kết nối lại…”.
- Khi cuộc gọi đã `CONNECTED`, FE gửi `call_heartbeat` mỗi 25 giây.
- Backend gia hạn session và busy lock bằng Redis TTL 90 giây.
- Nếu app crash hoặc mất mạng lâu, heartbeat dừng và Redis tự giải phóng trạng thái bận.
- Cleanup trong `CallRoom` phát `call_cancel` hoặc `call_end` khi component unmount ngoài ý muốn.

## 9. Lịch sử cuộc gọi

Màn hình `/call-history` dùng React Query gọi `GET /chat/call/history`. Dữ liệu có thể lọc theo `threadId`, phân biệt cuộc gọi đi/đến và hiển thị trạng thái nhỡ, từ chối, hủy hoặc kết thúc cùng thời lượng.

Lịch sử được lưu bền vững ở Backend; Zustand chỉ giữ phiên đang hoạt động. Đây là sự phân tách giữa server state và client state:

- React Query: dữ liệu server có cache và cần làm mới.
- Zustand: state tương tác tức thời của một cuộc gọi.

## 10. Các tình huống lỗi đã xử lý

| Tình huống               | Cách xử lý                                         |
| ------------------------ | -------------------------------------------------- |
| Socket chưa kết nối      | Không khởi tạo cuộc gọi, báo người dùng thử lại    |
| Người dùng từ chối quyền | Không phát signaling và giải phóng state           |
| Không lấy được token     | Chuyển `FAILED`, hiển thị thông báo                |
| Người nhận đang bận      | Nhận `call_busy`, chuyển `BUSY`                    |
| Nhiều thiết bị cùng nhận | Thiết bị thua đóng banner qua `ANSWERED_ELSEWHERE` |
| Không ai trả lời         | Timeout 30 giây, ghi nhận `MISSED`                 |
| Notification cũ          | Xác minh session trước khi dựng banner             |
| Back gesture/unmount     | Phát end/cancel đúng một lần                       |
| Mạng chập chờn           | LiveKit reconnect + UI trạng thái + heartbeat TTL  |
| Lỗi mic/camera           | Khóa thao tác, báo lỗi thân thiện                  |

## 11. Điểm nhấn để trình bày trước hội đồng

### Vấn đề

LiveKit chỉ giải quyết vận chuyển media. Nó không tự tạo chuông, state nhận/từ chối, chống double-call hay khôi phục cuộc gọi từ push.

### Giải pháp

Nhóm xây một state machine ở mobile và phối hợp ba kênh: Socket.IO cho signaling, REST cho authorization/session, LiveKit cho media. Mỗi kênh đảm nhiệm đúng một trách nhiệm.

### Giá trị kỹ thuật

- Không đưa media qua Backend nghiệp vụ.
- Không tin dữ liệu notification một cách trực tiếp.
- Cleanup idempotent, event được đối chiếu bằng `callId`.
- TTL/heartbeat giúp hệ thống tự phục hồi sau crash.
- Giao diện tuân thủ safe area, accessibility, touch target tối thiểu và phản hồi haptic.

### Kết quả

Ứng dụng hỗ trợ gọi thoại/video, nhận/từ chối, báo bận, timeout, kết thúc đồng bộ, reconnect UI, push recovery và lịch sử cuộc gọi.

## 12. Giới hạn và hướng phát triển

Các hạng mục sau chưa được tuyên bố là đã hoàn thành:

- Expo Go không hỗ trợ đầy đủ native remote push trên Android; cần development build để kiểm thử thực tế.
- CallKit trên iOS, ConnectionService/full-screen intent trên Android và Picture-in-Picture cần native configuration riêng.
- LiveKit webhook phía server cần được bổ sung để đối soát trạng thái phòng ở tầng hạ tầng.
- Cần kiểm thử ma trận hai thiết bị thật: foreground, background, killed app, Wi-Fi/4G và mất mạng.

## 13. Kịch bản demo đề xuất

1. Mở cùng một chat trên hai thiết bị thật.
2. Thiết bị A gọi video; chỉ ra state `OUTGOING_RINGING`.
3. Thiết bị B nhận; trình bày việc token được cấp riêng và media đi qua LiveKit.
4. Tắt/bật micrô, camera và chuyển camera.
5. Ngắt mạng ngắn để chỉ ra trạng thái reconnect.
6. Kết thúc và mở lịch sử cuộc gọi.
7. Demo cuộc gọi nhỡ và giải thích timeout/Redis TTL.

## 14. Câu hỏi hội đồng thường gặp

**Tại sao không dùng Socket.IO để truyền video?**  
Socket.IO phù hợp event nhỏ, không tối ưu cho media thời gian thực. LiveKit/WebRTC có congestion control, codec và SFU chuyên dụng.

**Tại sao vừa Zustand vừa React Query?**  
Zustand giữ state phiên gọi tức thời; React Query quản lý dữ liệu server như lịch sử. Dùng đúng công cụ giúp tránh trùng lặp cache.

**Nếu notification đến trễ thì sao?**  
FE xác minh lại session với Backend. Session hết TTL hoặc đã kết thúc sẽ không được khôi phục.

**Nếu hai người cùng nhận cuộc gọi nhóm thì sao?**  
Backend dùng Redis atomic lock. FE thiết bị không thắng sẽ nhận trạng thái đã được trả lời ở nơi khác và đóng banner.

**Nếu app crash giữa cuộc gọi thì sao?**  
Heartbeat dừng; Redis TTL tự xóa session/busy state. Đây là cơ chế self-healing thay vì phụ thuộc hoàn toàn vào sự kiện disconnect.
