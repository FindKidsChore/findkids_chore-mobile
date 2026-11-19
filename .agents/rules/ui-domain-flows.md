# UI Rules by Product Flow

## Chore và approval

- Parent cần thấy người được giao, lịch/lặp, sao, trạng thái và hành động duyệt. Kid cần thấy việc, deadline, sao và cách gửi bằng chứng.
- Không bắt buộc swipe-to-complete; nếu thêm gesture, luôn có nút thay thế accessible.
- Không optimistic update trao sao/duyệt bằng chứng nếu có nguy cơ sai số dư. Từ chối chỉ bắt buộc lý do khi contract/luồng thật yêu cầu.

## Sao, reward, shop và badge

- Giới hạn sao lấy từ API/business rule thật, không hard-code 100 nếu contract không quy định.
- Phân biệt số dư, lịch sử giao dịch, reward có thể đổi, inventory đã sở hữu và item đang equip.
- Badge độc lập với level. Không hiển thị progress level, level-up hoặc khóa item theo level.

## Chat và call

- Giữ `FlatList` inverted và thứ tự dữ liệu theo contract/context của màn hình; không đảo mảng theo rule chung.
- Voice note dùng `expo-audio`. Media grid phải ổn định với ảnh ngang/dọc, 2–4+ item và video.
- Không thêm reaction/sticker kiểu Family Feed khi chưa có yêu cầu và API.
- Call control có label accessibility và trạng thái rõ. Group grid xử lý 1, 2, 3 và nhiều người; incoming UI phản ánh đúng call state machine/lifecycle.

## Parent overview

- Parent là mobile-first; không áp rule web dashboard hoặc Framer Motion.
- Chỉ hiển thị analytics/biểu đồ/ngân sách khi endpoint và dữ liệu thật tồn tại; luôn có loading, empty và error state.
