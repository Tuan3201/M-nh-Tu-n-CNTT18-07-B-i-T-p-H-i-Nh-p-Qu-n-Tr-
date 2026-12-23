# REVORA MOTO V22 · Thiết kế và nghiệm thu

**Môn Hội nhập và quản trị phần mềm**  
**Nguyễn Đăng Mạnh Tuấn · CNTT 18-07 · Đại học Đại Nam**

## 1. Bài toán và ranh giới

Sau khi chuẩn bị vật tư, kho cần chuyển đúng yêu cầu cho xưởng. Xưởng phải biết mã phiếu, hạng mục và người đã xác nhận. Quản lý cần thấy công việc dừng ở đâu khi hết hàng hoặc bệ bận. REVORA ghép các thẻ công việc theo thứ tự, dùng chung mã dự án để nối dữ liệu với lịch, Kanban, trao đổi, mô hình gara và báo cáo.

Một dự án có mã DA hoặc được liên kết với phiếu dịch vụ RV. Hoàn tất thẻ là kết quả quản lý công việc. Phiếu xe, tồn kho và thu tiền có quy trình riêng. Chuyển hộp trên màn hình không phát sinh phiếu xuất. Xác nhận nội bộ không có giá trị chữ ký số. Nhân vật 3D minh họa kế hoạch hoặc thao tác đã nhập. Hệ thống không định vị con người bằng cảm biến.

## 2. Trách nhiệm

| Vai trò | Thao tác trong chuỗi |
|---|---|
| Quản trị hệ thống | Quản lý tài khoản, phân quyền, giao việc và nghiệm thu |
| Quản lý gara | Chọn mẫu, giao từng bước, tạm dừng, đổi người, xử lý thay có nhật ký, duyệt hoặc trả bước cuối |
| Nhân viên | Xem tiến độ chung, mở Việc của tôi, cập nhật và xác nhận việc thuộc tài khoản của mình |
| Người xem và chủ xe | Không truy cập API quản trị công việc nội bộ |

Bản máy chủ kiểm tra quyền ở mỗi yêu cầu. Nhân viên nội bộ có thể đọc dữ liệu công việc của toàn đội. Hãy phân quyền tài khoản thận trọng. Nếu cần tách dữ liệu khách giữa các phòng, phải bổ sung giới hạn đọc theo phòng trước khi triển khai.

## 3. Sáu quy trình có sẵn

| Mẫu | Trình tự |
|---|---|
| Bảo dưỡng nhanh | Kho → Sửa chữa → Kiểm định |
| Dịch vụ toàn diện | Lễ tân → Chẩn đoán → Showroom → Kho → Sửa chữa → Chăm sóc xe → Kiểm định → Kế toán → CSKH |
| Nâng cấp phụ kiện | Showroom → Kho → Sửa chữa → Chẩn đoán → Kiểm định → CSKH |
| Xử lý bảo hành | CSKH → Chẩn đoán → Điều hành → Kho → Sửa chữa → Kiểm định → CSKH |
| Chiến dịch dịch vụ | Điều hành → Marketing → Showroom → CSKH → Kế toán |
| Bố trí ca và vật tư | Nhân sự → Điều hành → Kho → Kế toán |

Từng mẫu đặt trước một giờ kế hoạch mỗi thẻ. Nếu cần thời lượng, ưu tiên hay thời hạn khác nhau, tạo từng việc với chế độ Cập nhật thủ công rồi chọn Xếp thứ tự bàn giao. Nhập mỗi mã CV chưa làm một lần theo thứ tự, tối đa 60 việc. Các việc đã duyệt được giữ lại. Mỗi dự án chỉ chạy một chuỗi tại một thời điểm. Các dự án khác có thể chạy song song.

## 4. Luồng tích hợp

| Thành phần | Mã nguồn | Vai trò |
|---|---|---|
| Máy chủ | server.cjs | Đăng nhập, quyền, phiên, lưu dữ liệu và tiếp nhận yêu cầu |
| Quản trị | work20.js, team20.js | Dự án, việc, chủ trì, chat, lịch, nhật ký, báo cáo |
| Điều phối | flow22.js | Tạo chuỗi, kiểm tra đầu vào, ghi kết quả, chuyển bước, nghiệm thu |
| Lập lịch | dispatch21.js | Tính đường, thời điểm nhận, chỗ làm việc, gián đoạn và tiếp tục |
| Đồ họa | live21.js, people.js, handover.js | Theo dõi hai nhân vật, chuyển vật cầm, thực hiện thao tác |
| Nghiệp vụ | hub16.js, commerce.js | Phiếu RV, giao dịch, thiết bị và kho |
| Demo web | preview.js, docs/ | Dùng lại luật điều phối trên dữ liệu minh họa cục bộ |

