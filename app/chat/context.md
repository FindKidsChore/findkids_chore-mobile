# Bối Cảnh (Context) - Phân hệ Chat

## Cuộc gọi Android trên màn hình khóa

- Module Expo local `modules/findkids-incoming-call` nhận FCM data-only, hiển thị CallStyle với Nhận/Từ chối và activity native có thể bật màn hình khi khóa. Plugin `plugins/withIncomingCalls.js` thay entry point FCM của Expo bằng subclass, vẫn chuyển thông báo thường và token refresh về Expo. `expo-notifications` phải build từ source cùng module.
- Worker và Core cần cập nhật cùng bản APK: push có `recipientId`, `callId`, hạn chuông gốc 60 giây; các push kết thúc chỉ dọn UI. Native chống trùng và ghi nhớ các call đã đóng để push đến trễ không bật lại màn hình. Không lưu JWT native; endpoint HTTP từ chối cần có trên Core trước khi cài client mới.
- Nhận qua native đợi auth/Socket, đọc lại phiên từ server, rồi dùng luồng accept hiện có. Từ chối native gửi HTTP có JWT tới `POST /chat/call/:callId/reject` ngay cả khi Socket ngắt; server kiểm tra lời mời/gia đình. Chỉ xóa pending sau phản hồi HTTP, lỗi mạng thử lại trong hạn chuông. Nhận yêu cầu Android mở khóa trước khi vào app; Từ chối không cần mở khóa. Khi app vẫn đang mở dùng banner hiện có. Quyền full-screen Android 14+ có hướng dẫn và liên kết trong cài đặt thông báo.
- Cần APK mới, paired Core/Worker release và kiểm thử hai máy thật. Ma trận kiểm thử và giới hạn khi Android đã hủy process (auth của app hiện chỉ ở RAM) nằm ở `modules/findkids-incoming-call/README.md`.

Thư mục `app/chat` chứa các màn hình và logic liên quan đến tính năng Trò chuyện gia đình (Family Chat) bao gồm giao diện phòng chat, danh sách chat, ghi âm và nhắn tin.

## Cấu trúc

- `[id].tsx`: Màn hình phòng chat chính. Tự động thay đổi giao diện (UI) dựa trên Role (Kid hoặc Parent) lấy từ `useAuthStore`. Đã được refactor gọn gàng, chỉ chứa logic cốt lõi (Query, Socket, FlatList).
- Tab **Gia đình** của Phụ huynh và Bé ẩn hồ sơ bé `PENDING` khỏi danh sách Người thân và cụm avatar nhóm. Danh sách tải lại khi mở tab hoặc kéo xuống để nhận trạng thái `ACTIVE` sau khi bé dùng mã mời. **Cài đặt gia đình** vẫn hiện hồ sơ đang chờ để phụ huynh quản lý lời mời.
- Danh sách Người thân, cụm avatar nhóm và màn xem trước hội thoại dùng ảnh hồ sơ của thành viên. Avatar bé chọn từ bộ ảnh có sẵn cũng được lưu vào `avatarUrl`. Khi thiếu ảnh hoặc tải lỗi, hiển thị biểu tượng `person` kích thước 20, màu `#d1d1d6` trên nền tròn. Cụm avatar lấy tối đa ba người từ danh sách Người thân đang hiển thị; số `+N` là số người còn lại.
- Các thành phần UI được tách biệt tại `src/components/chat/`:
  - `ChatHeader`: Quản lý thanh tiêu đề, nút Back, và hiển thị Avatar/Tên (có hỗ trợ nhóm/cá nhân).
  - `ChatInputFooter`: Khung nhập liệu chat, quản lý chuyển đổi giữa nhập Text và Audio, tích hợp bàn phím và LayoutAnimation.
  - `MessageBubble`: Quản lý hiển thị bong bóng chat, hỗ trợ bo góc theo cụm (Grouping) và hiệu ứng xuất hiện (Pop-up).
  - `ChatListItem`: Hiển thị một phòng chat trong danh sách, có hỗ trợ phát audio ngay tại chỗ (in-place playback) và các huy hiệu chức năng.
  - `FamilyChatList`: Khung chứa toàn bộ danh sách liên hệ.

## Tích Hợp API (API Integration)

