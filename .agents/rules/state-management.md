# QUY TẮC QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT RULES)

## 1. Zustand (Local/Global State)

- Tuyệt đối không dùng Redux hay React Context API cho việc quản lý state toàn cục.
- Cấu trúc Store: Tách biệt các store theo nghiệp vụ (VD: `useUserStore`, `useChoreStore`, `useGamificationStore`).
- Selector: Khi lấy state trong Component, bắt buộc lấy chính xác giá trị cần dùng để tránh re-render vô ích.
  - 🟢 ĐÚNG: `const stars = useGamificationStore((state) => state.stars);`
  - 🔴 SAI: `const { stars } = useGamificationStore();`

## 2. TanStack Query (Server State)

- Bất cứ dữ liệu nào kéo từ API (NestJS) như Bảng tin Locket, Lịch sử làm việc nhà đều phải dùng TanStack Query (React Query).
- Việc này giúp cache (lưu đệm) dữ liệu, tự động fetch lại (refetch) ở chế độ nền khi người dùng focus lại màn hình.

## 3. Offline-First (Optimistic UI)

- Đối với các thao tác Tích cực (Nhận sao, Hoàn thành việc nhà, Thả tim): Phải thực hiện **Optimistic Update** (cập nhật UI ngay lập tức trên máy khách) trước khi chờ API phản hồi.
- Nếu API thất bại, rollback (hoàn tác) lại state cũ và thông báo lỗi tế nhị. Điều này đảm bảo trẻ em không bao giờ phải thấy vòng quay Loading khó chịu.
