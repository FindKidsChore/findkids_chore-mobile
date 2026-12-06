# Kế hoạch tính năng streak thú cưng Bé Bông

**Trạng thái** — Đã triển khai trong mã nguồn. Kiểm thử giao diện và thao tác kéo thả trên thiết bị thật vẫn đang chờ.

## Giao diện trên Mobile

- Gắn Bé Bông tại layout chung của Bé để hiện trên ba tab **Nhiệm vụ**, **Cửa hàng** và **Gia đình**. Dùng các tệp Lottie trong [`assets/lottie/be-bong`](../../assets/lottie/be-bong).
- Bé có thể kéo thả Bông tại bất kỳ vị trí nào trong vùng an toàn của màn hình. Bông giữ vị trí đã thả và chừa thanh tab dưới. Khi kích thước màn hình thay đổi, đưa Bông về vị trí hợp lệ nếu cần.
- Phân biệt chạm để mở bảng thông tin với kéo để di chuyển. Bảng hiển thị streak hiện tại, kỷ lục, giai đoạn đã mở, trạng thái của Bông và số lượt khôi phục còn lại. Bảng cũng có tùy chọn ẩn Bông và đặt lại vị trí.
- Lưu vị trí và lựa chọn ẩn theo tài khoản Bé trên thiết bị. Tạm ẩn Bông khi bàn phím, hộp thoại hoặc màn cuộc gọi đang mở để không che thao tác.
- Trước mốc mở khóa đầu tiên, tab **Nhiệm vụ** có lối vào xem tiến độ. Animation thú cưng bắt đầu từ mốc 3 ngày.

## Cách tính streak và mở animation

Một ngày được tính vào chuỗi khi Bé có ít nhất một nhiệm vụ được duyệt. Ngày hợp lệ dựa trên thời điểm Bé nộp nhiệm vụ, kể cả khi phụ huynh duyệt muộn. Nếu nhiệm vụ được hoàn thành và duyệt ngay, dùng thời điểm hoàn thành. Nhiều nhiệm vụ trong cùng ngày chỉ tính một ngày. Backend xác định ngày theo múi giờ gia đình, mặc định dùng giờ Việt Nam.

| Mốc streak                     | Animation mở khóa      |
| ------------------------------ | ---------------------- |
| Đạt 3 ngày                     | `be-bong-phrase1.json` |
| Đạt 30 ngày                    | `be-bong-phrase2.json` |
| Trên 100 ngày, tức từ 101 ngày | `be-bong-phrase3.json` |

Bông hiển thị animation cao nhất đã mở. Khi streak hiện tại bị ngắt, hệ thống vẫn giữ kỷ lục và giai đoạn đã đạt. Bé có thể bắt đầu chuỗi mới bằng nhiệm vụ đủ điều kiện.

## Đóng băng và khôi phục

Hai mốc 24 và 72 giờ là **thời gian trôi qua** tính từ lần nộp hoặc hoàn thành nhiệm vụ gần nhất. Các mốc chỉ áp dụng sau khi Bông đã được mở khóa. Đồng hồ đóng băng không phụ thuộc vào thời điểm phụ huynh duyệt.

| Thời gian không hoạt động | Trạng thái       | Hành vi                                                                                                                                                      |
| ------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Dưới 24 giờ               | Hoạt động        | Hiện animation cao nhất đã mở.                                                                                                                               |
| Từ 24 giờ đến dưới 72 giờ | Đóng băng        | Hiện `be-bong-freezed.json`. Khi Bé nộp hoặc hoàn thành một nhiệm vụ mới, Bông trở lại animation đang sở hữu.                                                |
| Từ 72 giờ                 | Có thể khôi phục | Ẩn Bông khỏi giao diện nổi và hiện nút **Khôi phục Bé Bông** trong tab **Nhiệm vụ** nếu còn lượt. Nộp nhiệm vụ mới không tự khôi phục Bông ở trạng thái này. |

- Bé có tối đa **3 lượt khôi phục mỗi tháng dương lịch** theo múi giờ gia đình. Đầu tháng mới, hạn mức trở về 3. Lượt chưa dùng không cộng dồn.
- Khôi phục đưa Bông về giai đoạn đã mở và bắt đầu lại đồng hồ không hoạt động. Thao tác này không tự cộng ngày streak. Backend chỉ chấp nhận khôi phục khi Bông đã rời giao diện và còn lượt.
- Ưu tiên thông báo nhẹ nhàng, ví dụ “Bông đang nghỉ” và “Bé có thể đón Bông về”. Lượt khôi phục không cần dùng sao hay mua thêm.

## Backend và đồng bộ

1. Thêm dữ liệu ngày streak riêng cho từng Bé, có khóa duy nhất theo Bé và ngày. Lấy ngày từ thời điểm nộp đã được máy chủ ghi nhận để không đếm trùng khi duyệt lại, thử lại hoặc duyệt nhiều nhiệm vụ đồng thời.
2. Lưu giai đoạn cao nhất, thời điểm hoạt động gần nhất và các lần khôi phục thành công. Giới hạn lượt khôi phục trong giao dịch để các lần bấm liên tiếp không vượt quá 3 lượt. Không dùng bộ đếm `checkin` hiện tại làm nguồn chính cho tính năng này.
3. API trạng thái trả về streak hiện tại, kỷ lục, giai đoạn, trạng thái của Bông, thời điểm chuyển trạng thái kế tiếp và số lượt còn lại tháng này. API khôi phục chỉ áp dụng cho hồ sơ Bé đang đăng nhập. Cập nhật Swagger và sinh lại client Orval.
4. Mobile tải lại trạng thái sau khi nộp nhiệm vụ, nhận kết quả duyệt, khôi phục hoặc đưa app về tiền cảnh. Đồng hồ trên Mobile hỗ trợ hiển thị; Backend quyết định trạng thái và hạn mức.

## Thứ tự thực hiện và kiểm thử

1. **Mobile** — Dựng Bé Bông bằng Lottie, kéo thả, lưu vị trí và bảng thông tin.
2. **Backend** — Ghi ngày streak, tính giai đoạn và trạng thái, triển khai khôi phục và giới hạn theo tháng.
3. **Tích hợp** — Nối Mobile với API thật. Kiểm tra có ảnh đúng ở các mốc 3, 30, 100 và 101 ngày; duyệt muộn qua nửa đêm; nhiều nhiệm vụ trong một ngày; chuyển trạng thái đúng ở 24 và 72 giờ; chặn lượt khôi phục thứ tư và cấp lại hạn mức khi sang tháng.
4. **Thiết bị** — Thử Android và iOS với kéo sát mép, chuyển tab, mở lại app, thay đổi kích thước màn hình, bàn phím, hộp thoại và cuộc gọi. Xác nhận vị trí và tùy chọn hiển thị được lưu riêng cho từng tài khoản Bé.

Các hồ sơ đã duyệt trước migration và những lần nộp cũ không có ngày được lưu sẽ không được tính ngược. Tính streak bắt đầu từ bài nộp mới sau khi nâng cấp Backend.
