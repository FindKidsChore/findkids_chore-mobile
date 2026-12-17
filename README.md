# FindKids Chore — Mobile

Ứng dụng Expo/React Native giúp phụ huynh giao nhiệm vụ, duyệt ảnh minh chứng,
quản lý sao và phần thưởng; bé hoàn thành nhiệm vụ, nhận phản hồi AI và chăm
sóc thú cưng. Hai vai trò có giao diện và nhóm điều hướng riêng.

## Công nghệ và kiến trúc

| Thành phần            | Công nghệ hiện tại                                       |
| --------------------- | -------------------------------------------------------- |
| Nền tảng              | Expo SDK 57, React Native 0.86, React 19                 |
| Điều hướng            | Expo Router                                              |
| Giao diện             | NativeWind 4, Tailwind CSS 3, Reanimated                 |
| Dữ liệu API           | Axios, TanStack Query, client TypeScript sinh bằng Orval |
| Trạng thái phiên      | Zustand                                                  |
| Realtime và cuộc gọi  | Socket.IO, LiveKit/WebRTC                                |
| Ảnh minh chứng        | Expo Camera, Image Picker, upload trực tiếp lên S3       |
| Thông báo và âm thanh | Expo Notifications, Audio, Speech                        |

```mermaid
flowchart LR
    Mobile[Mobile: phụ huynh và bé] -->|REST và Socket.IO| Core[NestJS Core]
    Core -->|Presigned URL| Mobile
    Mobile -->|Upload ảnh| S3[S3 và CloudFront]
    Core -->|gRPC nội bộ| AI[Dịch vụ AI]
    Core -->|Tác vụ nền| Worker[Worker và BullMQ]
    Mobile <-->|Thoại và video| LiveKit[LiveKit]
```

Mobile gọi NestJS Core để xác thực và thực hiện nghiệp vụ. AI được gọi qua
backend; ảnh được upload bằng URL ký do backend cấp. Axios và Socket.IO cùng
chọn địa chỉ backend qua [envConfig.ts](src/configs/envConfig.ts).

## Tính năng chính

- **Phụ huynh:** giao nhiệm vụ một lần hoặc lặp lại cho nhiều bé, thiết lập
  yêu cầu ảnh và AI, duyệt hoặc từ chối minh chứng, quản lý hồ sơ và cài đặt
  của bé. [Luồng nhiệm vụ](docs/03-Thiet_Ke_Tinh_Nang/UC_ChoreManagement/code_flow.md).
- **Bé:** xem nhiệm vụ theo ngày, chụp/nộp ảnh minh chứng, nghe phản hồi khi
  bật lồng tiếng, tích sao, đổi quà và theo dõi thú cưng.
- **Thống kê và lịch sử sao:** mở thống kê từ hồ sơ bé; lọc lịch sử theo nhiệm
  vụ, phần thưởng và điều chỉnh số dư. [Code flow](docs/03-Thiet_Ke_Tinh_Nang/UC_ChildStatistics/code_flow.md).
- **Gia đình:** quản lý thành viên, mã mời và gọi thoại/video.
  [Luồng gọi điện](docs/03-Thiet_Ke_Tinh_Nang/UC_Chat_VideoCall/code_flow.md).
- **Ngôn ngữ:** phụ huynh chọn tiếng Việt hoặc tiếng Anh; giao diện bé dùng
  tiếng Việt.

## Cấu trúc thư mục

```text
app/
  (auth)/           # Xác thực
  (onboarding)/     # Thiết lập tài khoản/gia đình
  (parent)/         # Màn hình phụ huynh
  (kid)/            # Màn hình bé
  chat/             # Các route thuộc phân hệ giao tiếp
src/
  api/              # Client/hook Orval và custom Axios mutator
  components/       # UI và modal dùng chung
  configs/          # Chọn môi trường API
  constants/        # Hằng số và token giao diện
  hooks/            # Hook nghiệp vụ và native
  i18n/             # Ngôn ngữ giao diện
  providers/        # Provider ứng dụng
  services/         # Tích hợp dịch vụ
  store/            # Zustand
  utils/            # Hàm hỗ trợ
assets/             # Icon, splash, ảnh và tài nguyên
tests/              # Kiểm thử logic ngày nhiệm vụ
app.json            # Cấu hình Expo và plugin native
app.config.js       # Cấu hình động, gồm đường dẫn Firebase Android
eas.json            # Các profile build EAS
orval*.config.js    # Nguồn hợp đồng và cách sinh client
```

