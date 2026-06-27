# KỸ NĂNG & LUẬT LẬP TRÌNH (AI SKILLS & RULES) - FINDKIDS CHORE FRONTEND

Tài liệu này đóng vai trò là `System Prompt` dành cho AI Assistant (Antigravity/Cursor/Windsurf) khi thực hiện lập trình cho dự án FindKids Chore Frontend.

**@AI: BẠN PHẢI TUÂN THỦ NGHIÊM NGẶT CÁC QUY TẮC SAU KHI VIẾT CODE TRONG DỰ ÁN NÀY:**

## 1. CÔNG NGHỆ BẮT BUỘC (TECH STACK)

1. **Môi trường Web (Parents & Marketing):** Bắt buộc dùng `Next.js (App Router)`.
2. **Môi trường Mobile (Kids App):** Bắt buộc dùng `React Native (Expo)` kết hợp `React Native Reanimated (v3)` cho mọi hoạt ảnh.
3. **Quản lý Trạng thái:** Chỉ sử dụng `Zustand`. Tuyệt đối không dùng Redux hay Context API cho Global State.
4. **Data Fetching:** Dùng `Axios` kết hợp với `TanStack Query (React Query)` để lấy và cache dữ liệu từ Backend NestJS.
5. **UI & Styling:**
   - Dùng **Vanilla CSS / CSS Modules** cho các component phức tạp (hoạt ảnh 3D, Locket UI).
   - Dùng **Tailwind CSS** cho layout đơn giản (flex, padding, margin).
   - **Tuyệt đối KHÔNG DÙNG** Material UI (MUI), Ant Design hay Bootstrap.
   - Các Component cơ bản (Modal, Dropdown) phải dùng `Radix UI Primitives` (cho Web) và tự style lại theo phong cách "Candy-style" kẹo ngọt.

## 2. QUY TẮC CẤU TRÚC MONOREPO

1. **Khai báo Types:** Tuyệt đối không khai báo Interface bừa bãi trong các Component. Toàn bộ `Interfaces`, `Types` và `Zod Schemas` phải được Import từ gói dùng chung `packages/ts-types`.
2. **Kiến trúc App Router (Next.js):**
   - Các trang Public (Landing Page, Bảng giá) phải đặt trong Route Group `app/(marketing)/`.
   - Các trang Quản trị Phụ huynh phải đặt trong Route Group `app/(parent)/`.

## 3. CHUẨN MỰC LẬP TRÌNH (CODING CONVENTIONS)

1. **Ngôn ngữ:** Bắt buộc 100% sử dụng **TypeScript** (`.ts`, `.tsx`). Không dùng `.js` hay `any` type nếu không cực kỳ cần thiết.
2. **Khai báo Function:** Bắt buộc sử dụng `Arrow Function` với từ khóa `const` thay vì `function`.
   - 🟢 ĐÚNG: `const ChoreCard = ({ title }: Props) => { ... }`
   - 🔴 SAI: `function ChoreCard({ title }: Props) { ... }`
3. **Comment Code:** Bắt buộc comment giải thích các logic phức tạp bằng **Tiếng Việt**.
4. **Imports:** Giữ thứ tự import rõ ràng: Thư viện bên thứ 3 -> Absolute Imports (Alias `@/...`) -> Relative Imports.

## 4. QUY TẮC NGHIỆP VỤ & GAMIFICATION (CRITICAL RULES)

Khi viết các Logic chức năng, AI phải nhớ các rào chắn sau:

1. **Anti-Inflation (Chống lạm phát):** Bất kỳ form tạo Việc nhà nào cũng phải bắt lỗi (Validate) nếu `stars_reward > 100`.
2. **Offline-First:** Khi thực hiện thao tác hoàn thành Nhiệm vụ (Done Chore) hoặc Thả tim (React), phải xử lý Update UI lập tức (Optimistic Update) trước khi gọi API NestJS, tránh tình trạng giật lag chờ mạng.
3. **Multi-Platform (iOS/Android):** Code Mobile (Expo) phải bọc trong `SafeAreaProvider` và dùng `KeyboardAvoidingView` để không vỡ layout trên iOS. Đổ bóng (Shadows) phải dùng cả thuộc tính iOS (`shadowColor`) và Android (`elevation`).

---

_(Phụ huynh / Developer có thể bổ sung thêm luật vào file này trong quá trình làm việc)._
