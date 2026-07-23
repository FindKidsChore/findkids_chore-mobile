# FindKids Chore - Mobile App Context

Đây là file ngữ cảnh (context) dành cho dự án Mobile App của hệ sinh thái FindKids Chore.

## 1. Tổng quan Dự án (Project Overview)
- Ứng dụng quản lý việc nhà và trả thưởng thông minh dành cho gia đình.
- Hỗ trợ 2 luồng người dùng chính: Phụ huynh (Parent) và Trẻ em (Kid).

## 2. Công nghệ cốt lõi (Tech Stack)
- **Framework**: Expo / React Native
- **Ngôn ngữ**: TypeScript
- **Điều hướng (Routing)**: Expo Router (File-based Routing, thư mục `app/`)
- **Quản lý trạng thái (State Management)**: Zustand (cho Client State như `useAuthStore`)
- **Tương tác API & Caching**: TanStack React Query + Orval (tự động tạo hooks từ OpenAPI)
- **UI / Styling**: NativeWind (Tailwind CSS cho React Native) + StyleSheet truyền thống
- **Icon / Font**: `@expo/vector-icons`, tuỳ chỉnh phông chữ Fredoka / Typography.

## 3. Cấu trúc thư mục (Directory Structure)
- `app/`: Định nghĩa các màn hình (screens) và luồng điều hướng (routing).
  - `(auth)/`: Luồng đăng nhập, đăng ký, tham gia gia đình.
  - `(parent)/`: Giao diện dành cho Phụ huynh (Duyệt việc, Giao việc, Gia đình, Cài đặt).
  - `(kid)/`: Giao diện dành cho Trẻ em (Xem việc, Nộp minh chứng).
- `src/`: Mã nguồn tái sử dụng.
  - `api/`: Hooks và types được gen ra bởi Orval từ Swagger/OpenAPI.
  - `components/`: Các UI components tái sử dụng (ví dụ: `TaskCard`, `ProfileHeader`, `WeekCalendarStrip`, `ParentScreen`).
  - `constants/`: Các hằng số về Màu sắc (Colors), Phông chữ (Typography).
  - `hooks/`: Custom hooks (auth, v.v.).
  - `store/`: Quản lý state toàn cục (Zustand).

## 4. Tình trạng hiện tại & Các tính năng đã triển khai (Current State)
- **Giao diện Phụ huynh**:
  - `approval.tsx`: Màn hình duyệt việc đã được thiết kế lại UI hoàn chỉnh. Bao gồm:
    - Thanh điều hướng Tab ngang (Tất cả, Đang chờ, Đã nhận, Cần duyệt) hiển thị theo trạng thái.
    - Danh sách nhiệm vụ tự động nhóm theo thời gian (Buổi Sáng, Buổi Chiều, Buổi Tối, Bất cứ lúc nào) với icon tương ứng.
    - Tính năng "Duyệt nhanh" khi bấm vào nút viền đứt nét ở bên trái nhiệm vụ.
  - Tích hợp Modal chuyển đổi hồ sơ bé (`ProfileSwitcherModal`) từ dạng Bottom Sheet mượt mà khi nhấn vào Profile Góc trái.
  - `assign.tsx`: Màn hình giao việc.
  - `family.tsx` (Tab Gia đình): Hiện tại được giữ lại để định hướng phát triển thành giao diện **Chat Gia đình (Family Chat)**.
  - `settings.tsx`: Màn hình cài đặt chung. Đã tích hợp luồng chuyển hướng (Stack) cho mục "Gia đình".
  - `family-settings.tsx`: Màn hình "Cài đặt Gia đình" (truy cập từ Cài đặt). Được thiết kế riêng dạng Stack Screen trượt ngang, giao diện chuẩn iOS Settings với hai phân nhóm: NGƯỜI LỚN (Chủ sở hữu) và EM BÉ (danh sách các bé).
  - Đã xử lý SafeArea (khu vực tai thỏ) cho Header để giao diện không bị lẹm vào status bar của thiết bị Android/iOS.
