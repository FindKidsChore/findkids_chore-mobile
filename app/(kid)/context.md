# Bối cảnh & UI/UX - Phân hệ Bé (Kid)

Tài liệu này ghi lại các quyết định thiết kế và tính năng cốt lõi cho phần giao diện của Bé (thư mục `(kid)`).

## 1. Cấu trúc hiện tại

- **Điều hướng (Tabs):** Giữ nguyên 4 tabs cơ bản: Nhiệm vụ (`chores`), Cửa hàng/Phần thưởng (`store`), Gia đình (`family`), và Hồ sơ (`profile`).
- **Màn hình Nhiệm vụ của Bé (`chores.tsx`):**
  - **Dynamic Theme (Đổi màu theo thời gian thực):** Sử dụng hàm `new Date().getHours()` để tự động đổi màu sắc giao diện theo thời gian thiết bị (Local Time), tự động tương thích với mọi múi giờ trên thế giới.
    - Sáng (06:00 - 11:59): Gradient xanh trong trẻo, Đồ hoạ: ☀️ 😎.
    - Chiều (12:00 - 17:59): Gradient hoàng hôn cam vàng, Đồ hoạ: 🌇 ☁️.
    - Tối/Đêm (18:00 - 05:59): Gradient đêm tĩnh mịch (Tím thẫm), Đồ hoạ: 🌙 😴. Màu chữ được "đảo pha" thành trắng để dễ đọc.
  - **Placeholder Đồ hoạ:** Sử dụng **Lottie Animations** (`lottie-react-native`) để mang lại trải nghiệm vector động bắt mắt thay cho trạng thái trống.
  - **Quản lý công việc (Submit Chore):** Khi chạm vào một nhiệm vụ đang `pending`, một Modal hiện lên cho phép bé chụp ảnh thành quả bằng `expo-image-picker` và nộp lên Backend. Nếu gửi thành công sẽ có hiệu ứng Lottie chúc mừng.
  - **Nhắc nhở Nhiệm vụ khi đến giờ (Dual-Layer Alarm Reminders):**
    - **Tầng 1 (Client - Offline First):** Khi danh sách nhiệm vụ được tải hoặc cập nhật, ứng dụng tự động gọi `syncDailyChoreAlarms(chores)` trong `notificationService.ts` để hủy lịch báo cũ và hẹn giờ nội bộ (`Notifications.scheduleNotificationAsync`) cho tất cả các việc ở trạng thái `PENDING` có cài `alarmTime` (HH:mm) trong ngày. Bảo đảm đúng giờ điện thoại vẫn reo chuông ngay cả khi offline hoặc app ở chế độ nền.
    - **Tầng 2 (Server - Realtime Socket & Push):** Lắng nghe sự kiện socket `'chore_alarm'` để tự động làm mới danh sách và hiển thị thông báo ngay trên app nếu bé đang mở ứng dụng.
  - **UI/UX Header:** Gồm Avatar Bé và Bộ đếm phần thưởng (⭐) bo tròn, kết hợp shadow nổi nhẹ tạo chiều sâu theo Material/HIG. Đã tối ưu padding cho màn hình tai thỏ (SafeArea) và thu gọn khoảng cách với lịch tuần.
- **Tối ưu Đa nền tảng (Cross-platform):**
  - **Thanh Điều Hướng (Tab Bar):** Được tích hợp `useSafeAreaInsets()` ở cả thư mục `(kid)` và `(parent)` để tính toán động `paddingBottom` và `height`. Đảm bảo thanh Tab không bị cấn vào Home Indicator trên iOS đời mới nhưng vẫn gọn gàng trên Android.
  - **Trải nghiệm cho Bé:** Font chữ của các Tab (`tabBarLabelStyle`) được phóng to lên size `14`, in đậm (`Fredoka_600SemiBold`) để bé dễ đọc và thao tác hơn.
- **Quản lý Trạng thái (State Management):**
  - Tương tác với `useAuthStore` để lấy thông tin xác thực.
  - Fetch dữ liệu bằng Orval/React Query (`useChoreControllerGetKidChores`, `useChoreControllerSubmitChore`) thay vì Zustand cho phần Nhiệm vụ.
  - Tương tác với `useFamilyStore` để hiển thị thành viên gia đình ở tab Family.
- **UI Components nổi bật:**
  - `CandyCard`: Khối Card được thiết kế siêu bo tròn, ngộ nghĩnh mang phong cách Gamification dành riêng cho Bé.

## 2. Các Màn hình Chức năng

