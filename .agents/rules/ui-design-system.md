# Mobile UI Design System

## Chung

- Đây là app Expo Android/iOS, không phải dashboard Next.js.
- Ưu tiên `src/constants/Colors.ts` và `Typography.ts`. NativeWind và `StyleSheet` đều hợp lệ; giữ cách styling của khu vực đang sửa.
- Dùng `expo-image` cho ảnh mạng/cần cache; `Image` core vẫn hợp lệ cho asset đơn giản.
- Animation chỉ thêm khi cải thiện phản hồi. Reanimated 4, haptics, Lottie và audio không bắt buộc cho mọi thao tác.

## Theo bối cảnh

- Parent: nền slate sáng, card trắng, text slate đậm, lime `Colors.parent.primary`, amber `Colors.parent.secondary`; rõ ràng và dễ quét.
- Kid: nền ấm, sao vàng, success mint, góc tròn và touch target lớn; giảm chữ nhưng giữ label cho hành động quan trọng.
- Không khóa UI/vật phẩm theo level; điều kiện mua/equip theo contract thật như sao, ownership và inventory.
- Call: bề mặt slate tối, tương phản cao cho video/control; không ép theme Candy lên call room.
- Dark mode toàn app chưa bắt buộc; chỉ triển khai khi có scope và token đầy đủ.
