# Ngữ cảnh (Context) - Phân hệ Phụ huynh (Parent)

Tài liệu này ghi lại các quyết định thiết kế, UI/UX và cấu trúc Component cho phân hệ Phụ huynh `app/(parent)`.

Header chính dùng nhãn **Dành cho phụ huynh** (English: **For parents**) với icon và nền xanh nhạt, nằm trên tên hồ sơ/tiêu đề. `SessionRoleBadge` lấy vai trò từ phiên đăng nhập, nên khi Phụ huynh xem hồ sơ hoặc thống kê của Bé, nhãn vẫn là Phụ huynh. `ProfileHeader` và header có tiêu đề của `ParentScreen` dùng cùng nhãn.

Phản hồi rung: các nút mở màn, quay lại, mở/đóng modal hoặc menu, xem chi tiết và mở website dùng `haptic={false}` trên `HapticTouchableOpacity`/`PrimaryButton`. Cấu hình này tắt cả rung nhấn và nhấn giữ cho nút đó; các nút thao tác khác giữ mặc định hiện tại. Các lời gọi rung trực tiếp khi mở giao diện cũng được bỏ, nhưng phản hồi lưu/duyệt/đổi thưởng, lựa chọn, ghi âm và hiệu ứng cộng sao chưa đổi trong bước này.

Xác nhận đăng xuất ở `settings.tsx` dùng `ConfirmBottomSheet` chung với luồng đổi thưởng: Hủy/Đồng ý nằm ngang, nút Đồng ý dùng màu xanh chủ đạo; chỉ gọi API đăng xuất sau khi xác nhận.

Hàng avatar và tên trong `settings.tsx` mở modal sửa tên phụ huynh và trường **Bé gọi bạn là**. Thẻ Cài đặt hiển thị tên hồ sơ. Gia đình, chat và cuộc gọi ưu tiên bí danh nếu có.

Lịch sử giao dịch sao dùng chung cho Phụ huynh và Bé trong `StarBalanceModal`. Mô tả cũ bắt đầu bằng **Bought item** được hiển thị thành **Đã đổi** ở cả danh sách và chi tiết. Tên vật phẩm được giữ nguyên.

Màn **Cài đặt** của Phụ huynh gồm nhóm hồ sơ và **Gia đình**, nhóm **Bắt đầu tuần vào**, **Ngôn ngữ**, **Thông báo**, và nhóm **Về chúng tôi**, **Đăng xuất**. Đã bỏ các mục **Giao diện**, **Mã PIN bảo mật** và **Câu hỏi thường gặp** khỏi danh sách. **Về chúng tôi** mở `https://finkidschore.site/vi` bằng trình duyệt của thiết bị qua `Linking.openURL`; nếu không mở được, hiển thị thông báo lỗi theo ngôn ngữ ứng dụng.

**Bắt đầu tuần vào** mở màn chọn **Chủ nhật** hoặc **Thứ hai**. Mặc định là **Chủ nhật**. Lựa chọn được lưu theo tài khoản phụ huynh trên thiết bị và áp dụng ngay cho dải lịch của tab **Nhiệm vụ**, giữ ngày đang chọn khi đổi thứ tự.

**Thông báo** mở màn chọn **Bật** hoặc **Tắt**. Mặc định là **Bật**. Backend lưu theo tài khoản và bỏ qua gửi push đến mọi thiết bị của tài khoản khi tắt. Dấu ✓ cập nhật sau khi Backend lưu thành công.

Mục **Ngôn ngữ** mở màn `/language-settings`. Dấu ✓ theo lựa chọn trong hồ sơ Phụ huynh và chuyển sau khi Backend xác nhận lưu. Thiết bị ghi nhớ lựa chọn gần nhất cho màn trước đăng nhập. Quy tắc ưu tiên và ca kiểm thử nằm trong [kế hoạch bản địa hóa](../../docs/plans/vi-en-localization.md).

## 1. Thiết kế UI/UX & Cấu trúc Component

Khác với giao diện của Bé (sống động, thay đổi theo thời gian), giao diện của Phụ huynh được thiết kế theo hướng **chuyên nghiệp, sạch sẽ và quyền lực**.

- **Bảng màu chủ đạo (Slate Palette):**
  - `primary`: `#0F172A` (Xanh đen đậm) cho các Tiêu đề chính và nút bấm quan trọng.
  - `secondary`: `#3B82F6` (Xanh dương) cho các icon, text nhấn mạnh.
  - `background`: `#F8FAFC` (Xám rất nhạt) tạo cảm giác nhẹ nhàng, sạch sẽ.
  - `card`: `#FFFFFF` (Trắng tinh) dùng cho các thẻ nội dung (TaskCard, MenuItem) để nổi bật trên nền xám.
  - Trạng thái: `#22C55E` (Xanh lá - Duyệt/Thành công), `#EF4444` (Đỏ - Hủy/Làm lại), `#F59E0B` (Cam/Vàng - Điểm thưởng).
- **Phông chữ:** Ưu tiên sử dụng `Inter_700Bold` cho Tiêu đề và `Inter_500Medium` / `Inter_400Regular` cho nội dung.
- **Quản lý Trạng thái (State):** Sử dụng các store Zustand dùng chung như `useChoreStore` (để duyệt/giao việc) và `useFamilyStore` (để hiển thị thành viên).
- **Trải nghiệm Tương tác (UX):**
  - Áp dụng `expo-haptics` cho các phản hồi chạm (Haptic Feedback) vào các nút quan trọng như "Duyệt" hoặc "Hủy" nhằm tạo cảm giác bấm vật lý chắc chắn.
  - Tích hợp `useFocusEffect` kết hợp `useRef` cho các Lottie Animation (Ví dụ: Ngôi sao ở thẻ nhiệm vụ, Túi tiền ở Phần thưởng). Khi người dùng chuyển tab, các animation này sẽ tự động `reset()` và `play()` tạo cảm giác chuyển động mượt mà, sống động (candy-style micro-animations).

**Cấu trúc Component Tái sử dụng:**

