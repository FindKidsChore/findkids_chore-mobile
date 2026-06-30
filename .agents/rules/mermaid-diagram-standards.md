---
trigger: manual
---

# TIÊU CHUẨN VẼ SƠ ĐỒ UML BẰNG MERMAID (UML DIAGRAM STANDARDS)

Để phục vụ trực tiếp cho việc trích xuất Sơ đồ đưa vào tài liệu Khóa luận Tốt nghiệp (Thesis) và Nghiên cứu Khoa học, hệ thống sơ đồ (UML) do AI sinh ra phải tuân thủ CHUẨN MỰC HỌC THUẬT.
AI **BẮT BUỘC** phải rà soát và vẽ các biểu đồ theo đúng quy tắc dưới đây, đồng thời **LIÊN TỤC CẬP NHẬT** lại các biểu đồ cũ nếu tính năng bị thay đổi.

## 1. Sequence Diagram (Sơ đồ Tuần tự) - Mô hình Phân lớp

Vì Mermaid Sequence Diagram chỉ hỗ trợ chính thức `actor` và `participant`, AI **BẮT BUỘC** phải kết hợp với tính năng `box` để nhóm (group) các thành phần lại với nhau nhằm thể hiện rõ mô hình kiến trúc Frontend.

- `actor`: Bắt buộc dùng cho Người dùng.
- `participant`: Dùng cho mọi thành phần còn lại (UI Component, Hook, Store, API).
- **Phân lớp bằng Box:** Bắt buộc phải dùng `box` để gom cụm các `participant` theo layer (Ví dụ: `box "UI Layer"`, `box "State/Logic Layer"`, `box "Network Layer"`).

_Ví dụ chuẩn:_

```mermaid
sequenceDiagram
    actor U as Người dùng

    box "UI Layer"
        participant Btn as Nút Hoàn thành
        participant UI as ChoreCard Component
    end

    box "State/Logic Layer"
        participant Store as Zustand (Optimistic)
        participant Query as React Query Hook
    end

    box "Network Layer"
        participant API as NestJS Backend
    end

    U->>Btn: Bấm nút
    Btn->>UI: Kích hoạt sự kiện
    UI->>Store: Cập nhật UI tạm thời
    UI->>Query: Gọi API mutation
    Query->>API: PATCH /chores/:id/done
    API-->>Query: Thành công
    Query-->>Store: Xác nhận trạng thái
```

## 2. Use Case Diagram (Sơ đồ Ca sử dụng)

Vì Mermaid không có loại Use Case Diagram gốc, **BẮT BUỘC** dùng `flowchart LR` kết hợp với hình học chuẩn:

- **Tác nhân (Actor):** Dùng biểu tượng hình chữ nhật hoặc text thường (VD: `Parent[Phụ huynh]`).
- **Use Case:** Dùng hình Oval/Capsule (VD: `UC1([Tạo việc nhà])`).
- **Quan hệ:** Dùng mũi tên nét đứt cho `-. <<include>> .->` và `-. <<extend>> .->`.

## 3. Activity Diagram (Sơ đồ Hoạt động)

**BẮT BUỘC** dùng `stateDiagram-v2` vì nó hỗ trợ điểm bắt đầu `[*]` và điểm kết thúc chuẩn UML, hoặc dùng `flowchart TD` nếu luồng quá phức tạp rẽ nhánh.

- Dùng hình thoi `decision` cho các rẽ nhánh điều kiện (If/Else).
- Bắt buộc phải có trạng thái Bắt đầu `[*]` và Kết thúc `[*]`.

## 4. Component / Class Diagram (Sơ đồ Lớp/Thành phần)

Ở Frontend, thường vẽ Component Tree hoặc Zustand Store. Dùng `classDiagram` nguyên bản.

- Tên Component (Class Name), Props (Attributes), và Hooks/Functions (Methods).
- Bản chất mối quan hệ:
  - Component cha render con (Composition): `*--`
  - Truyền Props (Association): `-->`

_Ví dụ chuẩn:_

```mermaid
classDiagram
    class DashboardPage {
        +render()
    }
    class ChoreList {
        +Array chores
        +onSelect()
    }
    class ChoreCard {
        +IChore data
        +markDone()
    }
    DashboardPage *-- ChoreList : renders
    ChoreList *-- "0..n" ChoreCard : renders multiple
```

## 5. Khả năng áp dụng (Enforcement)

Quy tắc này **bắt buộc áp dụng** cho tất cả AI. Mỗi khi code xong tính năng hoặc cập nhật UI, AI phải tự động mở các file tài liệu trong `docs/` để vẽ mới hoặc chỉnh sửa lại sơ đồ cho khớp với thực tế.
