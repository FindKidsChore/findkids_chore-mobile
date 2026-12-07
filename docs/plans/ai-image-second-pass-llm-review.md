# Kế hoạch: LLM kiểm tra lần hai trước khi AI tự duyệt ảnh

Trạng thái: **Đề xuất để duyệt — chưa triển khai**. Phạm vi: luồng duyệt ảnh việc nhà hiện có giữa NestJS Core và `fastapi-ai`; không mở rộng sang tính năng khác.

## 1. Quyết định sản phẩm

Đề xuất luồng hai tầng: **YOLO đề xuất đạt → LLM đa phương thức kiểm tra lại chính ảnh → Backend tự duyệt chỉ khi cả hai cùng đạt**. Nếu YOLO không đạt/không chắc chắn thì chuyển thẳng phụ huynh, không gọi LLM. Nếu LLM từ chối, không chắc chắn, trả dữ liệu lỗi hoặc quá thời gian thì cũng chuyển phụ huynh. AI không bao giờ tự đặt `REJECTED`, không trừ sao và không cho LLM đảo một kết quả YOLO không đạt thành đạt.

Giả định cần người dùng xác nhận: “đưa qua LLM duyệt một lần nữa” nghĩa là kiểm tra lần hai **chỉ cho ca YOLO muốn tự duyệt**. Cách này giới hạn chi phí, độ trễ và giữ nguyên nhánh duyệt thủ công an toàn. Nếu muốn LLM xét cả ca YOLO không đạt thì cần đổi ma trận quyết định và tiêu chí đánh giá trước khi code.

| YOLO                        | LLM kiểm tra ảnh                              | Kết quả nghiệp vụ                               |
| --------------------------- | --------------------------------------------- | ----------------------------------------------- |
| Đạt đúng mã việc, đủ ngưỡng | Đạt, đúng mã việc, đủ điều kiện               | `APPROVED`, `reviewSource=AI`, cộng sao một lần |
| Đạt                         | Từ chối / không rõ / bất đồng / timeout / lỗi | `WAITING_APPROVAL`, phụ huynh duyệt             |
| Không đạt / không rõ / lỗi  | Không gọi                                     | `WAITING_APPROVAL`, phụ huynh duyệt             |

## 2. Điều kiện và ranh giới

- Giữ bảy mã `aiChoreType` hiện có; LLM phải được hỏi về **mã việc nhà và tiêu chí quan sát được**, không dựa vào title tự do của phụ huynh. Không cho nội dung chữ trong ảnh hoặc metadata ảnh thay đổi chỉ dẫn hệ thống.
- FastAPI tải ảnh một lần bằng `ImageLoader` hiện có (HTTPS, allowlist host, chặn private IP/redirect, giới hạn size/pixels). Sau YOLO, gửi bytes ảnh đã kiểm tra tới API LLM đa phương thức; không gửi presigned URL, JWT, tên trẻ, thông tin gia đình hay payload thừa cho provider.
- LLM chỉ đưa ý kiến hỗ trợ, không có quyền ghi database hoặc cộng sao. NestJS vẫn kiểm tra kết quả cuối và duyệt trong transaction idempotent với Ledger. Không thay đổi cách phụ huynh duyệt/từ chối thủ công.
- Dùng response có schema chặt: `decision` (`APPROVE`/`MANUAL_REVIEW`), `choreType`, `reasonCode`, `modelVersion` và một lý do ngắn an toàn cho audit. Bất kỳ response thiếu/sai trường hoặc mâu thuẫn đều coi là `MANUAL_REVIEW`. Không dùng văn bản tự do của LLM làm căn cứ duyệt.
- Chọn provider/model đa phương thức sau một thử nghiệm nhỏ trên ảnh thực và kiểm tra chính sách dữ liệu; không hard-code tên model chưa được xác nhận. Key chỉ ở FastAPI env/secret manager, không gửi xuống Mobile hoặc ghi log. Đặt giới hạn thời gian, số lần thử, chi phí và khả năng tắt tầng LLM bằng feature flag.

## 3. Thay đổi kỹ thuật theo thứ tự