- **Bong bóng lịch sử cuộc gọi:** phòng chat ghép các bản ghi kết thúc từ `GET /chat/call/history` theo `threadId` vào timeline, dùng `callId` làm định danh để không lặp khi tải lại. Cuộc gọi đi/đến đã kết nối hiển thị thời lượng ở dòng riêng (giờ/phút/giây); giờ bên dưới bong bóng chỉ hiển thị giờ:phút như tin nhắn thường. Cuộc gọi hủy, nhỡ/từ chối được gắn nhãn tương ứng. Lịch sử được tải lại khi quay về màn chat; sự kiện đang reo/đang kết nối không hiện thành tin hoàn tất. API hiện giới hạn 100 cuộc gọi gần nhất của người dùng nên bong bóng cũ hơn chưa được phân trang.

- Mọi API Call liên quan đến Chat (lấy danh sách `threads`, gửi `messages`) được tự động sinh bằng Orval thông qua lệnh `npm run generate:api`.
- Các hook của Orval (như `useChatControllerGetThreads`) được cấu hình để dùng `customInstance` (Axios) và TanStack Query.
- Dữ liệu trả về (VD: `ChatThreadResponseDto`) được map vào `ChatListItemProps` trên giao diện, có bổ sung các trường mặc định chưa có từ API (như `isOnline`, `roleEmoji`).
- Việc format thời gian (`lastMessageAt`) được xử lý bởi `src/utils/date.ts` (`formatMessageDate`) để hiển thị thân thiện như "11:35" hoặc "Hôm qua".
- **Danh sách Hội Thoại (FamilyChatList):** Mảng danh sách các luồng chat (1-1 và Group) tại màn hình Family được tính toán tự động qua `useMemo`. Mảng này luôn tự động sắp xếp ưu tiên các cuộc hội thoại có `lastMessageAt` mới nhất lên đầu tiên, các hội thoại rỗng (chưa từng chat) sẽ tự động đẩy xuống cuối. Dựa vào trường `lastMessageSenderId` trả về từ API, hệ thống tự động chèn thêm tiền tố "Bạn: " vào nội dung tin nhắn nếu người gửi cuối cùng chính là người dùng hiện tại, mang lại trải nghiệm giống Zalo/Messenger.

## Ghi Chú Đặc Biệt

- **Ghi âm (expo-audio SDK 52+):**
  - Đã chuyển đổi hoàn toàn từ thư viện cũ `expo-av` sang `expo-audio` (native API chuẩn của Expo 52+).
  - Tích hợp hook `useAudioRecorderState(audioRecorder, 100)` để polling trạng thái và cường độ âm (`metering`) liên tục mỗi 100ms mà không làm lag app.
  - Xử lý vấn đề trên iOS: Bắt buộc gọi `setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true })` trước khi thu âm, nếu không sẽ bị văng exception `RecordingDisabledException`.
  - Hỗ trợ tính năng **Tạm dừng (Pause/Resume)** ngay khi thu âm, kết hợp "đóng băng" sóng âm.
  - Sửa lỗi nghe lại tin nhắn thoại Audio: Khi kết thúc (status `completed`), bắt buộc phải gọi `await player.seekTo(0)` kết hợp `await player.play()` để có thể nghe đi nghe lại nhiều lần.
- **Hiệu ứng Sóng âm (WaveformBar):** Tự động render dải sóng âm nhún nhảy linh hoạt (`react-native-reanimated` với `SharedValue`) thông qua thuật toán chuẩn hóa biên độ từ decibel (`minDb = -50`). Mở rộng layout linh hoạt cho cả chế độ Audio (Kid) và Text (Gõ chữ).
- **UX Thu Âm Trẻ Em:** Nhấn giữ nút micro ở chế độ KID sẽ chuyển sang màu xanh lá đặc trưng (Primary) và có haptic feedback. Khi thả ra sẽ gửi. Tự động thu gọn menu (auto-collapse) khi bắt đầu thu âm.
- **Thao Tác Component:** Tránh lồng `TouchableOpacity` bên trong nhau nếu không cần thiết. Với nút "Play Voice" trên danh sách, đã dùng cách quản lý `isPlaying` state và bắt sự kiện `onPress` ngay tại view đó để chặn bubble event mở phòng chat.

## Real-time & Socket.IO

