---
trigger: manual
---

# UI/UX SKILL: DANH SÁCH VIỆC NHÀ (CHORE LIST)

## 1. Nền tảng (Platform)

- Dành cho cả **Mobile (Kids)** và **Web (Parents)**, nhưng quy tắc này tập trung cho Mobile UX.

## 2. Quy tắc Giao diện (Layout & Styling)

- **Thẻ Nhiệm vụ (Candy Cards):** Mỗi công việc là một khối 3D mềm mại (Pastel). Cần có Đổ bóng (Shadow trên iOS, Elevation trên Android).
- **Phân loại Trạng thái:**
  - `Pending`: Màu sáng rõ, nổi bật.
  - `Completed/Approved`: Nằm dưới cùng, mờ đi (Opacity: 0.5) hoặc bị gạch ngang.
- **Hiển thị Sao:** Góc thẻ luôn có cục icon Ngôi Sao (đại diện cho tiền tệ) to rõ.

## 3. Hoạt ảnh & Tương tác (Animations & Interactions)

- **Thao tác Hoàn thành (Swipe to Complete):** TUYỆT ĐỐI không dùng nút bấm khô khan. Bắt buộc code tính năng **Vuốt sang phải (Swipe Right)** để hoàn thành (Dùng thư viện `react-native-gesture-handler` & `Reanimated`).
- **Hiệu ứng Trúng thưởng (Reward VFX):** Ngay khi vuốt thành công:
  - Máy rung nhẹ (Haptics).
  - Pháo giấy nổ tung màn hình (Lottie Confetti).
  - Phát âm thanh "Ting" chiến thắng (`expo-av`).
- **Optimistic UI:** Thẻ biến mất hoặc chuyển trạng thái ngay lập tức trên UI trước khi gọi NestJS API.
