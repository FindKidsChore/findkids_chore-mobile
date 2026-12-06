---
name: frontend-ui-engineering
description: Thiết kế, triển khai và review UI trong ứng dụng FindKids Chore Expo/React Native. Dùng khi tạo hoặc sửa screen, component, form, modal, navigation và trạng thái giao diện Parent/Kid. Không dùng cho Next.js hoặc backend.
---

# Kỹ thuật UI Mobile FindKids Chore

Trước khi làm UI, đọc root `AGENTS.md` và skill `findkids-mobile-development`. Bám theo pattern của màn hình gần nhất; không áp đặt lại toàn bộ design system trong một thay đổi cục bộ.

## Nền tảng

- Expo 57, React Native 0.86, Expo Router và TypeScript strict mode.
- NativeWind 4 là lựa chọn styling hiện tại; dùng style prop khi thư viện native yêu cầu hoặc giá trị cần tính động.
- TanStack Query/Orval quản lý server state; Zustand chỉ dành cho client state có chủ đích.
- Dùng Reanimated 4 cho animation có giá trị UX; không thêm animation chỉ để trang trí.

## Design language

- Parent: rõ ràng, gọn, ưu tiên thông tin và hành động quản lý.
- Kid: thân thiện, nhiều màu hơn, touch target lớn và phản hồi tích cực.
- Không bắt buộc dark mode nếu màn hình/phạm vi sản phẩm chưa hỗ trợ.
- Tái sử dụng màu, typography và component hiện có trước khi tạo token mới.
- Không dùng thông tin chỉ bằng màu; luôn có text/icon/state hỗ trợ.

## Component boundaries

- Route/screen điều phối dữ liệu và navigation; component con tập trung trình bày/tương tác.
- Tách hook hoặc service khi logic native/network khiến screen khó đọc hoặc khó kiểm thử.
- Props phải có type rõ ràng; ưu tiên type được sinh từ API hoặc type dùng chung thực tế.
- Không tách component chỉ để đạt một giới hạn dòng máy móc; tách khi có trách nhiệm độc lập hoặc tái sử dụng thực sự.

## Mobile usability

- Luôn xử lý safe area, bàn phím, Android back và navigation bar.
- Touch target tối thiểu 44pt trên iOS và 48dp trên Android khi có thể.
- Icon-only button phải có accessibility label/role/state.
- Form phải có loading, validation, lỗi mạng và bảo vệ double-submit.
- Modal/bottom sheet phải tránh bị keyboard hoặc navigation bar che nút hành động.
- Danh sách phải có loading, empty, error, retry và pull-to-refresh khi phù hợp.

## Verification

Chạy `npx tsc --noEmit` và `npm run lint`. Khi có runtime, kiểm tra ít nhất kích thước màn hình nhỏ và một thiết bị Android mục tiêu. Với thay đổi thuần hình ảnh, lưu bằng chứng before/after khi phù hợp.
