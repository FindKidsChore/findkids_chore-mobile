# Kế hoạch hoàn thiện Mobile trong phạm vi khóa luận tốt nghiệp

## 1. Mục tiêu

Đưa FindKids Chore Mobile từ trạng thái chạy được trong môi trường phát triển sang một sản phẩm Android có thể demo, kiểm thử và bảo vệ khóa luận ổn định. Kế hoạch ưu tiên giá trị nghiệp vụ, kiến trúc realtime, khả năng chịu lỗi và bằng chứng kiểm thử; không đặt mục tiêu đạt mức hoàn thiện của một ứng dụng thương mại như Messenger hoặc Zalo.

Kế hoạch tập trung vào:

1. Ổn định mã nguồn Mobile và Backend đang nằm trong working tree.
2. Tạo Android development build có Firebase Cloud Messaging.
3. Hoàn thiện push notification và incoming call khi app foreground, background hoặc bị kill.
4. Kiểm thử audio/video và group conference trên hai thiết bị thật.
5. Hoàn thiện PIN lock bằng API thật.
6. Tích hợp Google Sign-In trên Android.
7. Chuẩn bị bản demo/nghiệm thu và tài liệu minh chứng kỹ thuật.

## 2. Phạm vi khóa luận

### Bắt buộc hoàn thành

- Working tree sạch, thay đổi được chia commit rõ ràng ở cả Mobile và Backend.
- Migration group call chạy được và có phương án rollback.
- Android development build kết nối Firebase thành công.
- Push token được đăng ký, cập nhật khi rotation và vô hiệu hóa khi logout.
- Incoming call hoạt động khi app foreground và background.
- Khi app bị kill, nhấn notification mở đúng cuộc gọi còn hiệu lực.
- Audio/video call cá nhân và group conference được kiểm thử trên hai thiết bị thật.
- PIN lock dùng API thật, không còn TODO hoặc mock.
- Google Sign-In hoạt động trên Android.
- Có bộ regression test, checklist nghiệm thu và bằng chứng chạy trên thiết bị thật.

### Không thuộc phạm vi khóa luận

- Full-screen incoming call giống màn hình cuộc gọi hệ thống.
- Android ConnectionService/Telecom integration.
- Picture-in-Picture cho video call.
- Native call UI và CallKit trên iOS.
- Apple Sign-In và phát hành TestFlight/App Store.
- Hệ thống monitoring, alert và runbook production chuyên sâu.
- Kiểm thử trên ma trận lớn gồm nhiều hãng và nhiều phiên bản hệ điều hành.
- Tối ưu để đạt quy mô người dùng production thực tế.

Các nội dung trên chỉ được trình bày trong phần giới hạn và hướng phát triển, không triển khai trong khóa luận. Phạm vi demo tập trung vào Android; iOS chỉ được xem là khả năng mở rộng của kiến trúc đa nền tảng.

### Điều kiện chấp nhận cho cuộc gọi khi app bị kill

Trong phạm vi khóa luận, không cần tự bật full-screen call UI. Luồng được xem là đạt khi:

1. Thiết bị nhận notification cuộc gọi.
2. Người dùng nhấn notification để mở ứng dụng.
3. App cold-start, khôi phục phiên đăng nhập và đọc deep link.
4. App kiểm tra call session còn hiệu lực trước khi tham gia.
5. Nếu cuộc gọi hết hạn, app hiển thị cuộc gọi nhỡ thay vì vào phòng.

## 3. Hiện trạng cần lưu ý

- Mobile và Backend cùng đang ở nhánh `feature/call-production-readiness`.
- Cả hai repository đều có thay đổi chưa commit.
- Mobile đang có thay đổi cho call session, notification, signaling và group participant grid.
- Backend đang có thay đổi cho call controller, webhook, Redis lifecycle và migration group call participants.
- Expo Notifications và `google-services.json` đã xuất hiện trong cấu hình, nhưng vẫn cần build native và kiểm thử Firebase thực tế.
- Màn `pin-lock.tsx` và `set-pin.tsx` vẫn chứa TODO kết nối API thật.
- UI Google/Apple login đã có nhưng Google OAuth chưa hoàn thiện end-to-end. Apple Sign-In không nằm trong phạm vi khóa luận.

## 4. Thứ tự triển khai tổng thể

