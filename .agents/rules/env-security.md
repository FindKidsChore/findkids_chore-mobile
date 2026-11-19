# Environment and Client Security

- Biến được đọc trong bundle Expo dùng prefix `EXPO_PUBLIC_`; cập nhật key mẫu trong `.env.example` khi thêm mới.
- Mọi biến `EXPO_PUBLIC_` đều có thể bị đọc. Không đặt JWT secret, private key, service-account JSON hoặc credential server trong app.
- Firebase/Google client config chỉ chứa giá trị được phép công khai; secret thực sự nằm ở backend hoặc hệ thống build.
- Không commit `.env`, keystore, provisioning profile, push token hoặc credential thật.
- Gom việc đọc cấu hình vào module hiện có khi có thể và báo lỗi cấu hình rõ ràng ở development.
