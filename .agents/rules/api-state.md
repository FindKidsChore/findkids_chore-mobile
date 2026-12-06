# API and State

## Server state

- Dùng client/hook Orval trong `src/api/` và Axios chung tại `src/api/axios.ts`; không lặp endpoint trong component.
- TanStack Query quản lý dữ liệu server. Sau mutation, invalidate hoặc cập nhật đúng query key.
- Chỉ optimistic update khi có rollback rõ và thao tác đủ an toàn; không bắt buộc cho duyệt việc, trao sao, auth hoặc hành động khó hoàn tác.
- Lỗi cho người dùng viết tiếng Việt, ngắn và có hướng xử lý. Không log token, PIN hoặc payload riêng tư.

## Client state

- Zustand dành cho state xuyên route như auth, family selection, chore selection và call state machine; state form/modal tạm thời giữ cục bộ.
- Ưu tiên selector hẹp khi hợp lý. Không sao chép server state vào Zustand nếu Query đã quản lý tốt.
- Socket.IO dùng cho realtime; REST/Query vẫn là nguồn đồng bộ bền vững.
- Không tự tạo offline queue chung khi chưa có yêu cầu và chiến lược xử lý xung đột.
- Call tuân theo state machine trong `useCallStore`, không thêm boolean trùng nghĩa.