- **Cửa hàng Đổi thưởng (store.tsx):**
  - Xây dựng giao diện "Candy-style UI" cho phép trẻ em mua quà bằng số sao tích lũy.
  - Sử dụng Component `CandyCard` kết hợp với `BouncingButton` để hiển thị vật phẩm dạng Grid 2 cột.
  - Gọi API `useShopControllerGetShopItems` và `useShopControllerBuyItem` để xử lý giao dịch.
  - Tích hợp Modal Xác nhận (Alert) an toàn trước khi trừ sao.
- **Hồ sơ của Bé (profile.tsx):**
  - Hiển thị Avatar (với Component `AvatarBadge`), tiến trình cấp độ.
  - Hiển thị "Kho đồ của bạn" dạng Grid bằng cách fetch từ `useShopControllerGetInventory`.
  - Hỗ trợ Mặc/Tháo vật phẩm ảo bằng `useShopControllerEquipItem`.
- **Giao diện Gia đình (family.tsx):**
  - Tích hợp bản đồ `react-native-maps` với chủ đề ngộ nghĩnh (Candy-style Kid Map).
  - Xử lý chia sẻ vị trí trực tiếp (Live Location) thông qua Socket.io (`useLiveLocation`, `useSocket`).
  - Hiển thị vị trí các thành viên trên bản đồ và hiển thị danh sách thành viên dạng cuộn (Bottom Sheet) sử dụng `CandyCard`.
  - Tính năng bật/tắt chia sẻ vị trí dành cho bé.

## 3. Những lưu ý kỹ thuật (Gotchas)

- **Hệ thống Design & Styling (NativeWind v4):** Toàn bộ dự án đã được chuyển sang sử dụng NativeWind v4 (Tailwind CSS). Không còn sử dụng `StyleSheet` truyền thống. Các thuộc tính giao diện, layout (như `absoluteFill`), và màu sắc phải được khai báo qua class của Tailwind (ví dụ `className="absolute inset-0 bg-primary"`). Điều này giúp UI đồng bộ với Web và dễ bảo trì hơn.
- **Tích hợp API và TypeScript:** Phân hệ của Bé gọi rất nhiều API liên quan đến Nhiệm vụ và Cửa hàng. Các đối tượng trả về từ Orval (như `ChoreDtoKid`) có thể không xác định rõ kiểu (ví dụ `{ [key: string]: unknown }`). Phải hết sức cẩn thận ép kiểu (Type Assertion) khi render các prop tĩnh vào Component để tránh lỗi TypeScript `Type '{}' is not assignable to type...`.
- **Lỗi Cấu trúc Dữ liệu API (Data Path):** Khi truy cập vào các response data từ custom hook của Orval (ví dụ: `familyData`), cần kiểm tra kỹ API scheme hoặc file interface để đảm bảo đường dẫn đúng. Điển hình là lỗi truy cập `familyData?.data.members` thay vì `familyData?.members` khi sử dụng `FamilyDetailsResponseDto`.

## 4. Tình trạng (TODOs)

- Đã tích hợp API lấy danh sách nhiệm vụ và nộp ảnh báo cáo thành công.
- Đã cài đặt Lottie animation cho trạng thái trống và hoàn thành nhiệm vụ.
- Tối ưu trải nghiệm danh sách nhiệm vụ của Bé: Khi bé check hoặc hoàn thành/duyệt nhiệm vụ, công việc không bị lọc mất đi (`displayTasks = rawChores`) mà vẫn hiển thị với icon checked xanh (#8CC63F) cùng `opacity: 0.7`, giúp bé dễ dàng quan sát lại các việc đã làm trong ngày.
- Đã hoàn thiện logic lọc ngày & trạng thái lặp lại (`checkIsDateMatch` & `getEffectiveChore`): (1) Phân biệt rõ nhiệm vụ lặp lại (`Mỗi ngày` / `Ngày cụ thể`) kiểm tra theo ngày bắt đầu và lịch lặp (`repeatSchedule.includes`) với nhiệm vụ 1 lần (`isSameDay`); (2) Tự động đặt trạng thái hiệu lực về `PENDING` khi xem ở ngày khác với ngày tạo/hoàn thành, giúp bé luôn thấy nhiệm vụ lặp lại là công việc mới chưa làm khi bước sang ngày tiếp theo.
- Đã hoàn thiện Giao diện Gia Đình (Family tab) và cấu hình Socket.io nhận sự kiện real-time, Live Location.
- Tiếp theo: Xây dựng tính năng Nhắn tin (Chat) với gia đình hoặc tinh chỉnh trải nghiệm tổng thể.