- **Socket Events:** Sử dụng hook `useSocket` để lắng nghe các sự kiện `receive_message`, `user_typing`, và `message_status_update`.
  - **Singleton Pattern:** Hook `useSocket` đã được cấu hình chặt chẽ theo Singleton Pattern. Ứng dụng chỉ duy trì 1 kết nối duy nhất ở mọi màn hình, chống tình trạng component re-render làm sinh ra hàng chục kết nối ảo ngầm (gây spam gọi lại API API Invalidate).
- **Typing Indicator (Đang nhập):**
  - Trạng thái typing được lưu bằng `Set<string>` để hỗ trợ nhiều người cùng gõ trong Group Chat.
  - Sử dụng debounce (3s) để tự động tắt typing nếu người dùng ngừng gõ, và **hủy ngay lập tức** (clearTimeout + emit false) khi tin nhắn được gửi đi hoặc khi nhận được tin nhắn mới từ đối phương.
  - Tích hợp package `react-native-typing-animation` cho hiệu ứng 3 dấu chấm (hiển thị Avatar trong Group Chat).
- **Đồng bộ Dữ liệu (State Sync):**
  - Khi nhận sự kiện `receive_message`, app gọi `queryClient.invalidateQueries` để fetch lại danh sách tin nhắn từ Backend.
  - **Lưu ý quan trọng về Thứ tự (Sorting):** Component `FlatList` sử dụng thuộc tính `inverted={true}` nên mảng dữ liệu (data) bắt buộc phải theo thứ tự **mới nhất đến cũ nhất**. Backend (DynamoDB) phải đảm bảo trả về tin nhắn đã được sắp xếp `.descending()` để hiển thị chính xác ở vị trí cuối (bottom) màn hình. Không được dùng `.reverse()` ở frontend vì sẽ làm đảo ngược sai quy luật của inverted list.

## Trải Nghiệm Người Dùng (UX & Animations)

- **Optimistic Updates:** Khi người dùng gửi tin nhắn Text hoặc Audio (gửi nhanh), hệ thống ngay lập tức tạo một tin nhắn giả (với ID `temp-...`) và đẩy vào cache của TanStack Query qua `queryClient.setQueryData`. Đồng thời update cả thuộc tính `lastMessageSenderId` vào query danh sách `threads` để bên ngoài danh sách hội thoại hiển thị ngay tiền tố "Bạn: " mà không đợi reload.
  - Giúp tin nhắn hiện lên màn hình ngay lập tức mà không cần chờ API phản hồi (Audio sẽ tạm hiển thị text "[Tin nhắn thoại]").
  - Có cơ chế rollback (trả lại data cũ) nếu gọi API lỗi.
- **Gửi Media Đa Luồng (Ảnh & Video):**
  - Hỗ trợ chọn nhiều ảnh/video cùng lúc qua `expo-image-picker`. Các tệp được tạo tin nhắn ảo đồng loạt theo đúng thứ tự chọn.
  - Sử dụng kích thước gốc (`width`, `height`) để cấp phát sẵn khung hiển thị (placeholder) trong `MessageBubble`, chống giật/nhảy giao diện (layout shift).
  - Khi đang tải (Background Upload), ảnh sẽ bị làm mờ (sử dụng `blurRadius` của `expo-image`), video sẽ bị phủ lớp đen mờ. Đảm bảo trạng thái tải lên thân thiện và trực quan. Việc gửi diễn ra đồng thời bằng `Promise.allSettled`.
