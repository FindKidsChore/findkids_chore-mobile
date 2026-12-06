# Coding Standards

- Stack: Expo 57, React Native 0.86, Expo Router và TypeScript strict. Không áp dụng quy ước Next.js, Turborepo hoặc `apps/mobile`/`packages/ts-types`.
- Route nằm trong `app/`; logic dùng lại nằm trong `src/`.
- Component/type dùng `PascalCase`; biến, hàm và hook dùng `camelCase`. Giữ convention tên file của khu vực đang sửa.
- Tránh `any`; ưu tiên type Orval hoặc type cục bộ. Dùng `unknown` rồi thu hẹp kiểu cho dữ liệu chưa tin cậy.
- Tách component/hook khi giảm trách nhiệm hoặc tăng khả năng kiểm thử; không dùng giới hạn số dòng cứng.
- Comment giải thích lý do, invariant hoặc workaround, không diễn giải code hiển nhiên.
- Chỉ dùng API đúng phiên bản dependency hiện tại, đặc biệt Reanimated 4 và Expo 57.
- Không sửa code sinh trong `src/api/` bằng tay nếu có thể sửa OpenAPI rồi chạy `npm run generate:api`.
- Sau thay đổi TypeScript, chạy tối thiểu `npm run lint`; kiểm thử thiết bị thật cho camera, audio/video, notification và call.
