# Kế hoạch hỗ trợ Tiếng Việt và English

## Mục tiêu

Phụ huynh có thể chọn Tiếng Việt (`vi`) hoặc English (`en`). Lựa chọn được lưu trong PostgreSQL và trên thiết bị. Giao diện, giọng đọc và thông báo của Bé luôn dùng Tiếng Việt. Lần đầu mở app, Mobile ưu tiên ngôn ngữ điện thoại mà app hỗ trợ, rồi mới xét vùng.

## Triển khai

- Áp dụng migration `20261201090000_user_language` trước khi chạy Core và Worker mới. Migration thêm hai cột tùy chọn cho ngôn ngữ tài khoản và nguồn mẫu nhiệm vụ. Giữ hai cột khi quay lại phiên bản ứng dụng trước để bảo toàn dữ liệu.
- Triển khai Worker hiểu cả công việc cũ và mới trước Core. Mẫu nhắc việc, cuộc gọi, tin nhắn và email OTP lấy ngôn ngữ của người nhận khi gửi. Công việc cũ dùng nội dung đã có trong hàng đợi.
- Build lại Android và iOS để đưa `expo-localization` vào bản native. Có thể chạy Orval với `orval.language.config.js` sau khi xuất hợp đồng ngôn ngữ từ Backend.

## 1. Backend và dữ liệu tài khoản

- Thêm `User.language` bằng migration Prisma. Giá trị đã lưu là `vi` hoặc `en`. Để `null` cho hồ sơ chưa khởi tạo để Mobile áp dụng thứ tự ưu tiên ở lần đăng nhập đầu tiên. Giữ cột khi quay lại phiên bản Backend cũ để bảo toàn lựa chọn đã lưu.
- Bổ sung `language` vào phản hồi `GET /api/v1/auth/me`. Mobile đọc trường này khi đăng nhập, khởi động app hoặc tải lại hồ sơ.
- `PATCH /api/v1/auth/me/language` chỉ dành cho Phụ huynh. Body có dạng `{ "language": "en" }`. Backend lấy người dùng hiện tại từ phiên xác thực, kiểm tra giá trị hợp lệ và trả về lựa chọn đã lưu. Hồ sơ Bé luôn trả về `vi`.
- Khi hồ sơ chưa có ngôn ngữ, Mobile gửi ngôn ngữ đang hiển thị để khởi tạo. Backend chỉ ghi nếu `User.language` còn `null` và trả về giá trị cuối cùng, để hai máy đăng nhập cùng lúc vẫn lấy cùng một ngôn ngữ và lựa chọn đã lưu được ưu tiên.
- Cập nhật validation, Swagger và sinh lại client Orval cho Mobile. Giữ hợp đồng API sửa tên và bí danh hiện tại.

## 2. Mobile và màn hình Ngôn ngữ

1. Trong **Cài đặt** của Phụ huynh, nhấn mục **Ngôn ngữ** để mở màn hình riêng. Mục điều hướng hiển thị lựa chọn hiện tại.
2. Màn hình có tiêu đề, nút quay lại và hai dòng **Tiếng Việt** và **English**. Hai tên luôn viết bằng ngôn ngữ gốc. Dấu ✓ bên phải nằm ở ngôn ngữ đang dùng trong hồ sơ. Trình đọc màn hình đọc được lựa chọn đang được đánh dấu.
3. Nhấn một dòng để lưu qua API. Trong lúc lưu, giữ dấu ✓ ở lựa chọn hiện tại và tạm khóa thao tác chọn tiếp. Khi lưu thành công, chuyển dấu ✓, đổi ngôn ngữ toàn app ngay và giữ người dùng ở màn **Ngôn ngữ**.
4. Nếu API lỗi hoặc mất mạng, giữ ngôn ngữ và dấu ✓ cũ, hiện thông báo cùng thao tác thử lại. Khi quay về **Cài đặt**, mục **Ngôn ngữ** hiển thị giá trị đã lưu.

### Từ điển JSON và đồng bộ

- Mobile có `vi.json` và `en.json` cùng bộ khóa theo tính năng, ví dụ `settings.language`, `chores.submit` và `pet.restore`. Hỗ trợ biến nội dung và số nhiều. Định dạng ngày, giờ và số theo lựa chọn ngôn ngữ.
- Áp dụng cho đăng nhập, onboarding, Nhiệm vụ, Cửa hàng, Gia đình, chat, cuộc gọi, Cài đặt, Thú cưng, trạng thái lỗi, nhãn đọc màn hình và thông báo trong app.

### Thứ tự ưu tiên ngôn ngữ

