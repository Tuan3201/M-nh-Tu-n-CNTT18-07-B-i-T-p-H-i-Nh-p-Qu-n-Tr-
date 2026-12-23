# Đưa REVORA MOTO V24 lên web bằng Git

## Chọn bản chạy

- **Trình diễn bằng đường dẫn** dùng giao diện tĩnh trong `docs/`. Bản này có dữ liệu mẫu và cho đổi vai trò. Dữ liệu thay đổi trong trình duyệt của từng người xem. Người nhận đường dẫn không cần Node.js. Hãy dùng dữ liệu giả.
- **Kiểm tra quyền quản trị thực tế** dùng bản Node.js trong thư mục `revora`, chạy `node server.cjs`. Chỉ bản này kiểm tra đăng nhập, phiên, mật khẩu, quyền quản trị và quyền ghi dữ liệu ở máy chủ. Mở cửa sổ thường và ẩn danh để kiểm tra hai tài khoản trên cùng máy. 
- GitHub Pages phục vụ tệp tĩnh. Muốn đồng bộ nhiều thiết bị và kiểm tra quyền máy chủ qua Internet cần triển khai dịch vụ phía máy chủ riêng. Bản Node.js trong ZIP được cấu hình cho máy cá nhân. Không công khai tệp `system.json`.
  
## Tạo kho và đẩy mã

1. Cài Git, đăng nhập GitHub. Tạo kho trống, chẳng hạn `revora-moto`. Kiểm tra quyền xem kho trước khi đẩy mã. Nếu dùng kho công khai, nội dung trong kho có thể được xem bởi mọi người. Xem lại cả tên tác giả, mã lớp, ảnh minh họa và hồ sơ giả lập trước khi công khai.
2. Mở thư mục **revora** trong VS Code. Kết quả xuất web đã có sẵn trong **docs**. Nếu đã chỉnh mã nguồn, chạy `npm run pages` để dựng lại thư mục này. Chạy `npm test` để kiểm tra.
3. Mở **Terminal → New Terminal**. Với kho mới, gõ lần lượt các lệnh dưới đây. Thay `TEN_GITHUB` và `revora-moto` bằng tên tài khoản và tên kho thực tế. Trước khi commit, xem kết quả `git status` và đảm bảo không có dữ liệu riêng tư.

```bash
git init
git add .
git status
git commit -m "REVORA MOTO V24 - Quan tri gara va mo phong 3D"
git branch -M main
git remote add origin https://github.com/TEN_GITHUB/revora-moto.git
git push -u origin main
```

Nếu đang dùng kho đã có mã, kiểm tra `git remote -v` và nhánh đang làm việc. Dùng quy trình cập nhật hiện tại của kho. Không ghi đè lịch sử người khác.

## Chọn nguồn web

1. Mở **Settings → Pages** trong kho.
2. Chọn **Deploy from a branch**, nhánh **main**, thư mục **/docs** rồi **Save**. Tệp `index.html` ở thư mục gốc của dự án phục vụ bản Node.js nên phải chọn đúng **/docs** cho Pages.
3. Khi triển khai hoàn tất, mở đường dẫn hiển thị trong mục Pages. Đường dẫn thường có dạng `https://TEN_GITHUB.github.io/revora-moto/`. Thử trên cửa sổ ẩn danh trước khi gửi giảng viên.
4. Với lần cập nhật sau, chạy `npm run pages`, kiểm thử, xem thay đổi bằng `git status`, sau đó commit và push phần đã chỉnh.

## Khi trình diễn

- Từ bản đồ, bấm **Quản trị** ở góc trên bên phải. Trong **Tổng quan**, đổi từ 90 ngày sang 7 ngày và lọc theo kho.
- Chọn **Tạo đơn bán**. Nếu hàng không đủ, mở **Nhập hàng** để bổ sung trước.
- Từ **Trưng bày gian hàng**, tạo đơn rồi mở **Đơn trực tuyến** để xác nhận hoặc hủy. Xem lại **Tồn kho** và **Nhật ký hoạt động**.
- Chọn **Demo · Đổi vai trò** để thử tài khoản nhân viên lễ tân, ghi phiếu và chuyển phòng. Đổi về quản trị để xem các bước tiếp theo.
- Chọn **Về gara 3D** → **Gara tự do**, mở một phòng rồi **Xem đồng phục**. Dùng phím K trong gara bằng vai trò quản trị để vào kho xe tự lái.

Tham khảo [Giới thiệu GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) và [Cấu hình nguồn xuất bản](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
