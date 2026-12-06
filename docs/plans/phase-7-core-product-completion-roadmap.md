# Giai đoạn 7: Kế hoạch hoàn thiện sản phẩm cốt lõi

## 1. Mục tiêu

Hoàn thiện các phần còn thiếu có giá trị trực tiếp với gia đình, tận dụng tối đa API và hạ tầng hiện có, đồng thời thu gọn phạm vi để dự án có thể kiểm thử và phát hành ổn định.

Kế hoạch gồm 5 nhóm tính năng:

1. Onboarding 3 bước.
2. Daily check-in 7 ngày, vé điểm danh bù, streak và badge/danh hiệu.
3. AI tự động đánh giá ảnh và hiển thị kết quả duyệt rõ ràng.
4. Analytics cho phụ huynh: tiến độ, lịch sử sao và ngân sách.
5. Web dashboard quản trị chuyên sâu.

## 2. Phạm vi bị loại bỏ

Các tính năng sau không nằm trong kế hoạch và không được phát triển thêm:

- Hệ thống level/cấp độ và đặc quyền theo level.
- Family Feed/Locket.
- Cộng đồng phụ huynh dạng Threads.
- Mọi điều kiện mua quà, mở khóa vật phẩm hoặc chuyển sao dựa trên level.

Badge/danh hiệu chỉ là thành tựu độc lập, không tạo cấp độ và không mở khóa quyền nghiệp vụ.

## 3. Hiện trạng kỹ thuật

### Đã có nền tảng

- Backend đã có `POST /api/v1/gamification/checkin`, trường `currentStreak`, `activeDays`, `retroTickets` và bảng `Achievement`.
- Backend đã có listener trao badge theo mốc streak 7, 14 và 30 ngày.
- Backend đã có pipeline AI Review: Mobile tải ảnh lên S3, NestJS gọi FastAPI qua gRPC và tự duyệt, từ chối hoặc chuyển sang duyệt thủ công.
- Backend đã có API Analytics: productivity, cashflow, insights và job sinh AI insight.
- Backend đã có Ledger để lưu giao dịch sao.
- Mobile đã có màn hình nhiệm vụ, duyệt việc, hồ sơ bé và các API client được sinh bằng Orval.

### Chưa hoàn thiện

- Check-in hiện chỉ tăng bộ đếm mỗi lần gọi, chưa đảm bảo mỗi ngày chỉ điểm danh một lần.
- Chưa có bảng lưu lịch sử check-in theo ngày nên chưa thể hiển thị lịch 7 ngày chính xác hoặc điểm danh bù cho một ngày cụ thể.
- Badge chưa có API danh sách đầy đủ cho Mobile.
- Level vẫn còn trong schema, service, DTO, endpoint và một số điều kiện nghiệp vụ.
- Mobile chưa có UI check-in/badge và chưa hiển thị rõ nguồn duyệt AI.
- Mobile chưa có màn Analytics.
- Chưa có ứng dụng Web Dashboard trong workspace hiện tại.
- Chưa có onboarding 3 bước hoàn chỉnh và cơ chế chỉ hiển thị lần đầu.

## 4. Nguyên tắc triển khai

- Làm Backend contract và migration trước, sau đó generate lại API client và làm UI.
- Mọi thay đổi cộng/trừ sao phải chạy trong database transaction và ghi Ledger.
- Mọi thao tác theo ngày dùng timezone của gia đình; mặc định `Asia/Ho_Chi_Minh` cho đến khi có cấu hình riêng.
- Check-in, trao vé và mở badge phải idempotent để retry không tạo dữ liệu trùng.
- AI lỗi hoặc timeout không được làm mất bài nộp; luôn fallback về phụ huynh duyệt.
- Dashboard chỉ đọc dữ liệu tổng hợp, không tự tính lại số liệu nghiệp vụ ở Frontend.
- Mobile và Web dùng chung API/DTO, quy ước màu, trạng thái và quyền truy cập.

## 5. Lộ trình thực hiện

## Phase 0 — Gỡ hệ thống level

### Backend

