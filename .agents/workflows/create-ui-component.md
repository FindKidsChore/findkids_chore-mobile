# WORKFLOW: QUY TRÌNH TẠO COMPONENT MỚI (CREATE UI COMPONENT)

Quy trình chuẩn 4 bước khi AI hoặc Lập trình viên nhận yêu cầu tạo một UI Component mới (Ví dụ: Nút bấm, Thẻ Việc nhà).

## Bước 1: Xác định Môi trường (Environment Check)

- Hỏi rõ Component này dành cho `apps/web` (Next.js) hay `apps/mobile` (Expo).
- Nếu là Web: Tạo file `.tsx` và file `.module.css` (nếu cần style phức tạp) trong thư mục `apps/web/src/components/`.
- Nếu là Mobile: Tạo file `.tsx` trong `apps/mobile/src/components/`, dùng `StyleSheet.create`.

## Bước 2: Khai báo Kiểu dữ liệu (Props Typing)

- Tuyệt đối không dùng `any`.
- Nếu Component dùng chung một mô hình dữ liệu (VD: Dữ liệu User), phải import type từ `packages/ts-types`.
- Nếu Component có Props nội bộ, khai báo `interface Props { ... }` ở ngay đầu file.

## Bước 3: Áp dụng Quy tắc Kẹo ngọt (Candy-style Styling)

- Web: Dùng TailwindCSS để dàn trang (`flex`, `p-4`). Dùng CSS Modules cho hiệu ứng Hover/Animation. Đảm bảo góc bo tròn (`rounded-xl` trở lên).
- Mobile: Thêm Drop Shadow cho iOS và Elevation cho Android. Dùng `Reanimated` nếu có tương tác chạm.

## Bước 4: Kiểm thử Nhanh (Sanity Check)

- Đảm bảo tên Component được viết hoa chữ cái đầu (PascalCase).
- Đảm bảo đã bọc `memo` nếu Component nhận dữ liệu tĩnh hoặc nằm trong danh sách dài (như Locket Feed) để tối ưu hiệu suất.
