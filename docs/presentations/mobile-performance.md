# Cơ chế Hoạt động: Custom Dev Client & Native Worklets

Tài liệu này giải thích lý do tại sao dự án **FindKids Chore (Frontend Mobile)** không sử dụng ứng dụng Expo Go tiêu chuẩn, và cách chúng ta tối ưu hóa hiệu năng bằng các thư viện Native (như Worklets).

## 1. Tại sao không dùng Expo Go? (Hạn chế của Managed Workflow)

Trong hệ sinh thái Expo, **Expo Go** là một ứng dụng biên dịch sẵn, chứa các thư viện Native (C++/Java/Swift) cơ bản. Nó rất tuyệt vời để phát triển nhanh các ứng dụng thuần JavaScript.

Tuy nhiên, dự án của chúng ta yêu cầu các tính năng nâng cao (như xử lý hình ảnh phức tạp, hoạt ảnh 60-120fps cường độ cao) đòi hỏi phải cài đặt các thư viện can thiệp sâu vào Native Code (ví dụ: `react-native-worklets`, `expo-dev-client`, v.v.). 

Do Expo Go đã được "đóng băng" code lõi C++ từ trước, nó không thể hiểu và thực thi các đoạn mã C++ mới thêm vào. Nếu ép chạy, ứng dụng sẽ bị Crash.

**Giải pháp của chúng ta:**
Chuyển sang cơ chế **Custom Development Client (Dev Client)**.
Hệ thống sẽ biên dịch (build) ra một file cài đặt `.apk` hoặc `.ipa` riêng biệt mang tên dự án. File này chứa toàn bộ bộ khung của Expo cộng với mã nguồn Native tùy chỉnh của chúng ta. File APK/IPA này đóng vai trò như một "Expo Go phiên bản nâng cấp" dành riêng cho dự án.

## 2. React Native Worklets là gì và Cơ chế hoạt động?

Bản chất của React Native là mọi logic JavaScript đều chạy trên **một luồng duy nhất (Main JS Thread)**. Nếu JS Thread bị nghẽn (do gọi API, xử lý data lớn), giao diện sẽ bị treo (Drop FPS).

**Worklets** là một khái niệm mang tính cách mạng để giải quyết nút thắt này:
- Worklet là một hàm JavaScript nhỏ nhắn.
- Thay vì chạy trên JS Thread, nó được biên dịch qua JSI (JavaScript Interface) bằng C++ và đẩy sang chạy độc lập trên **UI Thread** hoặc **Background Thread**.

### Ứng dụng thực tế trong dự án:

1. **Hoạt ảnh mượt mà (Animations):**
   Kết hợp với `react-native-reanimated`, các hiệu ứng kéo thả, vuốt thẻ (Swipeable) được đẩy xuống Worklet. Dù JS Thread có bận đến mấy, người dùng vuốt trên màn hình vẫn đạt 60fps vì UI Thread đang trực tiếp đảm nhận việc tính toán tọa độ.

2. **Xử lý Camera / AI (Frame Processing):**
   (Nếu áp dụng trong tương lai) Khi trẻ em dùng Camera để chụp ảnh minh chứng việc nhà, ứng dụng có thể cần quét qua hàng chục khung hình/giây. Việc bưng thuật toán quét này xuống Worklet giúp điện thoại không bị nóng ran và treo máy, tối ưu tuyệt đối hiệu năng CPU.

## Tổng kết

Việc đánh đổi sự tiện lợi của Expo Go để lấy **Custom Dev Client + Worklets** mang lại cho chúng ta một lợi thế khổng lồ: Hiệu năng phần cứng gần tiệm cận với code Native thuần (Java/Swift), đồng thời vẫn giữ được tốc độ phát triển nhanh của React Native.
