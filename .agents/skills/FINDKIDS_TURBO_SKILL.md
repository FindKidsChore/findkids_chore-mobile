# KỸ NĂNG KIẾN TRÚC MONOREPO (TURBOREPO SKILLS)

Tài liệu này hướng dẫn AI cách thao tác cài đặt, build và quản lý hệ thống nhiều dự án con (Monorepo) của FindKids Chore.

## 1. Quản lý Thư viện (Dependencies)

- **Cài đặt thư viện:** Bắt buộc dùng cờ `--filter` hoặc chỉ định đúng workspace.
  - 🟢 ĐÚNG: `npm install dayjs --workspace=apps/web`
  - 🔴 SAI: `npm install dayjs` (tại thư mục gốc).
- **Thư viện dùng chung:** Các công cụ Lint (ESLint), Formatter (Prettier), hoặc Types (Zod) nên được cấu hình tại thư mục `packages/` và chia sẻ cho toàn dự án.

## 2. Xử lý Lỗi TypeScript (Shared Packages)

- Nếu AI sửa file `packages/ts-types/index.ts`, AI phải nhận thức được rằng: Sự thay đổi này sẽ ảnh hưởng ngay lập tức đến cả `apps/web` và `apps/mobile`.
- Lệnh cần gọi: Bất cứ khi nào sửa đổi `packages/ts-types`, hãy khuyên người dùng chạy lệnh `npm run build --filter=ts-types` (tùy cấu hình) để các App con nhận diện Type mới nhất.

## 3. Quy trình Chạy Dự án (Dev Server)

- Cấm AI đưa ra lệnh `npm start` cục bộ bên trong các thư mục con.
- Thay vào đó, AI phải dùng công cụ của Turborepo.
  - Ví dụ: `npm run dev` ở thư mục gốc (lệnh này sẽ dùng `turbo run dev` kích hoạt đồng loạt Web Next.js và Mobile Expo).
- Nếu máy tính người dùng yếu, khuyên người dùng chạy độc lập từng nền tảng bằng cờ `--filter`: `npm run dev --filter=mobile`.
