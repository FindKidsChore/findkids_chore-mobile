---
trigger: manual
---

# UI/UX SKILL: PHÒNG THAY ĐỒ & CỬA HÀNG AVATAR (AVATAR SHOP)

## 1. Nền tảng (Platform)

- Chủ yếu trên **Mobile (React Native)**. Web chỉ hiển thị read-only tĩnh.

## 2. Quy tắc Giao diện (Layout & Styling)

- **Bố cục màn hình:**
  - 50% Nửa trên: Sân khấu (Stage) hiển thị Nhân vật 3D/2D.
  - 50% Nửa dưới: Danh sách vật phẩm có thể trượt ngang/dọc.
- **Xếp lớp (Z-Index Layering):** Nhân vật bao gồm 5 lớp vật phẩm ghép lại. Bắt buộc set `z-index` chuẩn xác:
  - Lớp 1 (Dưới cùng): Hào quang (Aura)
  - Lớp 2: Cơ thể/Đồ mặc (Body)
  - Lớp 3: Khuôn mặt (Face)
  - Lớp 4: Mũ/Đầu (Head)
  - Lớp 5 (Trên cùng): Phụ kiện lưng (Back)
- **Cửa hàng:** Dùng `BottomSheet` để vuốt menu cửa hàng lên xuống. Các icon vật phẩm phải nằm trong ô vuông bo tròn (Candy box).

## 3. Hoạt ảnh & Tương tác (Animations & Interactions)

- **Mặc đồ (Equip):** Khi user chọn mặc một món đồ, không được giật chớp màn hình. Phải có hiệu ứng bụi sao bay ra (Lottie Sparkles) bao quanh nhân vật.
- **Khóa vật phẩm (VIP):** Những món đồ yêu cầu Level cao phải phủ một lớp màu xám (Grayscale) hoặc có icon ổ khóa nhỏ góc phải. Bấm vào sẽ hiện Modal rung lắc nhẹ (Shake animation bằng Reanimated).
