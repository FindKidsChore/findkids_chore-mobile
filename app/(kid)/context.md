# Bối cảnh & UI/UX - Phân hệ Bé (Kid)

Header chính dùng nhãn **Dành cho bé** với icon và nền xanh nhạt trên tên hồ sơ/tiêu đề. `SessionRoleBadge` lấy vai trò từ phiên đăng nhập; `KidProfileHeader` dùng nhãn qua `ProfileHeader`, còn tab Gia đình dùng cùng nhãn trong `ParentScreen`.

AI Vision v2: khả năng đánh giá do Core trả theo loại việc. Mỗi ảnh mới có một submissionId; thử lại do lỗi kỹ thuật giữ ảnh và ID. Modal xem ảnh hiển thị lượt đánh giá hiện tại 1/3–3/3 khi Core bật AI cho loại việc đó. Hai lượt chưa đạt đầu hiển thị lời khuyên và nút chụp lại; lượt ba chưa đạt hiển thị đã chuyển phụ huynh. Lỗi kỹ thuật/kết quả chưa chắc chắn không tiêu lượt và vẫn cho thử lại hoặc chủ động gửi phụ huynh. Chỉ hiển thị ăn mừng cho ảnh ở trạng thái APPROVED. Không tự tăng lượt hoặc cộng sao. Kiểm tra camera và giao nhận push trên hai thiết bị thật khi bật thử.

Tài liệu này ghi lại các quyết định thiết kế và tính năng cốt lõi cho phần giao diện của Bé (thư mục `(kid)`).

- Danh sách nhiệm vụ sắp xếp theo trạng thái, hạn hoàn thành và ID cố định. Không dùng số lượt AI hoặc thời điểm cập nhật để đổi vị trí thẻ. Các nhiệm vụ trùng tên/trùng hạn phải giữ vị trí sau khi chọn “Để sau” và tải lại, tránh mở nhầm nhiệm vụ khác rồi tưởng bộ đếm AI bị đặt lại. Số lượt còn lại luôn lấy từ `aiAttemptCount` của phản hồi backend cho đúng ID.
- Kết quả chuyển ảnh cho phụ huynh dùng `ParentReviewNoticeSheet`: hình phong thư, lời nhắn ngắn, trạng thái chờ duyệt và nút “Con biết rồi”. Giải thích chi tiết thu gọn trong “Xem thêm”; nút nghe theo cấu hình lồng tiếng của bé và dừng khi đóng modal. Đây là trạng thái đã gửi, không hiển thị ăn mừng hoặc hứa đã được cộng sao.

## Ảnh minh chứng từ thư viện

- Phụ huynh bật **Cho phép tải ảnh minh chứng** ngay dưới **Lồng tiếng** trong hồ sơ từng bé. Cấu hình `allowProofPhotoUpload` lưu trên backend, mặc định tắt; Mobile lấy lại qua API hồ sơ khi vào màn nhiệm vụ và quay lại ứng dụng.
- Khi bật, nhiệm vụ yêu cầu ảnh cho chọn **Chụp ngay** hoặc **Chọn từ thư viện**. Màn xem trước có nút **Đổi ảnh**; hủy chọn lại giữ ảnh cũ. Khi tắt, chỉ dùng camera như trước. Không thay đổi nhiệm vụ không yêu cầu ảnh.
- Ảnh thư viện được chuyển thành JPEG trước khi tải; ảnh lớn thu nhỏ cạnh dài tối đa 1600px. Mỗi ảnh mới đặt lại submission ID, lỗi kỹ thuật giữ nguyên ID để thử lại. AI/phụ huynh vẫn dùng luồng duyệt hiện có.
- Hợp đồng sinh từ `export-profile-settings-openapi.cjs`, client sinh bằng `npm run generate:api:profile-settings`; query key dùng cùng đường dẫn API hiện có.
- Cần kiểm tra development build Android/iOS: cấu hình riêng hai bé, mở lại app; toggle tắt/bật; camera/thư viện và quyền ảnh giới hạn/từ chối; chọn một ảnh JPEG/PNG/HEIC lớn, hủy chọn/đổi ảnh, Android Back; lỗi mạng/thử lại; AI yêu cầu ảnh mới và phụ huynh duyệt. Chưa xác nhận các ca này trên thiết bị thật.