- **`ParentScreen`** (`src/components/layout/ParentScreen.tsx`): Bộ khung chuẩn (Layout Wrapper). Tự động xử lý vùng an toàn (SafeArea `insets.top`) cho Header, thêm `paddingBottom` 100px để danh sách không bị che bởi Bottom Tab Bar. Hỗ trợ hiển thị Tiêu đề lớn (Title).
- **`TaskCard`** (`src/components/chores/TaskCard.tsx`): Thẻ hiển thị một nhiệm vụ. Nếu ở màn hình "Duyệt việc", Card sẽ hiển thị thêm 2 nút hành động (Làm lại / Duyệt) rất nổi bật.
- **`CustomRefreshControl`** (`src/components/ui/CustomRefreshControl.tsx`): Component bọc (Wrapper) cho `RefreshControl` mặc định, giúp đồng bộ màu xanh chủ đạo cho thao tác kéo để làm mới ở mọi màn hình.
- **`AvatarBadge`** (`src/components/profile/AvatarBadge.tsx`): Hiển thị ảnh đại diện của bé (hoặc chữ cái đầu tên) kèm theo tổng số sao hiện tại. Dùng nhiều ở màn hình Gia đình.
- **`ProfileSwitcherModal`** (`src/components/profile/ProfileSwitcherModal.tsx`): Modal chọn/chuyển đổi hồ sơ giữa các bé. Nút `+ Thêm Hồ Sơ Của Bé` có `marginTop: 16px` tạo khoảng cách thoáng mắt so với danh sách phía trên.

## 2. Các Màn hình Chức năng

- **Duyệt việc (`approval.tsx`)**
  - Sau khi tạo hồ sơ bé ở bước chọn ảnh, ứng dụng chuyển thẳng đến tab **Nhiệm vụ** rồi mới mở modal **Mã mời**. Đóng modal sẽ ở lại tab hiện tại và lời mời này không tự mở lại.
  - Sửa/xóa nhiệm vụ lặp mở `RecurringChoreScopeSheet` với ba lựa chọn: chỉ ngày đang chọn (`SINGLE`, mặc định), từ ngày đó trở đi (`ALL_FOLLOWING`), hoặc toàn chuỗi (`ALL`). Mobile gửi `targetDate` của lịch tuần qua API; các ngày đã duyệt và sao đã cộng vẫn giữ nguyên. Khi mở Instance, form lấy lịch lặp từ Template để không hiển thị sai là nhiệm vụ một lần.
  - Hệ thống Tab lọc trên cùng: **Tất cả**, **Nhiệm vụ** (đang làm - hiển thị nút Sửa/Xóa), **Cần duyệt** (đã nộp - hiển thị nút Duyệt ngay và Checkbox chọn nhiều).
  - Sử dụng chung `CompactTaskCard` cho cả 3 tab:
    - Bấm vào các công việc đang ở trạng thái `PENDING` (dù đang xem ở tab **Tất cả** hay tab **Nhiệm vụ**) sẽ trực tiếp mở modal chỉnh sửa (`EditTaskModal`).
    - Bấm vào các công việc ở trạng thái khác (`WAITING_APPROVAL`, `SUBMITTED`, `APPROVED`, `REJECTED`) sẽ mở modal xem chi tiết (`TaskDetailModal`).
  - Tích hợp `ParentRealtimeNotificationBanner` (`src/components/chores/ParentRealtimeNotificationBanner.tsx`) lắng nghe sự kiện Realtime Socket `'chore_submitted'`. Khi bé hoàn thành nhiệm vụ và gửi duyệt:
    - Hiển thị Banner thông báo ngay trên cùng màn hình phụ huynh kèm rung haptic, sử dụng từ khóa chuẩn "**Phụ huynh**" (VD: _"Bé vừa hoàn thành việc... và cần Phụ huynh kiểm tra duyệt!"_).
    - Đồng thời kích hoạt thông báo hệ thống nội bộ (`sendLocalSystemNotification`).
  - Tối ưu trải nghiệm duyệt việc (**Anti-Inflation UI**): Loại bỏ toàn bộ popup chúc mừng toàn màn hình (Celebration Overlay / Lottie overlay) thừa thãi khi Phụ huynh duyệt nhiệm vụ. Khi duyệt việc cho bé thành công, ứng dụng chỉ phản hồi tinh tế bằng xúc giác (`Haptic Feedback`) kết hợp hiệu ứng cộng sao trên `ProfileHeader` (**Slot Machine Effect** + Lottie sao), giúp Phụ huynh có thể duyệt liên tiếp nhiều công việc mà không bị gián đoạn hay che chắn màn hình.
  - **Màn hình Duyệt việc & Quản lý Nhiệm vụ (`approval.tsx`) (Cập nhật Mới nhất)**:
    - Quản lý `selectedKidId` động: Chuyển đổi linh hoạt hồ sơ giữa các bé trên `ProfileHeader`. Khi chọn một bé trong `ProfileSwitcherModal`, Header lập tức cập nhật Tên, Số sao và Avatar của đúng bé đó, đồng thời danh sách công việc bên dưới chỉ hiển thị nhiệm vụ thuộc sở hữu của bé đó. Khi bấm vào Huy hiệu sao trên `ProfileHeader` để mở `StarBalanceModal`, ảnh đại diện bo tròn của đúng bé đang chọn cũng được truyền và hiển thị hoàn hảo chuẩn Candy-style UI.
    - Đếm số nhiệm vụ thực tế từ API/CSDL theo từng bé (`tasksCount`) hiển thị chính xác trong `ProfileSwitcherModal`.
    - Đã fix triệt để lỗi Lịch mặc định: Ép định dạng `format(new Date(), 'yyyy-MM-dd')` chuẩn múi giờ GMT+7 giúp Lịch luôn focus chính xác 100% vào **ngày hiện tại**.
    - Chuẩn hóa hiển thị Avatar/Icon tràn viền tròn xoe (`resizeMode: 'cover'`, `overflow: 'hidden'`) cho cả `CreateTaskModal.tsx`, `EditTaskModal.tsx` và `CompactTaskCard.tsx`, loại bỏ hoàn toàn các vệt hở trắng lọt lòng.
    - **Logic Trạng Thái Phản Hồi Tức Thì (Optimistic Waiting & Check)**: Trong `CompactTaskCard`, phân tách rõ hai luồng bấm: Khi Bé bấm hoàn thành từ `PENDING` -> Thẻ lập tức chuyển sang trạng thái chờ duyệt (vàng) qua biến `isOptimisticWaiting`. Khi Phụ huynh bấm duyệt từ `SUBMITTED` -> Thẻ lập tức chuyển thành xanh hoàn thành (bỏ qua trạng thái chờ). Đi kèm với hiệu ứng Lottie tự reset và play thông qua `useFocusEffect` mỗi khi màn hình được active lại.
    - **Logic Quá Hạn (Overdue) Chính Xác Đến Từng Phút**: Tối ưu hàm `checkIsOverdue` kết hợp chặt chẽ giữa `dueDate` (ngày hạn chót) và `alarmTime` (giờ quy định). Nếu trong cùng ngày, hệ thống sẽ chẻ nhỏ `alarmTime` ra thành giờ và phút để so sánh với giờ phút hiện tại (`currentHour`, `currentMinute`), đảm bảo task báo đỏ ngay khi vừa lố quá giờ quy định trong ngày.
    - Tối ưu logic phân nhóm thời gian (`approval.tsx`): Nhóm chính xác nhiệm vụ chọn "Bất cứ lúc nào" (`timeOfDay === 'ANYTIME'`) vào mục `anytimeTasks` ("BẤT CỨ LÚC NÀO"). Ẩn nhãn giờ khi không cài báo thức `alarmTime`, sửa dứt điểm lỗi tự gán mốc `07:00` do lệch múi giờ UTC/GMT+7.
    - **Căn chỉnh khoảng cách dọc (`approval.tsx`)**: Tối ưu paddingBottom (12px) cho `ProfileHeader` và margin dọc `my-3` cho Calendar Header tạo khoảng hở thoáng giữa 2 header chính; đồng thời giữ nguyên khoảng cách gốc khít chặt tự nhiên giữa Lịch tuần `WeekCalendarStrip` và thanh Tab bên dưới.
    - **Mô Hình Chuẩn Template & Instance Cho Nhiệm Vụ Lặp Lại**: Phân tách rõ ràng giữa bản ghi Bản mẫu (Template - `baseChoreId: null`, `repeatSchedule != null`) chỉ dùng làm quy tắc định tuyến lặp và các bản ghi Thực thi (Instance - `baseChoreId = template.id`, `repeatSchedule: null`) được sinh theo từng ngày. Khi phụ huynh xem ngày hiện tại hoặc quá khứ, hệ thống ưu tiên hiển thị các bản ghi Instance thực tế từ DB (giữ đúng trạng thái lịch sử `APPROVED`, `SUBMITTED`, `PENDING`). Khi xem ngày tương lai, hệ thống tự động dự phóng các nhiệm vụ từ Template (`checkIsDateMatch`).
    - **Lưu ý định hướng tính năng Xóa/Sửa trong tương lai**: Hiện tại các thao tác Sửa/Xóa áp dụng trực tiếp trên Bản mẫu Template để không ảnh hưởng dữ liệu lịch sử đã duyệt trong quá khứ. Trong các phiên bản tới, hệ thống sẽ mở rộng tùy chọn khi Xóa nhiệm vụ lặp lại: **"Xóa ngày hiện tại"** (chỉ xóa Instance ngày đó) hoặc **"Xóa từ ngày hiện tại và các ngày tiếp theo"** (cập nhật ngày kết thúc/xóa Template).
    - **Sắp xếp Nhiệm vụ ở Tab "Tất cả" (`visibleAllChores`)**: Danh sách trong tab "Tất cả" được sắp xếp thông minh với các việc chưa làm lên trước (`status !== "APPROVED"`), các nhiệm vụ đã hoàn thành/duyệt xong xếp xuống dưới cùng (`isAApproved - isBApproved`), giúp phụ huynh dễ dàng quan sát các việc còn tồn đọng trước mắt.
    - **Logic Lọc Ngày & Trạng thái Lặp lại trên Lịch (`checkIsDateMatch` & `getEffectiveChore`)**: (1) Nhiệm vụ lặp lại (`Mỗi ngày` hoặc `Ngày cụ thể` với `repeatSchedule`) hiển thị chuẩn xác ở các ngày có lịch lặp kể từ ngày bắt đầu (`!isBefore`); (2) Nhiệm vụ 1 lần (không lặp lại) kiểm tra khớp ngày `isSameDay(dueDate, targetDate)`. (3) **Tự động reset trạng thái nhiệm vụ lặp lại (`getEffectiveChore`)**: Khi người dùng chọn ngày khác với ngày tạo/hoàn thành (`!isSameDay(dueDate, targetDate)`) cho một nhiệm vụ lặp lại, trạng thái hiệu lực tự động được đưa về `PENDING`, đảm bảo khi qua ngày tiếp theo trên Lịch, nhiệm vụ hiển thị là một công việc mới toanh chưa hoàn thành.