- Xóa endpoint `POST /api/v1/gamification/check-level` và `GET /api/v1/gamification/titles`.
- Xóa `TITLES_ROADMAP`, logic `checkLevel()` và event `leveled_up`.
- Bỏ việc gọi `checkLevel()` sau check-in hoặc sau giao dịch sao.
- Xóa các DTO và test chỉ phục vụ level.
- Tìm và loại bỏ mọi điều kiện `level >= ...` trong shop, ledger và các module liên quan.
- Tạo migration xóa cột `User.level` sau khi xác nhận không còn consumer.
- Giữ `totalStarsEarned`, `activeDays`, `currentStreak` vì Analytics và Badge vẫn cần.

### Mobile

- Xóa thanh tiến trình level, chữ cấp độ và các UI roadmap title.
- Thay khu vực level trong hồ sơ bé bằng tóm tắt streak, tổng sao kiếm được và badge gần nhất.
- Generate lại Orval client sau khi Swagger được cập nhật.

### Tiêu chí hoàn thành

- Không còn API, UI, event hoặc điều kiện nghiệp vụ dựa trên level.
- Luồng check-in, đổi thưởng và chuyển sao vẫn hoạt động bình thường.
- Migration chạy được trên dữ liệu hiện có mà không ảnh hưởng số dư sao và badge.

## Phase 1 — Onboarding 3 bước

### Luồng đề xuất

1. **Chào mừng:** Giới thiệu ngắn giá trị của ứng dụng.
2. **Chọn cách sử dụng:** Phụ huynh đăng nhập/đăng ký hoặc bé nhập mã gia đình.
3. **Thiết lập nhanh:** Xin quyền notification; giải thích camera/ảnh chỉ xin quyền khi dùng lần đầu.

### Mobile

- Thêm route `app/(onboarding)/index.tsx` và ba component step độc lập.
- Dùng AsyncStorage/Zustand lưu `onboardingVersion`, không chỉ boolean, để có thể hiển thị lại khi onboarding thay đổi lớn.
- Root navigation ưu tiên theo thứ tự: khôi phục phiên đăng nhập → onboarding → auth → role-based tabs.
- Có nút bỏ qua và nút quay lại; bước cuối điều hướng đúng Parent/Kid flow.
- Không xin camera/location ngay khi mở app; chỉ giải thích trước và xin đúng thời điểm sử dụng.
- Theo dõi các event: `onboarding_started`, `onboarding_step_viewed`, `onboarding_completed`, `onboarding_skipped`.

### Tiêu chí hoàn thành

- Người cài mới nhìn thấy onboarding đúng một lần cho mỗi version.
- Người đã đăng nhập không bị kẹt ở onboarding sau khi app khởi động lại.
- Hoạt động đúng trên Android/iOS, màn hình nhỏ và thiết bị có notch.
- Accessibility label, vùng chạm và dynamic text đạt yêu cầu.

## Phase 2 — Daily check-in 7 ngày, vé bù, streak và badge

### Thiết kế dữ liệu Backend

Tạo bảng `DailyCheckIn`:

- `id`
- `userId`
- `checkInDate` kiểu ngày theo timezone gia đình
- `type`: `NORMAL | RETROACTIVE`
- `awardedStars`
- `ticketSpent`
- `createdAt`
- Unique index: `(userId, checkInDate)`

Mở rộng `Achievement` hoặc thêm catalog cấu hình badge:

- `badgeType`
- `title`
- `description`
- `iconKey`
- `criteriaType`
- `criteriaValue`
- `unlockedAt`

### Quy tắc nghiệp vụ

- Mỗi bé chỉ check-in một lần trong một ngày.
- Check-in thường chỉ áp dụng cho ngày hiện tại.
- Điểm danh bù phải truyền `targetDate`, chỉ cho phép ngày bị thiếu trong cửa sổ 7 ngày gần nhất.
- Mỗi lần điểm danh bù trừ đúng một vé trong cùng transaction.
- Không cho điểm danh ngày tương lai hoặc ghi đè ngày đã có dữ liệu.
- Streak được tính từ lịch sử liên tục, không tăng mù bằng phép `increment`.
- Vé bù được cấp theo chính sách rõ ràng, đề xuất: hoàn thành 7 ngày liên tục nhận 1 vé, tối đa 3 vé.
- Sao thưởng check-in phải tạo bản ghi Ledger với source `DAILY_CHECK_IN`.
- Badge được xét từ event nghiệp vụ và có unique constraint để không trao trùng.