Đã xóa màn/tab Hồ sơ của Bé cùng UI Kho đồ và level. Cụm avatar/tên trên header Nhiệm vụ và Cửa hàng mở bottom sheet tài khoản chỉ có avatar, tên và nút Đăng xuất màu đỏ. Nút này chuyển sang bước xác nhận Hủy/Đồng ý trong cùng sheet trước khi gọi API đăng xuất.

Giao diện, giọng đọc và thông báo của Bé dùng Tiếng Việt. Khi chuyển từ tài khoản Phụ huynh dùng English sang Bé trên cùng máy, app hiển thị Tiếng Việt ngay. Lựa chọn ngôn ngữ của Phụ huynh vẫn được dùng ở màn trước đăng nhập.

## Thú cưng

- Trước khi mở khóa (`LOCKED`, giai đoạn 0), màn chi tiết chỉ hiển thị ổ khóa, hướng dẫn đạt chuỗi 3 ngày và tiến độ; không chạy animation hoặc hiện nút ẩn/hiện thú cưng. Animation chỉ dùng giai đoạn đã mở do backend trả về, không thay giai đoạn 0 bằng giai đoạn 1. Chuỗi hiện tại có thể thấp hơn 3 sau khi đứt chuỗi, nhưng thú cưng đã mở vẫn được giữ theo kỷ lục.

Thú cưng có thể kéo thả trên ba tab. Chạm vào thú cưng hoặc mục **Thú cưng** ở tab **Nhiệm vụ** để mở màn chi tiết. Hoạt ảnh, số ngày chuỗi, biểu tượng cúp và thanh tiến độ như `3/30` nằm trong cùng khung. Màn chi tiết vẫn mở được khi hình thú cưng đang ẩn hoặc thú cưng chưa mở khóa.

- **Tên dùng chung trên các thiết bị.** **Đổi tên** gọi `PATCH /api/v1/pet-streak/name`. Tên lấy từ backend khi mở màn thú cưng và khi quay lại ứng dụng. Lưu tên trống sẽ dùng lại **Thú cưng**. Nếu hồ sơ chưa từng lưu tên trên backend, ô **Đổi tên** điền sẵn tên cũ của thiết bị nếu có, để bé có thể bấm **Lưu** và dùng tên đó trên các thiết bị khác.
- **Tùy chọn trên thiết bị.** **Ẩn thú cưng** và **Hiện thú cưng** chỉ áp dụng cho hình kéo thả trên các tab. Trạng thái ẩn và vị trí kéo thả được lưu theo hồ sơ Bé và riêng trên từng thiết bị bằng `pet-preferences.ts`.
- **Dữ liệu từ backend.** `GET /api/v1/pet-streak` trả về tên, chuỗi hiện tại, kỷ lục, giai đoạn, trạng thái và số lượt khôi phục còn lại. Nút **Đón về** gọi `POST /api/v1/pet-streak/restore`.

Quy tắc và ma trận kiểm thử nằm trong [kế hoạch streak thú cưng](../../docs/plans/be-bong-pet-streak.md).

## 1. Cấu trúc hiện tại