- **Giao việc (`assign.tsx`)**
  - Hiển thị danh sách các việc đang diễn ra. Đã fix lỗi khai báo trùng lặp thuộc tính style `list`.
  - **Tính năng nổi bật:** Khi bấm tạo nhiệm vụ mới, một Form hiện lên dưới dạng **Bottom Sheet Modal** (trên iOS dùng `presentationStyle="pageSheet"`, Android dùng `animationType="slide"`). Form được chia thành các nhóm (Grouped Form) rất giống giao diện native của iOS, bao gồm các ô nhập liệu, switch bật/tắt thời gian, và yêu cầu ảnh xác minh.
    - **Hoàn thiện tính năng Tạo Nhiệm vụ end-to-end (Mới nhất)**:
      - Đã kết nối 100% dữ liệu form từ `CreateTaskModal` lên API NestJS Backend: `title`, `description`, `kidId`, `starsReward`, `imageUrl`, `dueDate`, `timeOfDay` (`MORNING`/`AFTERNOON`/`EVENING`/`ANYTIME`), `alarmTime` (`"HH:mm"`), `requireProof`, `aiReview`, `repeatSchedule` (`['MON', 'WED', 'FRI']`).
      - Tích hợp helper `ensureUploadedUrl`: Tự động nén 50% chất lượng và tải icon/ảnh tùy chỉnh từ máy lên AWS S3 trước khi gọi API tạo nhiệm vụ.
      - Tự động làm mới danh sách nhiệm vụ (`queryClient.invalidateQueries`) sau khi tạo thành công.
    - Cải tiến logic thời gian thông minh: tự động gán thời gian, tự động kéo thời gian (snap) về mốc gần nhất theo quy định Buổi sáng/Chiều/Tối nếu người dùng chọn giờ sai.
    - Tích hợp tính năng "Sử dụng mẫu có sẵn" (`TemplatePickerModal` dạng Bottom Sheet) giúp điền nhanh Tên, Icon và Số sao. Danh sách mẫu/nhãn AI được tải từ `GET /chores/templates` (PostgreSQL) qua React Query; có trạng thái tải, lỗi/thử lại và trống, không còn danh sách cố định trong Mobile. Đã căn chỉnh row nhập liệu chuẩn chiều dọc (`alignItems: 'center'`), bổ sung `flexShrink: 0` cho nút, `marginRight: 10` khoảng cách và `numberOfLines={1}`, `ellipsizeMode="tail"` cho ô nhập tên nhiệm vụ chống vỡ khung.
    - Mở rộng chức năng "Lặp lại" với tuỳ chọn chọn ngày cụ thể trong tuần. Đã bóc tách thành component dùng chung `DateRepeatSection.tsx` cho cả `CreateTaskModal.tsx` và `EditTaskModal.tsx`.
    - Bóc tách component chọn bé giao việc `KidSelector.tsx` dùng chung cho cả `CreateTaskModal.tsx` và `EditTaskModal.tsx`.
    - Thêm hộp thoại xác nhận hủy bỏ (ActionSheet trên iOS / Alert trên Android) khi người dùng đang nhập dở dữ liệu.
    - Công tắc "Sử dụng AI kiểm tra" chỉ hiện khi bật "Ảnh xác minh" và nhiệm vụ có loại AI từ mẫu gắn nhãn AI. Form không còn cho chọn loại AI thủ công; sửa tên nhiệm vụ sau khi chọn mẫu sẽ bỏ liên kết AI để tránh dùng sai loại ảnh. Form sửa giữ loại AI đã lưu nhưng không cho đổi loại bằng tay.
