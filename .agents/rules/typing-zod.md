# QUY TẮC KIỂU DỮ LIỆU VÀ XÁC THỰC (TYPING & ZOD RULES)

## 1. Không bao giờ dùng `any`

- TypeScript sinh ra để bắt lỗi. Mọi biến, mọi Payload của API đều phải có Type cụ thể.
- Nếu dữ liệu chưa rõ, dùng `unknown` sau đó ép kiểu an toàn.

## 2. Xác thực Form (Form Validation) bằng Zod

- Trẻ em hoặc phụ huynh có thể vô tình nhập sai thông tin.
- Mọi form nhập liệu (Tạo việc nhà, thiết lập mã PIN) đều phải đi qua `zodResolver` của `React Hook Form`.
- Ví dụ: `stars_reward` phải là `z.number().min(1).max(100, "Phần thưởng không được vượt quá 100 sao!")`.
- Thông báo lỗi (Error messages) của Zod bắt buộc phải viết bằng **Tiếng Việt thân thiện** (VD: "Mẹ ơi, mã PIN chỉ được đúng 4 số thôi nhé!").

## 3. Enum & Constants

- Các trạng thái (Pending, Completed, Approved, Rejected) không được gõ String chay (Magic strings).
- Bắt buộc phải import `Enum` hoặc `Const object` từ thư mục `packages/ts-types` để dùng.
  - 🟢 ĐÚNG: `status === ChoreStatus.COMPLETED`
  - 🔴 SAI: `status === "completed"`