### API đề xuất

- `GET /api/v1/gamification/checkin/calendar?from=&to=`
- `POST /api/v1/gamification/checkin` với `targetDate?` và `useRetroTicket`
- `GET /api/v1/gamification/checkin/summary`
- `GET /api/v1/gamification/badges`
- `GET /api/v1/gamification/badges/me`

### Mobile

- Thêm card check-in trên đầu màn Nhiệm vụ của bé.
- Hiển thị bảy ngày: đã điểm danh, hôm nay, bị lỡ và ngày chưa tới.
- Popup xác nhận trước khi dùng vé bù, cho biết số vé còn lại.
- Hiệu ứng nhẹ khi check-in thành công; không khóa UI quá lâu.
- Thêm khu vực Badge trong hồ sơ bé gồm badge đã mở và badge chưa mở.
- Hiển thị tiến độ dạng số, ví dụ `5/7 ngày`, không dùng level bar.
- Nhận socket/push `badge_unlocked` và refresh dữ liệu liên quan.

### Test bắt buộc

- Gọi check-in đồng thời nhiều request vẫn chỉ tạo một bản ghi.
- Retry sau timeout không cộng sao hoặc trừ vé hai lần.
- Check-in qua ranh giới ngày và timezone.
- Mất streak, dùng vé bù, hết vé, ngày đã check-in và ngày ngoài cửa sổ.
- Trao badge đúng một lần ở mốc 7/14/30 ngày.

### Tiêu chí hoàn thành

- Lịch 7 ngày phản ánh đúng dữ liệu Backend.
- Streak có thể tái tính từ lịch sử check-in.
- Tất cả sao thưởng đều đối soát được trong Ledger.
- Không còn sự phụ thuộc giữa badge và level.

## Phase 3 — Hoàn thiện AI Review và nhãn “AI đã duyệt”

### Backend

- Chuẩn hóa kết quả duyệt trên chore:
  - `reviewSource`: `AI | PARENT | SYSTEM`
  - `aiStatus`: `NOT_REQUESTED | PROCESSING | APPROVED | REJECTED | NEEDS_REVIEW | FAILED`
  - `aiConfidence`
  - `aiMessage`
  - `reviewedAt`
- Không dùng `parentFeedback` để chứa thông báo kỹ thuật của AI.
- Lưu log inference riêng, không trả bounding boxes nặng trong danh sách chore.
- Nếu xử lý AI lâu, chuyển sang background job:
  1. Mobile nộp ảnh.
  2. Backend trả `PROCESSING`.
  3. Worker gọi FastAPI.
  4. Backend cập nhật kết quả và phát socket/push.
- Thiết lập timeout, retry có giới hạn và circuit breaker/fallback về `NEEDS_REVIEW`.
- Ghi audit log khi AI hoặc phụ huynh thay đổi trạng thái.

### Mobile Kid

- Sau khi nộp ảnh, hiển thị trạng thái “AI đang kiểm tra”.
- Khi đạt: nhãn “AI đã duyệt”, confidence chỉ hiển thị nếu có ích cho người dùng.
- Khi không chắc chắn: thông báo “Đang chờ phụ huynh kiểm tra”.
- Khi từ chối: giải thích thân thiện và cho nộp lại ảnh.

### Mobile Parent

- `TaskCard` và `ProofReviewModal` hiển thị nguồn duyệt.
- Phân biệt rõ “AI đã duyệt”, “AI cần hỗ trợ” và “Phụ huynh đã duyệt”.
- Cho phụ huynh xem ảnh và override quyết định AI; mọi override phải được audit.
- Không để chore AI đã duyệt xuất hiện trong hàng chờ thủ công, trừ khi có cờ cần kiểm tra lại.

### Test bắt buộc