- **Điều hướng (Tabs):** Chỉ còn ba tab: Nhiệm vụ (`chores`), Cửa hàng/Phần thưởng (`store`), Gia đình (`family`). Route `profile` đã xóa hẳn.
- **Màn hình Nhiệm vụ của Bé (`chores.tsx`):**
  - **Dynamic Theme (Đổi màu theo thời gian thực):** Sử dụng hàm `new Date().getHours()` để tự động đổi màu sắc giao diện theo thời gian thiết bị (Local Time), tự động tương thích với mọi múi giờ trên thế giới.
    - Sáng (06:00 - 11:59): Gradient xanh trong trẻo, Đồ hoạ: ☀️ 😎.
    - Chiều (12:00 - 17:59): Gradient hoàng hôn cam vàng, Đồ hoạ: 🌇 ☁️.
    - Tối/Đêm (18:00 - 05:59): Gradient đêm tĩnh mịch (Tím thẫm), Đồ hoạ: 🌙 😴. Màu chữ được "đảo pha" thành trắng để dễ đọc.
  - **Placeholder Đồ hoạ:** Sử dụng **Lottie Animations** (`lottie-react-native`) để mang lại trải nghiệm vector động bắt mắt thay cho trạng thái trống.
  - **Quản lý công việc (Submit Chore):** Bé xác nhận “Yêu cầu minh chứng” trước khi mở camera sau để chụp hoặc chụp lại. Android dùng `ProofCameraModal` với `expo-camera` để chọn ống kính trực tiếp; ảnh được đưa thẳng sang màn xem lại. iOS chọn camera sau qua `expo-image-picker` và vẫn dùng bước cắt ảnh hệ thống. Nếu gửi thành công sẽ có hiệu ứng Lottie chúc mừng.
    - Kiểm tra trên development build và thiết bị thật: chụp lần đầu, đổi sang camera trước rồi mở lại để xác nhận camera sau được chọn, chụp lại hoặc hủy từ màn xem ảnh, và xử lý khi chưa cấp quyền camera.
  - **Nhắc nhở Nhiệm vụ khi đến giờ (Dual-Layer Alarm Reminders):**
    - **Tầng 1 (Client - Offline First):** Khi danh sách nhiệm vụ được tải hoặc cập nhật, ứng dụng tự động gọi `syncDailyChoreAlarms(chores)` trong `notificationService.ts` để hủy lịch báo cũ và hẹn giờ nội bộ (`Notifications.scheduleNotificationAsync`) cho tất cả các việc ở trạng thái `PENDING` có cài `alarmTime` (HH:mm) trong ngày. Bảo đảm đúng giờ điện thoại vẫn reo chuông ngay cả khi offline hoặc app ở chế độ nền.
    - **Push Notifications (Báo thức Tương lai & Báo trước):** Sử dụng `expo-notifications` kết hợp `syncDailyChoreAlarms` (tại Tầng 1: Client) để lập lịch báo thức.
  - Hệ thống hỗ trợ **Thông báo báo trước (Warning Notification)**. Mặc định sẽ báo trước 10 phút (có thể cấu hình động qua trường `reminderOffset` của DTO).
  - Hệ thống cũng báo chính xác vào giờ đặt alarm.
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
  - Xác nhận đổi thưởng dùng `ConfirmBottomSheet` chung với Parent; hai nút Hủy/Đồng ý nằm ngang, chỉ gọi API sau khi đồng ý. Modal thành công/lỗi vẫn hiển thị kết quả như trước.
  - Xây dựng giao diện "Candy-style UI" cho phép trẻ em mua quà bằng số sao tích lũy.
  - Sử dụng Component `RewardCard` (thiết kế theo dạng List dọc) để hiển thị vật phẩm, tối ưu không gian hiển thị tên quà và số sao với nút Đổi thưởng nhỏ gọn màu cam. Hỗ trợ hiển thị icon Loa phát âm bằng `isVoiceOver` của bé.
  - Gọi API `useShopControllerGetShopItems` (truyền tham số `{ kidId: userId }`) và `useShopControllerBuyItem` để lấy đúng phần thưởng được giao cho bé và xử lý giao dịch.
  - Tích hợp các Modal trạng thái giao dịch (`RewardSuccessModal`, `RewardErrorModal`) bo tròn, hiển thị thông điệp khích lệ thay vì Alert cục mịch của hệ thống.
  - Bổ sung chức năng chi tiết phần thưởng (`KidRewardDetailModal`) với hiệu ứng Lottie khi bé chạm vào thẻ.
  - **Real-time Socket:** Cắm các sự kiện (`reward_created`, `reward_redeemed`...) để tự động làm mới danh sách khi Phụ huynh thực hiện thao tác thêm/sửa/xoá/trao phần thưởng, giúp trải nghiệm liền mạch không độ trễ.
- **Giao diện Gia đình (family.tsx):**
  - Tạm ẩn toàn bộ khối **Tổ Ấm Yêu Thương**, gồm phần xem trước và nút gọi nhóm. Tiêu đề **Người thân** cũng được ẩn.
  - Danh sách thành viên có khoảng đệm 16 ở phía trên và hai bên. Mỗi thành viên vẫn có nút gọi riêng và thông tin tin nhắn gần nhất. Nếu bé là người gửi, tin nhắn cuối có tiền tố "Bạn: " dựa trên `lastMessageSenderId`.
  - Sử dụng chung component `FamilyChatList` với phân hệ phụ huynh để đảm bảo tính đồng bộ về mặt UI/UX.

