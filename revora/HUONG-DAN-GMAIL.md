# REVORA MOTO V26 | Gửi thông báo qua Gmail

Chỉ cần kết nối **một hộp thư gửi của gara**. Khách nhận thư qua địa chỉ đã lưu, không cần cấp quyền Google hoặc đăng nhập REVORA. Hãy thử trước với địa chỉ bạn kiểm soát.

## 1. Chuẩn bị trong VS Code

- Cài [Node.js](https://nodejs.org/) 22 hoặc 24. Dừng bản cũ bằng **Ctrl+C**. Nếu nâng cấp, chạy `npm run backup` trong thư mục cũ trước.
- Giải nén ZIP, mở **File → Open Folder → revora** rồi chọn **Terminal → New Terminal**. Kiểm tra có `package.json`. Không cần cài thêm gói.
- Trên cùng máy, cùng tài khoản hệ điều hành và cùng thư mục dữ liệu, V26 dùng lại tài khoản và danh bạ máy chủ V24 và V25. Danh bạ ở bản demo tĩnh lưu trong trình duyệt riêng, cần thêm lại trên bản Node.js. Không chạy đồng thời hai máy chủ trên cùng dữ liệu.
- Nếu bản cũ đã bật tự động, hãy kiểm tra địa chỉ, phạm vi và các thư đang chờ trước khi kết nối hộp thư. Khi máy chủ khởi động với cấu hình hợp lệ, thư còn chờ có thể được gửi đi.

## 2. Tạo kết nối Google một lần

1. Vào [Google Cloud Console](https://console.cloud.google.com/). Tạo hoặc chọn dự án, ví dụ **REVORA MOTO**. Chọn đúng dự án ở các bước sau.
2. Vào [Gmail API](https://console.cloud.google.com/apis/library/gmail.googleapis.com) và bấm **Enable** (Bật).
3. Mở [Google Auth Platform](https://console.cloud.google.com/auth/overview). Nếu chưa cấu hình, chọn **Get started**, điền tên ứng dụng REVORA MOTO, email hỗ trợ và email liên hệ. Với Gmail cá nhân, chọn **External**. Hoàn tất thông tin theo biểu mẫu Google.
4. Trong **Audience → Test users → Add users**, thêm đúng Gmail dùng để **gửi** nếu ứng dụng ở trạng thái **Testing**. Không cần thêm từng khách hàng. Lưu lại.
5. Trong **Data Access → Add or remove scopes**, chọn `https://www.googleapis.com/auth/gmail.send`. Nếu khó tìm, nhập thủ công phạm vi này. Cập nhật và lưu. Thêm quyền xác thực `openid` và `userinfo.email` để hiển thị đúng địa chỉ gửi. Không cần quyền đọc thư.
6. Vào **Clients → Create client → Desktop app**, đặt tên **REVORA VS Code**, chọn **Create → Download JSON**. Nếu đã đóng cửa sổ và không lấy được tệp, tạo lại client Desktop. Giữ tệp JSON ở thư mục riêng ngoài dự án. Không dùng loại Web application, API key hoặc tài khoản dịch vụ.

## 3. Đăng nhập Google ngay trong REVORA

1. Mở **CHAY-GARA.cmd** hoặc nhấn F5 trong VS Code. Đăng nhập quản trị tại [gara trên máy này](http://127.0.0.1:5511/). Lần đầu hãy tạo tài khoản quản trị. Cần kết nối từ chính máy chủ, không dùng bản web tĩnh hay Live Server.
2. Bấm **Quản trị → Kết nối Gmail**. Cũng có thể mở từ hồ sơ RV → Thêm thông tin người nhận → Kết nối Gmail.
3. Chọn tệp JSON bằng nút chọn tệp. Nếu đã có cấu hình OAuth cục bộ V25 hoặc V26, bỏ qua bước này. Nếu dùng các biến môi trường REVORA_GOOGLE_* cũ, máy chủ ưu tiên chúng. Muốn chuyển sang quản lý bằng giao diện, hãy gỡ cả ba biến rồi chạy lại máy chủ.
4. Nếu có danh sách địa chỉ đã lưu, đánh dấu các địa chỉ đã được phép nhận tin. Các địa chỉ này sẽ nhận thư sau khi công việc được duyệt hoặc sửa xe xong. Địa chỉ đang tự động vẫn giữ nguyên thiết lập. Nếu không chọn thêm, không có địa chỉ mới nào được bật.
5. Bấm **Đăng nhập với Google** và cấp quyền trên trang Google trong 3 phút. Giữ nguyên trang REVORA. Nếu trình duyệt chặn thẻ mới, bấm liên kết mở Google trong bảng kết nối. Khi đăng nhập thành công, REVORA hiện địa chỉ gửi, tự lưu quyền và áp dụng ngay. Không cần khởi động lại.
6. Dùng **Đăng nhập lại với Google** khi hết hạn. Kiểm tra người nhận và thư chờ trước khi đổi tài khoản gửi. Bấm **Ngắt kết nối** để xóa mã làm mới trên máy, giữ cấu hình ứng dụng cho lần đăng nhập sau. Gỡ quyền trên Google riêng nếu cần.

## 4. Gửi thử và bật thông báo

1. Trong **Dự án**, chọn đúng hồ sơ xe RV hoặc dự án DA → **Thêm thông tin người nhận**. Kiểm tra nhãn **Gmail · Đã cấu hình**. Nhãn này xác nhận máy chủ tìm thấy cấu hình. Dùng bước gửi thử để kiểm tra quyền thực tế.
2. Chọn người đã lưu hoặc nhập tên, chọn Gmail, điền địa chỉ của chính bạn rồi nhấn **Thêm người nhận**. Trong lần thử đầu, bỏ chọn tự động trước khi thêm để thử thủ công.
3. Quản trị viên bấm **Gửi thử**, kiểm tra địa chỉ, đánh dấu xác nhận rồi nhấn **Xác nhận gửi 1 thư thử**. Thao tác này gửi một thư thật. Đợi vài giây, chọn **Làm mới → Lịch sử gửi**. Kiểm tra cả **Đã gửi** ở tài khoản gara và **Hộp thư đến / Thư rác** ở người nhận. Có mã Gmail nghĩa là dịch vụ đã tiếp nhận, không đảm bảo đã vào hộp thư đến.
4. Để thay đổi phạm vi, chọn **Cài đặt gửi** ở từng người nhận → **Hoàn thành công việc hoặc sửa xong xe** → tích **Bật gửi tự động** và xác nhận quyền gửi → **Lưu cài đặt**. Với dự án nội bộ, chọn **Mỗi khi hoàn thành công việc**. Với người nhận mới, có thể bật ngay khi thêm. Cài đặt chỉ áp dụng cho hồ sơ đang mở.
5. Để kiểm tra tự động, dùng một dự án mới có việc thật. Giao việc, chuyển sang đang làm, gửi duyệt rồi duyệt hoàn tất. Hoặc ở hồ sơ xe, xác nhận sửa xong để chuyển sang vệ sinh. Mỗi mốc phù hợp tạo một thư riêng cho từng người đã bật. Không cần bấm gửi thủ công.

| Nhu cầu | Lựa chọn |
|---|---|
| Theo sát công việc và sửa chữa | Hoàn thành công việc hoặc sửa xong xe |
| Chỉ nhận thông tin từ xưởng | Chỉ khi sửa xong xe |
| Theo dõi đến lúc nhận xe | Sửa xong, kiểm định đạt, sẵn sàng và đã giao |
| Gửi xác nhận thanh toán có số tiền | Chỉ gửi xác nhận và số tiền đã thu (Gmail) |
| Kết hợp tiến độ xe và thanh toán | Sửa xong, sẵn sàng, đã giao và số tiền đã thu (Gmail) |
| Dừng thông báo | Cài đặt gửi → bỏ chọn tự động → Lưu cài đặt |

Không chọn phạm vi có số tiền cho người không được phép xem thanh toán. Thư xác nhận thu tiền là thông báo nội bộ, không phải hóa đơn thuế.

**Sửa xong** là xưởng đã hoàn tất sửa chữa, còn vệ sinh và kiểm định. Khi cần thông báo lấy xe, chọn phạm vi có mốc **sẵn sàng**. Nếu kiểm định yêu cầu sửa lại, lần sửa xong tiếp theo là một mốc mới. Các việc riêng biệt cùng một hồ sơ cũng có thư riêng. Sự kiện trước lúc đăng ký, dự án mẫu và quy trình mô phỏng không tạo thư tự động.

## 5. Khắc phục sự cố và bảo vệ tài khoản

- **Không có nút Gửi thử** — Đăng nhập quản trị viên, kiểm tra đúng kênh Gmail, kiểm tra tên hộp thư gửi trong Kết nối Gmail. Nếu thiết lập biến môi trường V24, ba biến `REVORA_GOOGLE_*` được ưu tiên. Bỏ cả ba nếu muốn dùng trình hướng dẫn. Nếu đặt `REVORA_DATA` thì phải dùng cùng giá trị cho cả hai lệnh.
- **Google từ chối truy cập** — Kiểm tra Gmail API đã bật, đúng client Desktop, đúng tài khoản gửi trong Test users, đúng quyền gmail.send. Với tài khoản trường hoặc công ty, có thể cần quản trị viên tổ chức cho phép.
- **Hết quyền** — Với External / Testing và quyền Gmail, mã làm mới hết hạn sau 7 ngày. Mở Kết nối Gmail và đăng nhập lại với Google. Kiểm tra thư lỗi và gửi lại nếu cần. Trước khi dùng lâu dài, xem yêu cầu xuất bản và xác minh của Google.
- **Chờ gửi** — Máy chủ xử lý lần lượt, mỗi 2 giây kiểm tra hàng chờ. Nếu lỗi mạng khi xin mã truy cập trước khi gửi tự động, máy chủ thử lại tối đa 3 lần sau 15, 60 và 300 giây. Nếu yêu cầu gửi đã đi nhưng chưa biết kết quả, kiểm tra **Đã gửi** trước khi bấm **Kiểm tra gửi lại**. Thư thử được giới hạn 1 lần/phút/người và 10 lần/giờ toàn hệ thống.
- **Bảo mật** — Không gửi JSON, mã truy cập, mật khẩu hoặc thư mục dữ liệu cho người khác. Mã làm mới nằm ở `gmail-oauth25.json` trong thư mục dữ liệu, mặc định `%USERPROFILE%\.revora-v12` trên Windows. Cấu hình ứng dụng còn được giữ trong `gmail-client26.json` khi ngắt. Các tệp này lưu cục bộ, không mã hóa, tách khỏi `system.json` và bản sao lưu bằng `npm run backup`. Chỉ cấp quyền truy cập thư mục này cho người vận hành.
- **Ngắt kết nối** — Tắt gửi tự động cho người liên quan để hủy thư chờ. Bấm **Ngắt kết nối**, gỡ biến môi trường cũ nếu có và [thu hồi quyền Google](https://myaccount.google.com/connections). Chạy lại gara. Xóa cấu hình cục bộ không thu hồi quyền phía Google.
- **Kiểm thử trong mã nguồn** — `npm test` dùng dữ liệu tạm và phản hồi Google giả lập. Muốn xác minh hộp thư của mình hãy làm bước 4.

### Tài liệu Google

[Thiết lập Gmail API](https://developers.google.com/workspace/gmail/api/quickstart/nodejs) · [Quyền gửi](https://developers.google.com/workspace/gmail/api/auth/scopes) · [OAuth Desktop](https://developers.google.com/identity/protocols/oauth2/native-app) · [Thời hạn mã làm mới](https://developers.google.com/identity/protocols/oauth2#expiration)

