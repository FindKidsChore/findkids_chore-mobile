# WORKFLOW: QUY TRÌNH VIẾT TÀI LIỆU CÔNG NGHỆ (CONCEPT DOCUMENTATION)

Để đảm bảo dự án luôn có sẵn nguồn tài nguyên giải trình công nghệ phục vụ cho việc viết báo cáo, làm đồ án hoặc đào tạo thành viên mới, AI **BẮT BUỘC** phải tuân thủ quy trình tạo tài liệu Concept sau đây:

## 1. Khi Nào Cần Viết Tài Liệu Concept?

AI **BẮT BUỘC** phải tự động nhận diện và đề xuất viết tài liệu Concept (vào thư mục `docs/concepts/`) khi gặp một trong các trường hợp sau:

- Khi tích hợp một **Công nghệ / Thư viện / Dịch vụ bên thứ ba mới** vào dự án (Ví dụ: Zustand, TanStack Query, Radix UI, Lottie/Reanimated).
- Khi áp dụng một **Kiến trúc Hệ thống hoặc Design Pattern mới** (Ví dụ: Micro-frontend, Server Components, Optimistic Updates, Render Props).
- Khi triển khai một **Giải pháp Kỹ thuật phức tạp** cần được giải thích lý do lựa chọn (Ví dụ: Tại sao dùng Zustand thay vì Redux, tại sao dùng Server Actions thay vì API Route truyền thống).

## 2. Vị trí Lưu trữ và Naming Convention

- Tất cả tài liệu giải thích công nghệ phải được lưu tại thư mục: `docs/concepts/`
- Tên file phải được **đánh số thứ tự tăng dần** để dễ đọc và phân loại theo tiến độ dự án.
  - Ví dụ: `1-zustand-state-management.md`, `2-react-query-caching.md`, `3-optimistic-ui.md`...
- Định dạng bắt buộc là `.md` (Markdown).

## 3. Nội dung Bắt buộc của Tài liệu Concept

Mỗi tài liệu Concept phải được trình bày theo ngôn ngữ dễ hiểu, có tính ứng dụng cao để copy vào báo cáo (Report), bao gồm 4 phần chính:

### Phần 1: Bài toán (The Problem)

- Giải thích vấn đề thực tế: Tại sao lại cần công nghệ này? Nếu không dùng nó thì dự án sẽ gặp hậu quả gì (giật lag, prop drilling, khó bảo trì UI)?

### Phần 2: Giải pháp & Khái niệm (The Solution & Concept)

- Giải thích công nghệ đó là gì bằng ngôn ngữ bình dân, tránh dùng quá nhiều thuật ngữ học thuật khó hiểu.
- Nêu rõ cách công nghệ đó giải quyết bài toán ở Phần 1.

### Phần 3: Luồng hoạt động trong Dự án (Implementation Flow)

- **BẮT BUỘC** phải có Sơ đồ **Mermaid Diagram** (Flowchart hoặc Sequence Diagram) để minh họa trực quan luồng state hoặc component tree.
- **LƯU Ý QUAN TRỌNG:** Khi vẽ Sequence Diagram, **BẮT BUỘC** phải tuân thủ nghiêm ngặt quy tắc tại file `rules/mermaid-diagram-standards.md`.
- Mô tả chi tiết các bước UI tương tác và cập nhật dữ liệu trong bối cảnh thực tế của dự án.

### Phần 4: Điểm sáng công nghệ (Technical Highlights)

- Tóm tắt các "từ khóa ăn điểm" (buzzwords) và lợi ích cốt lõi để User có thể dùng làm tư liệu bảo vệ đồ án/chấm điểm (Ví dụ: Zero Layout Shift, 60fps Animation, Component Reusability, Server-side Rendering).

---

**LƯU Ý DÀNH CHO AI:** Hãy luôn chủ động! Nếu trong quá trình code bạn phải cài đặt một công cụ nào đó nổi bật, hãy hỏi User: _"Em có cần viết một bài Concept Document về công nghệ XYZ này để anh đưa vào báo cáo không ạ?"_