## 3. Những lưu ý kỹ thuật (Gotchas)

- **Hệ thống Design & Styling (NativeWind v4):** Toàn bộ dự án đã được chuyển sang sử dụng NativeWind v4 (Tailwind CSS). Không còn sử dụng `StyleSheet` truyền thống. Các thuộc tính giao diện, layout (như `absoluteFill`), và màu sắc phải được khai báo qua class của Tailwind (ví dụ `className="absolute inset-0 bg-primary"`). Điều này giúp UI đồng bộ với Web và dễ bảo trì hơn.
- **Tích hợp API và TypeScript:** Phân hệ của Bé gọi rất nhiều API liên quan đến Nhiệm vụ và Cửa hàng. Các đối tượng trả về từ Orval (như `ChoreDtoKid`) có thể không xác định rõ kiểu (ví dụ `{ [key: string]: unknown }`). Phải hết sức cẩn thận ép kiểu (Type Assertion) khi render các prop tĩnh vào Component để tránh lỗi TypeScript `Type '{}' is not assignable to type...`.
- **Lỗi Cấu trúc Dữ liệu API (Data Path):** Khi truy cập vào các response data từ custom hook của Orval (ví dụ: `familyData`), cần kiểm tra kỹ API scheme hoặc file interface để đảm bảo đường dẫn đúng. Điển hình là lỗi truy cập `familyData?.data.members` thay vì `familyData?.members` khi sử dụng `FamilyDetailsResponseDto`.
- **Khoảng cách phía trên header hồ sơ.** Cụm avatar, tên và số sao ở tab **Nhiệm vụ** và **Cửa hàng** dùng `KidProfileHeader` bọc `ProfileHeader` chung với Phụ huynh. `ProfileHeader` tính khoảng đệm trên bằng `safeTop + 28` dp trên Android và `safeTop + 12` dp trên iOS. Khi vùng an toàn phía trên bằng 0 trên Android, component dùng `StatusBar.currentHeight` hoặc 24 dp. Hai màn của Bé dùng trực tiếp khoảng đệm trên từ component chung và đặt khoảng đệm dưới là 8 dp.

- **Hiệu ứng Cộng Sao & Thông Báo (Real-time Sync):** Khi nhận sự kiện socket báo nhiệm vụ được duyệt (`handleChoreReviewed`), bắt buộc phải sử dụng hàm bất đồng bộ (`async/await`) để gọi `await refetchMe()` (cập nhật số lượng sao mới nhất từ Server) TRƯỚC KHI hiển thị push notification hoặc In-app banner. Việc này đảm bảo tính Data Consistency: giao diện (số sao) cập nhật liền mạch ngay trước khi thông báo "Được duyệt" nổ ra, tránh việc bé thấy thông báo nhưng số sao chưa nhảy.

## 4. Tình trạng (TODOs)

- Phạm vi AI hai tầng thử nghiệm với YOLOv8n + Gemini: `MAKE_BED`, `CLEAN_DESK`, `WASH_DISHES`. Bốn mẫu `CLEAN_ROOM`, `FEED_PET`, `FOLD_CLOTHES`, `TAKE_OUT_TRASH` vẫn giữ nhưng phụ huynh duyệt. Backend trả `aiAssessmentAvailable=false` cho bốn mã này, kể cả việc AI đã tạo trước đó; không xóa lịch sử.