- **Giao diện & Gom cụm tin nhắn (Message Bubble & Grouping):**
  - **Thẩm mỹ (Aesthetics):** Tin nhắn của bản thân (isMe) dùng màu nền xanh lime nhạt (`bg-lime-500/50`), chữ tối màu (`text-slate-800`) và icon check màu primary, tạo cảm giác hiện đại, dễ đọc, không bị gắt. Tin nhắn đối phương giữ nền trắng viền nhạt.
  - **Gom cụm (Grouping):** Các tin nhắn liên tiếp do cùng một người gửi trong vòng 60 giây được gom lại thành cụm.
  - Chỉ tin nhắn cuối cùng mới có "đuôi" (tail) và hiển thị Avatar.
  - Tên người gửi chỉ hiện ở tin nhắn đầu tiên (trong group chat).
  - Cụm media (nhiều ảnh/video gửi cùng lúc) được ghép liền mạch nhờ cơ chế gom cụm này, không bị rời rạc.
  - **Lưới hiển thị Media nhóm (MediaGroupMessage):**
    - Quy chuẩn hiển thị nhóm ảnh/video: 2 media (chia đôi 50/50), 3 media (1 ảnh lớn trên + 2 ảnh dưới 50/50), từ 4 media trở lên (lưới 2x2 cân xứng với ô thứ 4 hiển thị overlay `+N`).
    - **Fix lỗi hình ảnh không tràn hết bóng chat:** Trong React Native Flexbox (Yoga), nếu truyền `flex` là các số lẻ nhỏ hơn 1 (ví dụ tỉ lệ aspect ratio `0.45`), tổng `flexGrow < 1` sẽ khiến engine không phân bổ 100% chiều ngang hàng, chừa lại khoảng trống bên phải làm lộ nền bóng chat. Khắc phục triệt để bằng cách luôn đặt `flex: 1` cho các item trên từng hàng cùng với `width: "100%"` và `height: "100%"`, giúp media luôn phủ kín 100% khung bóng chat (`containerWidth = 260`), đường chia giữa các ô luôn thẳng hàng và ngay ngắn.
  - Khoảng cách giữa các tin nhắn trong cùng cụm nhỏ hơn (`mb-1`) so với khoảng cách giữa các cụm (`mb-4`). Xử lý margin này được đặt ở thẻ `<View>` ngoài cùng để không làm lệch layout của phần Read Receipts bên dưới.
- **Smooth Animations:**
  - Thay vì dùng `Animated` mặc định của React Native (gây lỗi trong suốt/biến mất trên Android khi kết hợp với transformOrigin), đã chuyển hoàn toàn sang **`react-native-reanimated`** (với `useSharedValue`, `withTiming`).
  - Tin nhắn mới sẽ có hiệu ứng pop-up (`scale` từ 0 lên 1) sử dụng `Easing.out(Easing.ease)` giúp mượt mà mà không bị rung nảy (bounce).
  - Kỹ thuật "Visual Deception": Khi tin nhắn từ API trả về đè lên tin nhắn Optimistic, hệ thống nhận diện `preventDoubleBounce` để **chặn** không cho hiệu ứng pop-up chạy lại lần 2, đánh lừa thị giác người dùng một cách hoàn hảo.

## Mốc Thời Gian (Time Dividers)

- Hệ thống tự động chia mốc thời gian giữa các tin nhắn với logic:
  - **Hôm nay:** Nếu 2 tin nhắn cách nhau hơn 5 phút (kể cả khác người gửi), hiển thị `"Giờ:Phút HÔM NAY"`. Ngược lại (dưới 5 phút), các tin nhắn sẽ nối tiếp nhau mà không hiện mốc thời gian.
  - **Trong tuần:** Hiển thị `"Giờ:Phút, THỨ N"`.
  - **Khác tuần, trong năm:** Hiển thị `"Giờ:Phút [NGÀY] THG [THÁNG]"`.
  - **Khác năm:** Hiển thị `"Giờ:Phút [NGÀY] THG [THÁNG], [NĂM]"`.
  - Nếu không phải hôm nay, khoảng thời gian ngắt quãng để hiện mốc mới là **1 giờ**.
- Font size mốc thời gian được thiết kế nhỏ gọn, dễ nhìn (`text-[13px]`).

## Trạng thái Đã xem & Avatar (Read Receipts)

- Dữ liệu `readReceipts` được backend trả về nguyên bản dưới dạng Object `{ "userId": "lastReadMessageId" }`.
- **Logic Xác định Đã Xem:** Việc đối chiếu bằng phép nhỏ hơn (`<=`) trực tiếp với `messageId` không khả thi do UUID sinh ngẫu nhiên. Thay vào đó, FE áp dụng thuật toán tìm kiếm `index` của `lastReadMessageId` trong mảng `rawMessages`. Những tin nhắn đứng phía sau hoặc ngay tại index đó sẽ được đánh dấu là `isRead`.
- **Giao diện Avatar Seen:**
  - Hỗ trợ "thả" trực tiếp Avatar của những người đã xem xuống ngay góc phải dưới của tin nhắn y hệt trải nghiệm Messenger/Zalo. Kích thước Avatar được tinh chỉnh to rõ (`18px`).
  - Hỗ trợ Group Chat: Nếu nhiều người cùng xem 1 tin nhắn, các avatar sẽ xếp đè lên nhau thanh lịch.
  - Khắc phục lỗi bố cục bằng cách chuyển bottom-margin (`mb-1`/`mb-4`) ra thẻ `<View>` bao bọc ngoài cùng thay vì bong bóng chat, đảm bảo Avatar luôn hút sát hoàn hảo với tin nhắn (cách đúng 2px bằng `mt-0.5`).