- **Gia đình (`family.tsx`)**
  - Tạm ẩn toàn bộ khối **Tổ Ấm Yêu Thương**, gồm phần xem trước và nút gọi nhóm. Tiêu đề **Người thân** cũng được ẩn. Danh sách thành viên có khoảng đệm 16 ở phía trên và hai bên, mỗi thành viên vẫn có nút gọi riêng.
  - Hỗ trợ xem danh sách các thành viên, tin nhắn gần nhất và lối tắt gửi tin nhắn thoại/reaction. Tự động hiển thị tiền tố "Bạn: " vào nội dung tin nhắn cuối cùng (dựa trên `lastMessageSenderId`) nếu phụ huynh là người gửi để tạo cảm giác quen thuộc như Zalo.
  - Sử dụng chung component `FamilyChatList` với phân hệ bé để đảm bảo tính đồng bộ về mặt UI/UX.
- **Phần thưởng (`rewards.tsx`)**
  - Hiển thị danh sách phần thưởng dưới dạng `FlatList` bằng thẻ `RewardCard`. Đã loại bỏ hiệu ứng đổ bóng (box-shadow) của thẻ và đặt trên nền xám nhạt (`#F1F5F9`) để tạo sự đồng bộ 100% với màn hình Duyệt việc.
  - **Kéo để làm mới (Pull-to-refresh)**: Tích hợp `RefreshControl` với màu chủ đạo (`Colors.parent.primary`) cho cả danh sách phần thưởng lẫn trạng thái trống (Empty State), giúp phụ huynh chủ động tải lại dữ liệu điểm số và phần thưởng nhanh chóng.
  - **Phụ huynh chủ động đổi thưởng**: Bổ sung nút "Đổi thưởng" ngay trên từng thẻ phần thưởng. Phụ huynh có thể bấm đổi cho bé thông qua API `buyItem` có hỗ trợ tham số `kidId`, kèm theo `ConfirmBottomSheet` dùng chung với Kid (hai nút Hủy/Đồng ý nằm ngang) để xác nhận số sao, tránh chạm nhầm. Lưu `kidId` tại lúc mở xác nhận để không đổi nhầm khi đổi hồ sơ bé. Các phần thưởng từ hệ thống (`familyId === null`) tạm thời được lọc đi để hiển thị giao diện tinh gọn hơn.
  - **Scroll Animation cho nút Thêm phần thưởng**: Nút "Thêm phần thưởng" được ghim dưới đáy màn hình với hiệu ứng thu/phóng thông minh (sử dụng `LayoutAnimation.Presets.spring` tùy chỉnh độ nảy và tốc độ 450ms). Khi danh sách dài, nút thu gọn lại vừa vặn nội dung (như một nút pill) để không che khuất thẻ. Khi người dùng cuộn đến cuối danh sách (hoặc khi danh sách trống), nút tự động bung rộng (`width: 100%`) tạo lời gọi hành động (CTA) rõ ràng.
  - Tích hợp component `ProfileSwitcherModal` cho phép phụ huynh dễ dàng chuyển đổi nhanh giữa các bé để xem/quản lý phần thưởng của từng bé. Mọi dữ liệu (danh sách phần thưởng) sẽ được load lại ứng với `kidId` của bé đang chọn.
  - Giao diện "Trống" (Empty State) với thông điệp động viên.
  - Tích hợp `CreateRewardModal` (Bottom Sheet Form) để tạo phần thưởng:
    - Danh sách mẫu phần thưởng tải từ `GET /api/v1/reward-templates` qua React Query, dùng icon màu Icons8 và số sao gợi ý (`defaultPoints`). Modal có trạng thái tải, lỗi/thử lại và trống; nút tạo quà tùy chỉnh vẫn hoạt động khi không tải được mẫu. Các mẫu chỉ điền form, không phải món quà đang bán trong cửa hàng.
    - Cải thiện UX/UI: Đồng bộ font chữ đậm (`fontWeight: 'bold'`) cho Tiêu đề modal.
  - Tích hợp chi tiết form `AddRewardModal` (Form Điền chi tiết Phần thưởng):
    - **Tích hợp `KidSelector`**: Tái sử dụng component Chọn Bé từ form Tạo nhiệm vụ.
    - **Cấu hình Thời gian gia hạn (Renewal Time - i18n Ready)**: Hỗ trợ 5 mốc gia hạn ("Không có", "Bất cứ lúc nào", "Mỗi ngày", "Mỗi tuần", "Tùy chỉnh").
  - **Quản lý Đổi & Trao Thưởng (Mới nhất)**:
    - **Hệ thống Tab Cửa Hàng & Chờ Trao**: Áp dụng `ChoreFilterTabs` với 2 thẻ "Cửa hàng" và "Chờ trao". Thẻ "Chờ trao" sẽ hiện Badge màu đỏ (số lượng) dựa trên dữ liệu kho đồ (`inventory`) của bé lọc theo `itemType === 'REAL_REWARD'` và `rewardStatus === 'PENDING'`. (Các vật phẩm số như Avatar không vào tab này vì bé có thể dùng ngay).
    - **Cơ chế Ẩn Quà "1 Lần"**: Để tránh lỗi bé đổi quà nhiều lần (nếu `renewalType === 'NONE'`), ứng dụng tải trước `inventory` cả ở màn hình Phụ huynh (`rewards.tsx`) và Bé (`store.tsx`). Những món đồ mua 1 lần nếu đã nằm trong kho đồ sẽ tự động bị **ẩn đi khỏi danh sách Cửa hàng**.
    - **Tính năng Trao Thưởng (Deliver)**: Tại tab "Chờ trao", phụ huynh bấm "Trao thưởng" sẽ gọi API cập nhật trạng thái kho đồ sang `DELIVERED`, sau đó tự động refetch để xoá item đó khỏi danh sách chờ.