```text
Phase 0: Audit và đóng gói code đang làm
   ├── Phase 1: Firebase development build
   │      └── Phase 2: Push lifecycle + incoming call
   │               └── Phase 3: Test call hai thiết bị
   ├── Phase 4: PIN API
   └── Phase 5: Google OAuth Android
                    └── Phase 6: Bản demo và nghiệm thu khóa luận
```

## Phase 0 — Audit, dọn working tree và hoàn thiện Group Call

### Mục tiêu

Biến các thay đổi rời rạc hiện tại thành các đơn vị có thể review, test, rollback và phát hành.

### Mobile

- Rà soát toàn bộ diff, không ghi đè thay đổi không liên quan.
- Hoàn thiện `GroupCallGrid`, participant lifecycle và trạng thái empty/reconnecting.
- Kiểm tra call store không giữ session cũ sau logout, reject, timeout hoặc force end.
- Kiểm tra signaling không đăng ký listener trùng khi component remount.
- Chuẩn hóa cleanup khi back gesture, app background, mất mạng và room disconnect.
- Loại bỏ log chứa token, room token, push token hoặc dữ liệu người dùng.
- Chạy TypeScript, ESLint và test liên quan.

### Backend

- Review migration `add_group_call_participants` trên database trống và database có dữ liệu.
- Hoàn thiện webhook LiveKit, xác minh chữ ký và bảo đảm webhook retry không cập nhật trùng.
- Kiểm tra Redis lock/session TTL, heartbeat và cleanup phòng kết thúc.
- Test cạnh tranh: nhiều thành viên join/leave, accept đồng thời, caller kết thúc và webhook đến muộn.
- Chạy lint, unit test, integration test và build.

### Chiến lược commit đề xuất

Không gộp tất cả thay đổi vào một commit. Chia tối thiểu:

1. `feat(call): support group call participant lifecycle`
2. `feat(call): add livekit webhook reconciliation`
3. `feat(notification): prepare android push token lifecycle`
4. `docs(call): update production readiness checklist`

Chỉ commit sau khi diff đã được review và các kiểm tra tương ứng đạt. Không push nếu chưa được yêu cầu.

### Tiêu chí hoàn thành

- Hai repository không còn file thay đổi không rõ mục đích.
- Migration có hướng dẫn apply/rollback.
- Group call lifecycle có test cho các race condition chính.
- Typecheck, lint và build đều đạt.

## Phase 1 — Android Development Build với Firebase

### Cấu hình Firebase

- Xác nhận Firebase Android app dùng đúng `applicationId` trong `app.json`.
- Kiểm tra `google-services.json` thuộc đúng project và đúng package name.
- Không commit service account key hoặc credential phía server vào Mobile repository.
- Cấu hình Expo Notifications plugin và notification channel cho incoming call.
- Cấu hình EAS development profile hoặc native local development build.
- Với Backend, cấu hình Firebase Admin qua secret của môi trường triển khai.

### Build

- Xóa giả định rằng Expo Go có thể kiểm thử đầy đủ push/native call.
- Tạo Android development build có module native thực tế.
- Cài build lên tối thiểu hai thiết bị Android vật lý.
- Ghi lại build profile, application ID, version code và Git SHA để truy vết.

### Smoke test

- App khởi động và đăng nhập được.
- Xin quyền notification đúng trên Android 13+.
- Lấy được native FCM token và Expo token nếu hệ thống vẫn cần cả hai.
- Backend nhận token đúng user/device.
- Gửi notification thử nghiệm và mở đúng ứng dụng.

### Tiêu chí hoàn thành

- Có APK/AAB development build cài được trên hai thiết bị.
- Firebase nhận diện đúng app và push thử nghiệm đến được thiết bị.
- Không dùng credential production trong development build.

## Phase 2 — Push Token Lifecycle và Incoming Call

### Thiết kế dữ liệu token

Mỗi push token nên gắn với một thiết bị thay vì ghi đè một token duy nhất trên user:

- `userId`
- `deviceId`
- `platform`
- `provider`: `FCM | APNS | EXPO`
- `token`
- `appVersion`
- `lastSeenAt`
- `disabledAt`
- Unique index phù hợp cho token/device.

### Đăng ký và rotation

- Đăng ký token sau khi user đăng nhập và đã cấp quyền.
- Upsert theo device; không tạo bản ghi trùng sau mỗi lần mở app.
- Cập nhật token khi Firebase/Expo rotation.
- Vô hiệu hóa token khi logout khỏi thiết bị.
- Backend đánh dấu token invalid khi provider trả lỗi permanent.
- Một user có nhiều thiết bị phải nhận notification trên các thiết bị còn hoạt động.

