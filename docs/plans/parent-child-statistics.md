# Kế hoạch thống kê theo từng bé cho phụ huynh

Màn thống kê đã có trong Mobile. Xem [luồng triển khai hiện tại](../03-Thiet_Ke_Tinh_Nang/UC_ChildStatistics/code_flow.md) để đối chiếu điều hướng, API và bộ lọc.

Phụ huynh có thể xem tỷ lệ hoàn thành nhiệm vụ, tiến độ theo ngày trong tuần và lịch sử kiếm, dùng sao của từng bé. Bố cục và thao tác bám theo ảnh tham khảo, sử dụng màu sắc, icon và các thành phần giao diện của FindKids Chore.

## 1. Điều hướng và chọn hồ sơ bé

- Nút **Xem thống kê** trong `app/kid-profile.tsx` là lối vào màn Thống kê dành cho phụ huynh. Đăng ký màn này trong stack điều hướng ngoài nhóm tab. Khi nhấn nút, truyền `kidId` của hồ sơ đang xem và mở kỳ **Tuần hiện tại**.
- Đặt nút **Quay lại** trên header. Nút này và thao tác quay lại của hệ thống đều đưa phụ huynh về hồ sơ đã mở màn Thống kê, kể cả sau khi đổi bé trong báo cáo.
- Dùng lại `ProfileHeader` và `ProfileSwitcherModal`. Khi đổi bé bằng header, giữ kỳ đang xem và tải báo cáo của bé vừa chọn. Avatar, tên, số dư sao và số liệu phải thuộc cùng một hồ sơ, kể cả khi phản hồi của yêu cầu trước đến muộn.

## 2. Bố cục màn Thống kê

| Khu vực              | Thiết kế và dữ liệu                                                                                                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Header               | Avatar, tên và nút đổi bé bên trái, huy hiệu số sao hiện tại bên phải. Header cố định khi cuộn.                                                                                                                    |
| Bộ lọc               | Thanh bo tròn **Tuần / Tháng / Năm** với mục đang chọn có nền nổi. Dòng dưới có mũi tên kỳ trước, kỳ sau, khoảng ngày và nút lịch.                                                                                 |
| Nhiệm vụ             | Tỷ lệ hoàn thành bằng chữ lớn, cạnh dòng **Đã xong 9/12**. Dòng dưới hiển thị số lượt bỏ lỡ và tiến độ hôm nay nếu kỳ đang xem có ngày hôm nay. Hiện ghi chú khi dữ liệu lịch sử chỉ bao phủ một phần kỳ.          |
| Theo ngày trong tuần | Bảy cột theo thứ tự **CN–T7**. Chạm cột để xem số lượt đã xong trên tổng lượt, ví dụ **Thứ 2 · 3/4 nhiệm vụ**. Dùng trạng thái riêng cho ngày không có lượt giao và ngày có lượt giao nhưng hoàn thành 0%.         |
| Theo nhiệm vụ        | Mỗi dòng có icon, tên, thanh tiến độ và tỷ lệ. Gộp các lượt thuộc cùng một nhiệm vụ lặp theo ID ổn định. Hai nhiệm vụ khác nhau trùng tên có hai dòng riêng.                                                       |
| Sao                  | Hiển thị sao kiếm từ nhiệm vụ, sao dùng cho phần thưởng và chi tiết theo từng phần thưởng. Tách riêng các loại biến động khác nếu phát sinh. Khi không có giao dịch, hiện **Trong kỳ này không có biến động sao**. |

Các thẻ nền sáng, bo góc, cách nhau đều và giữ thứ tự như ảnh mẫu. Bộ lọc cuộn cùng các thẻ. Chừa khoảng an toàn dưới thẻ cuối để nội dung đọc được trên Android và iOS. Hỗ trợ kéo xuống làm mới, trạng thái tải, danh sách bé trống, kỳ trống và lỗi tải có nút thử lại. Thêm nhãn tiếng Việt và tiếng Anh vào các tệp JSON bản dịch của Mobile, dùng ngôn ngữ phụ huynh đang chọn để định dạng ngày và số.

## 3. Quy ước kỳ thống kê

- **Tuần** là chế độ mặc định, từ thứ Hai đến Chủ nhật. Hai mũi tên dịch theo từng tuần.
- **Tháng** là kỳ 30 ngày liên tiếp theo mẫu, ví dụ **31 tháng 10–29 tháng 11**. Hai mũi tên dịch theo từng kỳ 30 ngày.
- **Năm** dùng năm dương lịch. Kỳ hiện tại tính đến hôm nay. Khi lịch sử chỉ bao phủ một phần năm, hiển thị ngày bắt đầu có dữ liệu nếu xác định được.
- **Ngày tự chọn** mở modal lịch giữa màn hình. Ngày đầu và ngày cuối được tô nổi, khoảng ở giữa được tô nhạt. Có thể chọn một ngày hoặc chọn khoảng qua nhiều tháng. **Áp dụng** cập nhật báo cáo, nút đóng giữ lựa chọn trước đó. Khi đang xem khoảng tự chọn, cả ba mục kỳ định sẵn ở trạng thái chưa chọn. Bản đầu cho phép chọn ngày trực tiếp.
- Dùng múi giờ gia đình để xác định ngày hiện tại, ngày trong tuần và ranh giới kỳ. Khóa ngày tương lai và nút đi tới kỳ tương lai. Backend kiểm tra ngày hợp lệ, thứ tự ngày và giới hạn truy vấn đủ cho kỳ năm.

