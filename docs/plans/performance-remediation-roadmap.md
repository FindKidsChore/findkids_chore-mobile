# Kế hoạch khắc phục hiệu năng FindKids Chore

## Tiến độ triển khai — 21/11/2026

Các mục P0/P1 bên dưới mô tả **hiện trạng lúc rà soát**. Phần này ghi thay đổi trong worktree và mức kiểm chứng sau triển khai.

| Luồng           | Thay đổi trong code                                                                                                                                                                                                                                                                                                                                  | Đã kiểm chứng / còn chờ                                                                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chat            | Room gia đình thống nhất; sự kiện mang thread ID; ghép tin vào cache theo ID, giữ cursor, xử lý xác nhận sau optimistic send; reconcile lại khi reconnect. Backend gom đọc read receipt thành batch.                                                                                                                                                 | Test gateway và cache với sự kiện trùng/đến muộn đạt. Chưa đo delivery trên 2 máy hay throttling DynamoDB thật.                                                                          |
| Nhiệm vụ và sao | API đọc theo cửa sổ ngày, giữ ngoại lệ cho mẫu lặp và các việc cần duyệt/làm lại theo quy tắc hiển thị hiện có. Mobile gửi hai mốc UTC từ ngày địa phương; Parent giữ riêng số đếm hôm nay khi xem ngày khác. Hai màn dùng SectionList và tra cứu instance bằng Set. Giảm tải lại khi đổi tab; gộp invalidation realtime. Không đổi transaction sao. | Test biên ngày và query scope đạt. Giới hạn 25 giờ là giới hạn **khoảng ngày**, không phải giới hạn số row; mẫu lặp và backlog vẫn có thể lớn. Chưa đo payload/API p95 trên DB đại diện. |
| Báo thức        | So sánh lịch native theo ID, nội dung và thời điểm; giữ lịch không liên quan; tuần tự hóa các lượt đồng bộ.                                                                                                                                                                                                                                          | Với 100 việc, 200 lịch giả: không đổi → 0 hủy/0 tạo; đổi giờ một việc → 2 hủy/2 tạo. Chưa kiểm thử lịch hệ điều hành trên máy thật.                                                      |
| Ảnh AI          | Thu nhỏ ảnh vượt cạnh dài 1.600 px trước upload; hiển thị bước chuẩn bị, tải lên và chờ kết quả. Timeout CRUD 15 giây, submit 45 giây, PUT file trong helper upload 120 giây. FastAPI ghi thời lượng download/inference, không ghi URL ảnh.                                                                                                          | 12 unit test AI đạt; chưa so sánh độ chính xác/tổng thời gian với ảnh thật sau resize. Không chuyển AI sang queue.                                                                       |
| Worker, Redis   | Cron tra cứu và tạo clone theo lô tối đa 250, dùng transaction và khóa PostgreSQL giữa các worker cùng phiên bản. Session dùng SCAN/MGET; producer ở worker có giới hạn giữ job hoàn tất/lỗi.                                                                                                                                                        | Test mock: 501 mẫu → 3 batch lookup; không tạo lại clone đã có. SCAN xử lý key trùng, MGET chia lô. Chưa đo cạnh tranh khóa hoặc backlog thật.                                           |

**Cách chạy lại:** Mobile: `npx tsc --noEmit`, `npm run lint`, `node --experimental-strip-types --test scripts/test-chat-pages.mjs scripts/test-chore-performance.mjs` (Node 22). Backend: build core/worker; từ workspace tương ứng chạy Jest cho `events.gateway.spec`, `chore.service.spec`, `redis-session.spec` và `chore-cron.service.spec`. FastAPI: từ thư mục app và virtualenv dự án chạy `python -m unittest discover -s tests`.

**Phép đếm, không phải FPS:** với 100 lần đối chiếu trên bộ giả 10.000 row, cách quét cũ thăm 502.550 row; cách mới duyệt 10.000 row một lần rồi tra Set 100 lần. Không suy ra phần trăm cải thiện toàn ứng dụng từ phép đo này.

### Kết quả kiểm chứng bổ sung (21/11)

