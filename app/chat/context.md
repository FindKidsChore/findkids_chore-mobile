# Bối Cảnh (Context) - Phân hệ Chat

Thư mục `app/chat` chứa các màn hình và logic liên quan đến tính năng Trò chuyện gia đình (Family Chat) bao gồm giao diện phòng chat, danh sách chat, ghi âm và nhắn tin.

## Cấu trúc

- `[id].tsx`: Màn hình phòng chat chính. Tự động thay đổi giao diện (UI) dựa trên Role (Kid hoặc Parent) lấy từ `useAuthStore`. Đã được refactor gọn gàng, chỉ chứa logic cốt lõi (Query, Socket, FlatList).
- Các thành phần UI được tách biệt tại `src/components/chat/`:
  - `ChatHeader`: Quản lý thanh tiêu đề, nút Back, và hiển thị Avatar/Tên (có hỗ trợ nhóm/cá nhân).
  - `ChatInputFooter`: Khung nhập liệu chat, quản lý chuyển đổi giữa nhập Text và Audio, tích hợp bàn phím và LayoutAnimation.
  - `MessageBubble`: Quản lý hiển thị bong bóng chat, hỗ trợ bo góc theo cụm (Grouping) và hiệu ứng xuất hiện (Pop-up).
  - `ChatListItem`: Hiển thị một phòng chat trong danh sách, có hỗ trợ phát audio ngay tại chỗ (in-place playback) và các huy hiệu chức năng.
  - `FamilyChatList`: Khung chứa toàn bộ danh sách liên hệ.

## Tích Hợp API (API Integration)

- Mọi API Call liên quan đến Chat (lấy danh sách `threads`, gửi `messages`) được tự động sinh bằng Orval thông qua lệnh `npm run generate:api`.
- Các hook của Orval (như `useChatControllerGetThreads`) được cấu hình để dùng `customInstance` (Axios) và TanStack Query.
- Dữ liệu trả về (VD: `ChatThreadResponseDto`) được map vào `ChatListItemProps` trên giao diện, có bổ sung các trường mặc định chưa có từ API (như `isOnline`, `roleEmoji`).
- Việc format thời gian (`lastMessageAt`) được xử lý bởi `src/utils/date.ts` (`formatMessageDate`) để hiển thị thân thiện như "11:35" hoặc "Hôm qua".

## Ghi Chú Đặc Biệt

- **UX Thu Âm Trẻ Em:** Nhấn giữ nút micro ở chế độ KID sẽ thay đổi màu sắc (đỏ) và có haptic feedback mạnh. Khi thả ra sẽ gửi.
- **Thao Tác Component:** Tránh lồng `TouchableOpacity` bên trong nhau nếu không cần thiết. Với nút "Play Voice" trên danh sách, đã dùng cách quản lý `isPlaying` state và bắt sự kiện `onPress` ngay tại view đó để chặn bubble event mở phòng chat.

## Real-time & Socket.IO

- **Socket Events:** Sử dụng hook `useSocket` để lắng nghe các sự kiện `receive_message` và `user_typing`.
- **Typing Indicator (Đang nhập):**
  - Trạng thái typing được lưu bằng `Set<string>` để hỗ trợ nhiều người cùng gõ trong Group Chat.
  - Sử dụng debounce (3s) để tự động tắt typing nếu người dùng ngừng gõ, và **hủy ngay lập tức** (clearTimeout + emit false) khi tin nhắn được gửi đi hoặc khi nhận được tin nhắn mới từ đối phương.
  - Tích hợp package `react-native-typing-animation` cho hiệu ứng 3 dấu chấm (hiển thị Avatar trong Group Chat).
- **Đồng bộ Dữ liệu (State Sync):**
  - Khi nhận sự kiện `receive_message`, app gọi `queryClient.invalidateQueries` để fetch lại danh sách tin nhắn từ Backend.
  - **Lưu ý quan trọng về Thứ tự (Sorting):** Component `FlatList` sử dụng thuộc tính `inverted={true}` nên mảng dữ liệu (data) bắt buộc phải theo thứ tự **mới nhất đến cũ nhất**. Backend (DynamoDB) phải đảm bảo trả về tin nhắn đã được sắp xếp `.descending()` để hiển thị chính xác ở vị trí cuối (bottom) màn hình. Không được dùng `.reverse()` ở frontend vì sẽ làm đảo ngược sai quy luật của inverted list.

## Trải Nghiệm Người Dùng (UX & Animations)

- **Optimistic Updates:** Khi người dùng gửi tin nhắn (hoặc thả tim), hệ thống ngay lập tức tạo một tin nhắn giả (với ID `temp-...`) và đẩy vào cache của TanStack Query qua `queryClient.setQueryData`.
  - Giúp tin nhắn hiện lên màn hình ngay lập tức mà không cần chờ API phản hồi.
  - Có cơ chế rollback (trả lại data cũ) nếu gọi API lỗi.
- **Message Grouping (Gom cụm tin nhắn):** Các tin nhắn liên tiếp do cùng một người gửi trong vòng 60 giây được gom lại thành cụm:
  - Chỉ tin nhắn cuối cùng mới có "đuôi" (tail) và hiển thị Avatar.
  - Tên người gửi chỉ hiện ở tin nhắn đầu tiên (trong group chat).
  - Khoảng cách giữa các tin nhắn trong cùng cụm nhỏ hơn (mb-1) so với khoảng cách giữa các cụm (mb-4).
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

## Xem Trước Tin Nhắn (Chat Preview Modal)

- Tại danh sách liên hệ (`FamilyChatList`), người dùng có thể **nhấn giữ** (`onLongPress`) vào một `ChatListItem` để mở Modal xem nhanh 5 tin nhắn gần nhất.
- Tích hợp `useQuery` gọi API trực tiếp thay vì mock data, hiển thị vòng xoay tải (ActivityIndicator) mượt mà trong lúc fetch data.

## Xử lý Lỗi & Workarounds

- **TanStack Query v5 vs Orval:** Quá trình generate API của Orval cho `useInfiniteQuery` có thể gây lỗi `TypeError: Cannot read property 'length' of undefined` do cấu trúc mảng Query Key không tương thích ở phiên bản hiện tại.
  - **Giải pháp:** Đã hardcode thủ công mảng khoá `queryKey: ['chatControllerGetMessages', chatId]` thay vì dùng hàm `getChatControllerGetMessagesQueryKey` do Orval sinh ra tại màn hình `[id].tsx` và `ChatListItem.tsx` để vượt qua lỗi này.
