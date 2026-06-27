# QUY TẮC TỔ CHỨC THƯ MỤC (FOLDER STRUCTURE RULES)

AI bắt buộc phải đặt file đúng vị trí trong kiến trúc Turborepo:

## 1. Môi trường Gói Chung (packages/ts-types)

- BẤT KỲ định nghĩa TypeScript (`interface`, `type`) nào dùng chung cho cả Web và Mobile đều phải được tạo tại đây.
- Khai báo Schema của `Zod` (VD: `choreSchema`) cũng phải đặt ở đây để Web và Mobile có thể import dùng chung cho tính năng kiểm tra lỗi form.

## 2. Môi trường Web (apps/web)

- `src/app/(marketing)`: Chỉ chứa các trang tĩnh, Landing page, Bảng giá.
- `src/app/(parent)`: Chứa các giao diện nội bộ yêu cầu đăng nhập (Dashboard).
- `src/components`: Chứa các linh kiện UI. Chia thư mục theo tính năng (VD: `components/Dashboard/`, `components/Gamification/`).

## 3. Môi trường Mobile (apps/mobile)

- `src/screens`: Chỉ chứa các màn hình lớn (VD: `LocketScreen.tsx`, `DressingRoomScreen.tsx`). Không viết code logic dông dài ở đây.
- `src/components`: Chứa các cục UI nhỏ (VD: `ChoreCard.tsx`, `ChatBubble.tsx`).
- `src/store`: Đặt toàn bộ các file `use...Store.ts` của Zustand tại đây.