**CSDL thật, dữ liệu giả.** Docker PostgreSQL 15 Alpine, Node 22.14.0 trên Windows; DB tạm trong RAM, không dùng DB dự án. Sau khi build cả core và worker, chạy `node scripts/bench-chore-day.cjs` tại repo Backend. Script đối chiếu truy vấn lấy lịch sử cũ với `ChoreService.getKidChores` hiện tại trên cùng DB. Mỗi gia đình có cùng 7 việc cần trả (gồm mẫu lặp và việc cần xử lý); kiểm tra đúng ID, bao gồm hai biên ngày. Làm nóng một lượt, sau đó lấy trung vị 5 lượt mỗi cách, luân phiên thứ tự:

| Lịch sử một bé | Số row cũ → mới | JSON chưa nén (byte) cũ → mới | Thời gian gọi qua Prisma (ms) cũ → mới |
| -------------: | --------------: | ----------------------------: | -------------------------------------: |
|            100 |         100 → 7 |                61.599 → 4.316 |                           11,52 → 6,87 |
|          1.000 |       1.000 → 7 |               620.899 → 4.344 |                           61,41 → 6,46 |
|         10.000 |      10.000 → 7 |             6.258.899 → 4.372 |                         604,23 → 13,69 |

Đây là số đo local cho đọc DB và chuyển kết quả về Node, **không phải** API p95, thời gian render hoặc giới hạn payload cho mọi gia đình. Trong cùng fixture, chạy hai instance cron đồng thời tạo đúng **một** clone cho mẫu kiểm tra. Một phép `EXPLAIN (ANALYZE, BUFFERS)` tra một mẫu cho thấy `Seq Scan`, lấy 1 row và loại 11.104 row; cần kiểm tra lại truy vấn theo lô và phân bố thật ở staging trước khi thêm index.

**Hợp đồng và realtime.** Jest `chore-window.contract.spec` chạy HTTP với controller/service thật và DB mock: kiểm tra hai tham số Swagger, HTTP 400 cho khoảng ngày thiếu mốc, và truy vấn đúng gia đình. Bốn suite core tập trung đạt 29/29 test. Tại Mobile chạy `node --test scripts/test-chat-loopback.mjs` sau khi build core: ba kết nối Socket.IO qua localhost, đi qua gateway thật với danh tính/presence giả. Đã xác nhận nhận tin trước và sau reconnect, typing, read receipt và tin trực tiếp; client ngoài gia đình không nhận các tin kiểm tra. Chưa thay thế thử qua Redis adapter hoặc trên hai điện thoại.

**Thiết bị hiện có.** ADB nhận một Samsung SM-A515F (Android 10). Snapshot chỉ đọc của tiến trình app debug đã chạy từ trước: Android gfxinfo ghi 3.206/16.340 frame jank (19,62%), frame p95 19 ms. Không biết thao tác ứng với từng frame; APK debug được cài trước thay đổi native. Không quy các con số này cho code mới, không dùng làm so sánh release. Chưa cài đè hoặc xóa dữ liệu máy.

**Chạy thử theo thứ tự:** cập nhật Backend trước Mobile (app mới lọc socket theo `threadId`); build lại development client cho native module `expo-image-manipulator`. Profile Android emulator: `EXPO_PUBLIC_DEVICE_PROFILE=emulator`; điện thoại thật: `device` với LAN API; production dùng profile `PRO` hiện có. Không đưa giá trị URL/token thực vào tài liệu.

**Kiểm tra hồi quy Backend (21/11/2026):** trước sửa, Jest Core lỗi 35/86 test ở Auth, Family, Gamification, Ledger và Shop. Sau khi cập nhật dependency giả lập, dữ liệu đầu vào và kỳ vọng theo hợp đồng hiện tại, toàn bộ Core đạt 89/89 (14 suite), Worker đạt 8/8 (3 suite), FastAPI đạt 12/12. Chạy lại từ mỗi workspace NestJS bằng `npm test -- --runInBand`; với FastAPI dùng lệnh unittest ở trên. Đây không phải kết quả E2E trên hạ tầng thật.

