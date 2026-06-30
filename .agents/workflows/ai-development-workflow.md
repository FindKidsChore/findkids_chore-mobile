# WORKFLOW: QUY TRÌNH PHÁT TRIỂN TÍNH NĂNG MỚI DÀNH CHO AI (AI DEVELOPMENT WORKFLOW)

Để đảm bảo tính tổ chức, tránh sai sót và quản lý mã nguồn chặt chẽ, AI **BẮT BUỘC** phải tuân thủ quy trình sau mỗi khi nhận yêu cầu code một giao diện (UI/feature) hoặc sửa lỗi (bug/fix) mới:

## 1. Đọc Bối Cảnh và Lập Kế Hoạch (Context & Planning)

- Đối với các màn hình hoặc component đã từng được phát triển trước đó, AI **BẮT BUỘC** phải tìm và đọc kỹ file `context.md` của module đó để hiểu rõ cấu trúc UI và state hiện tại trước khi suy nghĩ phương án.
- Sau khi nắm rõ bối cảnh, AI **BẮT BUỘC** phải phân tích yêu cầu của User và tạo một **Bản Kế Hoạch Triển Khai (Implementation Plan)** chi tiết.
- Trình bày kế hoạch này và đợi User xem xét. AI **KHÔNG ĐƯỢC PHÉP** tự ý viết code, sửa file hay thực thi lệnh khi kế hoạch chưa được User chốt (approve).

## 2. Tạo và Chuyển Nhánh (Git Branching)

- **Chỉ sau khi User đã chốt bản kế hoạch**, AI mới được tiến hành bước tiếp theo.
- Trước khi thực hiện viết hoặc sửa bất kỳ dòng code nào, AI **BẮT BUỘC** phải tạo và chuyển sang một nhánh Git mới tương ứng với tính năng/lỗi đó.
- Tên nhánh phải tuân thủ quy tắc quy định tại file `git-standards.md` (Ví dụ: `git checkout -b feature/ui-dashboard` hoặc `git checkout -b bugfix/fix-modal-crash`).

## 3. Thực Thi Code (Execution)

- Sau khi đã chắc chắn đang ở đúng nhánh (branch) mới tạo và có kế hoạch đã được duyệt, AI mới chính thức bắt đầu thực thi việc sinh code, sửa file.
- **Kiểm tra Kỹ năng (Skill Checks):** Trước khi viết code, AI **BẮT BUỘC** phải rà soát qua thư mục `.agents/skills/` (Ví dụ: `frontend-ui-engineering`) để xem dự án có yêu cầu bắt buộc nào về mặt kỹ thuật không. AI phải áp dụng chính xác cấu trúc Component, Styling, và Animation.
- **Quy tắc Comment Code:** AI **BẮT BUỘC** phải thêm comment (chú thích) rõ ràng cho các dòng code liên quan tới side-effects (`useEffect`), call API, hoặc custom hooks phức tạp.

## 4. Cập Nhật Kho Tài Liệu Học Thuật & Bối Cảnh (Documentation Updates)

- Ngay sau khi hoàn thành code giao diện, AI **BẮT BUỘC** phải cập nhật lại file `context.md` của component/page vừa xử lý để bảo toàn "bộ não" kỹ thuật (tham khảo `feature-context.md`).
- Đặc biệt chú ý hệ thống thư mục `docs/`. Dự án phục vụ học tập, báo cáo Khóa luận, nên AI **BẮT BUỘC** phải tự động sinh thêm/cập nhật tài liệu:
  - **LƯU Ý VỀ MERMAID:** Mọi sơ đồ sinh ra trong các file Markdown (`.md`) thuộc thư mục `docs/` **BẮT BUỘC** phải tuân thủ quy tắc tại `rules/mermaid-diagram-standards.md`.
  - **`docs/diagrams/<feature>/`**: [QUAN TRỌNG TỐI CAO] BẮT BUỘC phải tuân thủ tuyệt đối bộ luật tại `rules/plantuml-diagram-standards.md` để sinh ra bộ sơ đồ PlantUML (Activity, Sequence, Component) vào thư mục riêng biệt.
  - **`docs/code-flows/`**: [QUAN TRỌNG] BẮT BUỘC tuân thủ luật tại `rules/code-flow-documentation-standards.md` để sinh ra tài liệu giải thích luồng code Frontend, BẮT BUỘC phải có siêu liên kết tương đối (Relative Path) trỏ trực tiếp đến số dòng code.
  - **`docs/concepts/`**: Nếu dùng công nghệ/hook mới, sinh file giải thích lý thuyết (tuân thủ `concept-documentation.md`).

## 5. Tổng Kết và Thuyết Trình (Feature Presentation)

- Cuối cùng, AI **BẮT BUỘC** phải thực thi quy trình tại file `feature-presentation.md` để tạo báo cáo tổng kết và kịch bản thuyết trình bảo vệ trước hội đồng (lưu vào `docs/presentations/`).

## 6. Quy Tắc Chặt Chẽ Về Lưu Trữ (Commit & Push)

- AI **TUYỆT ĐỐI KHÔNG ĐƯỢC TỰ ĐỘNG** thực hiện lệnh `git commit` hay `git push` sau khi code xong.
- Các lệnh lưu lịch sử mã nguồn (commit/push) chỉ được phép thực thi **KHI VÀ CHỈ KHI** User có yêu cầu rõ ràng. Mặc định AI chỉ được viết code và dừng lại chờ User đánh giá.