- AI approve, reject, confidence thấp, timeout, service down và response không hợp lệ.
- Socket/push đến đúng gia đình và không gửi trùng khi worker retry.
- Override của phụ huynh không cộng/trừ sao hai lần.
- Không mất bài nộp khi FastAPI không khả dụng.

### Tiêu chí hoàn thành

- Người dùng luôn biết ai đã duyệt và trạng thái hiện tại.
- AI lỗi không chặn luồng hoàn thành nhiệm vụ.
- Mọi lần cộng sao chỉ xảy ra một lần và truy vết được.

## Phase 4 — Analytics cho phụ huynh trên Mobile

### Phạm vi báo cáo

- Tỷ lệ hoàn thành nhiệm vụ theo ngày/tuần/tháng.
- Số việc đúng hạn, trễ hạn, bị từ chối và đang chờ duyệt.
- Streak check-in hiện tại và tốt nhất.
- Sao kiếm được, sao đã tiêu và số dư hiện tại.
- Phân loại giao dịch Ledger theo nguồn: nhiệm vụ, check-in, đổi thưởng, điều chỉnh thủ công.
- Ngân sách sao theo từng bé và toàn gia đình.
- AI insights: khen ngợi, cảnh báo và gợi ý.

### Backend

- Audit lại API `productivity`, `cashflow`, `insights` và chuẩn hóa filter:
  - `familyId` lấy từ token, không tin giá trị client gửi lên.
  - `childId`, `from`, `to`, `granularity`.
- Bổ sung summary endpoint nếu Mobile đang phải ghép nhiều request.
- Tất cả thống kê phải dựa trên nguồn dữ liệu chuẩn: chore instance, DailyCheckIn và Ledger.
- Bổ sung index theo `familyId`, `kidId`, `createdAt`, `status`.
- Cache query tổng hợp ngắn hạn; invalidate khi chore/ledger/check-in thay đổi.
- Giới hạn khoảng thời gian query và phân trang lịch sử giao dịch.

### Mobile

- Thêm tab hoặc route `analytics` trong phân hệ phụ huynh.
- Bộ lọc bé và khoảng thời gian 7 ngày/30 ngày/3 tháng/tùy chỉnh.
- Các khối UI:
  - Summary cards.
  - Biểu đồ hoàn thành nhiệm vụ.
  - Biểu đồ sao vào/ra.
  - Danh sách lịch sử giao dịch.
  - AI insight cards.
- Có loading skeleton, empty state, error/retry và pull-to-refresh.
- Biểu đồ phải có text summary và accessibility label, không truyền tải thông tin chỉ bằng màu.

### Tiêu chí hoàn thành

- Số liệu Mobile đối soát được với Chore và Ledger.
- Đổi bộ lọc không làm lộ dữ liệu gia đình khác.
- Truy vấn 30 ngày đáp ứng mục tiêu phản hồi dưới 1 giây ở dữ liệu thông thường.
- Màn hình sử dụng được khi không có insight hoặc AI service tạm ngừng.

## Phase 5 — Web Dashboard quản trị chuyên sâu

### Kiến trúc đề xuất

- Tạo workspace `apps/web` bằng Next.js và TypeScript.
- Dùng chung OpenAPI contract/Orval client với Mobile khi phù hợp.
- Dùng React Query cho server state; không sao chép business logic từ Backend.
- Xác thực bằng cùng hệ thống tài khoản, nhưng chọn cơ chế lưu token phù hợp cho Web; ưu tiên secure HttpOnly cookie nếu Backend hỗ trợ.
- Chỉ Parent được truy cập dashboard; mọi API tiếp tục kiểm tra RBAC ở Backend.

### MVP Web Dashboard

1. Đăng nhập và chọn gia đình/bé.
2. Tổng quan hôm nay: nhiệm vụ, chờ duyệt, sao và cảnh báo.
3. Analytics theo tuần/tháng và so sánh các bé trong cùng gia đình.
4. Lịch sử Ledger có lọc, tìm kiếm và phân trang.
5. Quản lý template nhiệm vụ.
6. Quản lý phần thưởng và ngân sách sao.
7. Danh sách AI insights và lịch sử AI review.

### Ngoài MVP

