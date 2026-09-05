---
trigger: manual
---

# QUY TẮC GAMIFICATION (GAMIFICATION RULES)

## 1. Kiểm soát Kinh tế (Chống Lạm Phát)

- Trẻ em rất dễ lạm phát "Sao" nếu bố mẹ giao việc vô tội vạ.
- BẤT CỨ form nào tạo Nhiệm vụ (Chore) hoặc Phần thưởng (Reward), phải viết code kiểm tra: Số sao không được vượt quá 100 (`stars_reward <= 100`).
- Nếu bố mẹ nhập > 100, chặn ngay từ Frontend bằng thư viện `Zod`.

## 2. Chuỗi Ngày & Vé Điểm Danh Bù (Streaks & Retro Tickets)

- Tính toán Streak: Dựa trên trường `last_active_at`. Nếu bị đứt chuỗi, kiểm tra xem `retro_tickets` (vé điểm danh bù) của bé có lớn hơn 0 không.
- Nếu bé có vé, hiển thị Modal đề xuất dùng vé để cứu chuỗi (Save Streak).

## 3. Phản hồi Cảm xúc (Dopamine UX)

- Nhận Thưởng: Phải bắn pháo hoa (Lottie Confetti) kết hợp với âm thanh vui nhộn (Ting ting bằng `expo-av`) và rung điện thoại (`expo-haptics`).
- Phụ huynh từ chối: Bắt buộc hiện Form bắt phụ huynh điền trường `parent_feedback` (Lời nhắc) để bé biết tại sao mình bị từ chối việc nhà, tránh gây ức chế tâm lý cho trẻ.
