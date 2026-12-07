# Thống kê từng bé và lịch sử sao trên Mobile

## Thống kê từng bé

- Mở **Hồ sơ bé → Xem thống kê** để xem tuần hiện tại của hồ sơ đó. Báo cáo nằm trong stack điều hướng. Bấm **Quay lại** để trở về hồ sơ đã mở báo cáo.
- Phụ huynh có thể đổi bé hoặc chọn **Tuần**, **Tháng** theo kỳ 30 ngày, **Năm** hay khoảng ngày tự chọn tối đa 366 ngày. Khi đổi bé trong báo cáo, kỳ đang xem được giữ.
- API thống kê trả tổng quan nhiệm vụ, tiến độ theo thứ và theo nhiệm vụ, sao kiếm được và sao đã dùng. Số dư trên header lấy từ hồ sơ bé. Kỳ chưa có nhiệm vụ dùng dấu **—** cho tỷ lệ.
- React Query dùng ID bé và khoảng ngày trong khóa truy vấn. Kéo xuống để làm mới kỳ đang xem. Báo cáo sử dụng ngôn ngữ giao diện của phụ huynh và múi giờ gia đình để xác định ngày hiện tại.

[Nút Xem thống kê](../../../app/kid-profile.tsx) · [Màn Thống kê](../../../app/kid-statistics.tsx) · [Client Orval](../../../src/api/child-statistics/child-statistics.ts) · [Kế hoạch gốc](../../plans/parent-child-statistics.md)

## Lịch sử sao

Bấm huy hiệu sao để mở lịch sử. Màn hình phụ huynh và màn bé dùng chung `StarBalanceModal`.

| Bộ lọc               | Tham số API       |
| -------------------- | ----------------- |
| Tất cả bản ghi       | Bỏ tham số `type` |
| Chỉ nhiệm vụ         | `type=CHORES`     |
| Chỉ phần thưởng      | `type=REWARDS`    |
| Chỉ điều chỉnh số dư | `type=MANUAL`     |

API lọc rồi trả tối đa 50 bản ghi đầu của bộ lọc. Kéo làm mới giữ nguyên bộ lọc. Sau khi phụ huynh điều chỉnh, đặt lại số dư hoặc xóa lịch sử, ứng dụng đánh dấu dữ liệu lịch sử của bé đó cần làm mới cho các bộ lọc.

[StarBalanceModal](../../../src/components/rewards/StarBalanceModal.tsx) · [Client Ledger](../../../src/api/ledger/ledger.ts)