## Xem Trước Tin Nhắn (Chat Preview Modal)

- Tại danh sách liên hệ (`FamilyChatList`), người dùng có thể **nhấn giữ** (`onLongPress`) vào một `ChatListItem` để mở Modal xem nhanh 5 tin nhắn gần nhất.
- Tích hợp `useQuery` gọi API trực tiếp thay vì mock data, hiển thị vòng xoay tải (ActivityIndicator) mượt mà trong lúc fetch data.

## Xử lý Lỗi & Workarounds

- **TanStack Query v5 vs Orval:** Quá trình generate API của Orval cho `useInfiniteQuery` có thể gây lỗi `TypeError: Cannot read property 'length' of undefined` do cấu trúc mảng Query Key không tương thích ở phiên bản hiện tại.
  - **Giải pháp:** Đã hardcode thủ công mảng khoá `queryKey: ['chatControllerGetMessages', chatId]` để vượt qua lỗi này.
  - **⚠️ CẢNH BÁO QUAN TRỌNG VỀ QUERY KEY:** Toàn bộ các luồng thao tác như **Invalidate Cache** (`socket.on('receive_message')`) hay **Optimistic Update** (`onMutate`) tại `app/chat/[id].tsx` BẮT BUỘC phải dùng chung đúng cái mảng cứng `['chatControllerGetMessages', chatId]`. Tuyệt đối không gọi ngược lại hàm `getChatControllerGetMessagesQueryKey` của Orval vì nó sẽ trả về mảng lệch pha, khiến UI không cập nhật tin nhắn mới mặc dù gọi API đã thành công.

## Cuộc gọi Thoại & Video (LiveKit)

- **Kiến trúc:** Chuyển đổi từ WebRTC thuần P2P sang sử dụng **LiveKit Server/Cloud** để cải thiện độ ổn định mạng, vượt tường lửa (TURN/STUN) tự động. Sử dụng package `@livekit/react-native`.
- **Cơ chế hoạt động:**
  - `ChatHeader` chỉ hiển thị nút gọi thoại và lịch sử cuộc gọi; nút gọi video đã được gỡ khỏi giao diện trò chuyện gia đình.
  - Khi ấn Gọi: Gọi API `GET /chat/call/token` từ BE để lấy LiveKit Token và WebSocket URL của LiveKit server. Đồng thời emit sự kiện `call_initiate` qua Socket.IO nội bộ để "báo chuông" cho đối phương.
  - **IncomingCallBanner:** Được đặt ở cấp độ Root (`app/_layout.tsx`) luôn lắng nghe `call_incoming` từ Socket.IO. Khi có chuông sẽ thả thẻ banner xuống (sử dụng Reanimated) kèm rung Haptic. Nếu bấm "Nghe", gọi API lấy Token và tham gia cùng một Room (chính là threadId).
  - **State Management:** Dùng `src/store/useCallStore.ts` (Zustand) để quản lý cờ `isIncoming`, `isCalling`, `callType`, và đóng/mở banner.
  - **Giao diện cuộc gọi (`app/call.tsx`):**
    - Sử dụng Component `<LiveKitRoom>` để bọc.
    - Component `<CallView>` lấy danh sách track (Camera, Mic) thông qua hooks `useTracks` từ LiveKit.
    - Hiển thị Remote Camera (người kia) tràn viền, Local Camera (bản thân) góc trên phải (PiP).
    - **Custom UI Controls:** Do LiveKit trên React Native chưa hỗ trợ sẵn các UI Component như web (`TrackToggle`, `DisconnectButton`), toàn bộ nút điều khiển (Tắt/Bật Mic, Camera, Cúp máy) được custom thủ công bằng các hook `useLocalParticipant` (chứa hàm `setMicrophoneEnabled`, `setCameraEnabled`) và `useRoomContext` (để gọi `room.disconnect()`).
  - **Lưu ý định danh cuộc gọi:** Để xác định người gọi là ai khi gửi sự kiện `call_initiate` qua Socket, thay vì dùng `memberMap` nội bộ (gây lỗi null), hệ thống truy xuất trực tiếp `name` từ `useAuthStore()` để đảm bảo dữ liệu luôn khả dụng.
  - **Optional Chaining trong Props Callback:** Các nút chức năng mở rộng (như nút gọi trong `ChatHeader`) truyền hàm callback dưới dạng tuỳ chọn (`onCall?: (type) => void`). Do đó, luồng bắt buộc sử dụng Optional Chaining (`onCall?.("AUDIO")`) để tránh sập app (crash) trong trường hợp prop này bị `undefined`.

