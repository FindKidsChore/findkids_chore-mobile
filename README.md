# FindKids Chore - Frontend Repository

Chào mừng bạn đến với Repository Frontend của dự án **FindKids Chore**. Hệ thống được quản lý tập trung dưới dạng Monorepo bằng **Turborepo** và ứng dụng chính được xây dựng bằng **Expo (React Native)**.

## 🏗 Kiến trúc Hệ thống (Architecture)

Dự án Frontend được thiết kế để kết nối trực tiếp với Backend REST API và đảm bảo trải nghiệm mượt mà, Native-like trên cả hai nền tảng iOS và Android.

1. **`apps/mobile` (Expo React Native)**:
   - Ứng dụng di động chính dành cho cả Phụ huynh (Parent) và Trẻ em (Kid).
   - Tích hợp điều hướng dựa trên tệp (File-based Routing) thông qua **Expo Router**.
   - Cấu trúc thư mục chia theo các nhóm tính năng (như `(auth)`, `(parent)`, `(kid)`).

2. **`packages/ts-types`**:
   - Chứa các kiểu dữ liệu và Zod Schemas dùng chung giữa cả Frontend và Backend để đảm bảo đồng nhất kiểu dữ liệu toàn hệ thống.

## 🚀 Công nghệ & Tính năng nổi bật

- **Quản lý State (Zustand)**:
  - Khởi tạo các global stores nhẹ nhàng, linh hoạt như `useAuthStore` để lưu trữ token và trạng thái đăng nhập, có hỗ trợ đồng bộ xuống thiết bị qua AsyncStorage.
- **Tương tác API (React Query & Orval)**:
  - Sử dụng **Orval** để đọc file `swagger.json` từ Backend và tự động generate ra toàn bộ Custom Hooks của React Query (`useQuery`, `useMutation`) kèm theo Type tĩnh (TypeScript).
  - Tích hợp **Axios Interceptors** để cấu hình Token mặc định và bắt các phản hồi lỗi từ server.
- **Bảo mật & Phiên đăng nhập (Sliding Session)**:
  - **Stateless JWT**: Frontend không còn sử dụng Refresh Token.
  - Tự động bắt Header `x-token` trả về từ Backend (thông qua Axios Interceptor) để gia hạn phiên đăng nhập một cách âm thầm, giúp người dùng không bao giờ bị văng ra ngoài.
- **UI & UX nâng cao**:
  - Tùy chỉnh font chữ hiện đại (Fredoka, Inter, và Roboto cho Native UI).
  - Thiết kế các Components dùng chung như `BouncingButton` (có hiệu ứng nhún với React Native Reanimated và phản hồi Haptic).
  - Sử dụng `KeyboardAwareScrollView` để tránh bàn phím che khuất Form nhập liệu.
  - Nâng cấp Modal "Nhiệm vụ mới" với thiết kế Bottom Sheet chuyên nghiệp, tự động căn chỉnh và giới hạn thời gian (Time Snapping) thông minh, cùng tính năng xác thực công việc bằng AI.

## 📂 Cấu trúc thư mục (Monorepo)

```text
.
├── apps/
│   └── mobile/              # Ứng dụng Expo React Native
│       ├── app/             # Các thư mục chứa màn hình (Expo Router)
│       ├── src/
│       │   ├── api/         # Chứa Axios instance và API hooks tự động sinh bởi Orval
│       │   ├── components/  # Các UI Components dùng chung (BouncingButton, Numpad...)
│       │   └── store/       # Quản lý Global State (Zustand)
│       └── orval.config.js  # Cấu hình tự động sinh API Client
├── packages/
│   └── ts-types/            # Nơi chia sẻ các Zod Schemas chung toàn dự án
├── package.json             # Các cấu hình dependencies gốc
└── turbo.json               # Cấu hình Turborepo
```

## 🛠 Hướng dẫn chạy dự án (Development)

### Yêu cầu môi trường

- Node.js (>= 22)
- npm (>= 10)
- Expo CLI
- Android Studio / Xcode (Nếu chạy máy ảo giả lập) hoặc ứng dụng Expo Go trên điện thoại thật.

### 1. Cài đặt các gói phụ thuộc

Tại thư mục gốc của dự án, chạy lệnh:

```bash
npm install
```

### 2. Khởi chạy Ứng dụng

Bạn có thể chạy toàn bộ Frontend qua Turborepo bằng lệnh:

```bash
npm run dev
```

Sau khi chạy xong, Terminal sẽ hiện ra một mã **QR Code**. Bạn có thể dùng ứng dụng **Expo Go** (trên iOS/Android) để quét và trải nghiệm trực tiếp ứng dụng trên điện thoại thật, hoặc nhấn phím `i` để mở trên iOS Simulator, `a` để mở trên Android Emulator.

### 3. Cập nhật lại API Client (Khi Backend có thay đổi)

Mỗi khi Backend thêm mới hoặc thay đổi cấu trúc API (Swagger), bạn chỉ cần chạy lệnh sau tại thư mục `apps/mobile`:

```bash
cd apps/mobile
npm run generate:api
```

Lệnh này sẽ tự động tải file Swagger mới nhất và cập nhật lại toàn bộ React Query hooks của dự án.
