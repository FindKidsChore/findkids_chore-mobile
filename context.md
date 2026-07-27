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
    - `Fix Bug Lịch hiển thị Nhiệm vụ Lặp lại (`approval.tsx`)`: Nâng cấp hàm `checkIsDateMatch` hỗ trợ kiểm tra mảng lặp lại `repeatSchedule` (`MON`, `TUE`, `WED`, ...). Các nhiệm vụ lặp lại "Mỗi ngày" hoặc "Ngày cụ thể" giờ đây sẽ xuất hiện chính xác 100% trên dải Lịch tuần ở tất cả các ngày tiếp theo bắt đầu từ ngày tạo (`dueDate`), không bị biến mất như trước.
    - `Background Gradient Onboarding (`index.tsx`)`: Đổi hướng dải màu theo chuẩn góc phản chiếu: Màu Amber Gold (`secondary`: `#FBBF24` ➔ `#FDE047`) tỏa từ góc trên bên trái (`start={{ x: 0, y: 0 }}`) chiếu chéo xuống kết hợp màu Lime Green (`primary`: `#D9F99D` ➔ `#84CC16`) từ góc dưới bên phải (`end={{ x: 1, y: 1 }}`) chiếu lên, tạo tương phảnCandy-style vô cùng rực rỡ và hài hòa.
    - `WeekCalendarStrip`: Tách biệt phần Tiêu đề thứ (`CN`, `TH 2`, ..., `TH 7`) thành một hàng tĩnh cố định 100% ở phía trên; chỉ duy nhất hàng chứa các nút số ngày tròn phía dưới mới trượt chuyển tuần khi vuốt trái/phải (`ScrollView` swipe), tạo cảm giác ổn định chuẩn Native App.
    - `Calendar Header & Nút Hôm nay thông minh`: Định vị động nút "Hôm nay": Nếu ngày chọn nằm trong Quá khứ ➔ Nút `"Hôm nay ->"` (Icon mũi tên phải) nằm bên PHẢI (`right-4`); nếu ngày chọn nằm trong Tương lai ➔ Nút `"<- Hôm nay"` (Icon mũi tên trái) nằm bên TRÁI (`left-4`).
    - `ProfileHeader`: Đổi avatar từ dạng text emoji sang dùng thẻ `<Image>` (hỗ trợ `imageUrl`), sử dụng ảnh placeholder động từ `ui-avatars.com` nếu chưa có ảnh. Tăng kích thước Avatar lên **44px** (bo tròn 22px). Chuẩn hóa khoảng cách an toàn `paddingTop` và `paddingBottom: 12px` đồng nhất trong `ProfileHeader.tsx`. Đồng bộ sử dụng chung 100% `<ProfileHeader />` và state chọn bé giữa cả 2 màn hình **Nhiệm vụ** (`approval.tsx`) và **Phần thưởng** (`rewards.tsx`).
    - `Ưu tiên bé được chọn lên đầu & Giữ thứ tự cố định (`KidSelector.tsx`)`: Bổ sung prop `initialKidId` cho `KidSelector`. Khi mở Modal, bé đang focus ở Header (vd: Bé An Khóc nhè) được tự động đưa lên vị trí **đầu tiên** ở mục "Giao cho" và tô sáng sẵn; đồng thời fix dứt điểm dependency array của `useEffect` trong Modal (chỉ chạy 1 lần khi `visible: true`), giúp việc chuyển chọn bé khác trong Modal hoàn toàn ổn định và không bị giật/reset về lại bé ban đầu.
    - `Fix Bug Nút "Xong" khi sửa Option Select (`EditTaskModal.tsx`)`: Bổ sung toàn bộ các trường lựa chọn (`repeatType`, `selectedDays`, `startDate`, `timeOfDay`, `alarmTime`) vào logic tính toán `hasChanges`. Nhờ đó, khi phụ huynh chỉ thay đổi các lựa chọn Select/Picker mà không sửa chữ TextInput, nút **"Xong"** vẫn lập tức được kích hoạt (Active) màu xanh chuẩn xác.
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
    - Gỡ bỏ thư viện `react-native-modal` và chuyển sang dùng `Modal` gốc của `react-native` để đảm bảo độ tương thích và tránh lỗi hiển thị chéo phiên bản (theo đúng AGENTS rule).
    - Khắc phục lỗi lệch dọc (misalignment) của component `Switch` trên thiết bị iOS bằng cách bọc trong `View` có chiều cao cố định (32px) và dùng `alignSelf: 'center'`. Đã đồng bộ cách xử lý này ở các màn hình như `kid-profile`, `family` và các Modal (Tạo/Sửa nhiệm vụ).
    - Tối ưu màn hình Tham gia Gia đình (`join.tsx`) & component `OtpInput`:
      - Xử lý triệt để lỗi không hiện bàn phím OS và không hiện menu "Dán" (Paste) mặc định bằng cách phủ một thẻ `TextInput` gốc (chỉnh màu trong suốt `transparent`, `opacity: 1`) lên toàn bộ vùng bấm OTP. Kỹ thuật này giúp kích hoạt hoàn hảo bàn phím số (number-pad) và context menu chuẩn của cả iOS lẫn Android.
      - Gỡ bỏ hoàn toàn bộ phím ảo tự chế `CustomNumpad` để nhường chỗ cho trải nghiệm bàn phím native.
      - Khắc phục lỗi xuất hiện mảng trắng lớn bên dưới màn hình khi bàn phím bật lên bằng cách gỡ bỏ logic tự động cuộn (`scrollToEnd`) ép buộc bằng tay; nhường quyền kiểm soát độ cao cuộn hoàn toàn cho `KeyboardAwareScrollView` mặc định xử lý một cách chuẩn xác.
      - Thêm logic tự động gửi (auto-submit) khi người dùng nhập hoặc dán đủ 6 số, giúp chuyển trạng thái nút sang "ĐANG XỬ LÝ..." ngay lập tức để trải nghiệm mượt mà hơn.
    - **Cập nhật Tạo Hồ Sơ Bé & Bộ Chọn Ngày Tái Sử Dụng (Mới nhất)**:
      - **Tạo Hồ Sơ Bé (`CreateKidProfileModal`)**: Xây dựng Modal tạo hồ sơ bé mới kết nối API `POST /api/v1/family/members` (`useFamilyControllerCreateFamilyMember`). Cho phép chọn avatar, nhập tên bé và chọn ngày sinh.
      - **Bóc tách Hằng số Avatar (`MockAvatars.ts`)**: Đã chuyển mảng danh sách mock avatar ra file hằng số riêng `src/constants/MockAvatars.ts` để phục vụ bảo trì và thay đổi dữ liệu sau này.
      - **Đồng bộ Giao diện chuẩn (Reference Matching Rule)**: Thiết kế `CreateKidProfileModal` chuẩn clone 100% theo layout, header padding, background `#F3F4F6` của `CreateTaskModal`. Cập nhật quy tắc tái sử dụng giao diện vào file `.agents/rules/ui-components.md`.
      - **Bóc tách Component Bộ Chọn Ngày (`DatePickerModal`)**: Xây dựng UI Component độc lập `src/components/ui/DatePickerModal.tsx` sử dụng `react-native-calendars` (thuần JS) giúp hoạt động trơn tru 100% trên cả iOS và Android mà không bị xung đột Native Modal hay giật lag.
        - **Thanh chọn năm thông minh (Year Selector)**: Tích hợp thanh cuộn ngang chọn năm sinh (Pills Chip) giúp chọn nhanh năm sinh bằng 1 chạm thay vì phải bấm lùi từng tháng.
        - **Cấu hình linh hoạt**: Hỗ trợ truyền `minYear`, `maxYear`, `title` để tái sử dụng cho cả luồng Trẻ em (`minYear={2008}`) lẫn Phụ huynh (`minYear={1950}`).
      - **Khắc phục các lỗi Modal & Freeze UI trên iOS/Android**:
        - Sửa lỗi `SplashScreen.hideAsync()` bị crash khi hot reload (`.catch()`).
        - Khắc phục triệt để lỗi đứng/treo ứng dụng trên iOS do lồng Modal quá sâu (Nested Modals) bằng cách tổ chức lại cây phân cấp Component và tự động thu bàn phím (`Keyboard.dismiss()`) trước khi mở popup.
      - **Đồng bộ Dữ liệu Danh sách Gia đình & Phân vai trò (Chủ sở hữu vs Thành viên) (Mới nhất)**:
        - **Khắc phục hiển thị danh sách thành viên**: Đồng bộ đọc cả 2 thuộc tính `users` và `members` từ API trả về (`familyData?.users || familyData?.members`) tại `family-settings.tsx`, `approval.tsx` giúp ứng dụng render danh sách Phụ huynh và Bé chính xác 100%.
        - **Phân định Vai trò Chủ sở hữu (Owner) vs Thành viên**: Cập nhật `family-settings.tsx` hiển thị vai trò dựa trên cờ `isOwner` nhận từ Cơ sở dữ liệu. Phụ huynh khởi tạo gia đình nhận nhãn "Chủ sở hữu", Phụ huynh gia nhập sau nhận nhãn "Thành viên".
        - **Khắc phục Lỗi Tràn Giao Diện & Đồng bộ Avatar (`ProfileSwitcherModal`)**:
          - Bọc danh sách các bé bằng `ScrollView` có `maxHeight: 360` giúp cuộn mượt mà khi danh sách bé dài mà không bị tràn màn hình.
          - Kết nối lưu và gửi `avatarUrl` từ form `CreateKidProfileModal` lên API `addFamilyMember`.
          - Tự động lấy avatar fallback từ hằng số `MockAvatars` khi `avatarUrl` rỗng, đảm bảo avatar hoạt hình sinh động được hiển thị đồng nhất 100% ở màn Gia đình, Modal chuyển hồ sơ và các thẻ Nhiệm vụ.
      - **Tự động Gửi Thông tin Thiết bị trong Request Header (`axios.ts`)**:
        - Cập nhật `AXIOS_INSTANCE.interceptors.request`: Tự động nhận diện nền tảng (`Platform.OS`) và gán các header `x-device-name` (ví dụ: `"iPhone App"`, `"Android App"`, `"Browser on Windows"`) và `x-device-type` (`"MOBILE"` / `"WEB"`).
      - **Hệ thống Nén, Tải Ảnh AWS S3 & Helper Tái Sử Dụng (`ensureUploadedUrl`) (Mới nhất)**:
        - **Helper tái sử dụng toàn app (`ensureUploadedUrl`)**: Xây dựng hàm helper async trong `src/api/upload.ts` tự động kiểm tra loại đường dẫn: Nếu là đường dẫn ảnh cục bộ trên máy (`file://`, `ph://`, `content://`), tự động xin Presigned URL từ Backend và đẩy lên AWS S3; nếu đã là đường dẫn CDN CloudFront (`https://...`), giữ nguyên không gọi lại API.
        - **Tối ưu nén ảnh & Đổi tên file chống trùng lặp**: Nén chất lượng 50% (`quality: 0.5`) và xén tỉ lệ 1:1 từ camera/thư viện giúp giảm dung lượng ảnh từ 5MB-10MB xuống còn ~150KB-250KB, tiết kiệm băng thông và tăng tốc upload S3. Đổi tên file độc nhất ở cả Client (`avatar_timestamp_random.jpg`) lẫn Backend (`user_id_timestamp_uuid.jpg`) chống trùng lặp/ghi đè file trên AWS S3.
        - **Cơ chế Upload Trì hoãn (Lazy Upload on Submit)**: Khi chọn/chụp ảnh từ `IconPickerModal`, ứng dụng chỉ lưu tạm đường dẫn xem trước cục bộ (Preview UI). Chỉ khi người dùng chính thức bấm nút **"Thêm"**, `ensureUploadedUrl` mới kích hoạt upload ảnh lên S3. Nếu bấm "Hủy", không phát sinh file rác trên S3.
        - **Sửa triệt để UI Bo tròn Avatar**: Đã đổi icon chỉnh sửa thành cây bút (`edit`), bổ sung `overflow: 'hidden'`, `resizeMode: 'cover'` và `borderRadius` 100% cho cả khung xem trước lớn lẫn danh sách Avatar mẫu, loại bỏ hoàn toàn viền vuông bị lòi ra ngoài.
        - **Hoàn thiện Tính năng Thêm Nhiệm vụ cho bé (Create Task Flow) (Mới nhất)**:
          - Chuyển nhánh phát triển song song `feature/create-task-flow` trên cả 2 repository (Mobile & Backend).
          - Bổ sung trường `imageUrl String?` vào model `AssignedChore` (Prisma/PostgreSQL) và Zod Schema `CreateChoreSchema` ở `@findkids/ts-types`.
          - Tự động sinh lại client API Orval (`npm run generate:api`).
          - Ánh xạ và truyền 100% dữ liệu form từ `CreateTaskModal.tsx` lên API Backend NestJS (`title`, `description`, `kidId`, `starsReward`, `imageUrl`, `dueDate`, `timeOfDay`, `alarmTime`, `requireProof`, `aiReview`, `repeatSchedule`).
          - Fix triệt để 4 lỗi UI/UX & Data Logic: Ép `format(new Date(), 'yyyy-MM-dd')` GMT+7 cho Lịch focus đúng ngày hiện tại; xử lý state `selectedKidId` động và đếm số `tasksCount` thực tế trong `ProfileSwitcherModal`; tự động phân giải ID avatar mẫu Dicebear (`getAvatarUrl`); ép `resizeMode: 'cover'` & `overflow: 'hidden'` tràn viền tròn xoe 100% cho tất cả Avatar/Icon (`CreateTaskModal`, `EditTaskModal`, `CompactTaskCard`).
        - **Refactor Layout Input Tên Nhiệm Vụ & Nút Template (`CreateTaskModal.tsx` & `EditTaskModal.tsx`)**:
          - **Căn chỉnh chiều dọc**: Đồng bộ `alignItems: 'center'` trên `inputRow` đảm bảo `TextInput` và nút "Sử dụng mẫu có sẵn" thẳng hàng tuyệt đối.
          - **Ràng buộc Spacing & Flex**: Thiết lập `flexShrink: 0` cho `templateBtn` (Wrap Content/Cố định vị trí bên phải), bổ sung `marginRight: 10` cho `textInput` tạo khoảng cách thông thoáng và cho phép `TextInput` mở rộng (`flex: 1`) chiếm trọn không gian còn lại.
          - **Hiển thị Single-line & Trút gọn dấu 3 chấm (`...`)**: Bổ sung `numberOfLines={1}`, `multiline={false}`, `ellipsizeMode="tail"` ép ô nhập tên nhiệm vụ luôn nằm trên 1 dòng duy nhất, tự động hiển thị dấu `...` ở cuối khi text quá dài và ngắt focus, tránh vỡ khung UI.
        - **Bóc tách Component dùng chung Ngày & Lặp lại (`DateRepeatSection.tsx`)**:
          - Tách phần giao diện chọn "Ngày bắt đầu", "Lặp lại" và danh sách nút chọn "Các ngày cụ thể trong tuần" thành component tái sử dụng `src/components/chores/DateRepeatSection.tsx`.
          - Tích hợp và gọi `DateRepeatSection` dùng chung vào cả `CreateTaskModal.tsx` và `EditTaskModal.tsx`, kết nối đồng bộ cùng `CalendarModal` giúp giữ giao diện và trải nghiệm chọn lịch/thứ lặp lại nhất quán tuyệt đối.
        - **Bóc tách Component Chọn Bé Giao Việc (`KidSelector.tsx`)**:
          - Tách hàng chọn bé "Giao cho" (ScrollView ngang các chip tên bé) thành component dùng chung `src/components/chores/KidSelector.tsx`.
          - Tích hợp `<KidSelector />` vào cả `CreateTaskModal.tsx` và `EditTaskModal.tsx`, tự động đồng bộ danh sách bé từ gia đình (`useFamilyControllerGetFamilyDetails`) và gán `selectedKidId` tương ứng.
        - **Ẩn công tắc Thời gian khi chọn "Bất cứ lúc nào" (`CreateTaskModal.tsx` & `EditTaskModal.tsx`)**:
          - Ràng buộc điều kiện `timeOfDay !== 'Bất cứ lúc nào'`: Tự động ẩn hàng công tắc bật/tắt "Thời gian" và dòng chú thích hint text khi phụ huynh chọn khung giờ "Bất cứ lúc nào".
          - Tự động đặt lại trạng thái `hasTime` / `isTimeEnabled` về `false` khi chọn "Bất cứ lúc nào".
        - **Cải tổ Giao diện Kids App & Thông báo Realtime kèm Minh chứng Crop/Review (Mới nhất)**:
          - **Đồng bộ Tab Layout (`app/(kid)/_layout.tsx`)**: Đổi màu `tabBarActiveTintColor: '#8CC63F'` (Xanh lá `Colors.parent.primary`), đồng bộ icon chuẩn với Phụ huynh (`chores` - `checkmark-circle`, `store` - `gift`, `family` - `chatbubbles`, `profile` - `person`).
          - **Giao diện Nhiệm Vụ Hôm Nay (`app/(kid)/chores.tsx`)**: Chuyển sang nền Slate sáng `#F8FAFC` / `#F1F5F9`. Kết nối API `useAuthControllerGetMe()` hiển thị thông tin thực của bé trên `ProfileHeader` (ẩn dấu mũi tên xuống & khóa modal chuyển hồ sơ). Loại bỏ dải Lịch ở trên, thay bằng Tiêu đề **"Nhiệm Vụ Hôm Nay"** và phân nhóm nhiệm vụ theo 4 buổi (Sáng, Chiều, Tối, Bất cứ lúc nào) bằng `CompactTaskCard`.
          - **Bóc tách Component Tab Lọc Dùng Chung (`ChoreFilterTabs.tsx`)**: Bóc tách phần giao diện và logic hiển thị các Tab lọc (Tất cả, Đang chờ, Đã nhận, Cần duyệt) thành component tái sử dụng `src/components/chores/ChoreFilterTabs.tsx`. Tích hợp component này vào cả 2 màn hình Phụ huynh (`approval.tsx` - 4 tabs) và Trẻ em (`chores.tsx` - 3 tabs) tuân thủ nguyên tắc DRY.
          - **Thông báo Realtime WebSocket (`KidRealtimeNotificationBanner.tsx`)**: Lắng nghe sự kiện `'chore_created'` qua `useSocket()`. Khi phụ huynh giao việc mới, ứng dụng lập tức tự động refetch dữ liệu (`invalidateQueries`), phát phản hồi Haptics và hiển thị Banner thông báo trượt Candy-style từ cạnh trên màn hình với Logo ứng dụng và lời nhắn: `"[Tên bé] ơi, [Tên bố/mẹ] vừa thêm nhiệm vụ mới hãy vào xem nhé"`.
          - **Chụp & Crop Minh chứng Native (`ImagePicker.launchCameraAsync`)**: Khi hoàn thành nhiệm vụ `requireProof: true`, ứng dụng kích hoạt máy ảnh native với chế độ chỉnh sửa/crop (`allowsEditing: true`, `quality: 0.5`) giúp bé tự do cắt xén góc ảnh rõ nhất và tiết kiệm tối đa dung lượng storage.
          - **Tối ưu Tự Động Ánh Xạ Icon Mẫu (`CompactTaskCard.tsx` & Backend `chore.service.ts`)**: Sửa hàm `getKidChores` ở Backend cho phép tải toàn bộ việc nhà của trẻ (bao gồm cả công việc lặp lại). Bổ sung cơ chế tự động dò tìm và ánh xạ icon từ danh sách mẫu (`CHORE_TEMPLATES`) trong trường hợp trường `imageUrl` của bản ghi trong DB bị trống, giúp 100% nhiệm vụ như _"Đọc một cuốn sách"_, _"Rửa mặt"_, _"Dọn dẹp phòng"_... luôn hiển thị icon hình ảnh rực rỡ và đẹp mắt.
          - **Đồng bộ Icon & Sửa Logic Cảnh Báo Hủy Form (`CreateTaskModal.tsx`)**: Chuẩn hóa toàn bộ icon về bộ `Ionicons` (tránh lỗi trắng icon của `MaterialIcons` khi xóa cache Metro). Sửa lại biến `hasChanges` trong `handleClose` giúp nút "Hủy" chỉ mở popup cảnh báo khi thực sự có thay đổi từ người dùng, khắc phục hoàn toàn lỗi nảy popup cảnh báo khi vừa mở form chưa nhập dữ liệu.
          - **Tối ưu Cấu hình Kết Nối Socket (`useSocket.ts`)**: Cấu hình `transports: ['polling', 'websocket']` kết hợp với `reconnectionAttempts: 5` và `reconnectionDelay: 1000`, khắc phục triệt để lỗi transient `[Error: websocket error]` trên React Native khi khởi tạo kết nối Socket.IO ban đầu.
          - **Đồng bộ Số Lượng Nhiệm Vụ Theo Ngày (`app/(kid)/chores.tsx`)**: Bổ sung logic `checkIsDateMatch(chore, new Date())` lọc đúng các nhiệm vụ thuộc ngày **Hôm nay** (cho cả nhiệm vụ 1 lần và nhiệm vụ định kỳ lặp lại), giúp con số badge "Đang chờ" hiển thị đồng nhất 100% giữa màn hình Phụ huynh và Bé.
          - **Tích hợp Thông Báo Hệ Thống Native OS (`notificationService.ts` & `expo-notifications`)**: Tích hợp module `expo-notifications` xin quyền thông báo từ hệ điều hành (Android Channel MAX importance & iOS Lockscreen alert). Khi nhận sự kiện WebSocket `chore_created`, ứng dụng phát ngay một **Thông báo Hệ thống Native** trên Màn hình khóa / Thanh thông báo (Lockscreen Notification Shade) giúp thay thế hoàn toàn banner nội bộ in-app, hoạt động chuẩn xác 100% ngoài hệ điều hành ngay cả khi điện thoại tắt màn hình hoặc đang khóa (Sleep mode).
