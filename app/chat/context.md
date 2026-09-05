# Bối Cảnh (Context) - Phân hệ Chat

Thư mục `app/chat` chứa các màn hình và logic liên quan đến tính năng Trò chuyện gia đình (Family Chat) bao gồm giao diện phòng chat, danh sách chat, ghi âm và nhắn tin.

## Cấu trúc

- `[id].tsx`: Màn hình phòng chat chính. Tự động thay đổi giao diện (UI) dựa trên Role (Kid hoặc Parent) lấy từ `useAuthStore`.
  - Hỗ trợ chế độ nhắn tin văn bản (Text) cho phụ huynh/trẻ lớn.
  - Hỗ trợ chế độ tin nhắn thoại (Audio/Voice) khổng lồ cho trẻ nhỏ chưa biết chữ (KID).
  - Tích hợp `KeyboardAvoidingView` và `LayoutAnimation` để quản lý giao diện khi bàn phím mở hoặc khi bật chế độ thu âm.
- Thành phần UI được dùng chung tại `src/components/chat/`:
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