- **Cài đặt Gia đình (`family-settings.tsx`) & Tạo Hồ sơ Bé mới (`CreateKidProfileModal.tsx`)**
  - Đã tích hợp `ProfileSwitcherModal` và `CreateKidProfileModal` cho phép bấm nút "Thêm hồ sơ của bé" để hiển thị Modal tạo bé mới.
  - Tích hợp hook API `useFamilyControllerCreateFamilyMember` với `role: 'KID'` gửi tên, ngày sinh (`birthday`) và URL avatar (`avatarUrl`).
  - Sử dụng component dùng chung `DatePickerModal` (tùy chỉnh `minYear={2008}`, `maxYear={2026}`) có tích hợp thanh cuộn chọn năm sinh (Year Selector) nhanh chóng.
  - **Tối ưu hóa Luồng Tải ảnh & Avatar (`IconPickerModal` & `ensureUploadedUrl`)**:
    - **Helper tái sử dụng toàn app (`ensureUploadedUrl` trong `src/api/upload.ts`)**: Tự động phân loại đường dẫn ảnh: Nếu là đường dẫn file máy (`file://`, `ph://`, `content://`), hệ thống tự động xin Presigned URL từ Backend và tải lên AWS S3; nếu đã là URL CDN CloudFront (`https://...`), hệ thống giữ nguyên không gọi lại API.
    - **Tối ưu nén ảnh & Tên file duy nhất**: Nén chất lượng 50% (`quality: 0.5`) và xén tỉ lệ 1:1 giúp giảm dung lượng ảnh từ 5MB-10MB xuống ~150KB-250KB. Đổi tên file ở cả Client (`avatar_timestamp_random.jpg`) lẫn Backend (`user_id_timestamp_uuid.jpg`) để đảm bảo không bao giờ bị trùng lặp hay ghi đè file trên AWS S3.
    - **Cơ chế Upload Trì hoãn (Lazy Upload on Submit)**: Khi chụp/chọn ảnh từ `IconPickerModal`, hệ thống chỉ lưu tạm đường dẫn xem trước cục bộ (Preview UI). Chỉ khi người dùng bấm nút **"Thêm"**, `ensureUploadedUrl` mới kích hoạt upload ảnh lên S3. Nếu bấm "Hủy", không có bất kỳ file rác nào bị gửi lên S3.
    - **Sửa triệt để UI Bo tròn Avatar**: Đã đồng bộ icon cây bút (`edit`), bổ sung `overflow: 'hidden'`, `resizeMode: 'cover'` và `borderRadius` 100% cho cả khung xem trước lớn lẫn danh sách Avatar mẫu, loại bỏ hoàn toàn viền vuông bị lòi ra ngoài.
- **Cài đặt Gia đình & Hồ sơ Bé (`family-settings.tsx`, `kid-profile.tsx`)**
  - Từ **Gia đình → Hồ sơ bé**, phụ huynh có thể sửa tên, ngày sinh và ảnh đại diện rồi bấm **Lưu**. Màn hình đọc ngày sinh từ API và cập nhật danh sách Gia đình sau khi lưu.
  - Giao diện danh sách (List) các thành viên người lớn và em bé trong gia đình. Tích hợp `RefreshControl` để kéo làm mới danh sách dữ liệu thực tế từ Backend.
  - **Quản lý Trạng thái Tài khoản Bé (`status`)**:
    - **`PENDING`**: Bé mới tạo hồ sơ, chưa từng dùng mã mời. **Cài đặt gia đình** hiển thị nhãn **ĐANG CHỜ** và màn **Hồ sơ bé** có thẻ **LỜI MỜI ĐANG CHỜ**. Tab **Gia đình** hiện hồ sơ bé sau khi trạng thái chuyển sang `ACTIVE` và danh sách được tải lại.
    - **`ACTIVE`**: Tự động ẩn toàn bộ Badge màu cam ngay sau khi bé đăng nhập thành công bằng mã mời lần đầu.
  - **Cài đặt Lồng tiếng (`isVoiceOver`)**: Công tắc Bật/Tắt lồng tiếng được đồng bộ trực tiếp với CSDL qua API `useFamilyControllerUpdateKidProfile` (chú ý truyền tham số `{ childId: string, data: ... }`).

## 3. Những lưu ý kỹ thuật (Gotchas)

- **Hệ thống Design & Styling (NativeWind v4):** Toàn bộ dự án đã được chuyển sang sử dụng NativeWind v4 (Tailwind CSS). Không còn sử dụng `StyleSheet` truyền thống. Các thuộc tính giao diện, layout (như `absoluteFill`), và màu sắc phải được khai báo qua class của Tailwind (ví dụ `className="absolute inset-0 bg-primary"`). Điều này giúp UI đồng bộ với Web và dễ bảo trì hơn.
- **Tích hợp API và TypeScript:** Khi làm việc với các DTO được sinh tự động bởi Orval (ví dụ `ChoreDtoKid`), một số object không xác định định dạng từ Swagger có thể bị gán kiểu `{ [key: string]: unknown }` hoặc `{}`. Cần lưu ý dùng type assertion (ví dụ `(task.kid as any)?.name`) hoặc khai báo lại kiểu dữ liệu chặt chẽ khi component yêu cầu truyền prop tĩnh như `string` (tránh lỗi TS `Type '{}' is not assignable to type 'string'`).
- **Tối ưu UX Form Nhập Liệu:** Khi thêm form nhập liệu mới, nên tuân thủ cấu trúc Modal vuốt lên (`pageSheet`) như ở `assign.tsx` để tối ưu trải nghiệm sử dụng một tay trên thiết bị di động.
- **Tính đồng nhất UI:** Luôn sử dụng bộ màu `Colors.parent.xxx` cho các màn hình phụ huynh để giữ vững thiết kế Design System.
- **Xử lý Vùng an toàn (SafeArea) trên Android & iOS (Defensive Programming):**
  - **Bottom Navigation Bar (Android):** Đảm bảo tất cả các Modal (BottomSheet, ScrollView có nút ở dưới cùng) phải áp dụng `paddingBottom: Math.max(insets.bottom + 16, 40)` để không bị lẹm vào thanh điều hướng ảo/cử chỉ.
  - **Translucent Status Bar (Android):** Đối với các Header tự chế (như `ProfileHeader`), hàm `insets.top` có thể thi thoảng trả về `0` hoặc quá nhỏ trên Android (do notch). Luôn dùng cơ chế Fallback: Lấy `StatusBar.currentHeight` làm mức sàn và cộng thêm một khoảng đệm an toàn lớn hơn cho Android so với iOS (VD: `safeTop + (Platform.OS === 'android' ? 28 : 12)`). Mọi Header phải đủ khoảng thở thoáng đãng xuống dưới khu vực rãnh khoét (camera/notch).