**Ca kiểm thử đổi thưởng cần giữ:** bé thấy đủ 100 sao, quà giá 50 sao; khi giao dịch lấy được khóa, số dư chỉ còn 10. Unit test Shop xác nhận yêu cầu bị từ chối, không trừ thêm sao, không tạo vật phẩm, bút toán hay thông báo. Khi test tích hợp trên PostgreSQL riêng, cho hai yêu cầu đổi quà 50 sao chạy đồng thời với số dư ban đầu 50; kỳ vọng đúng một lần đổi thành công, số dư còn 0 và chỉ một bút toán −50. Phần kiểm tra cạnh tranh thật này chưa chạy.

**Chưa nghiệm thu release:** cần 2 thiết bị, tài khoản Parent/Kid thử nghiệm và DB staging để chạy ma trận mục 9. Đặc biệt kiểm tra việc qua nửa đêm, sao sau reconnect, receipt/typing, báo thức khi app background, timeout submit và quyết định AI với ảnh đã thu nhỏ. Chưa thêm index, tăng concurrency, bỏ MongoDB hay thay đổi thiết kế auth khi chưa có số đo.

## 1. Mục tiêu

Tài liệu này chuyển kết quả rà soát hiệu năng ngày 20/11/2026 thành các hạng mục sửa đổi có thể triển khai và kiểm chứng cho:

- Mobile: `E:/FC/FINDKIDS_CHORE-MOBILE`
- Backend: `E:/FC/FINDKIDS_CHORE-BE`

Phạm vi ưu tiên là các luồng thường dùng: mở ứng dụng, đăng nhập, chuyển màn hình, tải và cập nhật nhiệm vụ, đồng bộ sao, chat và nhận sự kiện thời gian thực.

Đợt rà soát chưa có thiết bị kết nối qua ADB và chưa có tài khoản/dữ liệu kiểm thử đại diện. Vì vậy, các vấn đề dưới đây được chia thành:

- **Đã xác nhận từ code:** hành vi chắc chắn xảy ra theo luồng hiện tại.
- **Cần đo:** rủi ro hợp lý nhưng chưa đủ số liệu để kết luận mức độ ảnh hưởng trong bản release.

Không dùng thời gian khởi động Metro, Fast Refresh hoặc log development làm số đo hiệu năng bản phát hành.

## 2. Nguyên tắc thực hiện

1. Sửa lỗi realtime và request dư trước khi tối ưu giao diện hoặc animation.
2. Mỗi thay đổi phải có số đo trước/sau hoặc ít nhất có phép kiểm đếm request/query/component mount.
3. Không làm mất tính đúng đắn của nhiệm vụ lặp lại, nhiệm vụ quá hạn, ledger sao, read receipt và call lifecycle.
4. Không chỉnh trực tiếp các file Orval sinh tự động trong `src/api/`.
5. Nếu đổi REST contract, sửa Backend và Swagger trước, sau đó mới sinh lại client Mobile.
6. Không thêm database index chỉ dựa trên phỏng đoán; phải kiểm tra execution plan trên dữ liệu đại diện.

## 3. Thứ tự triển khai đề xuất

| Giai đoạn | Nội dung                                                   | Mức ưu tiên | Ước lượng              |
| --------- | ---------------------------------------------------------- | ----------- | ---------------------- |
| 1         | Chuẩn hóa room realtime chat gia đình                      | P0          | Nhỏ                    |
| 2         | Loại bỏ refetch/invalidation trùng lặp                     | P0          | Nhỏ–trung bình         |
| 3         | Giới hạn dữ liệu nhiệm vụ và tối ưu xử lý danh sách        | P0          | Trung bình             |
| 4         | Đồng bộ báo thức theo chênh lệch                           | P1          | Trung bình             |
| 5         | Cập nhật cache chat theo sự kiện thay vì tải lại lịch sử   | P1          | Trung bình             |
| 6         | Đo và cải thiện luồng upload/AI                            | P1          | Nhỏ–lớn tùy kết quả đo |
| 7         | Tối ưu cron, index, Redis và BullMQ                        | P1/P2       | Trung bình             |
| 8         | Đo startup, auth, render và kiểm thử release trên thiết bị | P1          | Trung bình             |

---

## 4. P0 — Các sửa đổi cần làm trước

### 4.1. Chuẩn hóa room Socket.IO cho chat gia đình