- **Giao diện Trẻ em**:
  - `chores.tsx`: Màn hình xem nhiệm vụ, giao diện thay đổi theo thời gian thực (Sáng/Chiều/Tối). Chức năng chụp ảnh nộp minh chứng (proof image) và tạo animation khi hoàn thành (LottieView).
- **Thành phần UI**:
  - `CompactTaskCard`: Thẻ UI nhiệm vụ dạng rút gọn sạch sẽ, hỗ trợ cảnh báo quá hạn.
  - `CreateTaskModal`: Modal "Nhiệm vụ mới" được nâng cấp toàn diện:
    - Đồng bộ thời gian thông minh: tự động gán giờ khi bật công tắc "Thời gian", tự động snap (kéo về) ranh giới thời gian hợp lệ nếu chọn sai giờ trong một buổi, ép hiển thị 24 giờ trên DateTimePicker native.
    - Tích hợp tính năng "Sử dụng mẫu có sẵn" (`TemplatePickerModal` dạng Bottom Sheet với 25 mẫu mặc định) tự động điền dữ liệu (Tên, Số sao, Icon).
    - Cập nhật tùy chọn lặp lại "Vào Những Ngày Cụ Thể" (chọn từng ngày trong tuần bằng giao diện trực quan).
    - Thêm hộp thoại xác nhận thông minh khi hủy tạo nhiệm vụ (dùng `ActionSheetIOS` trên iOS và `Alert` trên Android).
    - Thêm hiệu ứng xúc giác (Haptics) và tinh chỉnh độ phản hồi (`activeOpacity`) cho các nút tương tác.
    - Thêm tùy chọn "Sử dụng AI để kiểm tra" (gắn với cờ `aiReview` trên backend), chỉ hiển thị khi bật "Ảnh xác minh".
    - Ứng dụng đồng nhất font chữ Roboto thay cho Fredoka ở toàn bộ modal.
  - Cập nhật thêm bộ font chữ Roboto và tinh chỉnh typography.
  - Đã khắc phục các lỗi về style bị trùng lặp.
  - Khắc phục lỗi TypeScript với API (bổ sung type xử lý `dueDate` cho `ChoreDto`).
  - Căn chỉnh khoảng cách tối ưu giữa tiêu đề lịch và các phần tử UI khác.
  - **Cập nhật UI tinh chỉnh (Gần đây nhất)**:
    - `WeekCalendarStrip`: Giảm kích thước chữ hiển thị thứ trong tuần (từ 14px xuống 12px) và giảm độ đậm (từ `font-bold` xuống `font-semibold`) giúp thanh lịch hơn.
    - `ProfileHeader`: Đổi avatar từ dạng text emoji sang dùng thẻ `<Image>` (hỗ trợ `imageUrl`), sử dụng ảnh placeholder động từ `ui-avatars.com` nếu chưa có ảnh, giao diện gọn gàng hơn (bỏ viền bọc nút).
    - `ProfileSwitcherModal` (Hồ sơ các bé): Đồng bộ sử dụng thẻ `<Image>` cho avatar của các bé tương tự như Header.
    - `CompactTaskCard`: Đổi hình nền của icon nhiệm vụ thành dạng tròn (circle) màu trắng với viền xám nhạt. Đồng bộ màu sao và vòng tròn check theo `Colors.parent` (secondary/primary) thay vì `Colors.task`, đồng thời tinh chỉnh giảm độ đậm (fontWeight: '400') của tiêu đề nhiệm vụ để giao diện trông thanh thoát hơn.
    - `Hiệu ứng (Animations)`: Gỡ bỏ hiệu ứng sao bay và nổ hạt (SparkleEffect) do thiếu ổn định, đưa về luồng hoạt động đơn giản (cộng sao trực tiếp lên header kèm nháy scale nhẹ) để đảm bảo độ mượt mà tuyệt đối.
    - Khắc phục lỗi TypeScript (`points` vs `stars`) tại màn hình `rewards.tsx`.
    - Đồng bộ logic hiển thị dữ liệu giả (`mockChildren`) ở Modal danh sách bé giữa màn hình Nhiệm vụ và Phần thưởng khi dữ liệu API rỗng, tránh hiện tượng màn hình hiển thị bất nhất.
    - Chuẩn hoá toàn bộ lề (padding ngang) của luồng Phụ huynh từ 24px xuống 16px (thông qua `ParentScreen`, `ProfileHeader`, `-mx-4`) để giao diện Header không bị thục quá sâu và thẳng hàng hoàn hảo với các Tabs/Lịch.
    - `rewards.tsx` & `CreateRewardModal`: Xây dựng giao diện danh sách phần thưởng, màn hình trống (Empty State) và Modal tạo phần thưởng mới. Tách danh sách mẫu (24 mẫu) sang file `src/constants/RewardTemplate.tsx` giúp code gọn gàng. Đồng bộ thiết kế chữ đậm (`fontWeight: 'bold'`) cho tiêu đề, nút "Thêm phần thưởng tùy chỉnh" và tên phần thưởng để đồng nhất với form Nhiệm vụ. Sửa lỗi đường dẫn icon 404 (ví dụ đổi `slide.png` sang `playground.png`).
    - Gỡ bỏ hoàn toàn tính năng vuốt (swipe-to-delete) sử dụng `react-native-gesture-handler` và `react-native-reanimated` tại `CompactTaskCard` để khắc phục triệt để lỗi crash ứng dụng, đưa giao diện thẻ về trạng thái hiển thị nguyên bản, tối giản và ổn định nhất.
    - Xây dựng `EditTaskModal` cho phép bấm vào các nhiệm vụ đang chờ (PENDING) để chỉnh sửa và xóa trực tiếp thay vì vuốt.
    - Tối ưu `EditTaskModal`: Nút "Xong" tự động đổi màu Cam khi có dữ liệu thay đổi, bật cảnh báo xác nhận khi bấm "Hủy" nếu đang chỉnh sửa dở dang. Thay thế `ActionSheetIOS` bằng `Alert.alert` gốc để khắc phục lỗi mất nút Hủy trên thiết bị iOS.
    - Tối ưu `CreateTaskModal`: Áp dụng `Alert.alert` tương tự để đồng nhất giao diện iOS. Tự động dọn dẹp, làm trống (`resetForm`) toàn bộ dữ liệu form khi bấm "Hủy" hoặc tạo thành công, đảm bảo form luôn mới trong lần mở tiếp theo.
    - Phóng to các icon ở thanh điều hướng dưới cùng (Bottom Tabs) của cả Phụ huynh và Bé từ size 24 lên 28 để dễ nhìn hơn.
    - **Đồng bộ màu sắc toàn hệ thống**: Thống nhất mã màu `primary` (`#84CC16` - Xanh lá) và `secondary` (`#F59E0B` - Cam) cho luồng Phụ huynh (`Colors.parent`) áp dụng xuyên suốt ứng dụng (đặc biệt là tab Nhiệm vụ).
    - Đồng bộ màu icon Ngôi sao thưởng thành vàng ánh sao (`#FFC107`) qua biến `Colors.parent.warning` trên tất cả màn hình (ProfileHeader, Thẻ nhiệm vụ, ProfileSwitcherModal, v.v.).
    - Khắc phục triệt để lỗi cú pháp đóng tag JSX (`Animated.View`) gây lỗi compile trong `ProfileSwitcherModal`.
  - **YÊU CẦU BACKEND (Cần bổ sung)**:
    - Cần tạo API `PATCH /chores/{id}` (và hook `useChoreControllerUpdateChore`) để cho phép cập nhật các thông tin của một nhiệm vụ (như tên, ghi chú, số sao, lặp lại, giờ, ảnh xác minh) đang ở trạng thái PENDING.
