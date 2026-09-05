# Chiến lược Caching Tên & Avatar cho Frontend (Single-Table Design)

## 📌 Bối Cảnh (Context)

Trong kiến trúc **Single-Table Design** của DynamoDB, bảng `FindKids_Chat` được thiết kế để tối ưu hóa tốc độ ghi và đọc tin nhắn. Vì vậy, bản ghi của mỗi tin nhắn (Message Record) **chỉ lưu trữ `senderId`** mà KHÔNG lưu kèm `senderName` hay `senderAvatar`.

Việc KHÔNG lưu cứng (denormalize) Tên và Avatar giúp hệ thống:

1. **Tiết kiệm dung lượng lưu trữ:** Hàng triệu tin nhắn sẽ không bị phình to bởi dữ liệu trùng lặp.
2. **Chống dữ liệu rác (Stale Data):** Nếu người dùng thay đổi Avatar hoặc Tên, chúng ta không cần phải quét và cập nhật hàng triệu dòng tin nhắn cũ trong lịch sử. Toàn bộ lịch sử chat tự động áp dụng Tên/Avatar mới.

## 🚀 Hướng Dẫn Tích Hợp Cho Frontend (FE Integration Strategy)

Vì Backend chỉ trả về `senderId`, Frontend (Web, Mobile App) bắt buộc phải triển khai cơ chế **Local Dictionary Cache** (Lưu tạm cục bộ) để map `senderId` ra Tên và Avatar hiển thị cho người dùng, đảm bảo không có độ trễ (Zero Delay).

### 1. Khởi tạo Cache (Lúc mở App / Mở Group)

Khi người dùng truy cập vào ứng dụng hoặc một luồng chat (Thread/Family), FE sẽ gọi API một lần duy nhất để tải về danh sách thành viên của nhóm đó:

- **API Đề xuất:** `GET /api/v1/families/{familyId}/members`
- **Lưu vào State Management:** FE sẽ bóc tách kết quả và lưu vào RAM (dùng Redux, Zustand, React Context, hoặc Bloc) dưới định dạng Dictionary (Key-Value) để tra cứu siêu tốc (O(1)):

```json
{
  "user_123": {
    "name": "Bé Cún",
    "avatar": "https://s3.amazonaws.com/dog.png",
    "role": "KID"
  },
  "user_456": {
    "name": "Bố",
    "avatar": "https://s3.amazonaws.com/dad.png",
    "role": "PARENT"
  }
}
```

### 2. Xử lý khi tải Danh sách Tin nhắn (Fetch Messages)

Khi gọi API `GET /api/v1/chat/threads/{threadId}/messages`, FE sẽ duyệt qua mảng kết quả.
Thay vì hiển thị chuỗi `senderId` thô kệch, FE dùng `senderId` làm khóa (key) để "tra từ điển" trong Cache và render UI:

```javascript
// Ví dụ logic ReactJS map tin nhắn
const messageList = messages.map((msg) => {
  const senderProfile = memberCache[msg.senderId] || {
    name: "Unknown",
    avatar: "default.png",
  };

  return (
    <MessageBubble
      text={msg.content}
      senderName={senderProfile.name}
      avatar={senderProfile.avatar}
    />
  );
});
```

### 3. Xử lý khi nhận Tin nhắn Real-time (Socket.io)

Khi có sự kiện Socket `chat.message.new` bắn về máy khách:

- Tin nhắn mới sẽ chứa `senderId`.
- FE tiếp tục tra cứu cuốn từ điển `memberCache`. Vì các thành viên gia đình đã được tải từ trước, FE sẽ lập tức có Tên và Avatar để vẽ bong bóng chat mà **không phải gọi thêm bất kỳ API nào**.

### 4. Xử lý Trường hợp Ngoại lệ (Edge Case: Thành viên mới tham gia)

**Tình huống:** Trong lúc màn hình Chat đang mở, có một người dùng mới được thêm vào Gia đình và người đó gửi tin nhắn ngay lập tức. Lúc này `memberCache` chưa có ID của người mới.

**Cách giải quyết:** FE thực hiện một cơ chế Fallback tĩnh:

```javascript
if (!memberCache[msg.senderId]) {
  // 1. Tạm thời hiển thị "Đang tải..." hoặc Avatar mặc định
  // 2. Lặng lẽ gọi API fetch thông tin của riêng user này:
  // GET /api/v1/users/{msg.senderId}/profile
  // 3. Update kết quả vào memberCache
}
```

## ✅ Kết luận

Phương pháp này là **Chuẩn Công Nghiệp (Industry Standard)** được áp dụng rộng rãi bởi Messenger, Zalo, Slack, Telegram. Nó vừa giúp Backend giảm thiểu áp lực tính toán (Cross-service Join), vừa giúp Frontend hoạt động mượt mà và linh hoạt.
