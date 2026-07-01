# Ngữ cảnh (Context) - Phân hệ Phụ huynh (Parent)

Tài liệu này ghi lại các quyết định thiết kế, UI/UX và cấu trúc Component cho phân hệ Phụ huynh `app/(parent)`.

## 1. Thiết kế UI/UX (Design System)

Khác với giao diện của Bé (sống động, thay đổi theo thời gian), giao diện của Phụ huynh được thiết kế theo hướng **chuyên nghiệp, sạch sẽ và quyền lực**.

- **Bảng màu chủ đạo (Slate Palette):**
  - `primary`: `#0F172A` (Xanh đen đậm) cho các Tiêu đề chính và nút bấm quan trọng.
  - `secondary`: `#3B82F6` (Xanh dương) cho các icon, text nhấn mạnh.
  - `background`: `#F8FAFC` (Xám rất nhạt) tạo cảm giác nhẹ nhàng, sạch sẽ.
  - `card`: `#FFFFFF` (Trắng tinh) dùng cho các thẻ nội dung (TaskCard, MenuItem) để nổi bật trên nền xám.
  - Trạng thái: `#22C55E` (Xanh lá - Duyệt/Thành công), `#EF4444` (Đỏ - Hủy/Làm lại), `#F59E0B` (Cam/Vàng - Điểm thưởng).
- **Phông chữ:** Ưu tiên sử dụng `Inter_700Bold` cho Tiêu đề và `Inter_500Medium` / `Inter_400Regular` cho nội dung.
- **Quản lý Trạng thái (State):** Sử dụng các store Zustand dùng chung như `useChoreStore` (để duyệt/giao việc) và `useFamilyStore` (để hiển thị thành viên).
- **Trải nghiệm Tương tác (UX):** Áp dụng `expo-haptics` cho các phản hồi chạm (Haptic Feedback) vào các nút quan trọng như "Duyệt" hoặc "Hủy" nhằm tạo cảm giác bấm vật lý chắc chắn.

## 2. Cấu trúc Component Tái sử dụng

Để giảm lặp code, các thành phần UI chung được tách riêng tại `src/components`:

### `ParentScreen` (`src/components/layout/ParentScreen.tsx`)

- **Mục đích:** Bộ khung chuẩn (Layout Wrapper) cho tất cả các màn hình trong Tab Phụ huynh (`approval.tsx`, `family.tsx`, `settings.tsx`...).
- **Cấu trúc:** Tự động xử lý vùng an toàn (SafeArea `insets.top`) cho Header, thêm `paddingBottom` 100px để danh sách không bị che bởi Bottom Tab Bar. Hỗ trợ hiển thị Tiêu đề lớn (Title).

### `TaskCard` (`src/components/ui/TaskCard.tsx`)

- **Mục đích:** Thẻ hiển thị một nhiệm vụ.
- **Tính năng:** Hiển thị tên người nhận, tên nhiệm vụ, số sao thưởng. Nếu ở màn hình "Duyệt việc", Card sẽ hiển thị thêm 2 nút hành động (Làm lại / Duyệt) rất nổi bật.

### `AvatarBadge` (`src/components/ui/AvatarBadge.tsx`)

- **Mục đích:** Hiển thị ảnh đại diện của bé (hoặc chữ cái đầu tên) kèm theo tổng số sao hiện tại. Dùng nhiều ở màn hình Gia đình.

## 3. Các Màn hình Chính

### Duyệt việc (`approval.tsx`)

- Sử dụng `TaskCard` hiển thị danh sách công việc bé báo cáo hoàn thành.
- Có khối Text tổng quan số lượng nhiệm vụ đang chờ.

### Giao việc (`assign.tsx`)

- Hiển thị danh sách các việc đang diễn ra.
- **Tính năng nổi bật:** Khi bấm tạo nhiệm vụ mới, một Form hiện lên dưới dạng **Bottom Sheet Modal** (trên iOS dùng `presentationStyle="pageSheet"`, Android dùng `animationType="slide"`). Form được chia thành các nhóm (Grouped Form) rất giống giao diện native của iOS, bao gồm các ô nhập liệu, switch bật/tắt thời gian, và yêu cầu ảnh xác minh.

### Gia đình (`family.tsx`)

- Quản lý mã mời: Khối nổi bật hiển thị Mã mời cực lớn kèm nút Copy.
- Quản lý thành viên: Sử dụng lưới (Grid) hiển thị các bé thông qua `AvatarBadge`.

### Cài đặt (`settings.tsx`)

- Giao diện danh sách (List) các menu tùy chọn.
- Hiển thị trực tiếp ảnh đại diện (Avatar) của phụ huynh thông qua trường `avatarUrl` lấy từ `useAuthStore`.
- Xử lý xác nhận trước khi Đăng xuất thông qua `Alert`.

## 4. Lưu ý khi phát triển tiếp

- Luôn sử dụng `Colors.parent.xxx` cho các màn hình phụ huynh để giữ tính đồng nhất.
- Khi thêm form nhập liệu, nên dùng cấu trúc Modal vuốt lên (`pageSheet`) như ở `assign.tsx` để tối ưu trải nghiệm một tay trên di động.
