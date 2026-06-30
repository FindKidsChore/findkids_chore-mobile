# QUY TẮC HỆ THỐNG THIẾT KẾ (UI DESIGN SYSTEM)

Tài liệu này là chuẩn mực về thẩm mỹ và trải nghiệm người dùng (dựa trên DESIGN.md). AI **BẮT BUỘC** phải áp dụng bộ quy tắc này vào tất cả các component giao diện (Web & Mobile).

## 1. Bảng Màu (Color Palette)

- **Màu nền chủ đạo:** Nền kem sữa mềm mại (`#FFFDD0` hoặc `#FCF8E8`). KHÔNG dùng màu trắng tinh (`#FFFFFF`) gây chói mắt trẻ.
- **Màu nhấn chính (Primary Accents):**
  - 🌟 **Star Gold (`#FFC107` hoặc `#FFD700`):** Dùng cho Điểm sao, Nút nhận thưởng, icon huy hiệu (kích thích động lực).
  - 🌿 **Chore Mint (`#98FF98` hoặc `#4ade80`):** Dùng cho các nút "Hoàn thành", tick xanh, thông báo thành công (cảm giác tích cực, an toàn).
- **Màu phụ trợ (Secondary/Accent):**
  - 🎀 **Baby Pink / Coral:** Cho nút thả tim, tương tác cảm xúc.
  - 🌌 **Night Blue (`#1A1A2E`):** Dùng cho giao diện việc nhà Buổi Tối (Sleep Mode / Dark Mode) và làm nền tối.
- **Màu Báo lỗi:** Tránh màu đỏ gắt (`#FF0000`). Thay bằng màu cam dịu hoặc đỏ pastel kết hợp icon mặt mếu.

## 2. Kiểu Chữ (Typography)

- **Trẻ em (Kids App):** Dùng **Fredoka** (hoặc Fredoka One). Nét chữ bo tròn, mập mạp, giống chữ viết tay. Dùng cho cả Tiêu đề (Bold) và Văn bản (Regular).
- **Phụ huynh (Parent App):** Dùng **Fredoka** cho Tiêu đề, kết hợp **Quicksand** hoặc `Inter` cho văn bản dài, báo cáo để dễ đọc.

## 3. Hình Khối & Thành Phần Giao Diện (Candy-style UI)

- **Khối (Cards/Buttons):** Bo góc thật tròn (`rounded-2xl`, `rounded-full`). Nút bấm phải to bản (kích thước chạm dễ dàng cho tay trẻ nhỏ).
- **Đổ bóng (Shadows):** Phải có hiệu ứng bóng đổ nổi lên (Soft shadow, Elevation) tạo cảm giác như viên kẹo 3D.
- **Icons:** Ưu tiên dùng icon 3D khối tròn hoặc flat-vector viền dày (không dùng icon nét mỏng mảnh).
- **Trạng thái (States):** Thẻ (Card) hoặc Nút bị khóa (Disabled) phải chuyển sang xám (Grayscale) hoặc mờ đi (Opacity 0.5), nhưng luôn kèm theo lời động viên (VD: "Thiếu 10 sao nữa thôi!").

## 4. Hiệu Ứng & Âm Thanh (Micro-animations & Sound)

- **Hoạt ảnh (Micro-animations):**
  - Khi hoàn thành nhiệm vụ hoặc đổi quà: Phải có hiệu ứng pháo giấy (Confetti) màu Star Gold & Chore Mint.
  - Nút bấm phải có hiệu ứng lún/nảy (Bouncing).
  - Khuyến khích dùng Lottie animations.
- **Âm thanh (Sound Design):** Bổ sung SFX (Ví dụ: Tiếng "Ting" khi nhận sao, tiếng "Pop" khi bấm nút, tiếng vỗ tay) và tích hợp **AI Voice (Text-to-Speech)** đọc tên nhiệm vụ.
- **Xúc giác (Haptics):** Rung nhẹ khi thao tác kéo-thả hoặc vuốt (Swipe to complete).

## 5. Chế độ Tối (Night Mode / Sleep Mode)

- Giao diện buổi tối (hoặc màn hình việc trước khi ngủ) tự động chuyển sang màu **Night Blue (`#1A1A2E`)**.
- Khi nền tối, các màu nhấn (Star Gold, Chore Mint) phải được áp dụng hiệu ứng **phát sáng (Glow)** tuyệt đẹp để nổi bật.

## 6. Giao Diện Tối Giản (Zero-Text UX)

- Ứng dụng Kids **TỐI GIẢN HÓA CHỮ VIẾT**. Mọi chức năng chính phải được minh họa bằng Hình ảnh rõ ràng và Icon to bản.
