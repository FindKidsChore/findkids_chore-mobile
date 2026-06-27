# 🐙 Quy Tắc Quản Lý Mã Nguồn (Git Standards & Flow)

Tài liệu này quy định cách AI (và lập trình viên) thao tác với Git trong dự án Frontend.

## 1. Luồng Nhánh (Git Flow Branching Model)

Tuyệt đối tuân thủ luồng phân nhánh sau:
`feature/*` ➔ `develop` ➔ `release/*` ➔ `main`

- **`main`**: Nhánh Production (Web App Live & Mobile App Stores). KHÔNG BAO GIỜ commit trực tiếp vào nhánh này.
- **`release/*`**: Nhánh chuẩn bị đẩy lên Live. (Ví dụ: `release/v1.0.0`).
- **`develop`**: Nhánh tích hợp (Staging/Test). Nơi gom các tính năng lại để test chung.
- **`feature/*`**: Nhánh tạo ra từ `develop` để code UI/UX mới (Ví dụ: `feature/login-screen`).
- **`bugfix/*`**: Sửa lỗi trên nhánh `develop`.
- **`hotfix/*`**: Sửa lỗi khẩn cấp, rẽ nhánh từ `main`.

## 2. Tiêu Chuẩn Viết Commit (Conventional Commits)

AI **BẮT BUỘC** phải viết Commit Message bằng **Tiếng Anh (English)** theo cấu trúc Conventional Commits.

**Cấu trúc:** `<type>(<scope>): <subject>`

**Các `<type>` được phép dùng:**

- `feat`: Thêm giao diện, tính năng mới (New UI/Feature)
- `fix`: Sửa lỗi giao diện, lỗi logic (Bug fix)
- `chore`: Cập nhật cấu hình Next.js, Expo, thư viện lặt vặt
- `refactor`: Tối ưu hóa component, Zustand store
- `docs`: Cập nhật tài liệu (AGENTS.md, CLAUDE.md, README)
- `style`: Sửa lỗi CSS/Tailwind, format code, padding, margin
- `test`: Viết test case cho UI Components

**Ví dụ Commit Chuẩn:**

- `feat(auth): add google sign-in button`
- `fix(locket): fix layout overflow on small screens`
- `refactor(store): move auth state to zustand`
