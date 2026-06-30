# Giai đoạn 1: Nền tảng & Cấu hình Kiến trúc Mobile (Foundation Setup)

*Mục tiêu: Đảm bảo app Mobile (`apps/mobile`) có đủ công cụ mạnh mẽ để code UI, gọi API, quản lý State và hoạt ảnh.*

1. **Khởi tạo & Cấu hình UI:**
   - Tích hợp font chữ **Fredoka** cho `apps/mobile`.
   - Cài đặt `React Native Reanimated (v3)` và `expo-image` để chuẩn bị cho hoạt ảnh 60fps.

2. **Cấu trúc State & Data Fetching:**
   - Cài đặt và cấu hình **Zustand** (Store) phân chia theo miền (AuthStore, ChoreStore, FamilyStore).
   - Cài đặt **TanStack React Query** để thiết lập cơ chế Cache và Optimistic Updates liên kết với NestJS API.

3. **Core Mobile Components:**
   - Xây dựng hệ thống UI cốt lõi theo phong cách Candy-style trực tiếp trong `apps/mobile/src/components`: Buttons (nảy 3D), Cards (bo góc, đổ bóng), Custom Numpad.