- Đã tích hợp API lấy danh sách nhiệm vụ và nộp ảnh báo cáo thành công.
- Khi bé nộp ảnh cho nhiệm vụ có AI, Backend có thể tự duyệt nếu mô hình xác nhận đủ tin cậy; nếu không, nhiệm vụ ở `WAITING_APPROVAL` để phụ huynh xét. `chores.tsx` chuyển `reviewSource` tới `CompactTaskCard`, chỉ hiện “AI đã duyệt” khi trạng thái thật là `APPROVED` và nguồn duyệt là `AI`. Màn bé không tự quyết định kết quả AI hoặc cộng sao.
- Với nhiệm vụ yêu cầu ảnh và bật AI, nút nộp minh chứng hiển thị “Đánh giá”. Sau khi API trả `WAITING_APPROVAL`, màn Bé mở bottom sheet một nút “Đóng” màu xanh để báo ảnh đã chuyển cho phụ huynh; chỉ dùng kết quả API, không tự suy đoán chất lượng ảnh.
- Khi API trả `APPROVED` sau khi AI duyệt, màn Bé cập nhật cache nhiệm vụ ngay để thẻ chuyển sang trạng thái “Hoàn thành” cùng nhãn “AI đã duyệt”, rồi tải lại dữ liệu từ server. Không tự gán `APPROVED` nếu API chưa xác nhận.
- Khi hồ sơ bé bật **Lồng tiếng**, hộp thoại hướng dẫn chụp lại có nút loa giống thẻ nhiệm vụ để đọc lời khuyên AI và số lượt thử còn lại. Đóng hộp thoại sẽ dừng đoạn đang đọc.
- Đã cài đặt Lottie animation cho trạng thái trống và hoàn thành nhiệm vụ.
- Tối ưu trải nghiệm danh sách nhiệm vụ của Bé (Phân tách Trạng thái Trực quan): Các việc đã làm xong không bị ẩn đi mà vẫn giữ lại trong danh sách để bé theo dõi tiến độ. UI được tối ưu rõ ràng:
  - Khi nhiệm vụ ở trạng thái **chờ duyệt** (`SUBMITTED`/`WAITING_APPROVAL`): Nền thẻ và nút check chuyển sang màu Vàng/Cam (Secondary - `rgba(245, 158, 11, 0.15)`) kèm `opacity: 0.8`.
  - Khi nhiệm vụ đã **được duyệt** (`APPROVED`/`COMPLETED`): Nền thẻ và nút check chuyển thành màu Xanh lá (Primary - `rgba(132, 204, 22, 0.25)`) với `opacity: 1` (sáng rực rỡ, không bị mờ), giúp bé thấy rõ phần thưởng đã chắc chắn thuộc về mình.
- Đã hoàn thiện Mô hình Chuẩn Template & Instance cho Nhiệm vụ Lặp lại (`checkIsDateMatch` & `rawChores`): (1) Khi bé xem danh sách nhiệm vụ trong ngày, hệ thống ưu tiên hiển thị các bản ghi Instance thực tế từ DB (phản ánh đúng trạng thái `APPROVED`, `SUBMITTED`, `PENDING` của ngày hôm nay); (2) Tự động ẩn bản ghi Template trùng lặp khi đã có Instance thực tế của ngày hôm đó.
- **Tính năng Lồng tiếng & Tùy chỉnh Thẻ Nhiệm vụ (`CompactTaskCard`)**:
  - **Nút Check Camera:** Hiển thị icon camera nhỏ ở giữa nút tròn nét đứt nếu nhiệm vụ yêu cầu nộp ảnh minh chứng (`requireProof: true`).
  - **Phát âm ThanhGiọng Đọc Native (`expo-speech`):** Khi tính năng "Lồng tiếng" (`isVoiceOver`) được phụ huynh kích hoạt cho bé, thẻ nhiệm vụ sẽ hiển thị một nút bấm hình Loa màu Cam bên phải ngoài cùng. Khi bé bấm vào sẽ rung nhẹ Haptics và phát ra giọng đọc tiếng Việt tên nhiệm vụ.
- Đã hoàn thiện Giao diện Gia Đình (Family tab) và cấu hình Socket.io nhận sự kiện real-time, Live Location.
- **Tính năng Trò Chuyện Gia Đình (Family Chat):**
  - Đã xây dựng `ChatPreviewModal` (tính năng xem lướt Peek Preview bằng cách nhấn giữ) và Màn hình `ChatRoomScreen` (`app/chat/[id].tsx`).
  - Sử dụng chung thủ thuật **`FlatList` + `inverted={true}` + `reverse()`** để load mảng tin nhắn mới nhất từ dưới lên mà không gây ra hiện tượng giật khung hình (visual jump) như khi dùng ScrollView.
  - Hỗ trợ phân biệt linh hoạt giao diện **Chat Nhóm** (hiển thị Avatar xếp chồng) và **Chat Cá nhân** thông qua query params của Expo Router.
  - Tích hợp `KeyboardAvoidingView` tiêu chuẩn để ô nhập tin nhắn tự động đẩy lên khi bàn phím xuất hiện trên cả Android/iOS.
- Tiếp theo: Tích hợp API Chat thật và xử lý logic gửi nhận qua Socket hoặc tinh chỉnh trải nghiệm tổng thể.
