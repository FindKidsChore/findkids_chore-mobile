---
description:
---

# WORKFLOW: QUY TRÌNH QUẢN LÝ MÃ NGUỒN (GIT COMMIT & PR)

Để giữ cho lịch sử mã nguồn của dự án Monorepo luôn sạch sẽ và dễ dò lỗi, AI và Lập trình viên phải tuân thủ chuẩn Conventional Commits.

## 1. Cấu trúc Commit Message

Bắt buộc dùng định dạng: `<type>(<scope>): <mô tả tiếng Anh>`

### Các `type` hợp lệ:

- `feat`: Thêm tính năng mới (Ví dụ: `feat(mobile): Thêm màn hình Phòng thay đồ`).
- `fix`: Sửa lỗi (Ví dụ: `fix(web): Sửa lỗi hiển thị sai số sao trên Dashboard`).
- `ui`: Chỉnh sửa giao diện, style màu sắc, animation (Ví dụ: `ui(mobile): Thêm hiệu ứng pháo hoa khi nhận sao`).
- `refactor`: Viết lại code nhưng không đổi logic.
- `chore`: Cập nhật cấu hình, thư viện (Ví dụ: `chore(ts-types): Cập nhật Zod validation`).
- `docs`: Cập nhật tài liệu (như file này).

### Cờ `<scope>` (Phạm vi):

Vì đây là dự án Monorepo, bắt buộc phải có scope để biết Commit này đang sửa ở đâu:

- `(web)`: Thay đổi bên trong thư mục Web.
- `(mobile)`: Thay đổi bên trong thư mục Mobile.
- `(shared)` hoặc `(ts-types)`: Thay đổi ở gói dùng chung.

## 2. Quy trình Pull Request (PR)

- Không bao giờ Push thẳng (Direct push) vào nhánh `main` hoặc `master`.
- Phải tạo nhánh tính năng (Feature branch) theo cú pháp: `feat/ten-tinh-nang` hoặc `fix/ten-loi`.
- Trước khi tạo PR, bắt buộc chạy lệnh `npm run lint` ở thư mục gốc để đảm bảo không có lỗi TypeScript hay ESLint.