- **Lọc Trùng Lặp Template & Instance (Deduplication):** Khi đếm số lượng hoặc hiển thị danh sách nhiệm vụ từ API trả về (`rawChores`), hệ thống sẽ chứa cả bản ghi gốc (Template) và bản ghi thực tế (Instance) trong cùng một ngày. **Bắt buộc** phải áp dụng bộ lọc ưu tiên Instance: Nếu Template đã sinh ra Instance trong ngày hôm đó (có cùng `baseChoreId`), phải loại bỏ Template khỏi danh sách đếm để tránh tình trạng hiển thị trùng lặp hoặc đếm sai số lượng nhiệm vụ "Cần làm" (ví dụ: Bé đã làm xong Instance mang status `APPROVED`, nhưng hệ thống vẫn đếm nhầm Template mang status `PENDING`). Đồng thời, khi đếm nhiệm vụ "Hôm Nay", phải cố định mốc thời gian vào `new Date()` thay vì ngày đang chọn trên Lịch.
- **Tùy chỉnh Giao diện Thẻ Nhiệm vụ (`CompactTaskCard`)**:
  - **Icon Camera ở Nút Check Nét Đứt:** Khi `requireProof === true` và nhiệm vụ chưa làm xong, tâm nút tròn nét đứt hiển thị icon camera màu xám (`Ionicons camera`). Khi làm xong sẽ thành dấu tích xanh.
  - **Icon Loa & Giọng đọc Native (`expo-speech`):** Khi `isVoiceOverEnabled === true`, hiển thị icon Loa màu cam bên phải card. Nhấn vào sẽ tạo độ rung Haptics và dùng `expo-speech` đọc giọng tiếng Việt tên nhiệm vụ.
  - `SpeechButton` chọn giọng khớp ngôn ngữ UI từ danh sách giọng thực tế của engine, thay câu cũ khi bấm lại và báo lỗi kèm đường dẫn cài đặt TTS Android nếu thiếu giọng/lỗi tổng hợp. Không tăng âm lượng hệ thống. Kiểm tra trên A51 ngày 15/12/2026: engine Samsung thiếu tiếng Việt; đổi công cụ mặc định sang Google và mở lại app thì callback TTS hoàn tất. Sáu test mô phỏng kiểm tra thiếu giọng, lỗi native, chọn giọng, đóng feedback và bấm liên tiếp; chưa xác nhận âm thanh bằng bản ghi.
- **Màn hình Đổi thưởng (`rewards.tsx`):**
  - **Tabs System:** Sử dụng `ChoreFilterTabs` tương tự như màn hình Nhiệm vụ, tách biệt phần quản lý cửa hàng (Tab "Cửa hàng") và phần duyệt quà (Tab "Chờ trao").
  - **Duyệt quà thực tế (Real Rewards):** Phụ huynh cần phải thấy được những quà mà bé đã mua. Ta lấy được danh sách thông qua hook `useShopControllerGetInventory({ kidId: currentKid.id })`, lọc theo `item.type === 'REAL_REWARD'` và trạng thái `PENDING`. Số lượng này được hiển thị đính kèm (Badge) ngay trên Tab "Chờ trao".
  - **Mua hộ bé:** Phụ huynh có thể bấm "Đổi thưởng" từ Tab "Cửa hàng" để chủ động gọi `useShopControllerBuyItem` mua một phần thưởng cho bé, tự động trừ vào số dư sao của bé.
  - **Real-time Socket (Cửa hàng):** Lắng nghe các sự kiện socket (`reward_created`, `reward_updated`, `reward_deleted`, `reward_redeemed`, `reward_delivered`) để tự động tải lại (refetch) danh sách cửa hàng và túi đồ (inventory) mà không cần người dùng kéo để làm mới.
  - **Modals Giao dịch Đẹp mắt:** Tích hợp `RewardSuccessModal` và `RewardErrorModal` dạng bottom sheet bo góc thay thế cho Alert mặc định của hệ thống khi mua quà thành công hoặc thất bại do thiếu sao/đạt giới hạn.
  - **Lồng tiếng (TTS):** Gắn kết tuỳ chọn `isVoiceOver` của bé đang được chọn vào `RewardCard`, giúp loa phát âm tên món quà đồng bộ với cài đặt riêng của từng bé.

## 4. Tình trạng (TODOs)

- **Hồ sơ phụ huynh:** Mở từ hàng tài khoản trong **Cài đặt** hoặc từ danh sách người lớn trong **Gia đình**. Màn hình dùng chung bố cục với **Hồ sơ bé**, có họ tên, ngày sinh và **Bé gọi bạn là**. Nút bút chì mở bộ chọn avatar dùng trong luồng tạo hồ sơ bé. Ảnh được lưu khi nhấn **Lưu**. Chủ gia đình có thể tạo hồ sơ phụ huynh và cấp mã cho hồ sơ đăng nhập bằng mã qua cùng bảng **Mã mời** của Hồ sơ bé. Phụ huynh có thể sửa hồ sơ của mình. Chủ gia đình có thể sửa hồ sơ phụ huynh chưa tham gia và chưa có email.
- Chỉ **Chủ gia đình** thấy nút **Xóa hồ sơ** trong hồ sơ bé và phụ huynh cùng gia đình. Bảng xác nhận hiển thị tên người được xóa. Sau khi API xác nhận, ứng dụng tải lại danh sách; nếu xóa hồ sơ của chính mình, chủ gia đình được đăng xuất.
- Trong **Gia đình**, nút **Thêm** mở bảng chọn **Phụ huynh** hoặc **Con cái**. Lựa chọn **Phụ huynh** dành cho chủ gia đình. Lưu hồ sơ phụ huynh mới sẽ tự mở bảng **Mã mời**. Khi mở bảng trên hồ sơ không có quyền cấp mã, bảng chỉ đường đến luồng tạo hồ sơ mới.