### Hoàn thiện Call Lifecycle & Native Media (Mới nhất)

- `registerGlobals()` được gọi đúng một lần khi tải `NativeCall` trong `CallOverlay`; `AudioSession` được start/stop theo vòng đời màn hình gọi.
- Mobile xin quyền microphone/camera trước khi xin token và phát chuông, ngăn cuộc gọi ma khi thiết bị không đủ quyền.
- `useCallStore` dùng state machine rõ ràng (`OUTGOING_RINGING`, `INCOMING_RINGING`, `CONNECTING`, `CONNECTED`, các terminal states) thay cho các boolean rời rạc.
- LiveKit token chỉ lưu tạm trong Zustand, không truyền qua URL/navigation history.
- Socket signaling hỗ trợ đầy đủ initiate, accept, reject, cancel, end, busy, error. Người gọi tự hủy và đánh dấu `MISSED` sau 60 giây chưa được nhận; máy nhận có thêm 5 giây dự phòng để tín hiệu hủy tới trước khi tự dọn banner.
- Màn hình gọi tự publish microphone; video call publish thêm camera, có remote video, local PiP và cleanup khi rời phòng.

### Tối ưu UI/UX cuộc gọi

- Bổ sung trạng thái `PREPARING` để khóa thao tác trong lúc xin quyền và lấy LiveKit token, tránh double tap tạo nhiều phiên gọi.
- Phiên gọi đi lưu riêng `displayName`/`displayAvatarUrl` của người đối diện; màn hình không còn hiển thị nhầm tên người gọi.
- `setIncomingCall` chuẩn hóa `displayName`/`displayAvatarUrl` của cuộc gọi riêng từ `callerName`/`callerAvatarUrl`. Payload signaling có thể giữ thông tin hiển thị của máy gọi dành cho người nhận, nên máy nhận phải đổi góc nhìn này trước khi lưu phiên. Màn gọi đầy đủ và bubble thu nhỏ cùng dùng dữ liệu đã chuẩn hóa; nếu người gọi thiếu avatar thì dùng ảnh mặc định, không dùng ảnh của người nhận. Cuộc gọi nhóm giữ thông tin hiển thị gia đình.
- `CallScreen` được tách thành `CallRoom`, `CallStage`, `CallControls`, `CallStatus`, `ParticipantAvatar` và các hook timer/signaling; mỗi component giữ một trách nhiệm và dưới 200 dòng.
- Call surface sử dụng dark theme, gradient/scrim, status bar sáng, avatar pulse khi đổ chuông và đồng hồ thời lượng sau khi kết nối.
- Điều khiển hỗ trợ mic, camera, đổi camera trước/sau, trạng thái disabled, touch target tối thiểu 48px, accessibility label/state và haptic feedback.
- Incoming banner tính vị trí bằng safe-area inset, hiển thị avatar thật và khóa nút kèm spinner trong lúc nhận cuộc gọi.
- `ChatHeader` hỗ trợ light/dark mode, bỏ avatar/số thành viên/trạng thái online giả và chuẩn hóa vùng chạm cho các nút gọi.
- Nút loa ngoài dùng API audio route của LiveKit. `callAudioSession` cấu hình chế độ communication và ưu tiên Bluetooth → tai nghe dây → loa thoại → loa ngoài trước khi mount/kết nối `LiveKitRoom`. Trên iOS, policy native và default output cùng ưu tiên loa thoại; tắt loa ngoài sẽ bỏ override speaker. Bật loa có nền sáng, tắt loa trả về tai nghe đang kết nối hoặc loa thoại; thiết bị chỉ có loa ngoài sẽ báo không có đầu ra thay thế. Chỉ đổi trạng thái nút sau khi API chọn route hoàn tất.
- Khởi tạo, chuyển route và dọn audio session được xếp tuần tự để cleanup muộn của cuộc gọi cũ không dừng âm thanh cuộc gọi mới. Chờ Android quét được đầu ra trước khi mở phòng và các điều khiển. Test unit `node --test tests/call-audio-session.test.cjs` giả lập SDK; cần kiểm tra APK thật trên hai máy: gọi đi/đến, bật/tắt loa nhiều lần, kết thúc rồi gọi lại, và tai nghe dây/Bluetooth nếu có. Unit test không xác nhận đường âm thanh phần cứng.