**Trạng thái:** Đã xác nhận lỗi logic từ code.

**Bằng chứng hiện tại**

- `apps/nestjs-core/src/modules/events/events.gateway.ts` join room gia đình theo dạng `thread:FAMILY#<familyId>`.
- Mobile và `chat.service.ts` sử dụng thread ID theo dạng `FAMILY_<familyId>`.
- `broadcastNewMessage()` phát vào `thread:<threadId>`.

Kết quả là socket có thể tham gia `thread:FAMILY#...` nhưng tin nhắn lại được phát vào `thread:FAMILY_...`. Người nhận không thấy cập nhật cho tới khi tải lại, tạo cảm giác ứng dụng bị lag.

**Cần sửa**

- Tạo một helper duy nhất để chuyển `threadId` thành Socket.IO room.
- Dùng helper đó cho join, message, typing, read receipt, pin/reply và các sự kiện chat khác.
- Giữ nguyên thread ID đang lưu nếu không cần migration dữ liệu.
- Bổ sung `threadId` vào payload realtime để Mobile lọc đúng cuộc trò chuyện.
- Dedupe sự kiện bằng `messageId` vì socket, push và refetch có thể giao cùng dữ liệu.

**File dự kiến**

- Backend: `apps/nestjs-core/src/modules/events/events.gateway.ts`
- Backend: `apps/nestjs-core/src/modules/chat/chat.service.ts`
- Mobile: `app/chat/[id].tsx`
- Các context/test liên quan đến chat nếu hành vi công khai thay đổi.

**Tiêu chí hoàn thành**

- Hai thiết bị đang mở chat gia đình nhận tin, typing và read receipt mà không cần tải lại.
- Reconnect không làm mất hoặc nhân đôi tin nhắn.
- Tin thuộc thread khác không làm màn hiện tại refetch.

**Cách xác minh**

1. Mở cùng một chat gia đình trên hai tài khoản.
2. Gửi liên tiếp tin chữ, ảnh và reply.
3. Bật/tắt mạng ở máy nhận rồi reconnect.
4. Theo dõi số lần nhận từng `messageId`; kỳ vọng đúng một lần ở UI.

### 4.2. Thống nhất chiến lược cập nhật TanStack Query

**Trạng thái:** Đã xác nhận có nhiều nguồn kích hoạt chồng chéo; số HTTP request thực tế cần đo vì TanStack Query có thể dedupe/cancel.

**Bằng chứng hiện tại**

- `app/(parent)/approval.tsx` gọi `refetch()`, `refetchFamily()` rồi tiếp tục `invalidateQueries()` khi nhận sự kiện.
- Các mutation thành công và `useFocusEffect` lại tải cùng dữ liệu.
- `app/(kid)/chores.tsx` refetch hồ sơ/nhiệm vụ khi focus và khi nhận kết quả duyệt.
- `src/providers/AppProvider.tsx` dùng cấu hình mặc định, chưa có chính sách `staleTime` theo loại dữ liệu.

**Cần sửa**

- Với mỗi mutation/sự kiện, chọn một trong ba cách: cập nhật cache trực tiếp, invalidate query hẹp nhất hoặc refetch có chủ đích.
- Không gọi đồng thời `refetch` và `invalidateQueries` cho cùng query nếu không có lý do được ghi rõ.
- Dedupe sự kiện trước mọi request mạng.
- Gộp các invalidation xảy ra trong một burst sự kiện.
- Chỉ refetch khi focus nếu dữ liệu đã stale hoặc có cờ cần đồng bộ.
- Thiết lập `staleTime` phù hợp cho dữ liệu ít thay đổi; không dùng một giá trị chung thiếu kiểm chứng cho mọi endpoint.
- Sau mutation cộng/trừ sao, ưu tiên response server hoặc cache update có kiểm soát; vẫn giữ server/ledger là nguồn sự thật.

**File dự kiến**

- `app/(parent)/approval.tsx`
- `app/(kid)/chores.tsx`
- `app/(kid)/store.tsx`
- `src/providers/AppProvider.tsx`
- Hook/socket liên quan nếu cần đưa logic dedupe về chỗ dùng chung.

**Tiêu chí hoàn thành**