Thư mục `android/` đang được Git ignore. Khi clone mới, tạo native project từ
cấu hình Expo; các thiết lập cần giữ qua EAS/prebuild phải nằm trong
`app.json`, `app.config.js`, `package.json` hoặc config plugin.

## Chuẩn bị và chạy development

Yêu cầu Node.js 22 trở lên, npm 10 trở lên. Build Android local cần Android
Studio, SDK và JDK tương thích với Gradle của dự án; build iOS local cần
macOS/Xcode. Dùng development build để kiểm tra Google Sign-In, LiveKit,
notifications và camera native.

Chạy tại thư mục gốc Mobile:

```bash
npm ci --legacy-peer-deps
```

Lệnh dùng dependency lock của dự án. Profile EAS `preview` hiện cũng bật
`NPM_CONFIG_LEGACY_PEER_DEPS=true`. Nếu PowerShell chặn npm script, dùng
`npm.cmd` hoặc terminal Git Bash.

Sau khi chuẩn bị biến môi trường ở mục tiếp theo:

```bash
npx expo run:android
# Trên macOS, khi cần kiểm tra iOS:
npx expo run:ios
```

Khi đã cài development build, chạy lại Metro bằng:

```bash
npx expo start --dev-client --clear
```

Xem thêm [hướng dẫn thiết lập](docs/onboarding/01-setup-and-run.md).

## Chọn API local hoặc production

Tạo `.env` tại root Mobile. Các ví dụ dưới là cấu hình mẫu, không chép thông
tin đăng nhập hoặc token vào file cấu hình công khai.

### Android emulator gọi backend trên máy tính

```env
EXPO_PUBLIC_ENV=DEV
EXPO_PUBLIC_DEVICE_PROFILE=emulator
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
```

### Điện thoại thật gọi backend qua LAN

Thay IP minh họa bằng IP LAN của máy chạy backend; điện thoại cần kết nối
được tới máy đó.

```env
EXPO_PUBLIC_ENV=DEV
EXPO_PUBLIC_DEVICE_PROFILE=device
EXPO_PUBLIC_LAN_API_URL=http://192.168.1.100:3000
```

### Gọi API production

```env
EXPO_PUBLIC_ENV=PRO
EXPO_PUBLIC_API_URL_PRO=https://api.finkidschore.site
```

`getApiUrl()` ưu tiên production khi `EXPO_PUBLIC_ENV` bằng chính xác `PRO`
và có URL production. Lựa chọn này ưu tiên hơn profile emulator/LAN. URL là
địa chỉ gốc, không thêm `/api/v1` vì các endpoint đã chứa đường dẫn riêng.
`localhost` trên điện thoại trỏ về chính điện thoại.

Khi đổi cấu hình, reload app hoặc khởi động lại Metro. Với APK release,
các biến `EXPO_PUBLIC_*` được đưa vào bundle lúc build, nên cần build/cài lại
để đổi API. Đây là cấu hình công khai trong ứng dụng.

### Google Sign-In và Firebase

- Cấu hình `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` bằng Web OAuth client ID của
  dự án; không dùng client secret trong Mobile.
- Chuẩn bị Firebase Android config đúng package `com.findkidschore.mobile`.
  [app.config.js](app.config.js) dùng đường dẫn `GOOGLE_SERVICES_JSON` nếu có,
  hoặc fallback về `./google-services.json`.
- Khi đổi khóa ký Android, đối chiếu certificate SHA của bản build với
  cấu hình Android OAuth/Firebase. Khóa ký EAS có thể khác khóa debug local.

## Build APK và AAB

### EAS Build trên cloud

Cần EAS CLI đáp ứng phiên bản trong [eas.json](eas.json), tài khoản có quyền
với Expo project và đã đăng nhập bằng `eas login`.

| Profile       | Mục đích                               | Đầu ra Android theo cấu hình hiện tại |
| ------------- | -------------------------------------- | ------------------------------------- |
| `development` | Development client, dùng cùng Metro    | APK cài nội bộ                        |
| `preview`     | Bản cài test/demo, chứa sẵn JavaScript | APK cài nội bộ                        |
| `production`  | Bản phát hành, tự tăng build version   | AAB cho Google Play                   |

