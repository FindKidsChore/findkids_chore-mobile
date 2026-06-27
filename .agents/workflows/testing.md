# WORKFLOW: QUY TRÌNH VIẾT TEST & KIỂM THỬ GIAO DIỆN (FE TESTING)

Để đảm bảo các tính năng giao diện (UI) và logic quản lý trạng thái (Zustand) luôn hoạt động ổn định và không bị gãy (regression) khi cập nhật tính năng mới, AI và Lập trình viên phải tuân thủ quy trình kiểm thử (Testing Workflow) sau:

## 1. Công Nghệ Kiểm Thử (Testing Stack)

- **Unit & Integration Test:** Bắt buộc dùng **Jest** kết hợp với **React Testing Library** (cho Web Next.js) và **React Native Testing Library** (cho Mobile Expo).
- **Quy tắc đặt tên file:** Mọi file test phải kết thúc bằng `.test.ts` hoặc `.test.tsx` và đặt ngay cạnh Component/Store mà nó kiểm thử (Ví dụ: `ChoreCard.test.tsx`).

## 2. Khi Nào Cần Viết Test?

- **UI Components:** Chỉ viết Test cho các Component dùng chung (Shared Components) hoặc có logic rẽ nhánh phức tạp (Ví dụ: Trạng thái Nút bấm Đợi duyệt/Hoàn thành). Không cần thiết viết test cho các Layout quá đơn giản để tiết kiệm thời gian.
- **State Management (Zustand):** BẮT BUỘC viết Unit Test cho mọi hàm xử lý State phức tạp (Ví dụ: Hàm trừ số sao khi đổi quà, hàm khôi phục chuỗi ngày).
- **Utility Functions:** BẮT BUỘC viết Unit Test cho các hàm tính toán thuật toán, xử lý thời gian (Ví dụ: Tính ngày còn lại của Việc nhà).

## 3. Quy trình Triển khai (TDD - Test Driven Development)

1. **Mock Data:** Luôn giả lập (Mock) dữ liệu trả về từ TanStack Query hoặc Axios để Component không phải kết nối mạng khi test.
2. **Snapshot Testing:** Hạn chế lạm dụng Snapshot Testing trừ khi Component đó có giao diện (UI) hiếm khi bị thay đổi. Đối với giao diện "Candy-style", hãy ưu tiên test hành vi (Ví dụ: Bấm nút thì hàm X có được gọi hay không).
3. **Chạy Test:** Bất cứ khi nào chuẩn bị tạo Git Commit, hãy chạy `npm run test` trên môi trường nội bộ để đảm bảo màn hình/tính năng vừa code không làm hỏng các phần khác.