- **Giao nhiệm vụ cho nhiều bé:** Trong màn **Thêm nhiệm vụ**, bé đang xem được chọn sẵn. Chạm vào các tên để chọn hoặc bỏ chọn. Tất cả tab đã chọn dùng màu xanh hiện tại. Form gửi danh sách bé trong một yêu cầu cùng khóa chống giao trùng. Màn **Sửa nhiệm vụ** vẫn chỉnh từng nhiệm vụ.
  - Khi giao thành công cho một hoặc nhiều bé, màn **Thêm nhiệm vụ** đóng trước. Màn **Nhiệm vụ** sau đó mở `ConfirmBottomSheet` với thông báo **Đã giao nhiệm vụ cho N bé** và nút **Đóng**. Số bé lấy từ phản hồi API. Trên iOS, thông báo mở sau khi hiệu ứng đóng form hoàn tất.
- **Phụ huynh xác nhận hoàn thành:** Ô tích trên danh sách dùng chung giao diện với màn bé. Với nhiệm vụ chưa nộp hoặc cần làm lại, ô tích và nút trong Chi tiết đều mở bảng xác nhận với tên bé, tên nhiệm vụ và số sao. Nhiệm vụ đã nộp mở Chi tiết để duyệt minh chứng. Nhiệm vụ ngày tương lai chỉ có ô tích vô hiệu hóa. Lịch lặp chỉ xác nhận lượt của ngày đang xem. Mở **Chi tiết → Chỉnh sửa nhiệm vụ** để chỉnh nhiệm vụ đang chờ làm.

- Đã nối luồng AI duyệt ảnh: form tạo tự lấy `aiChoreType` từ mẫu có nhãn AI, form sửa giữ loại AI đã lưu và không cho chọn loại thủ công; chỉ bật AI khi cần ảnh và loại việc được hỗ trợ. `approval.tsx` truyền `reviewSource` vào `CompactTaskCard`; nhãn “AI đã duyệt” chỉ hiện cho `APPROVED` + `reviewSource === AI`, không dựa riêng vào `aiReview`. Cần kiểm thử thêm trên thiết bị và bộ ảnh thật trước khi coi là hoàn tất triển khai.
- **Thống kê từng bé:** Từ **Hồ sơ bé → Xem thống kê** mở màn `kid-statistics.tsx` trong stack điều hướng. Báo cáo mở ở tuần hiện tại của bé, hỗ trợ đổi hồ sơ, kỳ tuần, kỳ 30 ngày, năm và ngày tự chọn. Dữ liệu lấy từ API Analytics theo bé, gồm tỷ lệ hoàn thành, biểu đồ theo ngày trong tuần, tiến độ theo nhiệm vụ và giao dịch sao. Bấm quay lại để trở về hồ sơ ban đầu.
  - **Theo loại nhiệm vụ:** Mobile gom các dòng báo cáo cùng tên sau khi chuẩn hóa Unicode, khoảng trắng và chữ hoa/thường; giữ dấu tiếng Việt. Cộng số lần hoàn thành/tổng số lần rồi tính tỷ lệ, giữ nguyên dữ liệu nguồn. Sắp xếp số lần giảm dần rồi theo tên; mặc định hiện 5 nhóm với nút Xem tất cả/Thu gọn. Đổi bé hoặc khoảng ngày sẽ thu gọn lại. Mức 0% ở từng nhóm dùng màu xám.
  - **Sao đã dùng theo phần thưởng:** Gom các phần thưởng cùng tên theo cùng quy tắc chuẩn hóa, cộng số sao chi thực tế trong kỳ và sắp tổng sao giảm dần rồi theo tên. Mỗi dòng ghi rõ Tổng sao đã dùng trong kỳ, không suy ra giá hiện tại hay số lần đổi. Mặc định hiện 5 nhóm với nút Xem tất cả/Thu gọn khi nhiều hơn; trạng thái mở rộng độc lập với danh sách nhiệm vụ và đặt lại khi đổi bé hoặc khoảng ngày. Các phần thưởng không còn tên nằm trong nhóm không xác định. Dữ liệu nguồn, tổng chi và API giữ nguyên.

## Hạn nhiệm vụ và làm lại (14/12/2026)

