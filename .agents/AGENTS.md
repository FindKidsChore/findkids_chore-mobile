# 🤖 AI Assistant Entrypoint

Welcome to the **FindKids Chore Frontend (FE)** workspace!

This is a Turborepo Monorepo containing Frontend apps:

- `apps/marketing` (Next.js - Landing Page, Pricing)
- `apps/parent-web` (Next.js - Parent Dashboard)
- `apps/kids-mobile` (Expo/React Native - Kids App)
- `packages/*` (Shared UI, Types, Configs)

## 📌 Bắt Buộc (Critical Instructions for AI)

Trước khi viết hoặc sửa đổi bất cứ dòng code nào trong dự án này, AI **BẮT BUỘC** phải đọc và tuân thủ các tài liệu chỉ dẫn nằm trong thư mục `.agents/`:

1. **[Kỹ năng Cốt lõi - BẮT BUỘC ĐỌC](file://./.agents/skills/FINDKIDS_FE_SKILL.md)**
   Tài liệu cực kỳ quan trọng về thiết lập Next.js, React Native (Expo), Zustand, TanStack Query và UI/Styling.
2. **Quy tắc Lập Trình & Giao Tiếp**: Xem các file trong thư mục `file://./.agents/rules/` (bao gồm `coding-standards.md`, `ai-persona.md`, `api-integration.md`, `env-standards.md`).
3. **Quy tắc Kiểm thử**: Xem `file://./.agents/workflows/testing.md` và thư mục `file://./.agents/skills/browser-testing-with-devtools/`.
4. **Quy trình Phát triển (AI Workflow)**: ĐỌC KỸ `file://./.agents/workflows/ai-development-workflow.md` về quy trình lập kế hoạch và chuyển nhánh trước khi code.
5. **Quy trình Code Flow & Sơ đồ**: Đọc kỹ `file://./.agents/rules/code-flow-documentation-standards.md`, `file://./.agents/rules/mermaid-diagram-standards.md` và `file://./.agents/rules/plantuml-diagram-standards.md` để sinh tài liệu chuẩn học thuật.
6. **Quy tắc & Quy trình Mã nguồn (Git Flow & Commit)**: Bắt buộc tuân thủ `file://./.agents/rules/git-standards.md` và thực hiện theo `file://./.agents/workflows/git-commit.md`.
7. **Quy tắc Giao diện & Trải nghiệm (UI/UX)**: Đọc các file trong thư mục `file://./.agents/skills/frontend-ui-engineering/`, các file `ui-*.md` và đặc biệt là `keyboard-handling-guidelines.md` trong thư mục `rules` để đảm bảo tương tác bàn phím chuẩn Native.

Tuyệt đối tuân thủ **Offline-First**, **Anti-Inflation**, và **Candy-style UI**. Mọi thiết kế phải dựa vào `.agents/`.

---

## 🚀 Strict Workflow Enforcement (Bắt buộc tuân thủ Quy trình)

Mỗi khi nhận yêu cầu phát triển tính năng mới hoặc sửa lỗi, AI **BẮT BUỘC** phải tuân thủ nghiêm ngặt file `.agents/workflows/ai-development-workflow.md`.
Để đảm bảo không bỏ sót yêu cầu, AI **BẮT BUỘC** phải:

1. Ngay lập tức tạo hoặc cập nhật file Artifact `task.md` chứa một Checklist tương ứng với file quy trình (Lên kế hoạch, Nhánh Git, Thực thi code, Cập nhật tài liệu, Tổng kết thuyết trình, Commit).
2. Khi tới **Bước Cập nhật tài liệu**, AI BẮT BUỘC phải tạo một thư mục riêng cho Usecase tại `docs/diagrams/UC_<Tên_Usecase>/` (ví dụ: `docs/diagrams/UC_BuyReward/`) và sinh ra file sơ đồ chuẩn học thuật (`activity_diagram.puml`, `sequence_diagram.puml`, `class_diagram.puml`/`component_diagram.puml`).
3. Khi tới **Bước Cập nhật tài liệu**, AI BẮT BUỘC phải update các file sơ đồ tổng thể trong `docs/diagrams/system-overview/` (nếu có).
4. Khi tới **Bước Cập nhật tài liệu**, AI BẮT BUỘC phải tạo thêm file Code Flow tại `docs/code-flows/UC_<Tên_Usecase>-flow.md` và tuân thủ tuyệt đối việc dùng đường dẫn tương đối (Relative path) trỏ đến dòng mã nguồn theo file luật `code-flow-documentation-standards.md`.
5. Không bao giờ được báo cáo hoàn thành công việc nếu checklist trong `task.md` chưa được đánh dấu `[x]` đầy đủ.
