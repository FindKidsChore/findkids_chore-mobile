# Hướng dẫn Cài đặt & Chạy ứng dụng (Onboarding)

Tài liệu này là "cẩm nang sinh tồn" dành cho lập trình viên mới hoặc Tester khi muốn chạy ứng dụng Mobile này trên điện thoại thật hoặc máy ảo.

## 1. Lưu ý quan trọng về API (Network)

Mặc định mã nguồn được cấu hình để trỏ API về `http://localhost:3000` (Backend NestJS). Tuy nhiên:
- `localhost` trên điện thoại/máy ảo sẽ trỏ vào chính chiếc điện thoại đó, chứ không phải máy tính của bạn.
- Bạn **bắt buộc** phải đổi đường dẫn API sang địa chỉ IP mạng LAN của máy tính đang chạy Backend (Ví dụ: `http://192.168.1.X:3000`).
- Điện thoại và máy tính phải kết nối chung một mạng Wi-Fi.

## 2. Cách chạy ứng dụng

Vì dự án có sử dụng mã nguồn Native tùy chỉnh (C++/Java) từ các thư viện như `react-native-worklets`, chúng ta **KHÔNG THỂ DÙNG ỨNG DỤNG EXPO GO** thông thường.

### Cách chạy chuẩn xác:

1. **Chuẩn bị:** Cắm điện thoại thật vào máy tính qua cáp USB, bật chế độ **USB Debugging** (Gỡ lỗi USB) trên điện thoại.
2. **Biên dịch APK (hoặc IPA):** Mở terminal tại thư mục `apps/mobile` và gõ lệnh:
   ```bash
   npm run android
   ```
   *(Hệ thống sẽ biên dịch code C++/Java và cài thẳng file APK Custom Dev Client lên điện thoại của bạn).*
3. **Kết nối Metro:** Sau khi cài xong, mở ứng dụng vừa cài trên điện thoại. Ứng dụng này sẽ cho phép quét mã QR hoặc tự kết nối với server đang chạy (`http://192.168.1.X:8081`).

## 3. Khắc phục lỗi "Ứng dụng không tương thích"

Nếu bạn build file APK bằng máy ảo Android (Pixel Emulator trên máy tính) rồi copy sang điện thoại thật để cài, bạn sẽ gặp lỗi: **"Ứng dụng không tương thích"** (App not installed).

**Nguyên nhân:** Máy ảo sử dụng kiến trúc CPU `x86_64`, trong khi điện thoại thật sử dụng chip ARM (`arm64-v8a`). Do dự án chứa code C++, file APK sẽ bị khóa cứng vào cấu trúc CPU lúc build.

**Cách khắc phục:** Cắm cáp USB trực tiếp hoặc gõ lệnh để ép build bản Universal:
```bash
cd android
./gradlew assembleDebug
```