- Form tạo/sửa nhiệm vụ dùng `DeadlineSettings`: giờ kết thúc riêng hoặc mặc định theo buổi, bật/tắt phạt. Tính hạn theo giờ Việt Nam, không dùng giờ báo thức làm hạn.
- Form tạo nhiệm vụ mới mặc định bật `Nhắc và trừ sao`, kể cả sau khi reset form; phụ huynh vẫn được tắt. Form sửa giữ giá trị đã lưu. Trạng thái mặc định bật không tự làm form bị xem là có thay đổi; database và công tắc Worker không thay đổi theo mặc định giao diện này.
- `TaskDetailModal` bắt phụ huynh chọn ngày/giờ làm lại khi từ chối; có gia hạn riêng khi REJECTED. Không tự gửi hạn gợi ý 60 phút. Server kiểm tra >= 30 phút và 08:00–21:00 Việt Nam.
- Hiển thị số lần nhắc và mức phạt dự kiến/thực tế; EXPIRED không cho hoàn thành, chỉ xem kết quả. Phạt tối đa số dư, không thu bù.
- Hợp đồng Orval được sinh từ `docs/api-specs/chores.openapi.json` của Backend. Phải migrate và phát hành API/Worker tương thích trước khi bật chính sách.
- Ngày 15/12/2026, form tạo/sửa gom hai mục `Giờ bắt đầu` và `Giờ kết thúc` trong cùng thẻ Thời gian. Tắt `Giờ kết thúc` thì chỉ hiện hạn theo buổi; bật mới hiện dòng chọn giờ bằng native picker. Hướng dẫn dài nằm trong nút `?` của từng mục (giờ bắt đầu, hạn, phạt), không chiếm chỗ trên form.
- Trạng thái `EXPIRED` thống nhất nhãn “Đã hết hạn” chữ đỏ đậm `#B91C1C` trên nền đỏ nhạt `#FEF2F2` ở thẻ danh sách và màn chi tiết. `REJECTED` dùng cam đậm `#C2410C`, nền cam nhạt `#FFF7ED` để phân biệt. Màu lấy chung từ `Colors.choreStatus`.
- Chi tiết đang mở ở cả Parent/Kid lấy nhiệm vụ mới nhất từ danh sách query qua `resolveChoreDetail`, kể cả khi mẫu lặp vừa được thay bằng lượt thực tế. Nút duyệt/sửa/hoàn thành cũng dùng cùng bản mới. Socket `chore_updated` làm tải lại danh sách; EXPIRED làm bé tải lại số dư, Parent tải lại gia đình. Reconnect tải lại cả hai để phục hồi sự kiện bị lỡ. Không cập nhật/trừ sao trực tiếp từ payload sự kiện.
- Giờ kết thúc riêng không được vượt giới hạn buổi: sáng 12:00, chiều 18:00, tối 21:00. Xác nhận giờ vượt giới hạn hoặc đổi sang buổi có hạn sớm hơn sẽ tự đưa về mốc tối đa. `choreDeadlineIso` cũng chặn hạn vượt buổi trước khi gửi API. Hạn làm lại do phụ huynh chọn là luồng riêng.
- Nếu bật giờ bắt đầu, kết thúc tối thiểu bằng bắt đầu + 30 phút. Bắt đầu 08:00, chọn 01:00/08:00/08:29 đều về 08:30; 08:30 hoặc muộn hơn giữ nguyên trong giới hạn buổi. Khi đổi giờ bắt đầu cũng kiểm tra lại. Giờ bắt đầu sát cuối buổi giới hạn về 11:30/17:30/20:30, ANYTIME 23:29 để luôn đủ 30 phút. Không tự chuyển ngày. Có thông báo ngắn khi điều chỉnh và hướng dẫn trong nút `?`. Tắt giờ nhắc khi sửa gửi chuỗi rỗng để xóa giờ đã lưu.
- Giờ bắt đầu ngoài khung của buổi tự về đầu buổi: sáng [08:00,12:00) → 08:00, chiều [12:00,18:00) → 12:00, tối [18:00,21:00) → 18:00. Áp dụng khi chọn giờ, bật giờ nhắc hoặc đổi buổi trên cả form tạo/sửa; ANYTIME chỉ giới hạn giờ bắt đầu muộn nhất 23:29. Sau khi chỉnh giờ bắt đầu, kiểm tra lại kết thúc và chuẩn hóa payload trước khi gửi.
- Khi ngày bắt đầu là hôm nay theo giờ Việt Nam, dropdown buổi khóa những buổi đã hết hạn: sáng từ 12:00, chiều từ 18:00, tối từ 21:00. Buổi chưa bắt đầu nhưng còn ở phía trước vẫn chọn được; `Bất cứ lúc nào` luôn chọn được. Ngày tương lai không khóa các buổi. Hook đồng hồ cập nhật ở ranh giới phút và lúc app trở lại foreground, chỉ chạy khi form mở. Nếu lựa chọn hiện tại hết giờ thì báo ngắn và chặn lưu cho đến khi đổi buổi/ngày; không tự đổi lịch. Kiểm tra lại ngay trước mutation để tránh gửi buổi vừa hết trong lúc upload. Đây là giới hạn giao diện, không thay đổi hợp đồng API hoặc dữ liệu cũ.
- Đã xem form tạo, mở/xác nhận bộ chọn giờ Android và mở hướng dẫn trên Samsung A51 qua ADB; TypeScript/lint đạt. Chưa kiểm chứng form sửa trên thiết bị, iOS, gửi lưu nhiệm vụ hoặc push thật trong lần chỉnh giao diện này.

## Giao diện hồ sơ và kho huy hiệu của bé (16/12/2026)

### Đồng bộ sau xóa hồ sơ

- Root dùng `useProfileLifecycle`: nghe thu hồi hồ sơ/phiên, invalidate dữ liệu gia đình khi có thành viên bị xóa, kiểm tra lại khi foreground/reconnect. 401 của token cũ không đăng xuất phiên mới. Hồ sơ đang mở bị xóa từ thiết bị khác sẽ quay về cài đặt gia đình.
- Khi phiên bị thu hồi: hủy query, xóa cache, reset call, xóa sở thích thú cưng của đúng User và hủy nhắc local của ứng dụng. Bước dọn bất đồng bộ không được xóa nhắc của User vừa đăng nhập khác.
- Chủ tự xóa cũng dọn dữ liệu thiết bị; response muộn không được thao tác lên tài khoản khác đã đăng nhập sau đó.
- Chat giữ lịch sử với người đã xóa, hiển thị tên trung tính/không dùng avatar cũ, ẩn composer và khóa gọi. Backend vẫn là nơi kiểm tra quyền, không dựa vào việc FE ẩn nút.
- Payload API giữ nguyên; đã kiểm tra TypeScript/lint và test lifecycle. Chưa dùng hồ sơ thật để thử xóa trên điện thoại.

- `KidProfileHeader` dùng sheet nền kem: avatar viền vàng, tên bé, số sao thật, thẻ mở kho huy hiệu, nút tiếp tục nhiệm vụ và đăng xuất dạng chữ. Luồng xác nhận đăng xuất được giữ. iOS đợi sheet đóng qua `onDismiss` trước khi chuyển trang.
- Route `/kid-achievements` dành cho KID, hiển thị 7 huy hiệu hoạt động trong ba nhóm từ `src/constants/Achievements.ts`; giữ 3 PNG chưa dùng trong assets. Ưu tiên URL S3 từ API, lỗi tải dùng PNG cục bộ. Lưới ba cột hoặc hai cột khi màn hình hẹp/cỡ chữ lớn; có thu gọn nhóm, lọc Đã đạt và sheet chi tiết/giọng đọc.
- Đã nối API thật qua Orval: tiến độ, tổng đã đạt, ngày nhận và nhãn Mới. Backend quyết định cấp huy hiệu, không cộng thêm sao. Socket/reconnect/foreground tải lại query theo bé. Popup gom huy hiệu chưa xem, chờ camera/modal/cuộc gọi đóng; xác nhận mới ghi nhận đã xem, mạng lỗi có thể để sau. Không dùng hoạt ảnh JSON và không khôi phục hệ thống level.
- Đã kiểm tra modal hồ sơ, chuyển đến kho, lưới và sheet chi tiết trên Samsung A51. TypeScript/lint và sáu test hồi quy của nút giọng đọc đạt; chưa xác nhận luồng đóng modal/chuyển trang trên iOS.