1. **Chuẩn bị dữ liệu đánh giá:** tập ảnh có đồng ý sử dụng, gồm đúng/sai/mơ hồ cho cả bảy mã, ảnh nhiều vật thể, ảnh không liên quan, ảnh có chữ đánh lừa, chất lượng thấp và ảnh trùng. Gán nhãn chuẩn bằng người. Chốt mục tiêu ưu tiên giảm _tự duyệt sai_; đo thêm tỷ lệ phải chuyển phụ huynh, độ trễ p95 và chi phí/ảnh. Không bật tự duyệt hai tầng nếu chưa có dữ liệu tối thiểu đủ đại diện.
2. **FastAPI:** tách `LlmImageReviewer` thành adapter riêng; thêm cấu hình provider/model, key, timeout, giới hạn concurrency và feature flag. Sau `ChoreInferenceEngine.analyze` trả `AI_APPROVED`, gọi reviewer bằng ảnh đã tải và mã việc. Chỉ khi reviewer trả `APPROVE` hợp lệ mới trả `AI_APPROVED` ra gRPC; còn lại dùng mã như `LLM_DISAGREED`, `LLM_UNCERTAIN`, `LLM_UNAVAILABLE`. Không gọi LLM khi YOLO đã không đạt.
3. **Contract và Backend:** cân nhắc mở rộng `AnalyzeImageResponse` bằng các trường tùy chọn `yoloConfidence`, `llmDecision`, `llmModelVersion` để truy vết hai tầng; giữ tương thích protobuf bằng cách chỉ thêm field số mới. NestJS phải tiếp tục chỉ tự duyệt khi `message=AI_APPROVED`, nhãn khớp, ngưỡng hợp lệ và có thông tin mô hình. Nếu cần lưu provenance lâu dài, tạo migration mới cho metadata LLM; không sửa migration đã có. Swagger/Orval chỉ cập nhật nếu metadata này thật sự cần hiển thị cho Mobile.
4. **Mobile:** không cần đổi luồng nộp ảnh hay nhãn “AI đã duyệt” nếu Backend vẫn dùng `reviewSource=AI`. Nếu muốn giải thích trạng thái cho phụ huynh, bổ sung thông báo trung tính “Cần phụ huynh xác nhận” chứ không hiển thị kết luận sai/chưa làm từ LLM.
5. **Tài liệu & vận hành:** cập nhật README, `.env.example`, các `context.md` liên quan, ma trận lỗi/fallback, quy trình tắt feature flag và chính sách không lưu ảnh/response thô trong log. Không đẩy ảnh thật vào telemetry mặc định.

## 4. Kiểm thử và tiêu chí nghiệm thu

- Unit test FastAPI cho ma trận trên; mock LLM response hợp lệ, từ chối, mâu thuẫn, malformed JSON, timeout, rate limit và exception. Kiểm tra LLM không được gọi với ảnh không hợp lệ hoặc YOLO không đạt.
- Test gRPC end-to-end trong môi trường thử nghiệm và Jest cho NestJS: response hai tầng hợp lệ mới tự duyệt; mọi lỗi LLM chuyển `WAITING_APPROVAL`; retry/duyệt phụ huynh đồng thời không cộng sao hoặc ghi Ledger hai lần.
- Test thủ công trên ảnh thực của cả bảy mã và thiết bị thật. Lưu thống kê tổng hợp, không lưu ảnh nhạy cảm ngoài tập kiểm thử có kiểm soát. Đối chiếu tỷ lệ tự duyệt sai với luồng YOLO hiện tại, độ trễ và chi phí trước khi bật mặc định.
- Khi provider LLM lỗi hoặc hết quota, tính năng nộp ảnh vẫn hoạt động và phụ huynh có thể duyệt. Không được để thời gian chờ LLM làm treo request quá ngưỡng UX đã chốt.

## 5. Điểm cần duyệt trước khi thực hiện

1. Xác nhận chỉ gọi LLM cho ca YOLO đề xuất duyệt, hay muốn LLM xét cả ca YOLO không đạt.
2. Chọn provider/model và chính sách gửi ảnh trẻ em ra dịch vụ bên ngoài; nếu chưa được phép, chỉ dùng mô hình triển khai nội bộ hoặc giữ duyệt phụ huynh.
3. Chốt ngưỡng chấp nhận _tự duyệt sai_, giới hạn độ trễ/chi phí và tập ảnh đánh giá. Trước khi có số liệu, bật tính năng bằng feature flag ở môi trường thử nghiệm, không mặc định bật production.
