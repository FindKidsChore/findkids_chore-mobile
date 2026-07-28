Hãy giúp tôi refactor lại component/layout của ô nhập liệu (Input field) và nút "Sử dụng mẫu có sẵn" dựa trên các yêu cầu sửa lỗi UI/UX sau:

---

### 1. Căn chỉnh chiều dọc (Vertical Alignment)
- Căn chỉnh lại row chứa [TextInput / Input Task Name] và [Button "Sử dụng mẫu có sẵn"] sao cho chúng nằm trên cùng một đường trục giữa theo chiều dọc (`alignItems: 'center'`). Hiện tại nút và text đang bị lệch hàng với nhau.

---

### 2. Khoảng cách (Spacing & Flex constraints)
- Khi nhập văn bản dài, phần text bị đè/dính quá sát vào nút "Sử dụng mẫu có sẵn".
- Sửa lại layout:
  * Nút "Sử dụng mẫu có sẵn" giữ nguyên kích thước nội dung (Shrink = 0 / Wrap Content) và nằm cố định ở góc bên phải.
  * Thêm khoảng cách tối thiểu (Gap / Margin-right) giữa Input text và Button (khoảng 8px - 12px).
  * Phần Text Input phải chiếm trọn không gian còn lại (`flex: 1` hoặc `flex-grow: 1`), không để text tràn hay lấn đè lên nút.

---

### 3. Sửa lỗi Xuống dòng & Trút gọn văn bản (Single-line & Ellipsis truncation)
- Hiện tại khi nhập text quá dài và ngắt focus (unfocus / blur), văn bản đang bị lỗi tự động xuống dòng làm vỡ khung UI.
- Yêu cầu xử lý:
  * Quy định Input này chỉ hiển thị trên 1 dòng duy nhất (`numberOfLines: 1` hoặc `maxLines: 1` hoặc `singleLine: true`).
  * Khi text dài vượt quá độ rộng của ô nhập liệu, tự động thu gọn và hiển thị dấu ba chấm (`...`) ở cuối văn bản (`ellipsizeMode: 'tail'`).

---

### Hãy phân tích code hiện tại của component này và đề xuất giải pháp/sửa trực tiếp file code với các CSS/Style áp dụng đúng các chuẩn trên.