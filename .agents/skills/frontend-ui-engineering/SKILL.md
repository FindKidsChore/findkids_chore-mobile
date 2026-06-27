---
name: frontend-ui-engineering
description: Hướng dẫn cốt lõi về kỹ thuật Frontend UI cho dự án FindKids Chore. Áp dụng khi tạo mới Components, Screens bằng Next.js hoặc Expo.
---

# Kỹ thuật Frontend (UI Engineering)

## 1. Công nghệ Bắt Buộc

- **Web App (`apps/web`)**: Bắt buộc dùng `Next.js (App Router)`, `Tailwind CSS`, `TypeScript`.
- **Mobile App (`apps/mobile`)**: Bắt buộc dùng `Expo (React Native)`, `TypeScript`.
- **Quản lý Trạng thái (State Management)**: Bắt buộc dùng `Zustand` cho Local/Global state.
- **Lấy dữ liệu (Data Fetching)**: Bắt buộc dùng `React Query` hoặc `SWR` thay vì `useEffect` thuần túy.
- **Kiểm tra dữ liệu (Validation)**: Dùng `Zod` (Import từ `packages/ts-types`).

## 2. Tiêu chuẩn Thiết kế UI (Design Standards)

- **Tuyệt đối không dùng giao diện rẻ tiền/cơ bản**. Dự án này cần thiết kế **Siêu cao cấp (Premium)**.
- Bắt buộc phải có **Dark Mode**.
- Bắt buộc phải có **Micro-animations** (hiệu ứng di chuột, chuyển cảnh mượt mà) bằng `Framer Motion` (Web) hoặc `Reanimated` (Mobile).
- Không dùng màu mặc định (đỏ/xanh lợt). Sử dụng bảng màu HSL được tinh chỉnh.

## 3. Cấu trúc Component

- Tách biệt UI (Dumb Components) và Logic (Smart Components).
- Mọi component phải có TypeScript Interface cho `props`.
- Không nhồi nhét quá 200 dòng code vào một file. Chia nhỏ nếu cần.

## 4. Tích hợp Zod Schema

Luôn tái sử dụng Schema từ kho chung:

```typescript
import { UserSchema } from "@findkids/ts-types";

// Web: Bắt lỗi form bằng react-hook-form + zodResolver
```