### Audit Call Lifecycle

- `CallRoom` giữ status/socket mới nhất bằng refs và phát `call_cancel` hoặc `call_end` trong cleanup khi người dùng thoát bằng back gesture, hardware back hoặc navigation thay vì nút cúp máy.
- Giao diện gọi thoại dùng avatar/trạng thái ở giữa trên nền chuyển màu và ba nút lớn Loa, Tắt tiếng, Kết thúc ở cạnh dưới. Avatar chỉ hiển thị ở kích thước của khung. Nút Loa chọn đầu ra âm thanh qua `AudioSession`; cuộc gọi video vẫn giữ các điều khiển camera riêng. `CallOverlay` giữ `LiveKitRoom` ở Root Layout; nút thu nhỏ quay về app và để lại bubble nổi. Kéo bubble bằng vùng avatar/tên trong vùng màn hình an toàn; hai nút mở rộng/kết thúc là `Pressable` độc lập ngoài gesture kéo để chạm ngắn không bị nuốt. Các lớp nền và thanh điều khiển dùng định vị React Native trực tiếp để tránh lệch trên Android.
- Avatar trên màn gọi, tiêu đề chat cá nhân và cạnh tin nhắn dùng biểu tượng người khi thiếu ảnh hoặc tải lỗi. Kiểm tra trên development build với cuộc gọi đi/đến có avatar nhỏ, avatar lỗi và không có avatar, cùng cuộc gọi video để xác nhận lớp video vẫn hiển thị đúng.
- `useOutgoingRingback` được mount trong `CallRoom`, chỉ phát WAV đóng gói khi màn gọi thật đã hiển thị trạng thái `OUTGOING_RINGING`; màn fallback "Đang chuẩn bị cuộc gọi" không phát âm. Chuông vẫn phát khi cuộc gọi ở bubble nổi và player được giải phóng khi đối phương nghe máy, từ chối, hết thời gian, người gọi hủy hoặc component unmount. Không chỉnh global audio mode để tránh ghi đè audio route của LiveKit.
- Nút kết thúc luôn yêu cầu `room.disconnect()` và đóng overlay ngay, không chờ riêng `RoomEvent.Disconnected` (event có thể không đến khi đang kết nối). Cả kết thúc do timeout/đối phương cũng đi qua đường dọn phòng này; callback đóng overlay có chặn gọi lặp. `AudioSession` được stop khi unmount, kể cả nếu start vừa hoàn tất muộn.
- `livekit-client@2.22.3` được ghim phiên bản và vá qua `patch-package` sau cài đặt: xử lý `AbortSignal.reason` rỗng và môi trường React Native thiếu global `Event` trong luồng hủy kết nối. Xóa bản vá khi nâng lên phiên bản SDK đã sửa upstream.
- Cờ `didSignalEndRef` ngăn emit kết thúc hai lần khi người dùng đã bấm nút đỏ; terminal state từ phía đối phương cũng không phát ngược một sự kiện kết thúc dư thừa.
- Các thao tác mic/camera/camera flip chạy qua `useMediaDeviceAction`, khóa control trong lúc SDK xử lý và chuyển lỗi native thành cảnh báo thân thiện thay vì unhandled Promise rejection.

### Đồng bộ tin nhắn theo thread

Backend phải được cập nhật trước Mobile: room gia đình là `thread:FAMILY_<id>`; sự kiện tin nhắn, typing và read receipt mang `threadId`. Màn chat chỉ nhận đúng thread, ghép theo `messageId` vào các trang cache và đối chiếu lại lịch sử khi reconnect. Xác nhận từ REST xóa đúng tin tạm của lượt gửi, không rollback toàn bộ trang chứa tin khác.