1. Khi đăng nhập bằng tài khoản Bé, dùng `vi` ngay. Khi đăng nhập bằng tài khoản Phụ huynh, ưu tiên ngôn ngữ trong hồ sơ. Trong lúc chờ Backend hoặc khi mất mạng, ưu tiên giá trị lưu theo tài khoản Phụ huynh hiện tại nếu có.
2. Khi chưa đăng nhập, dùng ngôn ngữ gần nhất đã lưu trên thiết bị. Nếu vừa đăng nhập và hồ sơ chưa khởi tạo, dùng ngôn ngữ đang hiển thị làm giá trị ban đầu.
3. Khi chưa có giá trị lưu trên thiết bị, duyệt danh sách ngôn ngữ ưu tiên của hệ điều hành theo thứ tự và dùng ngôn ngữ đầu tiên app hỗ trợ. Quy về `vi` hoặc `en` theo mã ngôn ngữ, chẳng hạn `vi-VN` thành `vi` và `en-GB` thành `en`.
4. Khi danh sách hệ điều hành thiếu hoặc không có ngôn ngữ được hỗ trợ, dùng vùng đặt trên hệ điều hành. Vùng `VN` dùng `vi`. Vùng khác hoặc thiếu mã vùng dùng `en`.

### Lưu trên thiết bị

- Backend là nguồn dữ liệu chính cho tài khoản đã đăng nhập. Mobile lưu bền vững hai giá trị trên thiết bị:
  - Ngôn ngữ theo ID tài khoản để dùng trong lúc tải lại hồ sơ hoặc khi mất mạng.
  - Ngôn ngữ gần nhất trên thiết bị để hiển thị màn đăng nhập, đăng ký và tham gia bằng mã.
- Sau khi đã khởi tạo, người dùng có thể đổi sang **Tiếng Việt** hoặc **English** bất cứ lúc nào. Việc đổi vùng thiết bị không tự ghi đè ngôn ngữ đã lưu.
- Khi `GET /api/v1/auth/me` trả về hồ sơ của tài khoản đang đăng nhập hoặc API đổi ngôn ngữ lưu thành công, áp dụng giá trị Backend trả về và ghi vào cả hai nơi lưu trên thiết bị. Thực hiện cả khi người dùng chỉ đăng nhập trên máy mới, chưa từng bấm chọn ngôn ngữ ở máy đó.
- Khi đăng xuất, màn trước đăng nhập dùng lựa chọn gần nhất của Phụ huynh trên thiết bị. Phiên của Bé dùng `vi` trong app và không ghi đè lựa chọn đó. Bỏ qua kết quả tải hồ sơ đến muộn sau khi đã đăng xuất hoặc chuyển tài khoản.
- Tải lại hồ sơ khi quay lại app để nhận thay đổi từ thiết bị khác. Nếu API đổi ngôn ngữ thất bại, giữ nguyên giao diện và các giá trị đã lưu.
- Khi thiếu bản dịch `en`, hiển thị bản `vi`. Kiểm tra hai từ điển có cùng khóa và cùng tên biến như `{count}` và `{taskName}`.

### Nội dung và giọng đọc

- Dịch nội dung mẫu do hệ thống cung cấp, gồm tên và mô tả nhiệm vụ mẫu, phần thưởng mẫu và huy hiệu. Lấy bản dịch theo mã mẫu ổn định. Giữ nguyên tên, ghi chú, nhiệm vụ và tin nhắn do người dùng nhập.
- Nút loa bên Bé đọc nội dung đang hiển thị bằng Tiếng Việt. Kiểm tra khả năng phát giọng trên Android và iOS.
- Với phản hồi AI có mã kết quả, hiển thị câu tương ứng từ JSON. Với nhận xét tự do, xác định ngôn ngữ người xem trước khi tạo nhận xét. Nếu cả Phụ huynh và Bé cần đọc cùng kết quả, ưu tiên lưu mã và tham số để mỗi người thấy bản theo ngôn ngữ của mình.

## 3. Push, email và thông báo trong app

