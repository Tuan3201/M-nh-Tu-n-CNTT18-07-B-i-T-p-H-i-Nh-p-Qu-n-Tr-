# REVORA MOTO V26 | Hướng dẫn vận hành

**Môn Hội nhập và quản trị phần mềm · CNTT 18-07**

Đây là bản đồ án chạy trên máy chủ Node.js tại gara, dùng sổ thu chi nội bộ. Dùng địa chỉ do mình kiểm soát khi trình diễn. Không nhập thông tin khách thật vào trang demo tĩnh. Thư thử trên bản Node đã kết nối sẽ đi đến địa chỉ thật.

## 1. Mở gara

Giải nén toàn bộ tệp, mở thư mục `revora` trong VS Code với Node.js 22 hoặc 24. Chạy bằng F5, `npm start` hoặc Windows **CHAY-GARA.cmd**. Truy cập [gara](http://127.0.0.1:5511/). Chỉ chạy một máy chủ cho mỗi thư mục dữ liệu. Nếu nâng cấp, dừng phiên cũ và sao lưu bằng `npm run backup` trước.

Đăng nhập quản trị → **Kết nối Gmail** để thiết lập người gửi. Xem [hướng dẫn Gmail](HUONG-DAN-GMAIL.md). Thiết lập thuộc về máy chạy gara, không nằm trong tệp ZIP. Đăng nhập hộp thư gửi không thay thế đăng nhập tài khoản nhân viên.

## 2. Trình diễn trên một xe Yamaha R3

1. Từ gara, chọn **Đặt lịch**. Nhập xe, biển số, chủ xe, ODO và mô tả. Dùng tài khoản chủ xe riêng hoặc để quản trị tạo hồ sơ khách tại quầy.
2. Chọn **Thêm thông tin người nhận** trong hồ sơ. Muốn có cả số tiền, chọn phạm vi gửi tiến độ xe kèm xác nhận thanh toán. Kiểm tra địa chỉ, quyền gửi và bật tự động. Chỉ gửi mốc mới.
3. Lễ tân tiếp nhận, kỹ thuật xác nhận chẩn đoán, kinh doanh lập báo giá. Có thể chọn tối đa 5 loại phụ tùng từ cùng kho, nhập số lượng, công và giảm giá. Mỗi loại dùng một dòng. Phụ kiện độ đã chốt tính riêng. Chủ xe xem và duyệt hoặc yêu cầu báo giá lại.
4. Kho kiểm tra đủ từng mặt hàng trước khi cấp. Thiếu hàng thì mua, duyệt và nhập hoặc bổ sung từ quản trị. Trong dữ liệu mẫu, có thể thử nhớt và bugi tại kho Hà Đông. Không cộng trùng giá phụ tùng khi chuyển từ xuất kho sang thu tiền.
5. Thợ cập nhật nhật ký bảo dưỡng, số km hoặc ngày hẹn tiếp theo. Chọn sửa xong, vệ sinh. Ở kiểm định, đánh dấu 6 mục đã kiểm tra trước khi duyệt. Nếu cần trả xưởng, chọn **Trả xưởng làm lại**. Danh mục này phục vụ ghi nhận, không thay thế quy trình kỹ thuật của hãng.
6. Kế toán chọn **Đưa vào B1 · Thu khi giao xe** hoặc mở **Khách trả trước**. Chủ xe chọn đến quầy hoặc giao tận nơi. Tại điểm bàn giao, nhập mã nhận xe. Có thể ghi nhận đã nhận tiền mặt, chuyển khoản, thẻ hoặc giao trước và giữ công nợ.
7. Nếu khách trả sau, mở hồ sơ đã giao hoặc **Tổng quỹ & thuế → Thu tiền sau bàn giao**, chọn phương thức rồi xác nhận đã nhận đủ. Nhân viên kế toán dùng hồ sơ xe, quản trị và quản lý có thể dùng cả bảng tổng quỹ. Chưa nhận đủ thì giữ công nợ. Hệ thống chưa tách thu từng phần cho một xe.
8. Trong hồ sơ, chọn **In phiếu thu / PDF** để in hoặc lưu PDF từ hộp thoại trình duyệt. Đây là phiếu nội bộ. Xem lịch hẹn bảo dưỡng cuối trang tổng quỹ. Phần gửi tự động không lập lịch gửi thư nhắc bảo dưỡng.

## 3. Tổng quỹ và thuế

| Chỉ số | Cách tính |
|---|---|
| Tổng tiền từng xe | Tổng số lượng × đơn giá từng phụ tùng, cộng tiền công và phụ kiện độ, trừ giảm giá |
| Tổng tiền xe đã giao | Tất cả phiếu đã bàn giao, gồm cả trường hợp chưa thu |
| Khách còn nợ | Giá trị xe đã giao chưa thanh toán |
| Đã thu xe đã giao | Tổng tiền xe đã giao trừ khách còn nợ |
| Tổng quỹ | Các khoản đã ghi thu trừ các khoản đã ghi chi |
| Số còn lại dự kiến | Tổng quỹ trừ nghĩa vụ thuế còn thiếu và nợ nhà cung cấp đã ghi nhận |

Quỹ là sổ nội bộ của từng kho. Thu xe trả trước vào quỹ ngay, chỉ tính vào nhóm xe đã giao khi bàn giao. Thu xe trả sau vào quỹ khi xác nhận tiền. Đơn bán tại quầy và đơn online được xác nhận kể từ V26 cũng ghi thu. Không tự nhập lại doanh thu lịch sử, không cộng các đơn mẫu đã hoàn tất vào quỹ. Tiền vốn làm tăng quỹ nhưng không phải doanh thu. Số dư quỹ khác lợi nhuận.

- Chọn **Tất cả kho** hoặc kho cụ thể trong thanh bên. Dùng **Nạp hoặc chi** cho giao dịch khác như vốn, lương, thiết bị, thuê mặt bằng, điện nước. Tránh ghi lần nữa những khoản đã vào sổ từ hồ sơ xe, bán hàng, trả nhà cung cấp hay thuế. Chấm công, ước tính lương và nhập kho thủ công không tự tạo khoản chi.
- Vào **Thêm khoản thuế**, nhập loại, kỳ, kho, hạn và số tiền theo hồ sơ đã xác định. Khi dùng nhiều kho, chỉ phân bổ số tiền một lần, không ghi toàn bộ nghĩa vụ doanh nghiệp cho từng kho.
- Thực hiện nghĩa vụ qua kênh chính thức như [Cổng Thuế điện tử](https://thuedientu.gdt.gov.vn/). Trở lại gara, chọn **Ghi đã nộp**, nhập số thực nộp và mã chứng từ. Cho phép ghi từng đợt. Hệ thống chặn mã trùng, số tiền vượt nghĩa vụ hoặc vượt số dư kho. Hạn quá ngày còn thiếu tiền sẽ được đánh dấu.
- Cuối ca chọn **Làm mới**, lọc tháng ở **Sổ quỹ** rồi xuất CSV. Tháng chỉ lọc giao dịch và tệp xuất. Các số dư phía trên luôn là số lũy kế theo kho.

**Ví dụ kiểm tra** — Bắt đầu quỹ trống, thu xe 950.000 ₫, khai khoản phải nộp 120.000 ₫ rồi ghi đã nộp 80.000 ₫. Số dư phải là 870.000 ₫, còn thiếu 40.000 ₫. Sau dự phòng còn 830.000 ₫ nếu không có khoản khác. Đây là số thử chức năng, không phải cách tính thuế theo luật.

## 4. Giới hạn và kiểm thử

REVORA không tự kết nối tài khoản ngân hàng, chuyển tiền, nộp thuế, kê khai, xác định thuế suất hay phát hành hóa đơn điện tử. Giữ dữ liệu riêng, sao lưu, phân quyền, đối soát và đánh giá bảo mật trước khi dùng trong doanh nghiệp. Chạy `npm test` để kiểm thử tự động trên dữ liệu tạm. Phần Google trong bộ kiểm thử dùng phản hồi giả lập.
