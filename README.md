# FindKids Chore - Mobile Application

**FindKids Chore** là ứng dụng Expo và React Native cho phụ huynh và trẻ em quản lý nhiệm vụ, theo dõi tiến độ và đổi sao lấy phần thưởng.

## 🏗 Kiến trúc Hệ thống (Architecture)

Mobile gọi REST API qua Axios, nhận cập nhật qua Socket.IO và dùng LiveKit cho cuộc gọi gia đình.

Backend dùng **Kiến trúc Lai thực dụng (Pragmatic Hybrid Architecture)**. Mobile kết nối với NestJS Core, nơi các module nghiệp vụ chạy cùng một tiến trình. Core điều phối tác vụ nền qua BullMQ và gọi dịch vụ AI qua gRPC.

```mermaid
graph TD
    Client[📱 Mobile App - Expo]
    API[🔌 NestJS Backend API]
    S3[☁️ AWS S3 & CloudFront]
    Calls[LiveKit SFU]

    Client -->|REST API / JWT / Socket.IO| API
    Client -->|Upload / Download Trực tiếp (Direct)| S3
    API -.->|Cấp Presigned URL| Client
    Client <-->|Thoại / video| Calls
```

- **Expo Router** tách các nhóm điều hướng `(auth)`, `(parent)` và `(kid)`.
- **Zustand** quản lý trạng thái phiên trên ứng dụng. **TanStack Query** quản lý dữ liệu từ API thông qua client TypeScript do **Orval** sinh.
- Ảnh minh chứng được tải trực tiếp lên S3 bằng presigned URL do Backend cấp.

## Tính năng

- **Phụ huynh** — Giao nhiệm vụ một lần hoặc lặp lại cho nhiều bé, xem minh chứng và xác nhận hoàn thành trực tiếp. Form báo kết quả giao bằng bảng dưới màn hình. Ô tích có icon camera khi nhiệm vụ yêu cầu ảnh. [Luồng nhiệm vụ](docs/03-Thiet_Ke_Tinh_Nang/UC_ChoreManagement/code_flow.md)
- **Bé** — Xem và nộp nhiệm vụ, chụp ảnh minh chứng, nghe phản hồi AI khi bật Lồng tiếng, tích sao đổi quà và theo dõi thú cưng.
- **Thống kê và lịch sử sao** — Phụ huynh mở báo cáo từ **Hồ sơ bé → Xem thống kê**. Cả hai giao diện có bộ lọc lịch sử theo nhiệm vụ, phần thưởng và điều chỉnh số dư. [Luồng thống kê và lịch sử sao](docs/03-Thiet_Ke_Tinh_Nang/UC_ChildStatistics/code_flow.md)
- **Gia đình và ngôn ngữ** — Gọi thoại và video giữa các thành viên. Tính năng chat hiện đang khóa. Phụ huynh có thể chọn tiếng Việt hoặc tiếng Anh. Giao diện của bé dùng tiếng Việt. [Luồng gọi điện](docs/03-Thiet_Ke_Tinh_Nang/UC_Chat_VideoCall/code_flow.md)

## 📂 Cấu trúc thư mục

```text
.
├── app/             # Các thư mục chứa màn hình (Expo Router)
│   ├── (auth)/      # Xác thực
│   ├── (kid)/       # Phân hệ giao diện cho bé
│   └── (parent)/    # Phân hệ giao diện cho phụ huynh
├── src/
│   ├── api/         # Chứa Axios instance và API hooks tự động sinh bởi Orval
│   ├── components/  # Các UI Components dùng chung (TaskCard, CreateTaskModal...)
│   ├── constants/   # Hằng số, config màu sắc, font chữ
│   ├── hooks/       # Custom hooks (e.g. useAuth)
│   ├── providers/   # Context providers
│   └── store/       # Quản lý Global State (Zustand)
├── app.json         # Cấu hình dự án Expo
├── orval.config.js  # Cấu hình tự động sinh API Client
└── package.json     # Cấu hình dependencies
```

## 🛠 Hướng dẫn chạy dự án (Development)

### Yêu cầu môi trường

- Node.js (>= 22)
- npm (>= 10)
- Môi trường phát triển: Android Studio (để giả lập Android) / Xcode (để giả lập iOS).

### 1. Cài đặt các gói phụ thuộc

Tại thư mục gốc của dự án, mở Terminal / Command Prompt và chạy lệnh:

```bash
npm install
```

_(Lưu ý: Nếu dùng Windows PowerShell bị lỗi chặn script, hãy dùng **Command Prompt (cmd)** hoặc **Git Bash**)._

### 2. Cấu hình biến môi trường

Đảm bảo bạn đã có file `.env` ở thư mục gốc. Nếu bạn chạy trên máy ảo Android (Emulator), biến API nên trỏ về IP nội bộ của máy ảo:

```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
EXPO_PUBLIC_DEVICE_PROFILE=emulator
```

### 3. Khởi chạy Ứng dụng (Custom Development Client)

Dùng development build cho các tích hợp native như Google Sign-In và LiveKit. [Hướng dẫn thiết lập Mobile](docs/onboarding/01-setup-and-run.md)

- **Chạy trên Android**:
  ```bash
  npx expo run:android
  ```
- **Chạy trên iOS**:
  ```bash
  npx expo run:ios
  ```

_(Lệnh này sẽ tiến hành biên dịch mã native và khởi chạy ứng dụng trực tiếp trên máy ảo của bạn, đồng thời bật luôn Metro Bundler)._

### 4. Cập nhật lại API Client (Khi Backend thay đổi)

Chạy từ thư mục gốc Mobile và chọn nguồn Swagger cần dùng. `generate:api` mặc định dùng Local.

```bash
npm run generate:api:local
# Hoặc đọc hợp đồng đang được deploy trên production:
npm run generate:api:production
```

Swagger UI tại `http://localhost:3000/api/docs` hoặc `https://api.finkidschore.site/api/docs` có mục **Servers** để chọn Local/Production khi thử API. Trên điện thoại, `localhost` là chính thiết bị; dùng cấu hình LAN/emulator để gọi backend trên máy tính.

Lựa chọn nguồn sinh client độc lập với môi trường chạy app. Để test app với production, đặt `EXPO_PUBLIC_ENV=PRO` và `EXPO_PUBLIC_API_URL_PRO=https://api.finkidschore.site` trong `.env`, sau đó khởi động lại Metro bằng `npx expo start --clear`. Việc chọn server trên Swagger UI không đổi môi trường của app.

Các client chuyên biệt đọc file OpenAPI từ repo Backend đặt cạnh repo Mobile. Sau khi xuất hợp đồng ở Backend, chạy lệnh phù hợp với phần API đã đổi.

```bash
npm run generate:api:chores
npx orval --config orval.child-statistics.config.js
npx orval --config orval.language.config.js
npm run generate:api:pet-streak
npm run generate:api:reward-templates
```

Xem [mục lục tài liệu Mobile](docs/README.md) để tra cứu kiến trúc và luồng triển khai.