- Một thao tác duyệt nhiệm vụ không tạo chuỗi request trùng cho cùng query.
- Chuyển tab liên tục khi dữ liệu còn mới không tải lại vô điều kiện.
- Sao của bé vẫn đồng bộ đúng sau approve/redeem và sau reconnect.

**Cách xác minh**

- Ghi request count trong các kịch bản: mở màn, đổi tab 5 lần, submit một nhiệm vụ, approve một nhiệm vụ, nhận cùng socket event hai lần.
- Kiểm tra request thành công, request bị hủy và số lần component render bằng React Profiler.

### 4.3. Giới hạn dữ liệu nhiệm vụ trả về Mobile

**Trạng thái:** Đã xác nhận API hiện có thể trả toàn bộ lịch sử; mức chậm cần đo theo lượng dữ liệu.

**Bằng chứng hiện tại**

- `getFamilyChores()` và `getKidChores()` trong `chore.service.ts` không có cursor/limit mặc định.
- Mobile lọc/sort dữ liệu và dùng `.some()` lặp lại để đối chiếu mẫu nhiệm vụ với bản thực hiện theo ngày.
- Màn Parent tiếp tục lọc toàn bộ danh sách cho từng bé.
- Danh sách thẻ dùng `ScrollView` và `map`.

**Cần sửa Backend**

- Thiết kế contract theo khoảng ngày hoặc cursor pagination.
- Trả đủ dữ liệu cho nhiệm vụ hôm nay, nhiệm vụ quá hạn cần xử lý và template lặp lại, nhưng không gửi toàn bộ lịch sử mặc định.
- Có giới hạn cứng và validation cho `limit/dateFrom/dateTo`.
- Thêm test cho timezone, nhiệm vụ lặp, nhiệm vụ quá hạn và ngày chuyển giao.

**Cần sửa Mobile**

- Sinh lại Orval sau khi Swagger ổn định.
- Dùng `Map/Set` tra cứu bản thực hiện theo `baseChoreId + ngày` thay cho `.some()` lồng nhau.
- Memoize dữ liệu lọc/sort dựa trên chores, ngày và kid đang chọn.
- Dùng `FlatList`/`SectionList` nếu một ngày có thể có nhiều thẻ.
- Bảo đảm row có key ổn định và component thẻ chỉ memoize sau khi props/callback ổn định.

**File dự kiến**

- Backend: `apps/nestjs-core/src/modules/chore/chore.service.ts`
- Backend: controller/DTO/test/Swagger tương ứng.
- Mobile: `app/(parent)/approval.tsx`
- Mobile: `app/(kid)/chores.tsx`
- Mobile: component thẻ nhiệm vụ liên quan.

**Tiêu chí hoàn thành**

- Payload và thời gian xử lý không tăng theo toàn bộ lịch sử gia đình khi chỉ xem một ngày.
- Không mất template lặp lại, nhiệm vụ quá hạn hoặc trạng thái đã duyệt.
- API có giới hạn rõ ràng và test contract.

**Cách xác minh**

- Tạo bộ dữ liệu 100, 1.000 và 10.000 assigned chores trên môi trường thử nghiệm.
- Đo số row DB, kích thước response, API duration, thời gian đổi ngày và số thẻ mount.
- So sánh kết quả nghiệp vụ trước/sau trên cùng dữ liệu.

---

## 5. P1 — Tối ưu luồng nền và chat

### 5.1. Đồng bộ thông báo nhiệm vụ theo chênh lệch

**Trạng thái:** Đã xác nhận code đang hủy toàn bộ scheduled notifications rồi tạo lại.

**Cần sửa**

- Tạo fingerprint ổn định từ `choreId`, ngày, giờ, reminder offset và trạng thái.
- Lưu mapping notification ID theo nhiệm vụ.
- Chỉ hủy/tạo notification thay đổi hoặc hết hiệu lực.
- Serialize/debounce các lượt reconcile để không có hai tiến trình hủy/tạo chồng nhau.
- Không hủy notification không thuộc hệ thống báo thức nhiệm vụ.

**File dự kiến**

- `src/services/notificationService.ts`
- `app/(kid)/chores.tsx`

