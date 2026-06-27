# 🤖 AI Assistant Entrypoint

Welcome to the **FindKids Chore Frontend (FE)** workspace!

This is a Turborepo Monorepo containing:

- `apps/web` (Next.js - Admin & Parent Dashboard)
- `apps/mobile` (Expo React Native - Parent & Kids App)

## 📌 Bắt Buộc (Critical Instructions for AI)

Trước khi viết hoặc sửa đổi bất cứ dòng code nào trong dự án này, AI **BẮT BUỘC** phải đọc và tuân thủ các tài liệu chỉ dẫn nằm trong thư mục `.agents/`:

1. **[Kỹ năng Cốt lõi - BẮT BUỘC ĐỌC](file://./.agents/skills/FINDKIDS_FE_SKILL.md)**
   Đây là tài liệu quan trọng nhất quy định về Tech Stack, cấu trúc State Management (Zustand, React Query) và Architecture.
2. **Quy tắc Giao tiếp API**: Xem `file://./.agents/rules/api-integration.md`.
3. **Quy tắc Kiểu dữ liệu**: Xem `file://./.agents/rules/typing-zod.md`.
4. **Quy trình Code (Workflows)**: Xem các file trong `file://./.agents/workflows/` (Ví dụ: tạo UI Component).
5. **Quy tắc Mã nguồn (Git Flow)**: Xem `file://./.agents/rules/git-standards.md`.

Tuyệt đối không sử dụng kiến thức mặc định để thiết kế cấu trúc thư mục. Mọi cấu trúc phải tuân theo tài liệu chuẩn trong `.agents/`.
