---
trigger: manual
---

# TIÊU CHUẨN VẼ SƠ ĐỒ PLANTUML (PLANTUML DIAGRAM STANDARDS)

Nhằm phục vụ xuất ảnh dán vào tài liệu Khóa luận (Word), các sơ đồ PlantUML lưu trong thư mục `docs/diagrams/` phải được AI sinh ra theo tiêu chuẩn học thuật cao nhất.

## 1. Sequence Diagram (Sơ đồ Tuần tự) - Mô hình Frontend

Được phép và **BẮT BUỘC** dùng chuẩn gốc của PlantUML để biểu diễn luồng tương tác giao diện.

- Dùng `actor` cho người dùng.
- Dùng `boundary` cho các View/Page (Giao diện hiển thị).
- Dùng `control` cho Custom Hooks, Zustand Store, Reducer (Logic).
- Dùng `entity` cho Local Storage, API Client (Data source).
- Dùng `database` nếu nói trực tiếp tới Backend Server.

_Ví dụ chuẩn:_

```plantuml
@startuml login_sequence
actor "Người dùng" as user
boundary "LoginPage" as view
control "useAuth Hook" as hook
entity "Axios Client" as api
database "Backend" as server

user -> view: Nhập thông tin & Submit
view -> hook: login(email, pass)
hook -> api: POST /api/login
api -> server: Request
server --> api: Token
api --> hook: Data
hook -> view: Navigate to Dashboard
@enduml
```

## 2. Activity Diagram (Sơ đồ Hoạt động)

Bắt buộc dùng cú pháp Activity Diagram Beta (Mũi tên mới) của PlantUML.

- Điểm bắt đầu là `start`, điểm kết thúc là `stop` hoặc `end`.
- Rẽ nhánh bằng `if (...) then (...)` và `else (...)`.

_Ví dụ chuẩn:_

```plantuml
@startuml chore_done_activity
|User|
start
:Bấm nút Done;
|UI Component|
:Optimistic Update;
:Hiển thị Animation;
|State Manager|
if (API gọi thành công?) then (Yes)
  :Lưu trạng thái MỚI;
else (No)
  :Rollback trạng thái CŨ;
  :Hiện Toast lỗi;
endif
|User|
stop
@enduml
```

## 3. Component / Class Diagram (Sơ đồ Lớp/Thành phần)

Dùng để mô phỏng Component Tree của React.

- Sử dụng Class cho các Component.
- Khai báo Props ở phần Attributes, hàm xử lý event ở phần Methods.

_Ví dụ chuẩn:_

```plantuml
@startuml component_diagram
class "Dashboard" as dash {
  + useEffect()
}
class "ChoreItem" as item {
  + chore: IChore
  + onPress: Function
}
dash *-- item : renders >
@enduml
```

## 4. Khả năng áp dụng (Enforcement)

- Mọi sơ đồ PlantUML phải bắt đầu bằng `@startuml` và kết thúc bằng `@enduml`.
- AI phải tự động sinh file `.puml` vào thư mục `docs/diagrams/UC_<Tên_Usecase>/` tương ứng mỗi khi hoàn thành code giao diện lớn. Tên thư mục BẮT BUỘC phải đặt theo tiền tố `UC_` (ví dụ: `UC_ParentDashboard`, `UC_ChoreList`), tuyệt đối không được dùng các tên feature chung chung.
