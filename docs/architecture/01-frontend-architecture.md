# Frontend Architecture

Tài liệu này giải thích cấu trúc kiến trúc tổng thể của Frontend Mobile App trong dự án FindKids Chore.

## 1. Cấu trúc thư mục (Directory Structure)

Dự án Frontend được tổ chức theo chuẩn **Feature-Driven** kết hợp với **File-based Routing**:

- `apps/mobile/app/`: Chứa toàn bộ các file Routing của ứng dụng (dùng Expo Router). Mỗi file hoặc thư mục đại diện cho một màn hình hoặc một luồng (VD: `(parent)`, `(kid)`, `set-pin.tsx`).
- `apps/mobile/src/`: Chứa mã nguồn logic, UI và các cấu hình cốt lõi.
  - `/api/`: Chứa các Hook gọi API được tự động sinh (Auto-generated) bởi thư viện Orval từ chuẩn OpenAPI (Swagger) của Backend.
  - `/components/`: Chứa các Component giao diện dùng chung (Button, Input, Layout, LoadingOverlay).
  - `/constants/`: Chứa các hằng số về Màu sắc (Colors), Font chữ (Typography) và Style chung.
  - `/hooks/`: Chứa các Custom Hook tự viết.
  - `/providers/`: Chứa các Provider bọc toàn ứng dụng (VD: `AppProvider` bọc React Query và Font Loader).
  - `/store/`: Chứa các Global State Management sử dụng Zustand.

## 2. Triết lý Điều hướng (File-based Routing)

Chúng tôi sử dụng **Expo Router** thay vì React Navigation thuần túy.

- **Dễ bảo trì:** Không cần khai báo một file `Navigation.ts` khổng lồ.
- **Deep Linking:** Mọi file đều tương ứng với một URL, giúp việc chuyển hướng từ Push Notification vào thẳng màn hình chi tiết rất dễ dàng.
- **Layouts (`_layout.tsx`):**
  - Layout gốc quản lý luồng Stack chính và Gatekeeper Modal.
  - Layout con (`(parent)/_layout.tsx`) quản lý thanh Bottom Tabs dành riêng cho giao diện Phụ huynh.
