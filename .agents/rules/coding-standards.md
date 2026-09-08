# QUY TẮC ĐẶT TÊN VÀ CẤU TRÚC CODE (CODING STANDARDS & ARCHITECTURE) - FRONTEND

Để giữ cho mã nguồn dễ đọc, đồng bộ và dễ bảo trì, AI và Lập trình viên **BẮT BUỘC** tuân thủ các quy ước sau.

## 1. Quy Ước Đặt Tên (Naming Conventions)

- **Tên Component / Class / Interface / Type:** Sử dụng `PascalCase`. Ví dụ: `ChoreCard.tsx`, `UserProfile.tsx`, `IUser`, `CreateChorePayload`.
- **Tên File (Non-component):** Sử dụng `kebab-case` cho các file hooks, utils, store. Ví dụ: `use-auth.ts`, `date-utils.ts`, `chore-store.ts`.
- **Tên Biến, Hàm (Variables, Methods):** Sử dụng `camelCase`. Ví dụ: `handleLogin()`, `isAuthenticated`, `totalStars`.
- **Tên Hằng số (Constants):** Sử dụng `UPPER_SNAKE_CASE`. Ví dụ: `MAX_STARS_REWARD = 100`, `API_BASE_URL`.

## 2. Kiến Trúc Sạch (Clean Architecture & SRP)

- **Phân tách Trách nhiệm (Separation of Concerns):**
  - **UI Components:** Chỉ nhận `props` và render giao diện. Tuyệt đối không gọi API trực tiếp hoặc chứa logic xử lý state phức tạp nếu không cần thiết.
  - **Custom Hooks (`hooks/`):** Chứa logic xử lý side-effects, gọi API (thông qua React Query), và tương tác với Global Store (Zustand). UI Components gọi hooks để lấy data và hàm xử lý.
  - **Store (`store/`):** Nơi chứa Global State (Zustand). Chỉ lưu những state thực sự cần chia sẻ giữa nhiều component (như User Profile, Theme, Auth State).
- **Single Responsibility Principle (SRP):** Mỗi Component hoặc hàm (Function) chỉ nên làm một việc duy nhất. Nếu Component quá 200 dòng, xem xét tách thành các component con nhỏ hơn.

## 3. Quy tắc Comment Code

- Chỉ viết Comment để giải thích **"TẠI SAO"** lại viết đoạn code như vậy (ví dụ: các Workaround cho lỗi trình duyệt, logic animation phức tạp, hoặc các Business Rule đặc biệt).
- **Không** comment những thứ hiển nhiên (VD: `// Nút đăng nhập` ngay trên `<button>Login</button>`).
- Bắt buộc dùng comment mô tả (`/** ... */`) (JSDoc/TSDoc) cho các Component dùng chung (Shared Components), Custom Hooks phức tạp, hoặc các Interface quan trọng.

## 4. Kiến Trúc Next.js App Router (Nếu dùng Web)

- Sử dụng `Server Components` mặc định để tối ưu SEO và tốc độ tải trang. Chỉ thêm `"use client"` khi component thực sự cần tương tác (onClick, useState, useEffect).
- Tách biệt rõ ràng các file `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx` theo chuẩn App Router.
- Components đặt trong folder của route tương ứng nếu chỉ dùng riêng cho trang đó. Các component dùng chung đưa vào thư mục `components/shared` hoặc `components/ui`.

## 5. Kiến Trúc Expo / React Native (Nếu dùng Mobile)

- Sử dụng Navigation chuẩn của Expo Router.
- Xử lý Animation thông qua `React Native Reanimated`. Luôn dùng `useSharedValue` và `useAnimatedStyle` để đảm bảo animation chạy mượt mà trên UI Thread 60fps.
- Luôn kiểm tra giao diện trên cả iOS (SafeArea, KeyboardAvoidingView) và Android.

## 6. Quy Trình Chẩn Đoán Lỗi Giao Diện Trực Quan (Visual Bug Diagnosis Protocol)

Khi người dùng phản ánh hoặc gửi ảnh chụp màn hình báo lỗi layout (lệch lề, hở viền, không tràn khung/bóng chat, bị cắt xén, chồng chéo):

- **Tuyệt đối không đoán mò:** Không được chỉ đọc lướt code rồi phỏng đoán nguyên nhân mà không có căn cứ xác thực.
- **Inspect trực quan bằng pixel:** Ngay khi nhận ảnh chụp, AI phải chủ động phân tích ảnh (cắt crop vùng lỗi, đo đạc kích thước tọa độ pixel, inspect mã màu RGB của các dải màu hở/thừa) để tìm ra chính xác phần tử nào đang bị lệch bao nhiêu pixel và màu nền hở ra thuộc về component nào.
- **Soi từ ranh giới tổng thể (Boundary First):** Luôn xem xét ranh giới giữa container cha và các component con trước để phát hiện lỗi margin/padding/flex trước khi soi vào chi tiết nội dung hiển thị bên trong từng item.
