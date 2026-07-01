# Tài Liệu Luồng Code: Cửa Hàng và Hồ Sơ Bé (Kid Gamification UI)

## 1. Tên Tính Năng và Component Chính
Tính năng xoay quanh trải nghiệm trò chơi hóa (Gamification) của trẻ em, bao gồm việc mua phần thưởng và xem kho đồ.
- **`StoreScreen`**: (Xem [store.tsx: L13-L101](../../apps/mobile/app/(kid)/store.tsx#L13-L101)) Giao diện Cửa hàng đổi thưởng, nơi bé dùng sao để mua đồ.
- **`ProfileScreen`**: (Xem [profile.tsx: L15-L135](../../apps/mobile/app/(kid)/profile.tsx#L15-L135)) Giao diện Hồ sơ, hiển thị tiến trình cấp độ và Kho đồ (Inventory) chứa các vật phẩm bé đã sở hữu.

## 2. Giải Thích Kỹ Thuật (Cho Hội Đồng)
- **Gamified UI Components:** Cả hai màn hình đều tận dụng tối đa `CandyCard` (Xem [CandyCard.tsx: L10-L32](../../apps/mobile/src/components/ui/CandyCard.tsx#L10-L32)) tạo cảm giác 3D, trong trẻo như kẹo ngọt, và `BouncingButton` có hiệu ứng nảy kết hợp Haptic feedback để kích thích tương tác của trẻ.
- **React Query Caching:** Các API lấy danh sách như `useShopControllerGetShopItems` và `useShopControllerGetInventory` tự động cache dữ liệu. Khi mutation (Mua hoặc Mặc đồ) thành công, gọi `refetch()` để ngay lập tức đồng bộ lại giao diện.
- **Dynamic Insets:** Sử dụng `useSafeAreaInsets()` từ `react-native-safe-area-context` để đẩy nội dung xuống dưới tai thỏ (Notch) thông qua `paddingTop: insets.top` (Xem [store.tsx: L59](../../apps/mobile/app/(kid)/store.tsx#L59)).

## 3. Luồng Gọi Code (Call Flow)
### Luồng Mua Đồ (Shop)
- **Bước 1 (User Tương tác):** Bé bấm vào nút đổi điểm (`BouncingButton`) trên một thẻ `CandyCard` (Xem [store.tsx: L52](../../apps/mobile/app/(kid)/store.tsx#L52)).
- **Bước 2 (Xác nhận an toàn):** Hệ thống gọi `Alert.alert` để xác nhận lại, tránh bấm nhầm (Xem [store.tsx: L24](../../apps/mobile/app/(kid)/store.tsx#L24)).
- **Bước 3 (API Gọi):** Hàm `buyItem` gửi yêu cầu lên server.
- **Bước 4 (Phản hồi):** Nếu thành công, hiển thị Alert "Thành công" và gọi `refetch()` để làm mới số sao hiển thị.

### Luồng Sử dụng Đồ (Inventory)
- **Bước 1 (Xem Kho Đồ):** Màn hình `ProfileScreen` gọi `useShopControllerGetInventory` để lấy danh sách đồ (Xem [profile.tsx: L15](../../apps/mobile/app/(kid)/profile.tsx#L15)).
- **Bước 2 (Mặc/Tháo):** Trẻ bấm nút "Sử dụng". `handleEquip` được gọi (Xem [profile.tsx: L23](../../apps/mobile/app/(kid)/profile.tsx#L23)).
- **Bước 3 (API Gọi):** API `equipItem` cập nhật trạng thái `isEquipped` đảo ngược so với trạng thái hiện tại.
- **Bước 4 (Cập nhật Giao diện):** Gọi `refetch()` để thẻ vật phẩm hiển thị viền nổi bật (Style `equippedCard`) và nút chuyển sang màu xám ("Đang dùng").