**Cách xác minh**

- Thay đổi một nhiệm vụ trong danh sách có nhiều báo thức và đếm native scheduling calls.
- Phát burst sự kiện rồi kiểm tra danh sách scheduled notifications cuối cùng.
- Bắt buộc kiểm thử bằng development build trên thiết bị thật.

### 5.2. Cập nhật cache chat theo message thay vì invalidate toàn bộ lịch sử

**Trạng thái:** Đã xác nhận infinite query đang invalidate theo mọi `receive_message`.

**Cần sửa Mobile**

- Lọc payload theo `threadId`.
- Chèn/cập nhật tin theo `messageId` vào page phù hợp bằng `setQueryData`.
- Chỉ invalidate danh sách thread/unread khi metadata thực sự thay đổi.
- Có chiến lược giới hạn page trong bộ nhớ nếu người dùng cuộn lịch sử rất sâu.

**Cần sửa Backend**

- Batch read các read receipt thay cho một request DynamoDB trên mỗi thành viên mỗi page.
- Xem xét phát sự kiện ngay sau khi tin đã lưu, nhưng chỉ chuyển unread/fan-out sang nền khi có thiết kế retry, idempotency và outbox rõ ràng.

**File dự kiến**

- Mobile: `app/chat/[id].tsx`
- Backend: `apps/nestjs-core/src/modules/chat/chat.service.ts`
- Backend: `apps/nestjs-core/src/modules/events/events.gateway.ts`

**Cách xác minh**

- Tải 10 page, sau đó gửi một tin; mục tiêu là O(1) request/update thay vì refetch mọi page.
- Kiểm tra tin trùng ID, tin đến sai thứ tự, reconnect và tin thuộc thread khác.

### 5.3. Đo và cải thiện luồng minh chứng AI

**Trạng thái:** Đã xác nhận request người dùng chờ tuần tự upload → submit → tải ảnh phía AI → inference. Chưa đủ dữ liệu để quyết định chuyển sang job nền.

**Thay đổi nhỏ nên làm trước**

- Ghi timing theo stage nhưng không log URL nhạy cảm hoặc dữ liệu người dùng.
- Hiển thị rõ trạng thái nén ảnh, upload, AI đang đánh giá và fallback phụ huynh.
- Resize ảnh theo kích thước phù hợp mô hình, không chỉ giảm JPEG quality.
- Đặt timeout theo loại request; upload/AI không nên dùng cùng timeout với API CRUD ngắn.

**Chỉ chuyển sang xử lý nền nếu số đo yêu cầu**

- Nếu dùng BullMQ/job nền, phải có job/status API, retry, idempotency, timeout, thông báo Mobile và quy tắc cộng sao đúng một lần.
- Không trả trạng thái hoàn thành trước khi transaction nhiệm vụ/ledger thành công.

**File dự kiến**

- Mobile: `app/(kid)/chores.tsx`, `src/api/upload.ts`
- Backend: chore service và AI service.
- FastAPI AI: `app/grpc_server/ai_service.py`, inference/loader liên quan.

**Cách xác minh**

- Đo thời gian upload, AI download, inference và tổng request.
- So sánh ảnh nhỏ/lớn, Wi-Fi/mạng chậm, AI sẵn sàng/timeout và hai request đồng thời.

---

## 6. P1/P2 — Tối ưu Backend và hạ tầng

### 6.1. Loại bỏ N+1 trong cron nhiệm vụ lặp lại

**Trạng thái:** Đã xác nhận cron chạy mỗi phút và tìm bản thực hiện riêng cho từng template.

**Cần sửa**

- Batch lấy các clone đã có trong khoảng ngày cho tập `baseChoreId` cần xử lý.
- Chia lô nếu số template lớn.
- Thêm lock/guard để các lượt cron không chạy chồng nhau.
- Đánh giá index `(baseChoreId, createdAt)` và các index phục vụ `familyId/kidId + dueDate` bằng execution plan trước khi migration.
- Không thêm unique constraint cho ngày nếu chưa có quy tắc ngày/timezone nhất quán.

**File dự kiến**

