# Bối cảnh & UI/UX - Phân hệ Bé (Kid)

Tài liệu này ghi lại các quyết định thiết kế và tính năng cốt lõi cho phần giao diện của Bé (thư mục `(kid)`).

## Cấu trúc hiện tại

- **Điều hướng (Tabs):** Giữ nguyên 4 tabs cơ bản: Nhiệm vụ (`chores`), Cửa hàng/Phần thưởng (`store`), Gia đình (`family`), và Hồ sơ (`profile`).
- **Màn hình Nhiệm vụ của Bé (`chores.tsx`):**
  - **Dynamic Theme (Đổi màu theo thời gian thực):** Sử dụng hàm `new Date().getHours()` để tự động đổi màu sắc giao diện theo thời gian thiết bị (Local Time), tự động tương thích với mọi múi giờ trên thế giới.
    - Sáng (06:00 - 11:59): Gradient xanh trong trẻo, Đồ hoạ: ☀️ 😎.
    - Chiều (12:00 - 17:59): Gradient hoàng hôn cam vàng, Đồ hoạ: 🌇 ☁️.
    - Tối/Đêm (18:00 - 05:59): Gradient đêm tĩnh mịch (Tím thẫm), Đồ hoạ: 🌙 😴. Màu chữ được "đảo pha" thành trắng để dễ đọc.
  - **Placeholder Đồ hoạ:** Hiện tại đang sử dụng Emoji siêu lớn kết hợp `LinearGradient` làm placeholder. Sau này có thể thay thế bằng **Lottie Animations** (`lottie-react-native`) để mang lại trải nghiệm vector động bắt mắt.
  - **UI/UX Header:** Gồm Avatar Bé và Bộ đếm phần thưởng (⭐) bo tròn, kết hợp shadow nổi nhẹ tạo chiều sâu theo Material/HIG.
- **Tối ưu Đa nền tảng (Cross-platform):**
  - **Thanh Điều Hướng (Tab Bar):** Được tích hợp `useSafeAreaInsets()` ở cả thư mục `(kid)` và `(parent)` để tính toán động `paddingBottom` và `height`. Đảm bảo thanh Tab không bị cấn vào Home Indicator trên iOS đời mới nhưng vẫn gọn gàng trên Android.
  - **Trải nghiệm cho Bé:** Font chữ của các Tab (`tabBarLabelStyle`) được phóng to lên size `14`, in đậm (`Fredoka_600SemiBold`) để bé dễ đọc và thao tác hơn.
- **Quản lý Trạng thái (State Management):**
  - Tương tác với `useChoreStore` để lấy danh sách nhiệm vụ và phần thưởng.
  - Tương tác với `useFamilyStore` để hiển thị thành viên gia đình ở tab Family.
- **UI Components nổi bật:**
  - `CandyCard`: Khối Card được thiết kế siêu bo tròn, ngộ nghĩnh mang phong cách Gamification dành riêng cho Bé.

## Tình trạng (TODOs)

- Tích hợp Lottie animation cho trạng thái trống (Empty State) để tăng độ sống động.
- Liên kết API lấy danh sách nhiệm vụ thay cho trạng thái trống.
- Cập nhật giao diện màn hình Cửa Hàng, Gia Đình và Hồ Sơ của Bé.
