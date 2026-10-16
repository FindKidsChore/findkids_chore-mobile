# Luồng mã nguồn FE: Chat và Video Call

## 1. Bản đồ file

| File                                         | Trách nhiệm                                     |
| -------------------------------------------- | ----------------------------------------------- |
| `app/chat/[id].tsx`                          | Điểm bắt đầu cuộc gọi từ phòng chat             |
| `src/store/useCallStore.ts`                  | State machine và session hiện hành              |
| `src/hooks/use-call-signaling.ts`            | Đăng ký/hủy đăng ký Socket.IO event             |
| `src/components/call/IncomingCallBanner.tsx` | UI nhận/từ chối cuộc gọi đến                    |
| `app/call.tsx`                               | Vòng đời AudioSession và LiveKitRoom            |
| `src/components/call/CallRoom.tsx`           | Tracks, heartbeat, timeout, controls và cleanup |
| `src/components/call/CallStage.tsx`          | Bố cục sân khấu video/avatar                    |
| `src/components/call/CallStatus.tsx`         | Trạng thái, timer và reconnect feedback         |
| `src/components/call/CallControls.tsx`       | Mic, camera, flip camera và kết thúc            |
| `src/hooks/use-call-notifications.ts`        | Cold-start/background notification recovery     |
| `src/services/callSessionService.ts`         | Xác minh và chuyển đổi session từ Backend       |
| `src/services/callHistoryService.ts`         | Tải lịch sử cuộc gọi                            |
| `app/call-history.tsx`                       | UI lịch sử theo thread                          |

## 2. Sequence gọi đi

```mermaid
sequenceDiagram
    actor U as Người gọi
    participant Chat as ChatScreen
    participant Store as Zustand
    participant API as NestJS REST
    participant Socket as Socket.IO
    participant Call as CallScreen
    participant LK as LiveKit

    U->>Chat: Nhấn gọi Audio/Video
    Chat->>Store: PREPARING
    Chat->>Chat: Xin quyền mic/camera
    Chat->>API: GET /chat/call/token
    API-->>Chat: token + wsUrl
    Chat->>Store: OUTGOING_RINGING + credentials
    Chat->>Socket: call_initiate
    Chat->>Call: router.push(/call)
    Call->>LK: Connect room
    Socket-->>Store: call_accepted
    Store->>Store: CONNECTED
```

## 3. Sequence gọi đến

```mermaid
sequenceDiagram
    participant Socket as Socket.IO
    participant Hook as useCallSignaling
    participant Store as Zustand
    participant Banner as IncomingCallBanner
    participant API as NestJS REST
    participant Call as CallScreen

    Socket-->>Hook: call_incoming(session)
    Hook->>Store: INCOMING_RINGING
    Store-->>Banner: Render banner
    Banner->>Banner: Xin quyền thiết bị
    Banner->>API: GET /chat/call/token
    API-->>Banner: token + wsUrl
    Banner->>Store: CONNECTING + credentials
    Banner->>Socket: call_accept
    Banner->>Call: router.push(/call)
```

## 4. Sequence mở app từ push

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant OS as iOS/Android
    participant Hook as useCallNotifications
    participant API as NestJS REST
    participant Store as Zustand

    OS-->>U: INCOMING_CALL notification
    U->>OS: Chạm notification
    OS->>Hook: NotificationResponse(callId)
    Hook->>API: GET /chat/call/session/:callId
    API-->>Hook: Session hoặc 404
    alt Session còn RINGING
        Hook->>Store: INCOMING_RINGING
    else Đã hết hạn/kết thúc
        Hook->>Hook: Bỏ qua notification cũ
    end
```

## 5. Quy tắc an toàn trong code

- Caller identity không lấy từ input FE để quyết định quyền; Backend lấy từ JWT.
- FE phải có token LiveKit trước khi phát `call_initiate`.
- Mọi socket response phải khớp `callId` đang giữ trong store.
- Chỉ một cuộc gọi được hoạt động khi state khác `IDLE`.
- Cleanup dùng ref để tránh phát `call_end` hai lần.
- Permission failure phải reset state, không để UI mắc tại `PREPARING`.
- Session từ push luôn phải được xác minh lại bằng API.

## 6. Các mốc thời gian

| Giá trị  | Ý nghĩa                                              |
| -------- | ---------------------------------------------------- |
| 30 giây  | Timeout cuộc gọi đi/đến không được trả lời           |
| 25 giây  | Chu kỳ heartbeat khi đã kết nối                      |
| 90 giây  | TTL phiên connected ở Redis phía Backend             |
| 1,2 giây | Thời gian hiển thị terminal status trước khi cleanup |

## 7. Checklist kiểm thử hai thiết bị

- [ ] Audio call A → B và B → A.
- [ ] Video call A → B và B → A.
- [ ] Accept, reject, busy, missed timeout và caller cancel.
- [ ] Mic/camera toggle và camera flip.
- [ ] Back gesture trong lúc ringing và connected.
- [ ] Mạng mất ngắn rồi phục hồi.
- [ ] App foreground nhận Socket.IO banner.
- [ ] App background/killed mở từ push bằng development build.
- [ ] Notification cũ không dựng lại cuộc gọi.
- [ ] Lịch sử hiển thị đúng chiều gọi, trạng thái và thời lượng.
- [ ] Hai thiết bị cùng tài khoản không cùng accept thành công.

## 8. Lệnh xác minh trước demo

```bash
npx tsc --noEmit
npm run lint
```

Push notification native và media phải được kiểm tra bằng development build hoặc bản cài native; Expo Go không đại diện đầy đủ cho luồng production.