- Export CSV/PDF.
- Scheduled report qua email.
- So sánh khoảng thời gian nâng cao.
- Quản trị hệ thống đa gia đình dành cho Admin nội bộ.

### Tiêu chí hoàn thành

- Responsive từ tablet đến desktop.
- RBAC hoạt động ở cả route và API.
- Không hiển thị dữ liệu gia đình khác khi sửa query parameter thủ công.
- Dashboard có loading, empty, error state và hỗ trợ keyboard navigation.
- Các số tổng hợp khớp với Mobile khi dùng cùng bộ lọc.

## 6. Thứ tự triển khai và phụ thuộc

```text
Phase 0: Gỡ level
   ├── Phase 1: Onboarding (có thể làm song song)
   └── Phase 2: Check-in + Streak + Badge
             └── Phase 4: Analytics Mobile

Phase 3: AI Review ─────────┤
                            └── Phase 5: Web Dashboard
```

Thứ tự phát hành khuyến nghị:

1. Gỡ level và ổn định contract.
2. Onboarding 3 bước.
3. Check-in 7 ngày, vé bù, streak và badge.
4. Hoàn thiện AI Review và nhãn nguồn duyệt.
5. Analytics trên Mobile.
6. Web Dashboard MVP.

## 7. Kế hoạch kiểm thử chung

- Unit test cho service, rule tính streak, badge, AI state machine và analytics aggregation.
- Integration test cho Prisma transaction, unique constraint, Ledger và RBAC.
- Contract test giữa Swagger, Orval Mobile và Web client.
- E2E các luồng:
  - Cài mới → onboarding → đăng nhập.
  - Check-in → nhận sao → xem Ledger → mở badge.
  - Nộp ảnh → AI xử lý → Mobile nhận kết quả.
  - Parent xem cùng số liệu trên Mobile và Web.
- Kiểm thử timezone, retry, offline/reconnect và request đồng thời.
- Kiểm thử Android/iOS thật cho notification và deep link liên quan.

## 8. Definition of Done cho mỗi phase

Một phase chỉ được xem là hoàn thành khi:

- Schema migration, API, Mobile/Web UI và quyền truy cập đã hoàn tất trong phạm vi phase.
- Swagger và Orval client đã đồng bộ.
- Typecheck, lint, unit/integration test đều đạt.
- Có empty/loading/error state và nội dung tiếng Việt thống nhất.
- Có log/audit cần thiết nhưng không ghi token hoặc dữ liệu nhạy cảm.
- Tài liệu context/code flow được cập nhật.
- Đã kiểm thử ít nhất một thiết bị Android thật; phần iOS kiểm thử khi có môi trường build.

## 9. Rủi ro và cách giảm thiểu

| Rủi ro                                | Giảm thiểu                                                                         |
| ------------------------------------- | ---------------------------------------------------------------------------------- |
| Check-in trùng làm cộng sao nhiều lần | Unique `(userId, checkInDate)`, transaction và idempotency                         |
| Sai ngày do timezone                  | Chuẩn hóa ngày theo timezone gia đình tại Backend                                  |
| Xóa level làm hỏng Shop/Ledger        | Audit toàn bộ reference trước migration, triển khai qua hai bước deprecate rồi xóa |
| AI chậm hoặc ngừng hoạt động          | Background job, timeout, retry giới hạn và fallback duyệt thủ công                 |
| Analytics lệch số liệu                | Chore instance, DailyCheckIn và Ledger là nguồn dữ liệu duy nhất                   |
| Dashboard lộ dữ liệu chéo gia đình    | Family scope lấy từ token và kiểm tra RBAC ở mọi endpoint                          |
| Phạm vi Web phình to                  | Khóa MVP theo 7 màn hình/chức năng đã liệt kê                                      |

## 10. Các quyết định đã chốt

- Không phát triển hệ thống level.
- Không phát triển Family Feed/Locket.
- Không phát triển cộng đồng phụ huynh.
- Badge tồn tại độc lập, không gắn với level hay đặc quyền.
- Ưu tiên độ đúng dữ liệu, khả năng đối soát và phát hành ổn định trước các hiệu ứng gamification phức tạp.
