---
trigger: manual
---

# UI/UX SKILL: BẢNG TIN LOCKET GIA ĐÌNH (LOCKET FEED)

## 1. Nền tảng (Platform)

- Dành riêng cho **Mobile (React Native / Expo)**.

## 2. Quy tắc Giao diện (Layout & Styling)

- **Danh sách cuộn:** Tuyệt đối KHÔNG dùng `FlatList`. Bắt buộc dùng `@shopify/flash-list` để đảm bảo 60FPS khi cuộn nhiều ảnh nặng.
- **Card Design:** Mỗi bài đăng chiếm gần toàn bộ màn hình (Full-screen card) tương tự Tiktok/Locket. Các góc ảnh phải được bo tròn cực mạnh (`borderRadius: 24` hoặc `32`).
- **Hình ảnh:** Bắt buộc dùng `expo-image` để load và cache ảnh bằng chứng việc nhà. Không dùng thẻ `<Image>` mặc định.

## 3. Hoạt ảnh & Tương tác (Animations & Interactions)

- **Thả tim (React):** Khi bé bấm nút thả tim, KHÔNG chỉ đổi màu nút. Phải dùng `React Native Reanimated` tạo hiệu ứng bong bóng thả tim bay lên (Floating Hearts) và mờ dần.
- **Rung (Haptics):** Kích hoạt `expo-haptics` (chuẩn Light) mỗi lần chạm thả tim.
- **Tối ưu Network:** Bắt buộc viết hàm `throttle` hoặc `debounce` khi người dùng bấm thả tim liên tục, chỉ gọi API NestJS 1 lần sau 500ms để tránh sập Socket.io.
