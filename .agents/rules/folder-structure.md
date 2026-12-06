# Folder Structure

- `app/`: Expo Router routes/layouts; dùng group `(auth)`, `(parent)`, `(kid)` theo vai trò hiện tại.
- `src/components/`: UI dùng lại theo domain `call`, `chat`, `chores`, `rewards`, `profile`, `layout`, `ui`.
- `src/hooks/`: logic React dùng lại; `src/services/`: tích hợp thiết bị hoặc nghiệp vụ ngoài UI.
- `src/store/`: Zustand client state; `src/api/`: Orval + Axios; `src/constants/`: token/dữ liệu tĩnh; `src/utils/`: hàm thuần.

Đặt code gần domain sở hữu nó. Chỉ tạo abstraction dùng chung khi có nhu cầu dùng lại thực tế hoặc ranh giới trách nhiệm rõ ràng.
