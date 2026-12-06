# Hướng dẫn chọn model Codex cho dự án FindKids Chore

## 1. Mục tiêu

Tài liệu này quy định cách chọn model và mức reasoning khi sử dụng Codex để phát triển FindKids Chore. Mục tiêu là cân bằng chất lượng, tốc độ và mức sử dụng, thay vì luôn chọn model mạnh nhất cho mọi công việc.

Theo [OpenAI Docs – Model selection](https://developers.openai.com/api/docs/guides/model-selection):

- Sol phù hợp với phần lớn công việc hằng ngày như viết, sửa và kiểm thử code.
- Astra phù hợp với kỹ thuật hoặc phân tích phức tạp, có nhiều ràng buộc và rủi ro.
- Luna phù hợp với công việc nhỏ, rõ ràng và lặp lại thường xuyên.
- Terra phù hợp với suy luận trực quan, screenshot và thao tác trên trình duyệt hoặc ứng dụng desktop.

Tên phiên bản cụ thể có thể khác nhau tùy tài khoản và thời điểm. Nếu model mới nhất trong tài liệu chưa xuất hiện trong Codex, chọn phiên bản mới nhất của cùng dòng đang có trong model picker.

## 2. Cấu hình mặc định

Cấu hình mặc định cho dự án:

```text
Model: Sol
Reasoning effort: Medium
```

Chỉ đổi model hoặc reasoning khi đặc điểm công việc thực sự yêu cầu.

## 3. Bảng chọn nhanh

| Loại công việc                       | Model đề xuất | Reasoning  | Ví dụ                                  |
| ------------------------------------ | ------------- | ---------- | -------------------------------------- |
| Chỉnh sửa nhỏ, yêu cầu rõ            | Luna          | Low/Medium | Đổi text, sửa Markdown, tìm TODO       |
| Feature thông thường                 | Sol           | Medium     | Component Expo, API NestJS, unit test  |
| Feature đi qua Mobile và Backend     | Sol           | High       | Check-in, PIN API, Google Sign-In      |
| Kiến trúc hoặc bảo mật               | Astra         | High       | JWT, OAuth, RBAC, migration            |
| Race condition hoặc lỗi khó tái hiện | Astra         | High/XHigh | Redis lock, Socket.IO, call lifecycle  |
| Audit toàn hệ thống                  | Astra         | High/XHigh | Chuẩn bị demo, kiểm tra release gate   |
| Screenshot, UI và trình duyệt        | Terra         | Medium     | Layout, DevTools, so sánh ảnh thiết kế |
| Review code trước commit             | Sol           | High       | Kiểm tra diff, regression và test      |

## 4. Khi nào dùng từng model

### 4.1. Sol — model làm việc hằng ngày

Sol nên xử lý khoảng 70% công việc của dự án:

- Làm Daily Check-in, streak và badge.
- Làm Analytics cho phụ huynh.
- Tích hợp Google Sign-In.
- Hoàn thiện PIN API.
- Tạo hoặc sửa component Expo/React Native.
- Viết controller, service và DTO NestJS.
- Viết unit/integration test.
- Sửa lỗi TypeScript hoặc ESLint.
- Cập nhật tài liệu kỹ thuật.

Thiết lập đề xuất:

- `Medium`: feature thông thường, phạm vi rõ.
- `High`: thay đổi nhiều module hoặc cần kiểm tra Mobile–Backend end-to-end.

### 4.2. Astra — phần khó và rủi ro cao

Dùng Astra khi sai sót có thể gây lỗi dữ liệu, lỗi bảo mật hoặc lỗi khó tái hiện:

- LiveKit direct/group call lifecycle.
- Socket.IO reconnect và event deduplication.
- Redis atomic lock, TTL và session cleanup.
- Incoming call khi app background hoặc bị kill.
- Prisma migration có dữ liệu cũ.
- Sliding session, JWT và OAuth verification.
- Ledger transaction, cộng/trừ sao và idempotency.
- Audit bảo mật PIN và Google Sign-In.
- Phân tích lỗi chỉ xuất hiện trên thiết bị thật.

Thiết lập đề xuất:

- `High`: lựa chọn mặc định cho việc khó.
- `XHigh`: race condition phức tạp, audit nhiều hệ thống hoặc bằng chứng mâu thuẫn.
- `Max`: chỉ dùng cho vấn đề đặc biệt nghiêm trọng; không dùng thường xuyên.

### 4.3. Luna — việc nhỏ và cơ học

Dùng Luna cho công việc có kết quả mong đợi rõ ràng:

- Sửa chính tả hoặc nội dung tiếng Việt.
- Cập nhật checklist và file `.md`.
- Đổi tên biến nhất quán.
- Thêm trường DTO đã được thiết kế sẵn.
- Chỉnh một component nhỏ.
- Tìm TODO/FIXME hoặc thống kê file.
- Tổng hợp trạng thái Git.
- Viết thêm test theo mẫu có sẵn.

Không nên giao cho Luna tự thiết kế:

- Database migration phức tạp.
- Authentication/authorization.
- AI pipeline.
- Call signaling/lifecycle.
- Quy tắc tài chính sao và Ledger.

### 4.4. Terra — kiểm tra trực quan và computer use

Dùng Terra khi đầu vào hoặc kết quả cần được đánh giá bằng hình ảnh hoặc thao tác UI:

- So sánh UI thực tế với thiết kế.
- Kiểm tra screenshot lỗi layout.
- Điều khiển trình duyệt và đọc DevTools.
- Kiểm tra biểu đồ Analytics.
- Sửa bug giao diện có phạm vi rõ ràng.

Nếu nhiệm vụ chủ yếu là logic code, ưu tiên Sol thay vì Terra.

## 5. Chọn reasoning effort

Theo [OpenAI Docs – Reasoning models](https://developers.openai.com/api/docs/guides/reasoning), reasoning effort điều chỉnh lượng suy luận của model. Mức thấp ưu tiên tốc độ và mức sử dụng; mức cao giúp model xử lý đầy đủ hơn các tác vụ phức tạp.

### Low

Dùng khi:

- Thay đổi rất nhỏ.
- Yêu cầu và file đích đã rõ.
- Ít hoặc không có quyết định kiến trúc.

### Medium

Dùng mặc định khi:

- Viết feature thông thường.
- Sửa bug có nguyên nhân tương đối rõ.
- Viết test và tài liệu.
- Cần cân bằng tốc độ và chất lượng.

### High

Dùng khi:

- Thay đổi nhiều file/module.
- Cần đọc code để tìm nguyên nhân.
- Có migration, auth, concurrency hoặc transaction.
- Cần thực thi và sửa lại dựa trên kết quả test.

### XHigh/Max

Chỉ dùng khi:

- Audit kiến trúc hoặc bảo mật quy mô lớn.
- Debug race condition khó tái hiện.
- Có nhiều giả thuyết và bằng chứng mâu thuẫn.
- Sai sót có ảnh hưởng nghiêm trọng đến dữ liệu hoặc bản demo.

Không dùng reasoning cao cho mọi việc vì thời gian và mức sử dụng tăng nhưng chất lượng không nhất thiết cải thiện với nhiệm vụ đơn giản.

## 6. Quy tắc riêng cho FindKids Chore

### Dùng Sol Medium

- UI/component thông thường.
- CRUD nhiệm vụ và phần thưởng.
- Tài liệu code flow.
- Test service/controller đơn giản.
- Sửa type, lint và API mapping.

### Dùng Sol High

- Daily Check-in, retro ticket và badge.
- Analytics Mobile/Web.
- Google Sign-In end-to-end.
- PIN lock end-to-end.
- Feature có thay đổi đồng thời Mobile và Backend.

### Dùng Astra High trở lên

- Direct/group call.
- Firebase push và incoming call.
- Redis/Socket.IO concurrency.
- LiveKit webhook reconciliation.
- Prisma migration và rollback.
- Ledger transaction và idempotency.
- Security review trước bảo vệ khóa luận.

### Dùng Luna

- Cập nhật kế hoạch/checklist.
- Đổi text và sửa tài liệu.
- Refactor cơ học đã có tiêu chí rõ.
- Thu thập danh sách file, TODO hoặc kết quả test.

### Dùng Terra

- Kiểm tra UI trên trình duyệt hoặc app.
- So sánh ảnh/screenshot.
- Điều tra lỗi layout và responsive.

## 7. Quy trình giao việc cho model

Một yêu cầu tốt nên có đủ:

1. **Mục tiêu:** kết quả cuối cùng cần đạt.
2. **Phạm vi:** module hoặc file được phép thay đổi.
3. **Ngoài phạm vi:** nội dung không được sửa.
4. **Ràng buộc:** kiến trúc, bảo mật, style và backward compatibility.
5. **Tiêu chí hoàn thành:** hành vi cụ thể phải hoạt động.
6. **Cách kiểm tra:** typecheck, lint, test, build hoặc test thiết bị.

Ví dụ:

```text
Hoàn thiện API PIN Lock cho Parent ở Mobile và Backend.
Không thay đổi cơ chế JWT hiện tại và không lưu PIN plaintext.
Phải có rate limit, setup/verify/change/remove và test service.
Sau khi làm xong, chạy typecheck, lint và test liên quan.
Không commit hoặc push.
```

## 8. Quy trình nâng model khi gặp khó

Không chuyển ngay mọi công việc lên Astra. Dùng quy trình:

1. Bắt đầu bằng Sol Medium.
2. Nếu lỗi liên quan nhiều module, tăng lên Sol High.
3. Nếu xuất hiện concurrency, bảo mật, migration hoặc nguyên nhân chưa rõ, chuyển Astra High.
4. Chỉ tăng XHigh/Max khi Astra High vẫn chưa giải quyết được hoặc cần audit sâu.
5. Sau khi tìm ra thiết kế, có thể dùng Sol/Luna để thực hiện các phần cơ học còn lại.

## 9. Kiểm chứng chất lượng

Không đánh giá model chỉ dựa trên câu trả lời nghe hợp lý. Với dự án này:

- Code phải qua typecheck, lint và test.
- API phải được đối chiếu Swagger/Orval.
- UI phải được kiểm tra trực quan trên kích thước màn hình mục tiêu.
- Call/push phải được thử trên thiết bị thật.
- Migration phải được thử trên database trống và database có dữ liệu.
- Auth và Ledger phải có negative/concurrency test phù hợp.
- Diff phải được review để bảo toàn thay đổi không liên quan.

OpenAI Docs khuyến nghị so sánh model bằng cùng một đầu vào và giữ model/mức reasoning nhẹ nhất vẫn đáp ứng tiêu chí chất lượng. Vì vậy, nên đo cả thời gian model thực hiện và thời gian con người phải sửa lại kết quả.

## 10. Cấu hình khuyến nghị cuối cùng

```text
Mặc định toàn dự án:      Sol + Medium
Feature nhiều module:     Sol + High
Call/Auth/DB/Security:    Astra + High
Audit đặc biệt khó:       Astra + XHigh
Chỉnh sửa nhỏ/cơ học:     Luna + Low/Medium
UI/screenshot/browser:    Terra + Medium
```

Nguyên tắc quan trọng nhất: **dùng model nhẹ nhất vẫn vượt qua tiêu chí kiểm chứng của công việc**.