### Payload incoming call

Chuẩn hóa payload tối thiểu:

- `type: INCOMING_CALL`
- `callSessionId`
- `conversationId`
- `callType: AUDIO | VIDEO`
- `conversationType: DIRECT | GROUP`
- `callerId`
- `callerName`
- `callerAvatarUrl`
- `expiresAt`
- `deepLink`

Không đặt LiveKit access token dài hạn trong notification payload.

### Theo trạng thái ứng dụng

#### Foreground

- Hiển thị `IncomingCallBanner`.
- Chống banner trùng giữa Socket.IO và push.
- Accept/reject chỉ được xử lý một lần.

#### Background

- Hiển thị notification ưu tiên cao có action phù hợp nếu nền tảng hỗ trợ.
- Nhấn notification mở đúng call session.
- App gọi Backend để kiểm tra session còn hiệu lực trước khi vào phòng.

#### Killed/terminated

- Notification mở cold-start route an toàn.
- Root layout chờ restore auth trước khi xử lý deep link.
- Lưu pending call intent tạm thời, sau đó resolve khi auth/store sẵn sàng.
- Nếu call đã kết thúc hoặc hết hạn, điều hướng sang call history và hiển thị thông báo phù hợp.

### Chống xử lý trùng

- Dedupe theo `callSessionId`.
- Socket event và push cho cùng một cuộc gọi chỉ tạo một incoming state.
- Accept/reject dùng atomic lock ở Backend.
- Notification cũ phải được hủy khi call accepted, rejected, cancelled hoặc expired.

### Test matrix bắt buộc

- Foreground/background/killed.
- Caller hủy trước khi callee bấm notification.
- Callee nhận đồng thời socket và push.
- Token rotation sau reinstall hoặc restore app.
- Logout/login bằng tài khoản khác trên cùng thiết bị.
- Một tài khoản đăng nhập hai thiết bị.
- Mất mạng khi bấm Accept, sau đó kết nối lại.

### Tiêu chí hoàn thành

- Token được upsert và rotation không tạo bản ghi rác.
- Incoming call mở đúng session trong cả ba trạng thái app.
- Không có cuộc gọi hoặc notification trùng.
- Call hết hạn không tạo phòng ma.

## Phase 3 — Kiểm thử Audio/Video và Group Conference trên thiết bị thật

### Thiết bị tối thiểu

- Hai điện thoại Android vật lý, ưu tiên khác hãng và khác phiên bản Android.
- Một mạng Wi-Fi chung và một kịch bản khác mạng: Wi-Fi ↔ 4G/5G.
- Nếu có điều kiện, thêm một thiết bị iOS để phát hiện khác biệt nền tảng sớm.

### Direct call

- Audio call hai chiều.
- Video call hai chiều.
- Bật/tắt mic, camera và đổi camera.
- Speaker/earpiece hoặc audio route phù hợp.
- Caller cancel, callee reject, remote hangup.
- Background/foreground trong lúc đang gọi.
- Mất mạng ngắn, reconnect và timeout dài.
- Khóa màn hình/mở lại màn hình.

### Group conference

- Group conference cần ba participant để chứng minh đúng bản chất gọi nhóm. Nếu chỉ có hai điện thoại thật, dùng thêm một emulator hoặc client thứ ba và ghi rõ cấu hình trong báo cáo kiểm thử.
- Participant join/leave độc lập không kết thúc phòng.
- Caller rời phòng nhưng các thành viên còn lại tiếp tục nếu nghiệp vụ cho phép.
- Grid thay đổi đúng khi participant thêm/bớt.
- Mic/camera state đúng trên từng tile.
- Người vào muộn nhận trạng thái phòng hiện tại.
- Conference kết thúc đúng điều kiện và lịch sử cuộc gọi chính xác.

### Chất lượng và tài nguyên

- Ghi nhận thời gian thiết lập cuộc gọi.
- Theo dõi CPU, memory, nhiệt độ và pin trong cuộc gọi 15–30 phút.
- Kiểm tra audio echo, mất tiếng, video freeze và reconnect loop.
- Thử mạng yếu, packet loss hoặc chuyển Wi-Fi sang mobile data.
- Kiểm tra app không crash khi camera/mic permission bị từ chối hoặc bị thu hồi.

### Bằng chứng kiểm thử