- `apps/nestjs-worker/src/modules/chore-cron/chore-cron.service.ts`
- `apps/nestjs-core/prisma/schema.prisma` và migration mới nếu kết quả đo chứng minh cần index.

**Cách xác minh**

- Đo query count, cron duration và connection pool wait với nhiều template.
- Chạy `EXPLAIN (ANALYZE, BUFFERS)` trên môi trường thử nghiệm.
- Xác nhận cron hoàn thành trước chu kỳ kế tiếp và không sinh clone trùng.

### 6.2. Thay `Redis KEYS` trong luồng session

**Trạng thái:** Đã xác nhận code dùng `KEYS`; ảnh hưởng thực tế phụ thuộc kích thước keyspace.

**Cần sửa**

- Bước ngắn hạn: dùng `SCAN` theo cursor và batch/MGET khi đọc metadata.
- Thiết kế tốt hơn: duy trì set session ID theo user, cập nhật và dọn TTL nguyên tử.
- Không làm suy yếu blacklist, revoke session hoặc token rotation để đổi lấy tốc độ.

**File dự kiến**

- `apps/nestjs-core/src/shared/redis/redis.service.ts`
- `apps/nestjs-core/src/modules/auth/auth.service.ts`

**Cách xác minh**

- Đo Redis latency và endpoint quản lý phiên khi keyspace tăng.
- Theo dõi slow log và kiểm tra các hoạt động socket/queue không bị ảnh hưởng khi revoke session.

### 6.3. Tách hoặc cấu hình hợp lý queue notification

**Trạng thái:** Đã xác nhận email và push dùng chung worker không đặt concurrency; job cron chưa có retention tại producer của worker.

**Cần sửa**

- Đặt `removeOnComplete`/`removeOnFail` cho mọi producer, bao gồm producer nằm trong worker app.
- Đo provider quota rồi mới tăng concurrency.
- Nếu email chậm gây head-of-line blocking, tách email và push thành queue/worker riêng.
- Theo dõi waiting time, completed/failed count, retry và Redis memory.

**File dự kiến**

- `apps/nestjs-worker/src/modules/notifications/notification.processor.ts`
- `apps/nestjs-worker/src/app.module.ts`
- Các module đăng ký/producer queue liên quan.

### 6.4. Bổ sung timeout và profile URL theo môi trường

**Trạng thái:** Đã xác nhận Axios chưa có timeout chung; rủi ro URL sai phụ thuộc cấu hình chạy thực tế.

**Cần sửa**

- Đặt timeout theo nhóm endpoint, kèm trạng thái retry/error trên UI.
- Tách profile Android emulator, Android device và production rõ ràng.
- Không suy ra máy ảo chỉ từ `Platform.OS === "android"`.
- Bảo đảm không ghi API URL chứa thông tin nhạy cảm vào log release.

**File dự kiến**

- `src/api/axios.ts`
- `src/configs/envConfig.ts`
- Tài liệu thiết lập môi trường nếu thay đổi cách chạy.

---

## 7. Hạng mục cần đo trước khi quyết định sửa lớn

### 7.1. Startup và điều hướng

- Đo cold start, warm start và thời điểm màn hình đầu tiên có thể tương tác trên bản release.
- Đo thời gian `/me`, khôi phục auth, tải font/asset và navigation redirect riêng biệt.
- Kiểm tra `console.log/warn` và công cụ development riêng; không quy Metro/HMR thành lỗi release.

### 7.2. Auth và token rotation

- Đo riêng kiểm tra mật khẩu, sinh RSA key, Redis session và Prisma user lookup.
- Đếm số socket reconnect và số component render khi response trả `x-token` mới.
- Chỉ tối ưu/caching sau khi bảo đảm revoke và rotation vẫn có hiệu lực ngay.

### 7.3. Image và memory

- Thu thập kích thước pixel, dung lượng file và memory khi hiển thị avatar, minh chứng và media chat.
- Chỉ thêm thumbnail/cache/resize pipeline sau khi xác định màn hình và loại ảnh gây áp lực bộ nhớ.

### 7.4. MongoDB và module không hoạt động

- Xác nhận có module runtime nào còn dùng Mongoose hay không.
- Nếu không có, cân nhắc bỏ/gate Mongo connection để giảm phụ thuộc startup.
- Không gán lỗi chat cho MongoDB: chat hiện dùng DynamoDB.

