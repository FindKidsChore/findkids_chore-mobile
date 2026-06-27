# WORKFLOW: QUY TRÌNH GHI CHÚ BỐI CẢNH TÍNH NĂNG (FEATURE CONTEXT)

Để đảm bảo AI và các Lập trình viên khác không bị "mất não" (mất context) khi quay lại bảo trì hoặc nâng cấp một tính năng cũ, hệ thống bắt buộc phải thực hiện quy trình ghi chú bối cảnh (Context Documentation) sau mỗi lần hoàn thành một tính năng.

## 1. Khi Nào Cần Ghi Chú?

- Ngay sau khi hoàn thành code xong một tính năng/màn hình lớn (Ví dụ: `LocketFeed`, `ChoreList`, `AvatarShop`).
- Khi tái cấu trúc (Refactor) một logic phức tạp liên quan đến UI hoặc State Management.

## 2. Vị trí Lưu trữ

- File ghi chú phải được đặt tên là `context.md`.
- File này nằm ngay bên trong thư mục gốc của tính năng đó.
  - Ví dụ: `apps/mobile/src/screens/LocketFeed/context.md`
  - Ví dụ: `apps/web/src/components/Dashboard/context.md`

## 3. Nội dung bắt buộc trong `context.md`

Mỗi file `context.md` phải bao gồm các mục sau:

- **Mô tả:** Tính năng này dùng để làm gì? (Tóm tắt 1-2 câu).
- **Thành phần cốt lõi:** Đang gọi những API nào? Đang lưu State ở Store Zustand nào?
- **Những lưu ý kỹ thuật (Gotchas):** Các thủ thuật đã dùng (VD: "Đã dùng throttle 500ms cho nút thả tim", "Phải bọc SafeArea cho iOS").
- **Tình trạng (TODOs):** Còn phần nào chưa code xong hoặc cần tối ưu thêm trong tương lai không?

## 4. Hành vi của AI khi sửa code

- BẤT CỨ KHI NÀO người dùng yêu cầu AI sửa đổi một tính năng cũ, AI **BẮT BUỘC** phải tự động tìm kiếm và đọc file `context.md` trong thư mục của tính năng đó trước khi bắt tay vào phân tích và sửa code. Điều này giúp tránh việc AI phá hỏng các luồng logic đã được tinh chỉnh từ trước.