Mỗi test run cần lưu:

- Build number và Git SHA.
- Model thiết bị, Android/iOS version.
- Loại mạng.
- Kết quả pass/fail.
- Log liên quan đã loại token/dữ liệu nhạy cảm.
- Video hoặc screenshot cho lỗi UI/lifecycle khó tái hiện.

### Tiêu chí hoàn thành

- Direct audio/video pass trên hai thiết bị thật.
- Group conference pass với ít nhất ba endpoint.
- Không còn lỗi blocker: crash, không cúp máy được, phòng ma, cộng participant trùng hoặc audio/video không phục hồi.

## Phase 4 — Tích hợp API thật cho PIN Lock

### Quyết định bảo mật

- PIN không được lưu plaintext trên Mobile hoặc Backend.
- Backend lưu hash bằng thuật toán phù hợp và có rate limit.
- PIN là lớp khóa nhanh/phụ huynh, không thay thế hoàn toàn tài khoản chính nếu chưa có thiết kế device-bound authentication.
- Làm rõ PIN áp dụng theo user hay theo family/device. Đề xuất MVP: PIN của Parent, xác minh qua Backend.

### API đề xuất

- `POST /api/v1/auth/pin/setup`
- `POST /api/v1/auth/pin/verify`
- `PATCH /api/v1/auth/pin/change`
- `DELETE /api/v1/auth/pin`
- `GET /api/v1/auth/pin/status`

### Backend

- Validate độ dài và chính sách PIN.
- Hash PIN, không log request body.
- Rate limit theo user/device/IP; khóa tạm sau nhiều lần sai.
- Đổi/xóa PIN phải yêu cầu xác thực lại mật khẩu hoặc OAuth gần đây.
- Ghi audit log setup/change/remove và thất bại bất thường.

### Mobile

- Thay TODO trong `pin-lock.tsx` và `set-pin.tsx` bằng API thật.
- Có trạng thái loading, lỗi mạng, PIN sai, khóa tạm và retry countdown.
- Không lưu PIN trong AsyncStorage/Zustand/log.
- Xóa input khỏi memory/state sau submit hoặc khi app background.
- Hỗ trợ quên PIN bằng xác thực tài khoản chính.
- Làm rõ lúc nào hiển thị PIN lock: chuyển từ Kid sang Parent, mở khu vực nhạy cảm hoặc mở app theo cấu hình.

### Test bắt buộc

- Setup, verify đúng/sai, change, remove và forgot PIN.
- Brute-force/rate limit.
- Logout hoặc đổi tài khoản phải xóa trạng thái PIN cục bộ.
- App background giữa lúc nhập PIN không để lộ số đã nhập.

### Tiêu chí hoàn thành

- Không còn mock/TODO trong hai màn PIN.
- PIN không xuất hiện trong log, storage hoặc network response.
- Rate limit và recovery flow hoạt động.

## Phase 5 — Google Sign-In trên Android

### Đánh giá khả thi trong phạm vi khóa luận

Google Sign-In trên Android có độ khó trung bình, khoảng **5/10**, và hoàn toàn khả thi trong phạm vi khóa luận. Phần code đăng nhập không quá phức tạp vì dự án đã có JWT, `useAuthStore`, phân quyền Parent/Kid và UI nút Google. Phần dễ phát sinh lỗi nhất là cấu hình Firebase/Google Cloud, SHA fingerprint và xử lý tài khoản đã tồn tại.

Thời gian dự kiến: **2–4 ngày làm việc**, bao gồm cấu hình, Mobile, Backend và kiểm thử trên development/release build.

### Luồng xử lý

```text
Mobile mở Google Sign-In
  → Google trả ID Token
  → Mobile gửi ID Token cho Backend
  → Backend xác minh chữ ký, issuer, audience, expiry và nonce
  → Backend tìm tài khoản hoặc tạo tài khoản Parent mới
  → Backend trả JWT của FindKids Chore
  → Mobile lưu JWT và điều hướng theo trạng thái gia đình/vai trò
```

Google ID Token chỉ dùng để chứng minh danh tính với Backend. Mobile không dùng trực tiếp token Google làm session của FindKids Chore.

### Phạm vi được chốt