Tên profile build không tự đổi API của ứng dụng. Trước khi build preview
để test production, đặt `EXPO_PUBLIC_ENV=PRO`,
`EXPO_PUBLIC_API_URL_PRO=https://api.finkidschore.site` và Google client ID
trong môi trường EAS mà profile sử dụng. `.env` local đang bị ignore nên
không tự có trên máy build cloud. Có thể cấp `GOOGLE_SERVICES_JSON` dưới
dạng biến file trên EAS để `app.config.js` lấy đường dẫn Firebase config.
Xem [biến môi trường EAS](https://docs.expo.dev/eas/environment-variables/).

```bash
# APK để cài trực tiếp; dùng clear-cache sau khi thay cấu hình native.
eas build -p android --profile preview --clear-cache

# Development client:
eas build -p android --profile development

# AAB để phát hành Google Play:
eas build -p android --profile production
```

Tải artifact từ kết quả build để cài trên điện thoại. APK preview/release
chứa sẵn JavaScript; API production vẫn cần kết nối mạng. AAB là định dạng
phát hành qua store, không cài trực tiếp như APK.
[Hướng dẫn build APK của Expo](https://docs.expo.dev/build-reference/apk/).

### Build APK local bằng PowerShell

Chạy từ root Mobile sau khi đã cài dependencies và cấu hình Android SDK/JDK:

```powershell
$env:EXPO_PUBLIC_ENV = "PRO"
$env:EXPO_PUBLIC_API_URL_PRO = "https://api.finkidschore.site"

npx expo prebuild --platform android --no-install
if ($LASTEXITCODE -ne 0) { throw 'Prebuild Android thất bại' }

Push-Location android
try {
  .\gradlew.bat :app:assembleRelease
  if ($LASTEXITCODE -ne 0) { throw 'Build APK thất bại' }
} finally {
  Pop-Location
}
```

APK được xuất tại `android/app/build/outputs/apk/release/app-release.apk`.
Khi điện thoại đã kết nối ADB và bật USB debugging, cài từ root repo:

```powershell
adb install -r .\android\app\build\outputs\apk\release\app-release.apk
```

Template Android local hiện ký release bằng debug keystore để test. Bản
phát hành chính thức cần khóa ký của dự án; thông tin ký EAS được quản lý
riêng. Không dùng `prebuild --clean` chỉ để xóa cache vì lệnh sẽ tạo lại
native project và có thể làm mất chỉnh sửa native thủ công.

### Dung lượng APK và kiến trúc CPU

Cấu hình Android local hiện có bốn ABI: `armeabi-v7a`, `arm64-v8a`, `x86`,
`x86_64`. Một APK chứa nhiều ABI sẽ đóng gói nhiều bản thư viện native,
đặc biệt WebRTC dùng cho gọi video. Nếu chỉ test trên điện thoại ARM64,
có thể build riêng ABI đó trong thư mục `android`:

```powershell
.\gradlew.bat :app:assembleRelease -PreactNativeArchitectures=arm64-v8a
```

APK này chỉ dành cho thiết bị hỗ trợ ARM64. Khi phát hành AAB, Google Play
phân phối phần phù hợp với từng thiết bị. Cấu hình hiện tại chưa mặc định
bật R8/resource shrinking; cần kiểm thử các tích hợp native khi thay đổi.
Không cam kết dung lượng APK mới trước khi build và đo artifact.

## Camera chỉ chụp ảnh minh chứng

[ProofCameraModal](src/components/chores/ProofCameraModal.tsx) dùng
`CameraView.takePictureAsync()` để chụp ảnh. Phần quét QR/mã vạch được tắt
bằng các thiết lập sau:

| Nơi cấu hình                      | Giá trị và tác dụng                                            |
| --------------------------------- | -------------------------------------------------------------- |
| `app.json`                        | Plugin `expo-camera` đặt `barcodeScannerEnabled: false`        |
| `package.json`                    | Autolinking `buildFromSource: ["expo-camera"]` cho Android/iOS |
| `android/gradle.properties` local | `expo.camera.barcode-scanner-enabled=false`                    |

Expo SDK 57 có thể dùng thư viện native biên dịch sẵn kèm scanner; build từ
source giúp cờ tắt scanner thực sự áp dụng. Khi EAS sinh Android project,
plugin tạo lại cờ Gradle từ `app.json`. Xem
[cấu hình Expo Camera](https://docs.expo.dev/versions/v57.0.0/sdk/camera/#configuration-in-app-config).

Thay đổi này cần build và cài binary mới. Reload JavaScript hoặc cập nhật
OTA không loại thư viện khỏi APK đã cài. Sau khi build, dùng APK Analyzer
kiểm tra không còn `libbarhopper_v3.so`, rồi kiểm tra quyền camera, camera
trước/sau, chụp lại và nộp ảnh minh chứng. Các kiểm tra thiết bị này cần chạy
thực tế; TypeScript/lint không xác nhận được hành vi camera trên điện thoại.

## Cập nhật API client khi backend thay đổi

Client trong `src/api/` do Orval sinh, không sửa tay. Cập nhật hợp đồng ở
repo Backend trước, export Swagger tương ứng, rồi sinh lại client cần dùng.

```bash
npm run generate:api:local
# Hoặc đọc hợp đồng đang deploy:
npm run generate:api:production
```

Hai nguồn lần lượt dùng `/api/docs-json` trên localhost và production.
Việc chọn nguồn sinh client hoặc đổi **Servers** trên Swagger UI không đổi
API runtime của app; phần runtime vẫn do `getApiUrl()` quyết định.

Các client chuyên biệt đọc OpenAPI từ repo `../FINDKIDS_CHORE-BE`:

```bash
npm run generate:api:chores
npm run generate:api:profile-settings
npm run generate:api:pet-streak
npm run generate:api:reward-templates
npx orval --config orval.child-statistics.config.js
npx orval --config orval.language.config.js
npx orval --config orval.rate-limit.config.js
```

Với rate limit, backend export `outputs/rate-limit.openapi.json` bằng
`node apps/nestjs-core/scripts/export-rate-limit-openapi.cjs` từ root BE sau
khi build Core. Client được sinh có hợp đồng 429/503; UI xử lý thời gian chờ
là phần riêng và không nên tự gửi lại thao tác mua thưởng/chuyển sao/nộp bài.

## Kiểm tra trước khi chia sẻ bản build

```bash
npx tsc --noEmit
npm run lint
npm run test:chore-dates
```

Các lệnh trên kiểm tra kiểu, lint và logic ngày nhiệm vụ. Kiểm tra thêm trên
bản cài native: đăng nhập Google, luồng phụ huynh/bé, chụp/nộp ảnh, nhận thông
báo và gọi thoại/video. Khi dùng production, thao tác gửi/duyệt/đổi thưởng
sẽ tác động dữ liệu production; dùng tài khoản và dữ liệu mẫu dành cho test.

## Xử lý một số lỗi thường gặp

| Hiện tượng                                      | Kiểm tra                                                                                                |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| APK vẫn gọi localhost/LAN                       | Biến API trên EAS/lúc build, giá trị `PRO` và URL production; build/cài lại sau khi sửa                 |
| Điện thoại không gọi được `10.0.2.2`            | Đây là địa chỉ dùng cho emulator; điện thoại thật dùng LAN hoặc production                              |
| Đổi icon/splash nhưng APK vẫn cũ                | Các đường dẫn asset trong `app.json`, plugin splash và bản binary mới đã cài                            |
| Tắt scanner nhưng APK vẫn chứa thư viện quét mã | Plugin camera, `buildFromSource`, cờ Gradle và cache native; kiểm tra artifact mới                      |
| Google Sign-In lỗi ở APK mới                    | Web client ID, Android package và certificate SHA của đúng khóa ký bản APK                              |
| Camera/cuộc gọi không hoạt động trong Expo Go   | Kiểm tra bằng development build hoặc APK native của dự án                                               |
| API trả 429/503                                 | 429: quota thao tác đã hết; 503 từ limiter: Redis tạm không sẵn sàng; xem thời gian chờ nếu response có |

Tài liệu chi tiết: [mục lục](docs/README.md),
[kiến trúc FE](docs/architecture/01-frontend-architecture.md),
[state và data flow](docs/architecture/02-state-and-data-flow.md).