### 7.5. Analytics và webhook

- `AnalyticsModule` chưa được import vào core trong lần rà soát nên không xem truy vấn của module này là nguyên nhân endpoint đang chạy.
- Webhook LiveKit cần timing riêng cho verify, Redis và DB trước khi tối ưu.

---

## 8. Bộ đo tối thiểu cần bổ sung

| Lớp            | Chỉ số cần theo dõi                                               |
| -------------- | ----------------------------------------------------------------- |
| Mobile startup | cold/warm start, time-to-interactive, JS/UI FPS                   |
| Mobile screen  | render count, commit duration, list mount count, memory           |
| Network        | request count, canceled request, payload bytes, endpoint duration |
| NestJS         | p50/p95/p99, query count, event-loop delay, error/timeout rate    |
| PostgreSQL     | query duration, rows examined/returned, pool wait, execution plan |
| DynamoDB       | request count/page, consumed capacity, throttling                 |
| Redis          | command latency, slow log, key count, queue memory                |
| BullMQ         | created-to-processed delay, waiting/active/failed/completed       |
| AI             | upload, download, inference, total duration, timeout/busy rate    |
| Realtime       | reconnect count, duplicate/missed events, delivery delay          |

Không đưa token, PIN, signed URL, LiveKit credential, Firebase credential hoặc nội dung ảnh người dùng vào log/metric.

## 9. Ma trận kiểm thử sau khi sửa

### Mobile

- Android development build trên ít nhất hai thiết bị thật.
- Release/profile build để đo startup, FPS và memory.
- Mạng Wi-Fi tốt, mạng chậm, offline/reconnect.
- Parent và Kid đồng thời ở màn nhiệm vụ/chat.
- App foreground, background và cold start.

### Dữ liệu

- Gia đình ít dữ liệu và gia đình có 100/1.000/10.000 nhiệm vụ.
- Nhiệm vụ một lần, lặp lại, quá hạn, có/không báo thức, có/không AI.
- Chat trực tiếp và chat gia đình với lịch sử nhiều page.

### Backend

- API tests cho pagination/date window và timezone.
- Concurrency test cho approve/cộng sao, cron clone và AI callback/fallback.
- Redis keyspace test, BullMQ backlog test và DynamoDB pagination/read receipt test.

## 10. Definition of Done

Một hạng mục chỉ được xem là hoàn thành khi:

- Có test hoặc kịch bản tái hiện trước sửa.
- Có bằng chứng request/query/render giảm hoặc latency không còn tăng bất hợp lý.
- `npx tsc --noEmit` và `npm run lint` của Mobile đạt.
- Backend build/test đúng phạm vi đạt; không tuyên bố tích hợp Redis/DB/LiveKit nếu dependency không thực sự được chạy.
- Không làm sai số sao, ledger, nhiệm vụ lặp lại, read receipt hoặc trạng thái cuộc gọi.
- Tài liệu/context được cập nhật nếu contract hoặc hành vi công khai thay đổi.
- Không còn log chứa secret hoặc dữ liệu riêng tư.

## 11. Kết quả mong đợi sau các giai đoạn đầu

Sau khi hoàn thành P0 và hai hạng mục P1 đầu tiên, ứng dụng cần đạt các đặc điểm sau:

- Chat gia đình cập nhật realtime đúng room, không phụ thuộc thao tác refresh.
- Một sự kiện nhiệm vụ không tạo nhiều chuỗi refetch trùng lặp.
- Màn nhiệm vụ chỉ tải lượng dữ liệu cần cho khoảng thời gian đang xem.
- Thời gian xử lý trên Mobile không tăng theo toàn bộ lịch sử của gia đình.
- Tin nhắn mới không làm tải lại tất cả các page lịch sử đã mở.
- Cập nhật một nhiệm vụ không hủy và lập lịch lại toàn bộ thông báo của ứng dụng.

Các tối ưu kiến trúc lớn hơn như chuyển AI sang job nền, thay cơ chế auth hoặc tách hạ tầng chỉ thực hiện sau khi số đo cho thấy lợi ích rõ ràng.
