# Giao, xác nhận và nộp nhiệm vụ trên Mobile

## Phụ huynh giao nhiệm vụ

1. Trong màn **Thêm nhiệm vụ**, tab của bé đang xem được chọn sẵn. Chạm từng tab để chọn hoặc bỏ chọn. Các tab được chọn dùng màu xanh chủ đạo. Nút tạo hiện **Giao cho N bé** khi chọn nhiều và bị vô hiệu hóa khi chưa chọn bé nào.
2. Form tải biểu tượng một lần rồi gọi `POST /api/v1/chores/batch` với danh sách `kidIds`. Nếu gửi thất bại, form giữ dữ liệu. Khi thử lại với cùng nội dung, form dùng lại `requestId` và URL biểu tượng đã tải để tránh giao trùng.
3. Sau khi API xác nhận thành công, danh sách nhiệm vụ được làm mới. Form đóng rồi màn **Nhiệm vụ** mở bảng dưới màn hình (**Đã giao nhiệm vụ cho N bé** và nút **Đóng**). Số bé lấy từ `assignedCount` của API.

[CreateTaskModal](../../../src/components/chores/CreateTaskModal.tsx) · [KidSelector](../../../src/components/chores/KidSelector.tsx)

## Phụ huynh xác nhận hoàn thành

| Trạng thái               | Thao tác trên danh sách                                                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Chờ làm hoặc cần làm lại | Ô tích mở bảng xác nhận có tên bé, tên nhiệm vụ và số sao. Nếu nhiệm vụ yêu cầu ảnh minh chứng, ô tích hiển thị icon camera giống bên bé. |
| Đã nộp                   | Ô tích mở **Chi tiết nhiệm vụ** để phụ huynh xem minh chứng rồi duyệt hoặc yêu cầu làm lại.                                               |
| Đã duyệt                 | Thẻ hiển thị dấu tích và nguồn duyệt khi API có thông tin.                                                                                |

Chạm thân thẻ để mở **Chi tiết nhiệm vụ**. Nhiệm vụ đang chờ làm có nút **Chỉnh sửa** trong Chi tiết. Với nhiệm vụ đủ điều kiện, nút **Xác nhận đã hoàn thành** mở cùng bảng xác nhận như ô tích. Nhiệm vụ ngày tương lai có ô tích vô hiệu hóa.

Xác nhận trực tiếp gửi `status: APPROVED`, `confirmCompletion: true` và `targetDate` tới API duyệt. Phụ huynh có thể xác nhận khi bé chưa nộp ảnh. API ghi nguồn phụ huynh, giữ lượt AI và cộng sao cho đúng lượt của ngày đang xem. Nếu bé vừa nộp minh chứng, bảng báo lỗi và danh sách tải lại để phụ huynh mở Chi tiết.

[Màn Nhiệm vụ phụ huynh](../../../app/%28parent%29/approval.tsx) · [CompactTaskCard](../../../src/components/chores/CompactTaskCard.tsx) · [TaskDetailModal](../../../src/components/chores/TaskDetailModal.tsx)

## Bé nghe phản hồi AI

Khi AI yêu cầu chụp lại, màn bé hiển thị góp ý và số lượt thử còn lại. Nếu hồ sơ bật **Lồng tiếng**, nút loa màu cam dùng chung với thẻ nhiệm vụ đọc đoạn đang hiển thị khi bé chạm. Bấm lại đọc từ đầu và đóng bảng hướng dẫn sẽ dừng đọc.

[Màn Nhiệm vụ của bé](../../../app/%28kid%29/chores.tsx) · [SpeechButton](../../../src/components/ui/SpeechButton.tsx)