- Core NestJS và luồng nhắc việc định kỳ gửi khóa thông báo, tham số, mã người nhận và metadata điều hướng qua BullMQ. Worker dùng `vi.json` và `en.json` của Backend để tạo tiêu đề và nội dung.
- Worker dùng `vi` khi người nhận là Bé. Với Phụ huynh, Worker đọc `User.language` lúc gửi và dùng `en` cho hồ sơ chưa khởi tạo. Nếu cùng một sự kiện có nhiều người nhận, tạo nội dung theo từng tài khoản. Push gửi sau khi đổi ngôn ngữ dùng lựa chọn mới. Push đã xuất hiện trên thiết bị giữ nội dung lúc gửi.
- Rà các luồng giao nhiệm vụ, nhắc việc, nộp bài, duyệt bài, đổi thưởng, huy hiệu, chat và cuộc gọi. Dịch tên và nội dung mẫu của thông báo, giữ nguyên dữ liệu do người dùng nhập và metadata dùng để mở màn hình.
- Với banner và toast dựng trên Mobile từ Socket hoặc mã lỗi API, dùng từ điển của giao diện. Kiểm tra cơ chế chống trùng khi một sự kiện đến qua cả push và Socket. Giữ các mã sự kiện, mã lỗi và deep link dùng chung giữa hai ngôn ngữ.
- Email cho tài khoản đã có dùng ngôn ngữ hồ sơ. Email OTP khi đăng ký dùng ngôn ngữ đang hiển thị trên màn đăng ký. Khi Backend chưa có ngôn ngữ từ hồ sơ hoặc từ màn đăng ký, dùng `en`. Dịch cả tiêu đề và nội dung email.
- Worker hỗ trợ cả job cũ có `title` và `body` lẫn job mới dùng khóa bản dịch. Triển khai Worker hỗ trợ hai dạng trước khi Core và luồng định kỳ chuyển sang gửi dạng mới.

## 4. Thứ tự triển khai và nghiệm thu

| Bước | Công việc                                             | Tiêu chí nghiệm thu                                                                                                    |
| ---- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1    | Migration, API, Swagger và Orval                      | Phụ huynh lưu được `vi` hoặc `en`. Hồ sơ Bé trả về `vi`, kể cả khi đã có `en` từ bản thử nghiệm trước đó.              |
| 2    | Từ điển Mobile và màn Ngôn ngữ                        | Hai dòng hiện đúng. Dấu ✓ cập nhật sau khi lưu. Đổi ngôn ngữ không cần khởi động lại.                                  |
| 3    | Dịch màn hình, nội dung mẫu, phản hồi AI và giọng đọc | Không thiếu khóa hoặc biến nội suy. Chữ dài vừa màn nhỏ. Trình đọc màn hình và nút loa dùng ngôn ngữ phù hợp.          |
| 4    | Dịch push và email                                    | Hai người nhận có lựa chọn khác nhau nhận đúng nội dung. Job cũ vẫn gửi được. Deep link mở đúng màn.                   |
| 5    | Kiểm thử trên thiết bị và cập nhật tài liệu           | Kiểm tra mở app lại, mất mạng, chuyển tài khoản, đồng bộ trên thiết bị khác và push khi app mở, chạy nền hoặc đã đóng. |

### Ca kiểm thử xuyên suốt

- **Mặc định theo ngôn ngữ điện thoại.** Mở app lần đầu với Tiếng Việt và vùng Nhật Bản, kiểm tra `vi`. Lặp lại với English và vùng Việt Nam, kiểm tra `en`. Với danh sách ưu tiên tiếng Nhật rồi Tiếng Việt, kiểm tra app dùng `vi`.
- **Dùng vùng khi danh sách không có Tiếng Việt hoặc English.** Với danh sách chỉ có tiếng Nhật, vùng Việt Nam dùng `vi`, vùng Nhật Bản dùng `en`. Khi thiếu cả danh sách và mã vùng, kiểm tra app dùng `en`. Đổi ngôn ngữ thủ công rồi đổi ngôn ngữ và vùng của thiết bị, kiểm tra lựa chọn đã lưu vẫn được ưu tiên.

- **Giữ ngôn ngữ sau khi đăng xuất.** Tài khoản đã chọn `en` trên máy A. Máy B chưa dùng tài khoản này và đang hiển thị `vi`. Đăng nhập trên máy B, kiểm tra giao diện chuyển sang `en`. Đăng xuất rồi đóng và mở lại app trên máy B, kiểm tra màn đăng nhập vẫn dùng `en`. Sau đó đăng nhập bằng một tài khoản đang dùng `vi` và xác nhận giao diện chuyển về `vi`.

Phụ huynh chọn **English**, rồi dùng cùng thiết bị hoặc thiết bị khác để đăng nhập tài khoản Bé. Giao diện Bé vẫn là Tiếng Việt. Phụ huynh giao một nhiệm vụ mẫu. Bé nhìn thấy bản tiếng Việt, nghe bằng nút loa rồi nộp bài. Phụ huynh nhận thông báo tiếng Anh và duyệt. Bé nhận kết quả tiếng Việt.