- Chỉ triển khai Google Sign-In trên Android.
- Tài khoản Google mới mặc định có vai trò `PARENT`.
- Trẻ tiếp tục sử dụng mã mời/mã gia đình và PIN theo luồng hiện tại.
- User Google chưa có gia đình được đưa đến luồng tạo hoặc tham gia gia đình.
- Không triển khai Apple Sign-In, Google Workspace đặc thù hoặc liên kết nhiều social provider phức tạp.
- Nếu email đã tồn tại bằng email/password, chỉ liên kết Google sau khi Backend xác minh email và bảo đảm không chiếm tài khoản.

### Ước lượng công việc

| Công việc                                              | Thời gian dự kiến |
| ------------------------------------------------------ | ----------------: |
| Firebase/Google Cloud, OAuth client và SHA fingerprint |        0,5–1 ngày |
| Mobile mở Google Sign-In và lấy ID Token               |        0,5–1 ngày |
| Backend xác minh token và cấp JWT nội bộ               |        0,5–1 ngày |
| Xử lý trùng tài khoản, điều hướng và test build thật   |            1 ngày |

### Các lỗi cấu hình thường gặp

- Package name trên Firebase không khớp `applicationId` trong app.
- Thiếu SHA-1/SHA-256 của debug, development hoặc release signing key.
- Dùng nhầm Android Client ID và Web Client ID.
- Backend xác minh sai `audience` hoặc bỏ qua `issuer`/`expiry`.
- Development build đăng nhập được nhưng release build thất bại do dùng signing key khác.
- Email đã tồn tại nhưng hệ thống tạo thêm một user Google mới.
- Google login thành công nhưng user chưa có gia đình và không có route xử lý tiếp theo.
- Nút đăng nhập bị bấm nhiều lần, tạo nhiều OAuth request hoặc nhiều mutation đồng thời.

### Chuẩn hóa luồng OAuth

1. Mobile lấy identity token/authorization code từ Google.
2. Gửi token/code về Backend qua TLS.
3. Backend xác minh chữ ký, issuer, audience, expiry và nonce.
4. Backend tìm hoặc tạo user/link account theo quy tắc rõ ràng.
5. Backend trả session token của FindKids Chore.

Không tin email/name do Mobile gửi riêng nếu không được xác minh từ provider token.

### Cấu hình Google Sign-In

- Tạo OAuth client cho Android và Backend verification.
- Cấu hình SHA-1/SHA-256 cho debug, development và production signing key.
- Dùng đúng package name và redirect URI.
- Backend kiểm tra đúng audience/client ID.
- Xử lý account đã tồn tại bằng email/password và luồng link account an toàn.

### Mobile UX

- Nút provider có loading riêng và chặn double-tap.
- Hủy popup OAuth không hiển thị lỗi hệ thống khó hiểu.
- Hiển thị lỗi mạng, token hết hạn và account conflict rõ ràng.
- Sau đăng nhập, role-based navigation hoạt động như email/password.
- Với user chưa thuộc family, đưa vào đúng luồng tạo/tham gia gia đình.

### Test bắt buộc

- Đăng nhập mới, đăng nhập lại, hủy consent và token hết hạn.
- Account email/password đã tồn tại.
- Một Google account cố link vào hai user.
- Logout/login tài khoản Google khác trên cùng thiết bị.
- Google Android development/release-signed build dùng cho demo.

### Tiêu chí hoàn thành

- Google login end-to-end pass trên Android development và release build.
- Không tạo user trùng giữa đăng nhập email/password và Google.

## Phase 6 — Bản demo và nghiệm thu khóa luận

### CI và kiểm tra tĩnh

- Mobile: typecheck, ESLint, test và Expo/native config validation.
- Backend: lint, unit test, integration test, build và migration validation.
- Kiểm tra generated API client khớp Swagger hiện tại.
- Ghi lại phiên bản dependency, cấu hình build và Git SHA của bản demo.

### Regression flows

- Đăng ký/đăng nhập email và Google trên Android.
- Join family, chuyển profile và PIN lock.
- Tạo, nộp và duyệt nhiệm vụ.
- Cộng/trừ sao, đổi và trao thưởng.
- Chat text/media/audio.
- Direct audio/video call.
- Group conference.
- Push/incoming call foreground, background và killed.
- Logout, token hết hạn và đổi tài khoản.

### Tài liệu và bằng chứng bảo vệ

