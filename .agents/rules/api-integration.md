# QUY TẮC TÍCH HỢP API & LỖI (API & ERROR HANDLING RULES)

## 1. Giao Tiếp NestJS Backend

- Mọi truy vấn REST API phải đi qua file service riêng (VD: `services/api/chores.ts`), **tuyệt đối không** gọi lệnh `axios.get(...)` trực tiếp bên trong giao diện (UI Components).
- Bắt buộc xử lý lỗi bằng khối `try...catch` và phải log lỗi ra console trong lúc dev, nhưng hiển thị lỗi (Toast/Alert) cho user bằng tiếng Việt, ngôn ngữ thân thiện.

## 2. Mutations với TanStack Query

- Khi POST/PUT/DELETE dữ liệu, bắt buộc dùng `useMutation` của TanStack Query.
- Phải kết hợp hàm `onMutate` để thực hiện **Optimistic Update** (cập nhật giao diện trước khi API chạy xong).
- Phải có hàm `onSettled` hoặc `onSuccess` để `invalidateQueries` (làm mới dữ liệu) sau khi gọi API, giúp màn hình luôn đồng bộ.

## 3. Chế độ Mất Mạng (Offline Queue)

- Nếu API gọi lỗi do mạng (`network error`), không được văng lỗi làm sập App.
- Lưu tạm hành động vào `AsyncStorage` (Mobile) để tự động gọi lại (retry) khi kết nối mạng phục hồi.
