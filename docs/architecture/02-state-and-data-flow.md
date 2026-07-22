# Quản lý Trạng thái & Giao tiếp API (Frontend Mobile)

Tài liệu này ghi chú lại các cơ chế quản lý dữ liệu (State Management) và cách Frontend giao tiếp với Backend trong dự án FindKids Chore.

## 1. Trạng thái toàn cục (Global State) với Zustand

Thay vì sử dụng Redux (quá cồng kềnh) hoặc Context API (dễ gây re-render toàn bộ app), dự án sử dụng **Zustand**.

**Ưu điểm đã áp dụng:**
- Cấu trúc thư mục: `src/store/` (`useAuthStore.ts`, `useChoreStore.ts`, `useFamilyStore.ts`).
- Code cực kỳ ngắn gọn, không cần bọc `<Provider>` ở file root gốc.
- Hỗ trợ tốt `persist` (Lưu trạng thái xuống bộ nhớ máy) để giữ phiên đăng nhập (Access Token/Refresh Token) bằng `AsyncStorage` (hoặc `SecureStore`).

## 2. Giao tiếp API & Caching với React Query + Orval

Để giải quyết bài toán "gọi API, hiển thị loading, bắt lỗi, và lưu cache dữ liệu", dự án không dùng `useEffect` kết hợp `fetch` truyền thống.

**Cơ chế:**
1. **Orval:** Đọc file OpenAPI (Swagger) từ Backend NestJS và tự động sinh ra mã nguồn TypeScript (các hàm fetch) cho Frontend. Lệnh chạy: `npm run generate:api`. Nhờ đó, FE và BE luôn đồng bộ kiểu dữ liệu (Type-Safe), tránh lỗi crash do BE đổi tên trường.
2. **TanStack React Query:** 
   - Tự động bọc các hàm fetch của Orval vào các Hook (ví dụ: `useGetFamilyChores()`).
   - Cung cấp sẵn các biến `isLoading`, `isError`, `data`.
   - **Cơ chế Cache:** Dữ liệu tự động được lưu đệm. Khi chuyển trang qua lại, dữ liệu được lấy từ cache hiển thị ngay lập tức (không bị chớp trắng màn hình), đồng thời ngầm gọi API (Background fetch) để cập nhật mới nếu cần.

Tóm lại, luồng dữ liệu ở FE được chia làm 2 phần rõ rệt:
- **Server State (Dữ liệu từ API):** Giao phó toàn bộ cho `React Query`.
- **Client State (Token, UI State, ID người dùng):** Giao phó cho `Zustand`.