1. Giao diện gửi POST /api/team. Máy chủ kiểm tra vai trò, phiên bản dữ liệu, mã dự án và tài khoản nhận. Mỗi bước mang mã chuỗi LP, thứ tự, tổng số bước và mã CV kế tiếp.
2. Bộ lập lịch kiểm tra nhân viên, nghỉ ca, bảo trì và bệ đang phục vụ xe. Bước hợp lệ nhận lộ trình. Khi người được giao không có đại diện phù hợp, mô hình có thể dùng nhân vật của phòng. Tên tài khoản chịu trách nhiệm luôn nằm trong chi tiết thẻ.
3. Trình duyệt đọc GET /api/live21 khoảng mỗi giây khi hiện trang. Mốc giờ chung giúp các cửa sổ dựng cùng diễn biến. Khi không có ai mở trang, mốc mô phỏng đã qua được tính bù ở truy vấn kế tiếp.
4. Trong vận hành, tiến độ do người phụ trách nhập. Hoạt họa chạy xong vẫn chờ xác nhận. Mỗi bước cần hai mục kiểm tra và ghi chú kết quả. Nếu có vướng mắc, phải gỡ vướng trước khi xác nhận.
5. Khi bước trước đóng, bộ điều phối xếp bước kế tiếp. Nhân viên gặp nhau, trao vật tư nếu xuất phát từ kho hoặc trao hồ sơ ở các phòng khác. Chuyển động, lời thoại và động tác ký nhận trên bản đồ là minh họa. Thời điểm ghi kết quả của tài khoản được lưu riêng.
6. Bước cuối chuyển Chờ duyệt. Quản lý nghiệm thu hoặc yêu cầu làm lại bước cuối. Dự án chỉ ghi nhận hoàn thành toàn bộ khi không còn việc mở. Báo cáo tính tỷ lệ theo số việc đã đóng, không quy đổi giây hoạt họa thành giờ công.

Dữ liệu máy chủ dùng một tệp JSON. Mỗi thao tác ghi trên bản sao, kiểm tra điều kiện rồi thay tệp bằng thao tác đổi tên. Chuỗi dùng phiên bản riêng theo dự án để phân biệt thay đổi đồng thời. Nếu ca khác vừa cập nhật cùng dự án, hãy đọc lại trước khi ghi. Hệ thống phù hợp trình diễn và thử nghiệm nội bộ với một tiến trình máy chủ.

## 5. Kịch bản bảo vệ trong 5 phút

| Thời gian | Thao tác | Điều cần quan sát |
|---|---|---|
| 0–1 phút | Quản trị → Chạy thử R3 | Chuỗi ba phòng tự chạy, camera theo người bàn giao rồi chuyển sang người nhận |
| 1–2 phút | Mở dự án vừa chạy → Xuất hồ sơ ca | Hai lần giao nhận và ba thẻ đóng, có mã và giờ |
| 2–3 phút | Tạo dự án mới → Giao việc liên phòng → Vận hành → Bảo dưỡng nhanh | Chọn tài khoản kho, xưởng và kiểm định. Sau hoạt họa, tiến độ chờ nhập |
| 3–4 phút | Tiến độ / Báo vướng → Báo vướng mắc. Sau đó gỡ vướng, ghi kết quả | Ví dụ phiếu mẫu VT-22 có một lọc dầu. Xưởng nhận được ghi chú của kho |
| 4–5 phút | Mở Bàn giao ca, Chờ tôi duyệt và Báo cáo hiệu suất | Kiểm tra trách nhiệm, nghiệm thu, lọc nguồn dữ liệu và xuất CSV |

## 6. Tiêu chí kiểm thử

- Chạy npm test trong thư mục revora. Tệp tests/flow22.cjs kiểm tra 6 mẫu, đường đi giữa các phòng, chạy song song, thứ tự tùy chọn, tài khoản trái quyền, tạm dừng, bệ bận, làm lại và đóng dự án.
- Tệp tests/work20.cjs dùng máy chủ tạm và nhiều phiên đăng nhập. Hai phiên phải thấy cùng mã việc và mốc giờ. Người xem không mở được dữ liệu điều phối. Nhân viên không có quyền dừng toàn chuỗi.
- Kiểm tra bằng mắt hai lần chuyển ở ca mẫu. Một lần đổi tay hộp và một lần đổi tay hồ sơ. Chuỗi mô phỏng phải kết thúc đúng một lần. Trạng thái dịch vụ và tiền hàng không đổi chỉ vì chuỗi kết thúc.
- Thử trên hai hồ sơ trình duyệt với hai tài khoản máy chủ. Đóng, mở lại máy chủ và đối chiếu nhật ký, bộ lọc, hồ sơ đã in. Dùng thông tin giả cho phần trình diễn.

## 7. Đưa vào dùng thử

Khởi tạo máy chủ riêng, bỏ chọn dữ liệu mẫu và tạo tài khoản riêng cho từng người. Đặt người chủ trì, thỏa thuận mẫu biên bản cho từng phòng và đối chiếu với hồ sơ giấy trong giai đoạn thử. Đầu ca kiểm tra người nghỉ, bệ bảo trì và việc đang vướng. Cuối ca xuất hồ sơ HTML, mở tệp rồi dùng Ctrl+P để in hoặc lưu PDF. Giữ kín các bản xuất. Chạy npm run backup trên máy giữ dữ liệu.

Trước khi nâng cấp, dừng tiến trình cũ và giữ một bản sao lưu ngoài thư mục dự án. Để thử khôi phục, tạo một thư mục dữ liệu riêng, sao chép bản sao lưu vào đó với tên system.json, đặt REVORA_DATA trỏ tới thư mục thử rồi khởi động máy chủ. Không mở hai tiến trình ghi cùng thư mục. Không đưa dữ liệu thật vào thư mục docs hoặc kho mã.

Trước khi mở rộng ra Internet hoặc vận hành nhiều chi nhánh, cần triển khai bảo vệ kết nối, phân quyền đọc chi tiết, sao lưu tự động và diễn tập khôi phục, kiểm thử tải và chuyển sang cơ sở dữ liệu có giao dịch. Phải đánh giá lại quyền truy cập và quy trình nghiệp vụ tại gara thực tế.