- Sơ đồ kiến trúc Mobile → NestJS → Redis/Socket.IO → LiveKit/Firebase.
- Sequence diagram cho direct call, group call và incoming call từ notification.
- Bảng test thiết bị thật gồm build, thiết bị, phiên bản Android, mạng và kết quả.
- Video demo dự phòng cho luồng call và push trong trường hợp mạng tại buổi bảo vệ không ổn định.
- Ghi rõ giới hạn khóa luận: không có ConnectionService, PiP, CallKit và Apple Sign-In.
- Chuẩn bị kịch bản demo ngắn, dữ liệu mẫu và tài khoản Parent/Kid.

### Release gate

Không nghiệm thu bản demo nếu còn một trong các lỗi:

- Crash hoặc treo app trong auth/call.
- Cộng/trừ sao trùng.
- Call session/phòng ma không cleanup.
- Lộ dữ liệu gia đình khác.
- Push mở sai user/session.
- Migration không chạy được hoặc không có phương án rollback.
- Credential/token xuất hiện trong repository hoặc log.

## 5. Lịch thực hiện tham khảo

Ước lượng dưới đây dành cho một người thực hiện chính; có thể rút ngắn nếu Mobile, Backend và QA làm song song.

| Giai đoạn                            | Thời lượng ước tính | Phụ thuộc                  |
| ------------------------------------ | ------------------: | -------------------------- |
| Phase 0 — Audit/Group Call/Commit    |            2–4 ngày | Không                      |
| Phase 1 — Firebase Development Build |            1–3 ngày | Phase 0 phần cấu hình      |
| Phase 2 — Push/Incoming Call         |            4–7 ngày | Phase 1                    |
| Phase 3 — Test hai thiết bị          |            3–5 ngày | Phase 2                    |
| Phase 4 — PIN API                    |            3–5 ngày | Có thể song song Phase 1–3 |
| Phase 5 — Google OAuth Android       |            3–5 ngày | Credential/provider config |
| Phase 6 — Demo và nghiệm thu         |            2–4 ngày | Các phase bắt buộc         |

Tổng thời gian tuần tự ước tính: 18–33 ngày làm việc. Có thể rút ngắn nếu phần PIN/OAuth được thực hiện song song với kiểm thử call. ConnectionService, PiP, CallKit, Apple Sign-In và công việc production không được tính vào lịch khóa luận.

## 6. Checklist nghiệm thu rút gọn

### Mã nguồn

- [ ] Mobile working tree được review và chia commit.
- [ ] Backend working tree được review và chia commit.
- [ ] Migration group call chạy và rollback được.
- [ ] Không có secret/token trong Git hoặc log.

### Push và Call

- [ ] Android development build kết nối Firebase.
- [ ] Token registration và rotation hoạt động.
- [ ] Incoming call foreground hoạt động.
- [ ] Incoming call background hoạt động.
- [ ] Incoming call killed/cold start hoạt động.
- [ ] Direct audio/video pass trên hai thiết bị thật.
- [ ] Group conference pass với ít nhất ba endpoint.
- [ ] Reconnect, cancel, reject, timeout và remote hangup pass.

### Auth

- [ ] PIN setup/verify/change/remove dùng API thật.
- [ ] PIN có rate limit và recovery flow.
- [ ] Google Sign-In pass trên Android release-signed build.

### Nghiệm thu khóa luận

- [ ] Typecheck, lint, build và test đạt ở hai repository.
- [ ] Regression checklist đạt.
- [ ] Có sơ đồ kiến trúc và sequence diagram khớp code hiện tại.
- [ ] Có bảng kết quả kiểm thử thiết bị thật.
- [ ] Có video demo dự phòng và kịch bản trình bày.
- [ ] Không còn blocker trong tiêu chí nghiệm thu.

## 7. Quyết định phạm vi đã chốt

- Firebase push, incoming call deep link, test hai thiết bị, PIN API và Google OAuth là phạm vi bắt buộc của bản demo Android.
- Không triển khai ConnectionService, Picture-in-Picture, full-screen native call UI hoặc iOS CallKit trong khóa luận.
- Không triển khai Apple Sign-In hoặc quy trình phát hành iOS/TestFlight trong khóa luận.
- Incoming call khi app bị kill được nghiệm thu bằng notification → cold start → kiểm tra session → vào call hoặc hiển thị missed call.
- Monitoring production, ma trận thiết bị quy mô lớn và tối ưu tải cao được ghi nhận là hướng phát triển sau khóa luận.
- Chỉ commit sau khi từng nhóm thay đổi đã qua kiểm tra; không gộp toàn bộ Mobile và Backend thành một commit lớn.
