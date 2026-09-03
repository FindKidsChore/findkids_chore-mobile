# FindKids Chore - Mobile Application

Chào mừng bạn đến với Repository Frontend của dự án **FindKids Chore**. Ứng dụng chính được xây dựng bằng nền tảng **Expo (React Native)**.

## 🏗 Kiến trúc Hệ thống (Architecture)

Dự án được thiết kế để kết nối trực tiếp với Backend REST API và đảm bảo trải nghiệm mượt mà, Native-like trên cả hai nền tảng.

```mermaid
graph TD
    Client[📱 Mobile App - Expo]
    API[🔌 NestJS Backend API]
    S3[☁️ AWS S3 & CloudFront]

    Client -->|REST API / JWT| API
    Client -->|Upload / Download Trực tiếp (Direct)| S3
    API -.->|Cấp Presigned URL| Client
```

- Ứng dụng di động chính dành cho cả Phụ huynh (Parent) và Trẻ em (Kid).
- **Direct Upload AWS**: Tích hợp quy trình lấy Presigned URL từ Backend và đẩy file ảnh/video nặng lên mạng lưới AWS S3 và CDN CloudFront hoàn toàn độc lập, không đi qua máy chủ Node.js.
- Tích hợp điều hướng dựa trên tệp (File-based Routing) thông qua **Expo Router**.
- Cấu trúc thư mục chia theo các nhóm tính năng (như `(auth)`, `(parent)`, `(kid)`).

## 🚀 Công nghệ & Tính năng nổi bật

- **Quản lý State (Zustand)**:
  - Khởi tạo các global stores nhẹ nhàng, linh hoạt như `useAuthStore` để lưu trữ token và trạng thái đăng nhập, có hỗ trợ đồng bộ xuống thiết bị qua AsyncStorage.
- **Tương tác API (React Query & Orval)**:
  - Sử dụng **Orval** để đọc cấu trúc `swagger.json` từ Backend và tự động generate ra toàn bộ Custom Hooks của React Query (`useQuery`, `useMutation`) kèm theo Type tĩnh (TypeScript).
  - Tích hợp **Axios Interceptors** để cấu hình Token mặc định và xử lý lỗi.
- **Bảo mật & Phiên đăng nhập (Sliding Session)**:
  - **Stateless JWT**: Frontend không còn sử dụng Refresh Token.
  - Tự động bắt Header `x-token` trả về từ Backend để gia hạn phiên đăng nhập một cách âm thầm, giúp người dùng không bao giờ bị văng ra ngoài.
- **UI & UX nâng cao**:
  - Tùy chỉnh font chữ hiện đại (Fredoka, Inter, và Roboto cho Native UI).
  - Thiết kế các Components dùng chung như `BouncingButton` (có hiệu ứng nhún với React Native Reanimated và phản hồi Haptic).
  - Sử dụng `KeyboardAwareScrollView` để tránh bàn phím che khuất Form nhập liệu.
  - Nâng cấp Modal "Nhiệm vụ mới" với thiết kế Bottom Sheet chuyên nghiệp, tự động căn chỉnh và giới hạn thời gian (Time Snapping) thông minh, cùng tính năng xác thực công việc bằng AI.
- **Tối ưu Hóa Lưu trữ & Băng thông (AWS S3 & CloudFront)**:
  - Sử dụng **Presigned URLs** để Upload/Download trực tiếp (Direct Upload) ảnh và video minh chứng công việc từ thiết bị di động lên S3.
  - Giảm tải tối đa cho Backend và tận dụng mạng lưới phân phối nội dung toàn cầu (CDN) của AWS CloudFront để tăng tốc độ tải ảnh mượt mà cho app.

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
```

### 3. Khởi chạy Ứng dụng (Custom Development Client)

Dự án này có sử dụng một số thư viện chứa mã native (như `expo-image-picker`, `react-native-maps`). Vì vậy thay vì dùng ứng dụng Expo Go thông thường, bạn cần build ứng dụng native trên máy trước:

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

Mỗi khi Backend thêm mới hoặc thay đổi cấu trúc API (Swagger), bạn chỉ cần chạy lệnh sau tại thư mục gốc:

```bash
npm run generate:api
```

Lệnh này sẽ tự động tải file Swagger mới nhất từ server và cập nhật lại toàn bộ React Query hooks của dự án.
