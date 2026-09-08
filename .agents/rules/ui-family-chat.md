# UI/UX SKILL: TRÒ CHUYỆN GIA ĐÌNH (FAMILY CHAT)

## 1. Nền tảng (Platform)

- Dành cho cả **Mobile (Kids)** và **Web (Parents)**.

## 2. Quy tắc Giao diện (Layout & Styling)

- **Bố cục Chat:**
  - Khung chữ nhật bo tròn các góc (`border-radius`), đuôi bong bóng trỏ về phía người gửi.
  - Phân biệt màu sắc: Tin nhắn của Mình (Màu chủ đạo, chữ trắng), Tin nhắn người khác (Màu xám/trắng nhạt, chữ đen).
- **Thẻ Khoe Thành Tích (Brag Cards):** Đây là loại tin nhắn đặc biệt (`message_type: brag_card`). Bắt buộc bọc nó trong một khung viền lấp lánh (Shiny border hoặc Gradient) đính kèm icon Cup Vàng để khích lệ trẻ.

## 3. Hoạt ảnh & Tương tác (Animations & Audio)

- **Voice Note (Ghi âm):** Giao diện ghi âm không được làm dạng nút bấm tẻ nhạt. Khi đang ghi âm, hiển thị sóng âm thanh động (Audio Waveform).
- **Thao tác Dán nhãn (Sticky Notes):** Trẻ em có thể kéo thả icon vui nhộn dán đè lên tin nhắn của bố mẹ. Dùng `react-native-gesture-handler` để xử lý kéo thả (Drag & Drop) mượt mà trên Mobile.
- **Cuộn màn hình (Inverted List):** Phải dùng thuộc tính `inverted` của `FlashList` (hoặc `FlatList` trên Mobile, cấu hình tương đương trên Web) để tin nhắn mới nhất luôn trồi lên từ dưới cùng, giống hệt Zalo/Messenger.
  - **TRƯỜNG HỢP QUAN TRỌNG (CHAT PREVIEW / PEEK MODAL):** Khi làm các Modal xem lướt tin nhắn (nhấn giữ để xem như Messenger) và khóa cuộn (`scrollEnabled={false}`), **BẮT BUỘC** phải dùng `FlatList` + `inverted` kết hợp với đảo ngược mảng (`[...messages].reverse()`). Tuyệt đối không dùng `ScrollView` + `setTimeout(scrollToEnd)` vì sẽ gây ra hiện tượng giật khung hình (visual jump) lộ liễu khi Modal xuất hiện.

## 4. Bố Cục Media & Lưới Ảnh/Video (Media Group & Grid Layout)

- **Quy chuẩn Lưới Nhóm (Media Grid):**
  - **2 Media:** Chia đôi 50% / 50% trên cùng một hàng ngang (`flex: 1` mỗi item).
  - **3 Media:** 1 media lớn nằm trên full-width (100%), 2 media nhỏ nằm dưới chia đôi 50% / 50% (`flex: 1` mỗi item).
  - **4+ Media:** Lưới 2x2 cân xứng tuyệt đối, ranh giới dọc giữa các cột luôn nằm chính giữa (50%). Ô thứ 4 hiển thị overlay `+N` nếu tổng số media > 4.
- **⚠️ CẢNH BÁO BẪY YOGA FLEXBOX (REACT NATIVE):**
  - **Lỗi hụt viền / không tràn bóng chat:** Khi các phần tử con trên một hàng ngang có tổng `flexGrow < 1` (ví dụ: cố tình truyền aspect ratio của ảnh dọc như `flex: 0.45` cho mỗi ảnh, tổng `0.45 + 0.45 = 0.90`), Yoga Flexbox sẽ **không bao giờ phân bổ hết 100% chiều rộng**, để lại khoảng hụt thừa ở mép phải (làm lộ nền xám/trắng của bóng chat cha).
  - **Quy tắc bắt buộc:** Luôn đặt `flex: 1` cho từng ô trong hàng ngang, kết hợp `width: "100%"` và `height: "100%"` trên cả `TouchableOpacity` và View con (Image/Video) để đảm bảo hình ảnh luôn bao phủ trọn vẹn 100% diện tích bóng chat cha (`overflow-hidden rounded-2xl`).