## 4. Backend và quy tắc tính

`AnalyticsModule` hiện có `productivity` và `cashflow` theo gia đình. Bổ sung API tổng hợp cho một bé, dự kiến `GET /analytics/children/:kidId/summary?from=YYYY-MM-DD&to=YYYY-MM-DD`. Backend lấy phạm vi gia đình từ phiên đăng nhập, kiểm tra vai trò phụ huynh và xác minh `kidId` thuộc gia đình trước khi truy vấn. Phản hồi gồm khoảng ngày thực tế, thông tin độ bao phủ lịch sử nếu xác định được, tổng quan nhiệm vụ, 7 nhóm ngày trong tuần, tiến độ theo nhiệm vụ và thống kê sao.

| Chỉ số                   | Cách tính                                                                                                                                                                                                                                                      |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Đã xong                  | Đếm từng lượt giao có ngày hạn trong kỳ và trạng thái `APPROVED`. Lượt được duyệt bởi phụ huynh hoặc AI đều được tính.                                                                                                                                         |
| Tỷ lệ hoàn thành         | Chia số lượt đã duyệt cho tổng số lượt có ngày hạn trong phần kỳ đến hết hôm nay. Các lượt của hôm nay được tính dù giờ hạn chưa qua. `0/12` hiển thị `0%`, `0/0` hiển thị `—`.                                                                                |
| Bỏ lỡ                    | Lượt đã quá hạn và còn ở trạng thái `PENDING` hoặc `REJECTED`. Lượt `WAITING_APPROVAL` được theo dõi riêng.                                                                                                                                                    |
| Theo ngày, theo nhiệm vụ | Dùng cùng tập lượt giao như thẻ tổng quan. Tỷ lệ mỗi nhóm tính từ tổng lượt đã duyệt chia tổng lượt của nhóm, kể cả khi kỳ trải qua nhiều tuần.                                                                                                                |
| Sao                      | Tính theo thời điểm ghi giao dịch trong Ledger. Phân loại sao kiếm từ nhiệm vụ, sao đổi phần thưởng và các biến động khác theo nguồn giao dịch. Gộp chi tiết theo ID phần thưởng tham chiếu nếu xác định được. Huy hiệu trên header lấy số dư hiện tại của bé. |

Kiểm tra cách sinh lượt lặp và giữ dữ liệu khi nhiệm vụ quá hạn, bị đổi lịch hoặc bị xóa. Dựa trên lượt có thể xác nhận để tính báo cáo. Khi đã xác định lịch sử thiếu, hiển thị giới hạn dữ liệu cho phụ huynh. Nếu cơ chế hiện tại làm mất lịch sử mới, bổ sung cách lưu lượt theo ngày và migration phù hợp với Prisma. Tách ngày hạn của nhiệm vụ và ngày giao dịch sao để xử lý đúng trường hợp duyệt sau kỳ.

## 5. Thứ tự thực hiện

1. Đối chiếu dữ liệu nhiệm vụ một lần, nhiệm vụ lặp, sửa hoặc xóa lịch, nhiệm vụ bỏ lỡ và giao dịch sao. Chốt quy tắc đếm và phạm vi lịch sử có thể báo cáo.
2. Bổ sung DTO, truy vấn, phân quyền, Swagger và kiểm thử backend. Build backend rồi sinh lại client Mobile bằng Orval từ Swagger đã cập nhật.
3. Dựng màn Thống kê, modal ngày tự chọn và nhãn `vi`/`en`. Kết nối nút **Xem thống kê** từ hồ sơ bé với màn mới trong stack điều hướng.
4. Kiểm tra trên Android và iOS với dữ liệu thật, đối chiếu bố cục, hành vi cuộn, trạng thái ngày tự chọn và cách hiển thị số liệu với các ảnh tham khảo.

## 6. Tiêu chí nghiệm thu

- Mở hồ sơ Bé Bo và nhấn **Xem thống kê**. Báo cáo phải mở đúng Bé Bo ở tuần hiện tại. Đổi sang bé khác trong báo cáo, rồi bấm **Quay lại** để kiểm tra ứng dụng trở về hồ sơ Bé Bo. Mở báo cáo lại phải thấy Bé Bo ở tuần hiện tại.
- Chuyển bé hoặc kỳ liên tiếp khi mạng chậm. Dữ liệu của yêu cầu cũ không được ghi đè dữ liệu đang xem. Kéo xuống làm mới tải lại đúng bé và kỳ.
- Kiểm tra các kỳ tuần, 30 ngày, năm và khoảng tự chọn qua hai tháng. Số liệu đúng ở ranh giới ngày theo múi giờ gia đình. Nút điều hướng đúng trạng thái khi chạm giới hạn ngày.
- Kiểm tra kỳ không có lượt giao, kỳ có 0 lượt hoàn thành, lượt bỏ lỡ, lượt chờ duyệt, lịch sử thiếu và nhiệm vụ lặp. Tổng số lượt trong các nhóm phải khớp thẻ tổng quan.
- Kiểm tra sao kiếm, sao đổi quà, kỳ không có giao dịch và số dư trên header. Tài khoản bé và phụ huynh của gia đình khác không thể truy cập báo cáo của bé.
- Cả tiếng Việt và tiếng Anh hiển thị đủ nhãn, khoảng ngày và số liệu. Thẻ cuối cuộn lên được phía trên vùng điều hướng hệ thống.
