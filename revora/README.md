# REVORA MOTO · Gara thông minh 3D · V26

**Nguyễn Đăng Mạnh Tuấn · CNTT 18-07 · Trường Đại học Đại Nam**

Đề tài “Xây dựng hệ thống quản lý gara mô tô thông minh” cho môn Hội nhập và quản trị phần mềm. REVORA gợi liên tưởng đến tiếng máy lên vòng tua. Logo chữ R và màu xanh lam, xanh ngọc được dùng trên biển hiệu, thanh điều hướng và báo cáo.

## Bắt đầu với V26

1. Cài Node.js 22 hoặc 24. Giải nén toàn bộ tệp ZIP. Trong VS Code, mở **File → Open Folder → revora**. Kiểm tra thanh bên có `package.json`, `server.cjs` và thư mục `vendor`.
2. Nhấn **F5** để chạy. Hoặc dùng **Terminal → New Terminal**, nhập `npm start` rồi mở [gara trên máy này](http://127.0.0.1:5511/). Windows cũng có thể mở `CHAY-GARA.cmd`. Chọn một cách duy nhất. Không cần cài gói npm hay dùng Live Server.
3. Lần đầu hãy tạo tài khoản quản trị, giữ dấu chọn **Khởi tạo dữ liệu kinh doanh mẫu** nếu muốn có 32 mã hàng ngay. Nếu từng dùng V12–V25 trên máy này, dừng máy chủ cũ, chạy `npm run backup` trong thư mục bản cũ trước khi nâng cấp và đăng nhập bằng tài khoản cũ.
4. Dùng cửa sổ ẩn danh mở cùng địa chỉ rồi chọn **Đăng ký tài khoản chủ xe**. Hai cửa sổ thường có thể dùng chung phiên đăng nhập. Nếu chỉ dùng một cửa sổ, quản trị có thể tạo hồ sơ khách đến trực tiếp và xác nhận thay cho khách đó.

## V26 · Gmail, thanh toán mô tô và tổng quỹ

- [Đăng nhập Google trong giao diện](HUONG-DAN-GMAIL.md). Bấm Quản trị → Kết nối Gmail. Lần đầu dùng tệp OAuth do chính chủ dự án Google tạo. Không đóng gói thông tin đăng nhập trong mã nguồn.
- [Kịch bản bàn giao, công nợ, tổng quỹ và thuế](VAN-HANH-V26.md). Bấm **Tổng quỹ** tại trang chủ gara hoặc trong menu kinh doanh. Sổ nội bộ ghi tiền thực thu theo xác nhận, không kết nối ngân hàng và không nộp thuế thay.
- Các mục V24 trở về trước bên dưới là tài liệu lịch sử. Ưu tiên quy trình V26 về thu tiền và thông báo.

## V24 · Điều phối, bản đồ và người nhận

Mở **Dự án → Lập kế hoạch AI** ngay trên bản đồ. Để theo dõi bàn giao, mở **Lộ trình**. Từ hồ sơ xe hoặc dự án, chọn **Thêm thông tin người nhận**. Đọc [kịch bản trình diễn, kết nối Gmail, Zalo và webhook](KET-NOI-V24.md). Gửi tự động mặc định tắt.

## V23 · Trung tâm công việc AI

Nhấn **Công việc AI** trên thanh trên cùng của gara hoặc trong menu **Quản trị**. Quản trị viên, quản lý và nhân viên có quyền xem. Chỉ quản lý hoặc quản trị viên có thể xác nhận phân công. Dùng tài khoản riêng khi làm việc trên máy chủ.

| Bạn cần | Cách thao tác |
|---|---|
| Xem đầu ca | Mở Đang mở, Quá hạn, Vướng mắc hoặc Chờ duyệt. Chọn từng dòng để xem lý do và hành động đề xuất. |
| Tìm nhanh | Nhập “Việc nào quá hạn?”, “Chờ duyệt ở kho”, “Việc của tôi”, “R3”, “CV3”, “DA10” hoặc “Ai đang rảnh ở kho?”. Hỗ trợ tiếng Việt không dấu. |
| Tìm người thay | Chọn việc chưa duyệt. Nếu có nhân viên cùng phòng phù hợp, mở phương án đổi người và kiểm tra trước khi lưu. Đổi người khi đang chạy sẽ khởi động lại lượt 3D. |
| Giao việc | Nhập “Tạo việc kiểm kê phụ tùng DA10 gấp ngày mai 2 giờ” hoặc chọn Soạn việc. Thay DA10 bằng mã dự án đang nhận việc. Đối chiếu dự án, phòng, người, hạn và phương thức rồi mới lưu. |
| Theo dõi | Việc đang chạy có nút Theo dõi 3D. Việc khác có nút Đến phòng. Thao tác duyệt, trả lại và gỡ vướng nằm trong chi tiết thẻ. |
| Cuối ca | Tóm tắt ca → Tải bản tóm tắt. Tệp TXT chứa tất cả việc đang mở trên các nguồn, kể cả khi danh sách hiển thị đã lọc. Giữ tệp trong nội bộ. |

### Cơ chế gợi ý và giới hạn

- Chức năng chạy tại máy, không cần khóa API. Hệ thống xếp hạng bằng quy tắc và nhận diện phòng bằng độ tương đồng TF-IDF trên từ và cụm hai từ, sử dụng từ vựng chuyên môn và tối đa 250 ví dụ đã đóng đủ điều kiện. Trình tìm kiếm hiểu các mẫu câu và từ khóa, không hỗ trợ hội thoại tự do như ChatGPT.
- Mỗi việc có thể vừa quá hạn vừa chờ duyệt. Các thẻ số liệu có thể trùng nhau. Danh sách ưu tiên chỉ tính việc chưa đóng của dự án chưa hủy. Việc cần chờ bước trước xếp sau các việc có thể xử lý. Lọc theo nguồn nếu muốn tách việc độc lập, chuỗi vận hành và chuỗi mô phỏng.
- Gợi ý nhân sự dựa trên tài khoản nhân viên, chuyên môn theo phòng, trạng thái nghỉ ca, số việc đang làm và số giờ kế hoạch. Đây không phải dữ liệu chấm công hay bằng chứng nhân viên đang rảnh. Giờ kế hoạch tính tất cả nguồn trừ việc đã đóng và chờ duyệt. Kiểm tra phân công thực tế trước khi lưu.
- Khi thiếu dữ liệu, hãy chọn người và phòng bằng tay. Phiếu nháp hiểu “ngày mai”, “gấp” và số giờ. Mặc định là hôm nay, 2 giờ và cập nhật thủ công. Chọn Mô phỏng 3D nếu cần chạy hoạt họa tự động rồi gửi duyệt. Việc đơn không tự khởi tạo cả chuỗi. Với quy trình liên phòng, thực hiện theo mục V22.
- Tệp intelligence23.js xử lý dữ liệu, ai23.js hiển thị và mở biểu mẫu, work20.js tích hợp quyền và đồng bộ. Kiểm thử riêng bằng `node tests/ai23.cjs` hoặc toàn bộ bằng `npm test`.


## V23 · Quản lý dự án

Trong **Quản trị → Dự án**, chọn **Cần chú ý**, sau đó chọn một thẻ hoặc một dòng **Gantt**. Mở hồ sơ từ tên dự án để xem người chủ trì, hồ sơ khách, công việc và nhật ký. Gantt dùng ngày khởi tạo hoặc lịch tiếp nhận khi chưa đặt ngày bắt đầu. Dự án chưa hẹn hạn sẽ chưa có thanh kế hoạch.

| Nghiệp vụ | Cách thực hiện và kiểm tra |
|---|---|
| Lập kế hoạch | Dùng Sửa dự án để đặt người chủ trì, hạn và phòng. Với phiếu RV, dùng Giao chủ trì & hẹn hạn. Chọn Kế hoạch để đặt ngày bắt đầu, độ ưu tiên, tiêu chí nghiệm thu và ngân sách. |
| Điểm kiểm soát | Thêm mốc, chọn người chịu trách nhiệm, ngày và công việc liên quan. Quản lý xác nhận mốc bằng kết quả sau khi việc liên kết đã xong. Mở lại việc sẽ làm mốc chưa đạt cho tới khi việc hoàn tất trở lại. |
| Rủi ro | Ghi mức ảnh hưởng, biện pháp, người chịu trách nhiệm và hạn. Người được giao hoặc quản lý có thể đóng kèm kết quả. Lịch hạn chót hiển thị mốc và rủi ro đang mở. |
| Chi phí | Quản lý ghi vật tư, nhân công, thuê ngoài, vận chuyển hoặc chi khác. Nên nhập mã chứng từ. Khoản sai được hủy kèm lý do và vẫn hiện trong lịch sử. Ngân sách bằng 0 có nghĩa là chưa ấn định mức trần. |
| Điều phối | Dùng Phân tích AI để lọc việc của đúng một dự án. Việc có mốc sắp tới, dự án ưu tiên cao hoặc có rủi ro lớn được cộng điểm kèm giải thích. Mở thẻ để phân công, theo dõi 3D, trả lại hoặc duyệt theo quyền. |
| Bàn giao | Chọn Xuất hồ sơ ca để tải HTML có thể in ra PDF, gồm công việc, kết quả, mốc, chi phí, rủi ro và nhật ký. Chỉ chia sẻ cho người được phép. |

**Cách đọc chỉ số.** Thanh tiến độ tính tỷ lệ công việc hoàn tất. Dự án nội bộ có việc hoặc mốc chỉ hoàn tất khi hết việc mở, mốc chờ và rủi ro mở. Phiếu RV còn cần trạng thái Đã giao. Một dự án đã xong vẫn có thể vượt ngân sách. Bộ lọc Cần chú ý có thể giao với các bộ lọc khác. Bảng tổng hợp tính trên hồ sơ đang lọc. Chi phí là sổ nội bộ độc lập, không tự ghi hóa đơn bán hàng, xuất kho hay tạo bút toán kế toán.

**Trình diễn trên lớp.** Khởi tạo dữ liệu mẫu mới, mở DA1 Yamaha R3. Chọn mốc Hoàn tất lắp đặt và mở CV3. Chuyển sang AI để xem tác động của hạn và mốc. Sau đó mở Quản trị → Chạy thử R3 để mô phỏng một chuỗi mới. Dữ liệu cũ được giữ nguyên, các mốc và chi phí mẫu chỉ có khi tạo bộ dữ liệu mẫu mới.

**Vận hành.** Trên Node.js, tài khoản quản lý và quản trị có quyền sửa kế hoạch và ghi chi phí. Tài khoản nhân viên xem được hồ sơ và chi phí của các dự án nội bộ. Chỉ cấp quyền cho người phù hợp. Trong lúc điền biểu mẫu, hệ thống giữ nguyên bản đang nhập. Khi cùng một dự án đã được người khác sửa, hãy đọc lại dữ liệu trước khi gửi lại. Chạy `node tests/pm23.cjs` để kiểm tra quy tắc và `node tests/work20.cjs` để kiểm tra API nhiều phiên và lưu lại sau khởi động.


## V22 · Từ giao việc đến nghiệm thu

- **Xem nhanh** mở Quản trị → Chạy thử R3. Hệ thống tạo một dự án mẫu mới và tự chạy Kho → Sửa chữa → Kiểm định. Đợi camera theo chân người giao và người nhận. Nút này tạo dữ liệu minh họa trên môi trường đang dùng.
- **Tạo ca vận hành** mở Quản trị → Dự án → Tạo dự án → Lưu → Giao việc liên phòng. Giữ chế độ Vận hành, chọn một trong sáu mẫu, kiểm tra từng tài khoản và bấm Bắt đầu điều phối. Phiếu RV dùng chế độ Vận hành.
- **Dùng việc sẵn có** tạo các việc ở chế độ Cập nhật thủ công, mở dự án rồi chọn Xếp thứ tự bàn giao. Chỉ xếp khi các việc chưa đóng đều ở trạng thái Chưa làm và chưa có lượt 3D.
- **Trong ca** mở Bàn giao ca hoặc Việc của tôi. Sau hoạt họa, vào Ghi kết quả. Có thể báo tiến độ hoặc vướng mắc. Khi xong hãy đánh dấu hai mục kiểm tra và ghi kết quả để chuyển việc. Bước cuối cần quản lý nghiệm thu. Khi cần đổi người hoặc dừng chuỗi, phải ghi lý do. Việc đã đóng vẫn giữ lịch sử.
- **Cuối ca** mở dự án → Xuất hồ sơ ca. Mở tệp HTML và nhấn Ctrl+P để in hoặc lưu PDF. Trong Báo cáo hiệu suất có bộ lọc nguồn dữ liệu và xuất CSV. Máy chủ mặc định lọc quy trình vận hành, có thể chọn Tất cả nếu cần xem việc độc lập. Tổng quan vẫn đếm cả dữ liệu mẫu.
- **Tài liệu học phần** xem [Thiết kế, phân quyền, kịch bản bảo vệ và nghiệm thu](THIET-KE-V22.md). Bản máy chủ dùng một tiến trình, lưu JSON. Mô hình minh họa diễn biến, không thay cho theo dõi vị trí thật hoặc biên bản kỹ thuật.

## V21 · Giao việc trên bản đồ 3D

1. Đăng nhập quản lý hoặc quản trị viên, chọn **Quản trị → Tạo công việc**. Có thể chọn **Việc 3D** ngay trên thanh công cụ bản đồ để mở Kanban.
2. Chọn dự án hoặc phiếu RV, tên việc, phòng thực hiện, tài khoản và hạn. Ở **Điều phối**, giữ **Tự chạy trên mô hình 3D**. Mặc định nhân vật đại diện cho người nhận. Để trình diễn một vai khác, chọn một nhân vật chưa gắn với tài khoản, ví dụ thợ máy. Tài khoản chịu trách nhiệm vẫn nhận việc trong Việc của tôi. Nhân vật có sẵn trong 12 phòng. Khi cả 36 vị trí đã có người, có thể dùng chế độ thủ công.
3. Chọn thời lượng thao tác 15, 30, 60 hoặc 120 giây. Nhấn **Lưu**. Với việc có thể chạy ngay, cửa sổ tự trở về gara và camera theo chân người nhận. Với việc cũ, mở thẻ rồi chọn **Bắt đầu 3D**. Việc mẫu và dữ liệu cũ không tự chạy khi nâng cấp.
4. Hãy thử giao **Kiểm tra bộ phụ kiện R3** cho nhân viên kho, chọn Xưởng sửa chữa. Nhân vật đi từ kho sang xưởng, kiểm tra thông tin, dùng cờ lê và kiểm tra lại. Nếu bệ trống, bản đồ hiển thị xe minh họa theo mẫu của phiếu hoặc dự án, mặc định là R3. Bệ đang phục vụ xe khác sẽ báo chờ. Đây là hoạt họa theo phòng, không tự suy luận thao tác mới từ câu mô tả.
5. Phần di chuyển chiếm 20% tiến độ. Ba bước tại nơi làm việc chiếm 80%. Các thanh tiến độ cập nhật khoảng 4 lần mỗi giây. Trình duyệt hỏi máy chủ về thay đổi trạng thái khoảng mỗi giây khi trang hiện. Không cần mở lại cửa sổ. Nút **Chi tiết việc** cho phép tạm dừng, tiếp tục, phân công lại hoặc chuyển sang thủ công. Thay đổi nhân vật, phòng hay thời lượng sẽ bắt đầu lượt mới.
6. Một nhân vật xử lý một việc tự động mỗi lượt. Việc tiếp theo chờ người hoặc vị trí trống, ưu tiên cao trước rồi theo thứ tự giao. Nghỉ ca, mất điện tại bệ và bảo trì làm dừng tiến độ tương ứng. Mở Tổng quan hoặc Kanban để theo dõi nhiều việc. Khi đạt 100%, thẻ chuyển sang **Chờ duyệt**, quản lý quyết định duyệt hoặc trả lại kèm lý do. Trả lại sẽ chạy lại mô phỏng. Muốn tự nhập kết quả thì chọn **Xử lý thủ công** trước khi gửi.
7. Hệ thống lưu mốc giờ, không đếm theo FPS. Sau khi rời trang, hệ thống tính bù thời gian khi có yêu cầu tiếp theo. Phần trăm thể hiện diễn biến mô phỏng, không thay đổi giờ công dự kiến, không tự cập nhật trạng thái kỹ thuật của xe, thu tiền hay ghi nhận giao hàng.

Bản demo web lưu tại trình duyệt. Muốn đồng bộ nhiều tài khoản, dùng máy chủ Node.js và thử hai phiên đăng nhập khác nhau. Ví dụ, để cửa sổ quản lý ở Kanban và dùng cửa sổ ẩn danh của nhân viên để theo dõi trên bản đồ 3D. Nếu chọn chế độ thủ công, làm theo quy trình V20 bên dưới.

Mã điều phối trong `dispatch21.js`, camera, hoạt họa và cập nhật trực tiếp trong `live21.js`. Chạy `node tests/dispatch21.cjs` để thử bộ lập lịch và đường đi, `node tests/work20.cjs` để thử đồng bộ và phân quyền qua máy chủ.

## V20 · REVORA Work

Chọn **Quản trị** ở góc trên của gara. Nhân viên dùng nút **Công việc**. Sau khi đăng nhập trên máy chủ, có thể mở thẳng [Tổng quan](http://127.0.0.1:5511/garage#hub/team/overview). Trên màn hình hẹp, nhấn nút ba gạch để xem danh mục. Cuộn thanh bên xuống dưới nhóm Công ty để mở các sổ quản trị cũ.

### Kịch bản thuyết trình

1. Nếu khởi tạo dữ liệu mẫu, bạn có 5 dự án và 15 việc. Mở **Dự án → Nâng cấp Yamaha R3 → Chi tiết**. Đây là dự án nội bộ. Để minh họa liên kết với xe thật trong mô phỏng, hãy tạo phiếu ở gara rồi chọn **Dự án & công việc** trên phiếu RV. Bản nâng cấp giữ sổ cũ và không tự thêm dự án mẫu vào máy chủ đã sử dụng.
2. Trên phiếu RV, đặt chủ trì và hạn. Chọn **Giao việc**, nhập yêu cầu, nhân sự thực hiện, phòng phụ trách, giờ dự kiến và ưu tiên. Mỗi phiếu RV chỉ có một hồ sơ dự án tương ứng. Dữ liệu khách, giá, hóa đơn, khu vực và hành trình lấy từ phiếu. Dự án nội bộ có ngân sách riêng.
3. Mở tài khoản nhân viên ở cửa sổ ẩn danh. Chọn **Việc của tôi**, mở thẻ, nhấn **Bắt đầu**, thêm nhận xét rồi **Gửi duyệt** kèm kết quả. Có thể kéo thẻ trên Kanban. Với màn hình cảm ứng, nhấn vào thẻ và dùng nút chuyển bước.
4. Trở lại quản lý, nhấn **Làm mới**. Mở **Chờ tôi duyệt** để trả lại kèm lý do hoặc duyệt. Vào **Thành phẩm** để xem kết quả và các xe đã kiểm định, thanh toán. Duyệt công việc không tự duyệt giá, trừ kho, thu tiền hay thay đổi trạng thái xe. Các nghiệp vụ đó thực hiện trong hồ sơ RV.
5. Mở **Lịch hạn chót**, chọn ngày. So sánh với **Khối lượng việc** theo tài khoản và **Báo cáo hiệu suất** theo phòng. Bộ lọc thời gian dựa vào hạn công việc theo giờ Việt Nam. Đúng hạn nghĩa là ngày duyệt không muộn hơn hạn. Các số giờ là kế hoạch. Xuất CSV theo bộ lọc để mở bằng Excel.
6. Thử **Bảng tin**, **Chat nội bộ** và kênh từng dự án. Mỗi người trong nhóm nội bộ đều xem được các kênh này. Chat tự cập nhật sau khoảng 5 giây. Kanban và danh sách công việc cập nhật khi chuyển bước. **Quy trình**, **Sơ đồ tổ chức** và **Văn phòng 3D** liên kết tới từng khu và luồng liên phòng.

### Dữ liệu và quyền

- Bản trực tuyến tĩnh cho đổi vai, chỉ lưu ở trình duyệt hiện tại. Dùng thông tin giả để trình diễn. Để dùng chung dữ liệu giữa các tài khoản, chạy bản Node.js. Các tài khoản nhân sự phải được tạo trong **Tài khoản & quyền**. Nhân vật mô phỏng chưa gán tài khoản chỉ phục vụ mô hình 3D.
- Quản trị viên và quản lý tạo, sửa, phân công, duyệt, trả lại và mở lại việc. Nhân viên xem thông tin phối hợp nội bộ, bình luận, chat và chuyển bước trên việc được giao. Người xem và chủ xe không vào REVORA Work. Chỉ quản trị hệ thống có quyền cấp tài khoản và đổi vai trò. Kênh dự án dùng chung trong nội bộ, không phải tin nhắn riêng.
- `team20.js` kiểm tra quyền và quy tắc, `work20.js` dựng giao diện, `work20.css` định dạng. `/api/team` dùng phiên REVORA. Chạy `node tests/work20.cjs` để kiểm tra luồng trên thư mục tạm, hoặc `npm test` để chạy toàn bộ.

## V19 · Đua 402 m và chuyển kho xe

1. Chọn **Đua 402 m · So xe và chuyển kho** trên màn hình chính, hoặc mở đường dẫn có đuôi `?drive=402`. Cũng có thể vào **Kho xe độ**, chọn xe rồi nhấn **Đua 402 m** để so với chính mẫu nguyên bản.
2. Bạn lái xe A. Xe B tự chạy hết ga. Chọn hai mẫu xe hoặc bản độ, nghe máy, so chi phí và thời gian mô phỏng. Hai cột dùng cùng điều kiện không tăng tốc bằng Shift. Dấu gạch ở 0–100 có nghĩa là xe chưa đạt 100 km/h sau 402 m.
3. Bấm **Xuất phát 402 m**, giữ W hoặc ↑. Trên điện thoại giữ **Ga**. Chặng này xe tự giữ làn. Đồng hồ chạy từ lần lên ga đầu tiên. Bấm Shift một lần ở mỗi vùng xanh (20–55 m và 140–190 m) để tăng tốc, nhả phím giữa hai lần. S phanh, C đổi góc nhìn, R đua lại, Esc tạm dừng.
4. Kết quả ghi chênh lệch, 0–100, tốc độ đỉnh và thời gian về đích trong mô phỏng. **Đua với kỷ lục** phát lại quãng đường của lượt tốt nhất theo thời gian. Chỉ lượt hoàn tất trong 120 giây được lưu làm bóng đua. Mỗi mẫu và cấu hình có kỷ lục riêng trên trình duyệt.
5. Bấm **Xuất kho** để tải tệp REVORA-Kho-xe-V19.json. Tại thiết bị khác, vào màn hình 402 m và chọn **Nhập kho**. Tệp mang theo các bản độ, quãng đường, tốc độ đỉnh và kỷ lục 7 cổng. Mẫu trùng giữ dữ liệu ở máy nhận. Không chuyển dữ liệu đăng nhập, hồ sơ khách, phiếu dịch vụ hoặc bóng đua. Giới hạn 2 MB và 2.000 xe.
6. Lệnh `node tests/race19.cjs` kiểm tra vật lý, lưu kỷ lục và chuyển kho. Tất cả thông số phục vụ trò chơi.

## Lái thử xe vừa độ

1. Mở **CUSTOMS** hoặc thêm `?customs=1` sau địa chỉ gara. Nếu đang mở phiếu, bấm **Độ xe mẫu** để thử xe khác.
2. Chọn mẫu xe, sơn, mâm và pô. Bấm **Nghe pô** để nghe hai lượt kéo ga. So sánh với pô nguyên bản. Xe điện Volt S không có pô.
3. Chọn **Chạy thử ngay** để vào đường thử 2,3 km. Giữ W để tăng ga. Chọn **Về kho** rồi **Lưu xe** nếu muốn giữ bản thử. Bấm **Về CUSTOMS** để chỉnh tiếp.
4. Có thể **Lưu vào kho** trước khi chạy. Mở **Kho xe độ** từ màn hình chính để tự lái, chạy đường thẳng hoặc thi 7 cổng. Mỗi bản độ có số hiệu, phụ kiện, chi phí, quãng đường và kỷ lục riêng. Lưu lại cùng cấu hình sẽ giữ bản hiện có. Muốn sửa, vào CUSTOMS ở chế độ xe mẫu và chọn bản đã lưu. Cấu hình thay đổi được lưu thành bản mới.
5. Kho cá nhân lưu theo tài khoản trong trình duyệt trên địa chỉ đang dùng. Xóa dữ liệu trang sẽ mất các bản độ. Kho này tách khỏi B1, không đồng bộ giữa máy hoặc giữa bản web và bản Node.js. Chạy thử dùng bản sao, không thay đổi hồ sơ hay trừ kho. Chỉ thao tác **Lưu vào RV** theo đúng quyền và giai đoạn mới cập nhật báo giá. Các pô cùng sử dụng một đơn vị tồn kho ống xả khi xuất phụ tùng.
6. Tám mẫu Sport 420, Carbon 470, GP Short, Titan Blue, Twin Flow, Stealth 570, Belly Box và Stack RS có hình học, âm sắc, giá và hiệu năng mô phỏng riêng. Các phần tử này được định nghĩa trong `core17.js`. Chạy `node tests/custom183.cjs` để kiểm tra.

## Thử tiếng máy và tốc độ
 
[Xem vị trí nút trên màn hình chính](huong-dan/vi-tri-nut.jpg) · [Xem danh sách 8 xe hạng 1000cc](huong-dan/xe-1000cc.jpg)

1. Bấm **Chạy thử 1000cc · 8 xe** ngay dưới dãy mô-đun hoặc nhấn **Y** trên bản đồ chính. Trong **WORLD**, tới **11 · Đường thử** và nhấn **E**. Trong **Gara tự do**, chọn **Lái thử 1000cc** hoặc nhấn **Y**. H2R được chọn sẵn. Chế độ **Nhân viên chạy thử** trong Gara tự do dùng mẫu xe bạn chọn, bấm Y để về ca cũ. Danh sách xe tập độc lập với xe khách chờ giao ở B1. Chọn xe ở bên trái, bấm **Nghe thử** để nghe 2 lần kéo ga trong khoảng 4,5 giây. **Tất cả** mở danh sách 31 mẫu. Trên điện thoại, nhấn tên xe để mở danh sách chọn.
2. Chỉnh thanh âm lượng rồi chọn **Đường thử 2,3 km**. Nhấn giữ W hoặc ↑ để tăng ga. Đường thẳng mô phỏng không có xe cản. Đi hết đoạn sẽ hiện tốc độ đỉnh. Có thể chọn **Tự lái** để chạy trong thành phố hoặc **7 cổng** để tính giờ. M tắt hay bật âm thanh, Esc tạm dừng. Kết quả xe tập lưu riêng với xe trên phiếu. Xe trong B1 đã sẵn sàng giao cũng có thể chạy đường thử từ hồ sơ.
3. Trong **CUSTOMS**, bấm Bật âm rồi kéo thanh tua Dyno. Chọn mẫu pô và so với xe gốc. Trong **LIFE**, nhấn F, chọn mẫu và chọn Mô tô. M bật hoặc tắt âm trong LIFE. Âm thanh ở bản đồ gara và CINEMA dùng công tắc trong **Cảnh**.
4. Cả 31 mẫu dùng âm tổng hợp Web Audio chạy trực tiếp trên máy. Mỗi mẫu có bộ thông số tiếng máy, nhịp xung, cộng hưởng và vòng tua khác nhau. Tiếng máy đổi theo ga, tua và chuyển số. Xe điện có tiếng mô tơ. Thông số, âm thanh và hình dáng đều phục vụ trò chơi, không phải số liệu đo, bản thu thực địa hay thông số công bố của hãng. “1.000 cc” là nhóm phân khối trong mô phỏng.
5. Tệp motor181.js chứa các cấu hình và hàm dựng âm. Chạy `node tests/motor181.cjs` để kiểm tra 31 dạng sóng và tốc độ đỉnh của 8 xe. Giữ thứ tự mẫu trong data.js, road-game.js và motor181.js khi bổ sung xe.

## V18 · Living Garage

HUMAN điều khiển khuôn mặt, trang phục và các khớp trên mô hình nhân viên. Bốn nút SOUL, HANDS, WORLD và CINEMA nằm ngay dưới X-RAY và CUSTOMS. Các nút này cũng có trong trang chi tiết phiếu. Dùng danh sách góc trên bên phải để kiểm tra biển số hoặc chuyển về xe thực hành. Nhấn Esc để đóng, F để ẩn hay hiện bảng bên.

### Trình diễn nhanh trên máy tính

1. **Làm quen.** Vào SOUL, chọn một trong 36 người thuộc các phòng ban. Xem ngoại hình, hỏi tiến độ rồi chọn nhân sự khác để so sánh. LIFE → E ở gần một người cũng cho phép mở SOUL. Nếu chưa lập phiếu, vào HANDS để luyện tập với R3.
2. **Lập hồ sơ.** Dùng tài khoản quản trị, điền thử Yamaha R3 và xác nhận. Vào CUSTOMS chọn gói đen cam, lưu vào phiếu. Dùng X-RAY để đánh dấu bộ phận. Xác nhận tiếp nhận, chẩn đoán, báo giá, duyệt và cấp vật tư từ kho. Quản trị có thể tự duyệt cho khách vãng lai. Phiếu của tài khoản chủ xe cần chính chủ duyệt.
3. **Sửa bằng tay.** Khi trạng thái chuyển sang “Đang sửa chữa”, mở HANDS. Kiểm tra dòng “PHIẾU” bên phải. Bấm H gọi thợ, G nhờ đưa đúng dụng cụ, E tác động vào điểm đánh dấu. Lặp lại G rồi E cho từng bước hoặc tự chọn dụng cụ bằng 1–5. Nhấn C hoặc chuột phải để chuyển cận cảnh, giữ chuột kéo để xoay, lăn chuột để phóng to hay thu nhỏ. I hiện túi đồ, Q cất dụng cụ. Có thể nhấp vòng sáng thay E.
4. **Lưu tiến độ.** Dừng ở bước 6, đóng và mở lại cùng phiếu. Tiếp tục tới 14/14 để nhận 30 XP và ghi vào hồ sơ. Sau bước đầu tiên, cần hoàn thành bài HANDS trước khi chuyển việc. Nếu chưa bắt đầu, bạn có thể dùng quy trình X-RAY hoặc quy trình nhanh có sẵn. Nếu mất điện, hỏng bệ hay thợ nghỉ, xử lý trong BRAIN. Mỗi lần cấp hàng chỉ trừ kho một lần.
5. **Đóng phiếu.** Xác nhận sửa xong, rửa, kiểm định, thu tiền. Mở CINEMA để tua lại các mốc, chọn góc nhìn, nhấn Space để phát hoặc tạm dừng. Nút tốc độ chuyển giữa 0,25×, 0,5×, 1× và 2×. Chọn xe gốc để đối chiếu. Khi xe đỗ hẳn ở B1, mở phiếu để lái thử, sau đó bàn giao theo mã nhận xe.
6. **Quản lý nhân sự.** Xem lại SOUL của thợ chính và trợ lý. Quản trị hoặc nhân sự có thể tuyên dương. Đưa nhân viên đã rảnh đi học hoặc nghỉ cà phê. Hệ thống lưu tám hoạt động gần nhất của mỗi người. Cùng một tài khoản có thể quay lại kiểm tra sau khi khởi động máy chủ.
7. **Đi bộ trong WORLD.** W/S tiến và lùi, A/D quay, Shift chạy, C đổi góc nhìn, E mở chức năng gần nhất. Chọn một ô trong bản đồ để đến trước cửa. Ở Điều hành, đi theo cầu thang phía trái hoặc bấm Thang máy để đổi tầng. Kho B1 dẫn vào phiếu chờ giao. Đường thử mở danh sách xe tập 1000cc. Trong Cảnh, chọn Cinematic để tăng độ phân giải trên màn hình hỗ trợ, đổi bộ lọc và làm mềm bóng trong xưởng. Nếu chậm, dùng Thấp hoặc Tự động.

### Phạm vi của bản mô phỏng

- Nhân vật dựng bằng mesh và khớp chuyển động theo thuật toán, có nét mặt và tư thế cách điệu. Không dùng người quét 3D hay dữ liệu ghi chuyển động. Phản hồi SOUL dựa trên quy tắc, người được chọn và phiếu. Lệnh dẫn tới xe chuyển tiêu điểm camera. Chỉ số và kinh nghiệm dùng cho phần trình diễn.
- HANDS có 7 kiểu chi tiết, sử dụng chung 14 bước thực hành. Đây là mô hình giảng dạy giản lược, không dùng làm hướng dẫn sửa xe ngoài đời. Chỉ người có quyền xưởng 09 hoặc quản lý thao tác trên phiếu đang sửa mới lưu tiến độ. Xe mẫu và bài luyện ngoài trạng thái này giữ tiến độ tạm trong trang.
- CINEMA tái hiện nhật ký bằng cảnh 3D trong xưởng, mỗi mốc 4 giây. Không thu hình màn hình hoặc camera thật. Các mốc cũ thiếu thông tin dùng cấu hình có sẵn. Khi không có nhật ký, CINEMA hiện kịch bản mẫu. Các thao tác phát lại không ghi thêm nghiệp vụ.
- WORLD là khu mở rộng để khám phá và chuyển đến chức năng nghiệp vụ. Cửa hàng và phòng chuyên môn dùng lại hồ sơ, kho, CUSTOMS, BRAIN và đường chạy có sẵn. Đồng bộ vị trí nhiều người chỉ có trong LIFE. Trong các phòng cận cảnh V18, mỗi người tự điều khiển góc nhìn.
- Nên dùng Edge hoặc Chrome có WebGL và tăng tốc đồ họa. Máy không có WebGL dùng phương án dựng hình CPU đơn giản hơn, có thể thiếu bề mặt ở cự ly gần. Đồ họa thực tế và tốc độ khung hình phụ thuộc phần cứng. Bản chạy bằng Node.js mới có tài khoản dùng chung. Dùng dữ liệu giả khi trình diễn.
- Tệp chính mới gồm human18.js, workshop18.js, world18.js, living18.js và v18.css. Quy tắc lưu và kiểm tra quyền được tích hợp vào core17.js và hub16.js để đọc được dữ liệu từ V17. Không xóa các tệp mang số phiên bản cũ. Thư mục docs được tạo lại bằng npm run pages. Chạy npm test để kiểm tra toàn bộ hoặc node tests/v18.cjs để kiểm tra các nghiệp vụ mới.

## Các chức năng kế thừa từ V17


V18 giữ mô hình một gara, các kho và xưởng đã có. Tất cả thao tác nghiệp vụ mới đều đi qua mã phiếu RV. Bạn có thể thử công cụ với xe mẫu trước khi lập phiếu. Khi có phiếu, chọn đúng xe trong **Hồ sơ** để lưu thay đổi. Nếu chưa chọn xe, thanh trên ưu tiên phiếu đang mở đầu tiên. Kiểm tra biển số trong cửa sổ công cụ.

### Kịch bản trình bày trên lớp

1. Chọn **Điền thử hồ sơ Yamaha R3** khi danh sách còn trống, sau đó xác nhận đặt lịch. Khi dùng hai cửa sổ, tạo phiếu từ tài khoản chủ xe để thử quyền duyệt giá.
2. Trong phiếu, vào **CUSTOMS → Đen • cam**. Nhấp vào ô màu để tự phối màu. Bật **So bản gốc**, kéo mô hình để xoay và cuộn để phóng to. Kéo thanh vòng tua bên dưới biểu đồ Dyno. Chọn **In cấu hình / Lưu PDF** và chọn lưu PDF trong hộp thoại in nếu cần. Bấm **Lưu vào RV…**. Chỉ được thay đổi trước lúc báo giá hoặc khi khách yêu cầu báo lại.
3. Mở **X-RAY**, bật hoặc tắt vỏ nhìn xuyên, bấm **Tách rời**. Chọn bugi rồi **Chuyển kết quả cho kỹ thuật**. Xác nhận tiếp nhận xe, kết luận và báo giá. Tiền gói CUSTOMS được tính riêng trong tổng báo giá. Sau khi duyệt, chọn cấp vật tư. Hệ thống trừ tồn phụ tùng và phụ kiện một lần, ghi nhận giá vốn. Mẫu mới xuất hiện trên xe từ khi cấp hàng.
4. Khi xe ở bước **Đang sửa chữa**, vào X-RAY, chọn đúng hạng mục cần kiểm tra và làm lần lượt **Tháo chi tiết → Thay mới → Lắp lại → Kiểm tra → Ghi kết quả**. Ngoài bước sửa, công cụ này là bài thực hành. Có thể xác nhận sửa xong theo nghiệp vụ thông thường mà không cần hoàn thành mini-game.
5. Thử **BRAIN → Sự cố → Hỏng bệ sửa**. Khi bệ chẩn đoán trống, chọn **Điều phối → Dùng bệ dự phòng 08** để chuyển xe. Mở lại **Sự cố** và xác nhận xử lý. Với mất điện, kích hoạt máy phát rồi khôi phục điện lưới. Với thợ nghỉ, phân công lại trong **Điều phối**. Tạo từng tình huống riêng để dễ quan sát.
6. Hoàn thành rửa xe, kiểm định và thu tiền. Mở **Quản trị → Kinh doanh** để đối chiếu doanh thu. Sau khi xe đỗ trong B1, chọn **Lái thử từ B1** để chạy chiếc xe đã lắp phụ kiện. Khi về kho, thông số lượt chạy được ghi vào phiếu. Sau cùng, giao xe bằng mã nhận xe.

### Điều khiển LIFE

| Phím | Tác dụng |
|---|---|
| W / S, A / D, Shift | Tiến lùi, xoay, chạy nhanh |
| E | Mở thao tác theo phòng gần nhất, tương tác với người, phiếu và nhiệm vụ vận chuyển |
| F | Chọn xe nâng, xe tải, mô tô thực hành hoặc xuống xe |
| I | Chọn sổ, cờ lê, thùng hàng hoặc chìa khóa |
| R | Ngồi, đứng hoặc điều khiển càng nâng |
| C / Tab | Đổi góc nhìn thứ nhất và thứ ba, mở rộng bản đồ |
| T / M | Trò chuyện trong phiên Node.js, bật hoặc tắt âm thanh |
| V / Esc | Thoát nhập vai hoặc đóng bảng đang mở |

Xe trong LIFE dùng để luyện điều khiển. Dùng xe nâng hoặc xe tải đến gần phòng **10**, bấm **E** lấy kiện rồi đưa tới phòng **09** và bấm **E** giao kiện. Bài vận chuyển này không thay đổi tồn kho. Nghiệp vụ xuất kho cần xác nhận trong hồ sơ RV. Trang phục theo vai trò hoặc phòng của tài khoản. Điểm XP tăng khi hoàn thành các nghiệp vụ đã ghi nhận. Để tự lái xe của khách, vào hồ sơ đang chờ giao ở B1.

**Nhiều người dùng.** Tạo tài khoản quản trị bằng `npm start` trước. Để trình diễn trên cùng máy, dùng cửa sổ thường và ẩn danh. Trên mạng LAN riêng, dừng máy chủ bằng Ctrl+C, chạy `npm run lan` rồi dùng `ipconfig` xem địa chỉ IPv4 của máy chủ Windows. Máy khác mở `http://DIA_CHI_IPV4:5511/`. Đăng nhập bằng các tài khoản khác nhau, mỗi người bấm LIFE. Vị trí và chat đồng bộ trên máy chủ, tin nhắn hiển thị chung tối đa 3 phút. Đây là máy chủ HTTP cho lớp học, chỉ dùng dữ liệu và mật khẩu giả trên mạng tin cậy. Không mở cổng ra Internet. Bản tĩnh trong docs không có chat hoặc phiên dùng chung.

### Phạm vi và dữ liệu

- **BRAIN** dùng quy tắc và số liệu ca để dự báo thời gian, tìm thợ, cảnh báo tồn và đối chiếu hóa đơn. Ô hỏi đáp nhận các chủ đề hiển thị và mã RV. Tình huống chênh lệch thu chi là cảnh báo diễn tập. Khi cách ly vật tư, tồn khả dụng của mã đầu tiên ở kho thứ nhất về 0. Xác nhận xử lý trả lại lượng cách ly. Chỉ dùng dữ liệu mẫu.
- **X-RAY** là mô hình học tập đơn giản hóa dùng chung cho các mẫu xe. Tỷ lệ hao mòn và chuyển động động cơ là minh họa. **CUSTOMS** có 10 tùy chọn. Giá và thông số Dyno, lực kéo, tốc độ là dữ liệu giả lập, không dùng để quyết định sửa đổi xe thực tế.
- **Cảnh** cung cấp chất lượng Thấp, Vừa, Cao, Ultra, Tự động và góc toàn khu, drone, camera an ninh, cận cảnh xe. Máy yếu nên chọn Thấp. Cảnh mưa, ngày đêm và các bệ liên kết với ca. Sương, bộ lọc ánh sáng, âm thanh, mức đồ họa và camera đặt riêng theo trình duyệt.
- **Mã nguồn** gồm core17.js cho quy tắc và chi phí, studio17.js cho mô hình chi tiết, life17.js cho nhập vai, control17.js cho điều phối và v17.css cho giao diện. Các mô-đun hub16, desk16, twin16 và district16 giữ tên file cũ để tương thích. Chạy `npm test` để kiểm tra. Các bài thử dùng thư mục tạm.


### Thử một lượt dịch vụ Yamaha R3

- Từ **Hồ sơ**, chọn **Điền thử hồ sơ Yamaha R3** khi danh sách còn trống, hoặc **Đặt lịch**. Nhập biển số giả và mô tả “Hụt ga, máy rung khi tăng ga”. Có thể chọn **Gọi cứu hộ** để bắt đầu ngoài gara. Thao tác điền thử chờ bạn xác nhận mới tạo hồ sơ.
- Quản trị hoặc bộ phận giao nhận chọn **Điều xe cứu hộ**, dùng **W A S D** hoặc mũi tên, **Space** để phanh. **Tự lái** đưa xe về vòng đích. Xác nhận đã đến, chờ sàn nâng hoạt động ít nhất 4 giây, chuyển sang lượt về, lái về gara và hạ xe. Có một xe cứu hộ dùng chung. **City** hiển thị các điểm đón và tùy chọn mưa, ngày đêm cho quản lý.
- Tại gara, mở mã RV vừa tạo. Chọn **Tiếp nhận tại gara**, xem gợi ý kỹ thuật và xác nhận kết luận. Phòng kinh doanh chọn phụ tùng, kho, số lượng, tiền công và gửi giá. Với hồ sơ do chủ xe tạo, chuyển sang cửa sổ của chủ xe để duyệt. Nếu khách từ chối, phòng kinh doanh có thể sửa và gửi lại.
- Kho cấp phụ tùng, chọn thợ. Nhấn **Tìm xe 3D** để theo xe hoặc **Bàn giao** ở thanh trạng thái khi có nhân viên chuyển việc. Đợi nhân viên dắt xe, nâng xe và thao tác rồi xác nhận sửa xong. Chuyển qua rửa xe, kiểm định. Chọn **Làm lại** để thử vòng sửa lại giữ nguyên lần cấp vật tư. Mỗi bệ xử lý một xe tại một thời điểm.
- Sau khi đạt kiểm định, tài chính chọn thu khi giao hoặc ghi nhận khách đã trả trước. Mở **Quản trị → Kinh doanh** để đối chiếu hóa đơn và dòng tiền. Xe được đưa vào một trong 12 ô B1. Chờ xe đỗ hẳn rồi chọn **Lái thử từ B1** hoặc **Thử thách 7 cổng**. Nhấn **Esc → Về kho**. Lượt chạy dài hơn 1 m được ghi vào hồ sơ khi thoát.
- Chủ xe chọn nhận tại quầy hoặc giao tận nơi. Nhân viên giao nhận nhập 10 ký tự khách cung cấp hoặc dùng đầu đọc QR hoạt động như bàn phím. Nếu giao tận nơi, lái xe đến điểm hẹn trước. Mã hết hiệu lực sau bàn giao. Khách có thể đánh giá và xem thời hạn bảo hành mô phỏng.

### Năm nhóm chức năng cùng dùng hồ sơ RV

| Nhóm | Thao tác và liên kết |
|---|---|
| Hỗ trợ chẩn đoán | `hub16.js` so sánh các cụm 3 ký tự trong mô tả với tập ví dụ tiếng Việt, bỏ phiếu theo 5 mẫu gần nhất, gợi ý tối đa 3 trong 7 nhóm, thợ, vật tư và tiền công. Kỹ thuật viên xác nhận. Đây là dữ liệu minh họa, không thay thế kiểm tra xe. |
| Mô hình gara đồng bộ | `twin16.js` và `desk16.js` đồng bộ theo giao dịch, kiểm tra thay đổi khoảng 2 giây một lần. Chọn nhân viên, phòng, xe, kệ hàng, thiết bị trên bản đồ. **Hành trình** dựng lại từng mốc của phiếu, gồm đường xe cứu hộ đã ghi. Không ghi video. **Trực tiếp** trở về hiện tại. |
| Chủ xe | Danh sách xe riêng, lịch hẹn, yêu cầu cứu hộ, phản hồi báo giá, theo dõi tiến độ, mã nhận xe, đánh giá và lịch sử. Quản trị không thể duyệt thay hoặc xem mã của khách tự đăng ký. |
| ERP | Quản lý kho, nhà cung cấp, hợp đồng, đơn mua, công nợ, chấm công, nghỉ phép, lương, thưởng phạt, số xe đạt kiểm định, bảo trì và dự báo 7 ngày từ doanh thu dịch vụ 30 ngày. Số tiền, lương và công nợ đều mô phỏng. |
| REVORA City | `district16.js` mô phỏng xe cứu hộ, sàn nâng, giao thông, tín hiệu đèn, 5 điểm ngoài gara. Mô tô ở B1 dùng đường lái thử riêng với 31 mẫu và các mức tốc độ khác nhau. |

### Thử phối hợp giữa các phòng

- **ERP → Đơn mua** cho phép kho lưu hợp đồng rồi tạo đề nghị. Quản trị hoặc quản lý duyệt, kho xác nhận nhập, kế toán trả từ ví của đúng kho. Nếu thiếu tiền, dùng **Quản trị → Ví và nạp tiền**. **ERP → Tồn kho** cho phép chọn mã hàng để thay đổi số thùng 3D, hiển thị tối đa 24 thùng.
- **ERP → Bảo trì** cho phép báo hỏng một bệ đang trống và cử thợ. Thử đưa xe lên bệ đó, sau đó xác nhận sửa xong để dùng lại. **ERP → Nhân sự** quản lý 36 vị trí của 12 phòng. Ba tài khoản nhân viên đầu tiên ở mỗi phòng được gắn vào các vị trí 3D. Tài khoản được liên kết có trạng thái trực tuyến. Nhân viên nhà máy là nhân vật mô phỏng.
- **Quản trị** mở REVORA Work. Chọn Kinh doanh hoặc Tài khoản & quyền trong menu. Bản Node kiểm tra quyền trên máy chủ với 5 vai trò. Nhân viên có thể xem hồ sơ dịch vụ để phối hợp, chỉ thực hiện các bước được giao. Người xem chỉ thấy trạng thái rút gọn. Dữ liệu trong bản web tĩnh nằm trong trình duyệt và có bộ đổi vai để minh họa.
- **Gara tự do** mở chế độ dây chuyền tự động, nhà máy và các bài lái kế thừa. Chọn **V18** để quay lại. Ca tự do lưu riêng để tránh phát sinh hóa đơn giả. Sổ công việc chung dùng cho nhiệm vụ ngoài hồ sơ RV. Không nhập lại cùng giao dịch ở hai nơi.
- `npm test` chạy thử trên dữ liệu tạm. `npm run backup` sao lưu dữ liệu Node vào thư mục con `backups` trong thư mục dữ liệu người dùng. Để phục hồi, tắt máy chủ, giữ một bản sao hiện tại, sao chép bản cần phục hồi thành `system.json` rồi khởi động lại. Giữ kín bản sao. Phiên tự do và dữ liệu demo trên trình duyệt không nằm trong bản sao này.
- Bản đồ án dành cho máy cục bộ. Chỉ dùng thông tin giả. Đặt lịch ghi nhận giờ hẹn, các bước tiếp nhận và bàn giao cần người dùng xác nhận. Không gửi cứu hộ, thanh toán hay tin nhắn thật. QR tạo tại máy bằng mã của Kazuhiko Arase, giấy phép trong `vendor/qr16.js`.

---

## Hướng dẫn chi tiết cho Gara tự do và sổ công việc

Các phím tắt, hướng dẫn mô phỏng tự động và phạm vi sổ công việc dưới đây áp dụng cho chế độ **Gara tự do**. Để thao tác với hồ sơ RV, dùng màn hình V18 theo hướng dẫn phía trên.

### Xem bàn giao trực tiếp

Mở **Bàn giao 3D** trên thanh dưới hoặc nhấn **U**. Nếu thanh đang thu gọn, nhấn nút mở rộng. Chọn một lượt đang chạy để camera đi theo người gửi rồi chuyển sang người nhận. Bạn cũng có thể chọn một trong 12 tuyến mẫu và thử **Chậm ×0,5**, **Xem lại**, **Đổi tuyến**, **Thoát demo**. Trong lúc trình diễn, ca chính của bạn tạm dừng.

| Tuyến nên thử | Hoạt động trên mô hình |
| --- | --- |
| Kho → Sửa chữa | Nhân viên kho mang hộp đến xưởng. Thợ ra nhận và cầm chi tiết lên kiểm tra. |
| Lễ tân → Chẩn đoán | Lễ tân mang hồ sơ xe, kỹ thuật viên ra đón, nhận và ghi chép. |
| Nhân sự → Điều hành | Nhân viên mang đề xuất đến phòng điều hành để ký duyệt và đóng dấu. |
| Kiểm định → Sửa chữa | Chuyển hồ sơ về xưởng để kiểm tra lại. |

- Trong **ca mô phỏng**, chọn một xe rồi nhấn **Theo dõi xe**. Khi hoàn tất một khâu, nhân viên đi qua lối giữa các phòng để chuyển việc. Xe chờ bàn giao trước khi vào bước kế tiếp. Một nhân viên đang dắt xe hoặc bàn giao sẽ không được phân hai việc cùng lúc. Có thể tăng tốc bằng **X**. Các cảnh xem nhanh riêng của thợ sửa và B1 bỏ qua luồng bàn giao để tập trung vào thao tác.
- Trong **sổ liên phòng**, bấm **Nhận xe**, nhập thông tin rồi xác nhận kết quả. Khi máy chủ xác nhận chuyển phiếu thành công, hệ thống mở camera bàn giao. Nếu bạn nhận việc từ tài khoản khác, đợi đồng bộ rồi bấm **U** để chọn lượt chuyển. Chỉ các phiếu thuộc phạm vi xem của tài khoản mới có thể được phát theo lịch sử chuyển phòng. Cảnh trực quan không tự phê duyệt hoặc trừ kho lần hai. Khi tải lại trang, sổ giữ lịch sử, các cảnh bàn giao sổ chung cũ không phát lại. Hoạt ảnh giữa hai máy không đồng bộ từng khung hình.
- Hộp phụ tùng thể hiện tuyến kho sang xưởng. Để xuất kho trong sổ chung cần chọn mã vật tư và số lượng trên biểu mẫu. Các nhân vật ký, đóng dấu, kiểm tra là hình minh họa nghiệp vụ, chữ ký trên mô hình không có giá trị xác nhận ngoài phần mềm.
- Nếu cảnh chưa chạy, kiểm tra nút tạm dừng, trạng thái phòng gửi và nhận, tình trạng tạm giữ phiếu và nhân viên đang rảnh. Khi tạm dừng cả gara, dùng **Space** để chạy tiếp.

## Xem sửa chữa và kho

1. **Xem thợ sửa** mở cảnh bảo dưỡng riêng. Chọn một trong 31 xe trên thanh dưới. Thử lần lượt **Sổ tay**, **Chỉ vị trí**, **Cờ lê**, **Búa**, **Siết**. Nếu chọn lúc bàn nâng chưa lên, chờ bàn nâng dừng. Động tác gõ búa cao su vào đệm gá chỉ là minh họa. Các cảnh không phải hướng dẫn kỹ thuật.
2. **Giao xe B1** cho chọn xe và ô đỗ từ 01 đến 12. Camera bám theo nhân viên, từ thang nâng đến chỗ đỗ, rồi trở ra quầy khi khách tới. Sau khi trao chìa khóa, khách lên xe và lái đi. Bấm **Xem lại** để chạy lại cảnh. **Thoát demo** khôi phục ca ban đầu.
3. **Kho 3D → 12 ô đỗ** mở sơ đồ xe của ca hiện tại. Chọn ô có xe để xem phiếu hoặc chọn dòng bên dưới để bám theo xe. Ở ca thường, bấm **K** để tự lái xe đã đỗ hoặc chọn **Giao xe → Xác nhận giao**. Xe đang chờ giao không thể tự lái. Ô trống là vị trí chưa có xe vào kho.
4. Chọn tên nhân viên để xem vai trò, đồng phục và việc của phòng. Phóng to để xem tên người và xe. Chọn **Toàn khu** để quay lại bản đồ.
5. **Liên phòng** mở sổ dùng chung. Mở phiếu xe 3D và bấm **Tạo phiếu liên phòng** để điền sẵn mẫu xe, biển số và dịch vụ. Có thể lập phiếu riêng bằng **Nhận xe**. Sau khi xác nhận chuyển phiếu, camera đi theo nhân viên sang phòng tiếp theo. Dùng nút có mã phiếu để tiếp tục khi tài khoản có quyền.
6. Khi **Kho phụ tùng** chuyển cho xưởng, chọn mã hàng, kho và số lượng để trừ tồn trong sổ kinh doanh. Nếu chọn chỉ ghi chú, số lượng tồn giữ nguyên. Xưởng nhận chẩn đoán cùng thông tin cấp phụ tùng. Tài chính nhận báo giá làm số tiền gợi ý, cần kiểm tra và xác nhận. Ghi nhận thu tiền trên phiếu không tự tạo đơn bán trong báo cáo doanh thu.
7. Bản đồ cập nhật danh sách phiếu chung khoảng 5,5 giây một lần khi mở. Phiếu chung và chuyển động mô phỏng có tiến độ riêng. Không dùng dữ liệu khách thật trên bản trình diễn. Dùng bản Node.js để thử phân quyền với nhiều tài khoản.

## Mở quản trị từ gara 3D

Mở thư mục **revora** bằng VS Code và nhấn **F5**. Khi đăng nhập xong, bạn sẽ thấy bản đồ. Nếu tài khoản có mật khẩu tạm, hãy đổi mật khẩu trước. Nút vàng nằm ở cuối thanh trên cùng, bên phải.

| Vai trò | Nút trên bản đồ | Màn hình mở ra |
| --- | --- | --- |
| Quản trị hệ thống | Quản trị | Tổng quan kinh doanh, tài khoản nhân sự, phân quyền, nhật ký, cài đặt |
| Quản lý gara | Điều hành | Kinh doanh, kho, khách hàng, phòng ban |
| Nhân viên | Phòng tôi | Sổ công việc của phòng được giao |
| Người xem | Phòng ban | Danh sách phòng và tiến độ được phép xem |

Bảng điều hành mở ngay trên gara và tạm dừng mô phỏng. Chọn **Về gara 3D** hoặc nhấn **Esc** để quay lại góc nhìn cũ. Nếu đang mở biểu mẫu, Esc sẽ đóng biểu mẫu trước. Muốn chuyển tới một phòng khác, chọn **Phòng ban → tên phòng → Đến phòng 3D**. Từ bản đồ, chọn một phòng rồi mở **Sổ công việc chung** để xem các phiếu của phòng đó.

- **VS Code** dùng máy chủ Node.js để quản lý tài khoản và dữ liệu chung. Nếu đã chạy V12, V13, V14, V15, V16, V17 hoặc V18, hãy dừng máy chủ cũ rồi đăng nhập bằng tài khoản đã tạo trên cùng máy. V18 tiếp tục dùng thư mục dữ liệu mặc định của V12. Nên sao lưu thư mục này trước khi nâng cấp.
- **Demo web** dùng cùng giao diện và dữ liệu mẫu trong trình duyệt. Bấm biểu tượng hai người cạnh nút vàng để đổi vai trò. Chỉ dùng dữ liệu giả. Thư mục `docs/` được tạo tự động từ mã nguồn. Xem [Hướng dẫn Git và GitHub Pages](GITHUB-PAGES.md) nếu cần triển khai.

## Tổng quan kinh doanh và kho phụ tùng

- Thanh bên vàng chia thành Điều hành, Hệ thống, Danh mục và Gara. Cuộn xuống để đến Phòng ban hoặc Gara 3D. Trên điện thoại, chọn biểu tượng menu góc trái.
- Ban đầu, ô **Khởi tạo dữ liệu kinh doanh mẫu** được chọn để dễ thuyết trình. Bỏ chọn trước khi tạo quản trị viên nếu cần sổ trống. Với sổ trống, tạo sản phẩm rồi nhập hàng trước khi bán. Bộ mẫu gồm 2 kho, 32 mã hàng, 94 đơn đã bán và 3 đơn chờ xác nhận.
- **Tổng quan** lọc kho, các khoảng 7, 30 và 90 ngày, so sánh kỳ trước, xem biểu đồ theo ngày, tuần hoặc kỳ. Doanh thu bằng tổng giá bán nhân số lượng các đơn hoàn tất. Lợi nhuận gộp bằng doanh thu trừ giá vốn được lưu khi tạo đơn. Giá trị kho bằng tổng số lượng hiện có nhân giá vốn hiện tại. Kho là số liệu hiện tại, độc lập với kỳ bán hàng.
- **Bán hàng** lập đơn một mặt hàng với số lượng tùy chọn. **Đơn trực tuyến** quản lý yêu cầu từ gian hàng mô phỏng, chưa kết nối sàn thương mại. Trạng thái chờ chưa trừ kho. Xác nhận trừ đúng một lần, ghi doanh thu và nhật ký. Đơn hủy không làm thay đổi kho.
- **Sản phẩm** thêm hoặc sửa tên, giá và ngưỡng cảnh báo. **Nhập hàng** ghi số lượng và nhà cung cấp. Bấm cảnh báo để nhập nhanh. Bấm Đủ hàng, Sắp hết hoặc Hết hàng bên cạnh biểu đồ tròn để xem bộ lọc tương ứng. **Cửa hàng & kho** cho phép đổi tên hai kho.
- **Tài khoản khách** là hồ sơ người mua có thể khóa hoặc mở lại. **Trưng bày gian hàng** ẩn hiện sản phẩm và cho đặt thử. **Ví và nạp tiền** mô phỏng thu chi theo kho, tách khỏi doanh thu. Không có giao dịch tiền thật.
- **Tài khoản nhân sự** cho phép thêm, sửa và khóa tài khoản. Quản lý gara có quyền vận hành kinh doanh, không quản trị tài khoản. Phiếu dịch vụ phòng ban, giao dịch bán phụ tùng và phiên 3D dùng các sổ riêng để tránh tính trùng doanh thu. Các phiếu, đơn bán và thao tác hệ thống đều ghi sự kiện trong nhật ký máy chủ.

## Khởi động V26 trong VS Code

1. Cài Node.js 22 hoặc 24 nếu máy chưa có Node.js. Giải nén toàn bộ ZIP. Trong VS Code chọn **File → Open Folder** rồi mở thư mục **revora**, nơi chứa `server.cjs` và `package.json`.
2. Nhấn **F5** hoặc **Ctrl+Shift+B** để khởi động máy chủ và mở trình duyệt. Trên Windows có thể mở **CHAY-GARA.cmd**. Chỉ dùng một cách khởi động.
3. Nếu thích Terminal, chạy `node server.cjs` hoặc `npm start` rồi truy cập [http://127.0.0.1:5511/](http://127.0.0.1:5511/). Dùng **Ctrl+C** để dừng. Các thư viện và phông chữ đã nằm trong dự án. Không cần `npm install`.
4. Lần đầu, điền họ tên và tên đăng nhập, sau đó tự đặt mật khẩu quản trị từ 10 đến 128 ký tự. Lưu thông tin này ở nơi an toàn. Những lần sau dùng tài khoản đã tạo. Không có mật khẩu mặc định.
5. Bấm nút vàng **Quản trị** để xem báo cáo. Bấm **Về gara 3D** để trở lại mô phỏng. Chọn phòng trên bản đồ rồi nhấn **Xem đồng phục**. Kéo để xoay mô hình, nhấn các ô màu hoặc ← → để xem 12 mẫu. Chọn **Theo dõi nhân viên** để camera bám theo người trong gara.

Máy chủ Node.js kiểm tra đăng nhập và quyền thao tác. Mở riêng `index.html` hay dùng Live Server sẽ thiếu phần xử lý này. Khi máy thiếu WebGL, gara dùng CPU để dựng hình, có thể chậm hơn.

## Quyền quản trị và phạm vi dữ liệu

| Vai trò | Phạm vi |
|---|---|
| Quản trị hệ thống | Quản lý tài khoản, vai trò, phòng được giao, khóa hoặc mở khóa, thu hồi phiên, đặt lại mật khẩu, xem nhật ký, bật bảo trì và xử lý mọi phiếu. |
| Quản lý gara | Xử lý mọi phòng, xem toàn bộ lịch sử nghiệp vụ, điều hành gara và nhà máy. Không quản trị tài khoản hoặc truy cập nhật ký hệ thống. |
| Nhân viên | Thuộc đúng một phòng. Xử lý phiếu của phòng mình, xem ghi chú của phòng và nội dung vừa được bàn giao khi đang chờ xử lý. Có thể xem mô hình những phòng khác. |
| Người xem | Quan sát số phiếu, phòng hiện tại, trạng thái và mô hình 3D. Không có quyền ghi sổ hoặc xem nội dung phiếu. |

**Ban giám đốc** là một phòng phê duyệt đề xuất. Người được phân về đó vẫn mang quyền nhân viên, trừ khi quản trị viên cấp vai trò khác. Trong Gara tự do, nhân vật 3D hoạt động độc lập với danh sách tài khoản.

**Sổ công việc** được lưu trên máy chủ. Khi ở màn hình Phòng ban, dùng **Tải lại** để lấy thay đổi từ tài khoản khác. Máy chủ kiểm tra vai trò, phòng đang giữ phiếu và phiên bản phiếu trước khi ghi. Nhân viên chỉ thấy các phiếu phòng mình đã xử lý hoặc đang nhận. Số tiền nhập theo đồng, viết liền bằng chữ số. Hệ thống ghi nhận kết quả nghiệp vụ, không thu tiền qua ngân hàng hay kết nối phần mềm kho thật.

**Mô phỏng 3D** chạy riêng trong từng hồ sơ trình duyệt theo mã tài khoản. Bàn nâng, chuyển động, tồn kho, lệnh và báo cáo mô phỏng không tự ghi vào sổ chung. Các nút mô phỏng được giới hạn theo vai trò trên giao diện. Người xem dùng phiên tạm. Dữ liệu V10 được giữ riêng. Có thể đi từ màn hình phòng đến **Đến phòng 3D** và quay lại bằng **Sổ công việc chung**.

## Kịch bản thuyết trình về phân quyền

1. Vào **Quản trị → Tài khoản nhân sự → Thêm tài khoản**, chọn vai trò **Nhân viên**, phòng **Lễ tân & tiếp nhận**. Tạo thêm một nhân viên **Chẩn đoán kỹ thuật** nếu muốn thử bàn giao. Mỗi người có mật khẩu tạm riêng.
2. Giữ tài khoản quản trị ở cửa sổ chính. Mở cửa sổ ẩn danh, vào cùng địa chỉ, đăng nhập bằng tài khoản lễ tân và đổi mật khẩu tạm. Hai thẻ trong cùng một cửa sổ dùng chung phiên.
3. Tại Lễ tân chọn **Lập phiếu**, điền **Yamaha R3** và **Kiểm tra tổng thể**, chọn **Chuyển chẩn đoán** rồi xác nhận. Mở Kho phụ tùng để minh họa chế độ chỉ xem của lễ tân.
4. Ở cửa sổ quản trị, chọn **Phòng ban → Chẩn đoán kỹ thuật → Xử lý** trên chính số phiếu vừa lập. Thử chuyển tới Kinh doanh. Có thể đăng nhập bằng nhân viên chẩn đoán để làm bước này.
5. Theo thứ tự **Kinh doanh → Kho phụ tùng → Xưởng sửa chữa → Rửa xe → Kiểm định → Tài chính → CSKH**. Kiểm định có thể trả xe về xưởng. Ở CSKH chọn **Đã giao xe**. Bấm **Lịch sử** để xem toàn bộ các bước bằng tài khoản quản lý hoặc quản trị.
6. Vào **Tài khoản nhân sự → Quản lý** để đổi phòng, cấp mật khẩu tạm, thu hồi phiên hoặc khóa tài khoản lễ tân. Thử đăng nhập lại và xem **Nhật ký hoạt động**. Các yêu cầu ghi bị chặn ngay khi phiên bị thu hồi. Màn hình đang mở kiểm tra phiên mỗi 10 giây hoặc khi quay lại thẻ.

## Mỗi phòng có một nghiệp vụ và một mẫu đồng phục

| KV | Phòng ban | Nghiệp vụ trên sổ chung | Dấu hiệu nhận diện |
|---|---|---|---|
| 01 | Lễ tân & tiếp nhận | Tiếp nhận xe | Khăn quàng xanh |
| 02 | Ban giám đốc | Phê duyệt đề xuất | Vest viền vàng |
| 03 | Kinh doanh | Lập báo giá | Áo sọc đua đỏ |
| 04 | CSKH & bảo hành | Bàn giao xe | Tai nghe hồng |
| 05 | Marketing | Đề xuất chiến dịch | Áo cam phối chéo |
| 06 | Tài chính & kế toán | Xác nhận thanh toán | Sơ mi ngọc bích |
| 07 | Phòng nhân sự | Sắp lịch đào tạo | Thẻ đeo tím |
| 08 | Chẩn đoán kỹ thuật | Chẩn đoán tình trạng | Kính quét lam ngọc |
| 09 | Xưởng sửa chữa | Ghi nhận sửa chữa | Yếm thợ máy đỏ |
| 10 | Kho phụ tùng | Xuất phụ tùng | Áo phản quang chàm |
| 11 | Rửa xe & detailing | Chăm sóc bề mặt | Tạp dề xanh biển |
| 12 | Kiểm định chất lượng | Kiểm định xe | Đồng phục cờ đích |

Xem [mẫu đồng phục 3D](minh-hoa/dong-phuc.png) trong thư mục minh họa.

### Lưu trữ và khôi phục

- Đây là bản đồ án chạy cục bộ tại `127.0.0.1`. Nên dùng dữ liệu minh họa. Máy chủ lưu tài khoản, phiếu và 500 sự kiện gần nhất ở `%USERPROFILE%\.revora-v12\system.json` trên Windows, hoặc `~/.revora-v12/system.json` trên macOS và Linux. Tệp này không nằm trong ZIP. Sao lưu khi đã tắt máy chủ, giữ kín bản sao. Biến môi trường `REVORA_DATA` cho phép chọn thư mục dữ liệu riêng trước khi khởi động.
- Mật khẩu được băm bằng scrypt với chuỗi ngẫu nhiên riêng cho từng lần đặt. Phiên đăng nhập có thời hạn 8 giờ, nằm trong bộ nhớ và kết thúc khi tắt máy chủ. Đăng nhập sai liên tiếp 6 lần trong một phút sẽ bị giới hạn tạm thời.
- Quản trị viên đổi mật khẩu của mình qua **Hồ sơ**. Hệ thống chặn tự khóa và tự hạ quyền. Có thể tạo quản trị viên dự phòng để hỗ trợ cấp lại mật khẩu. Nếu mất quyền truy cập mọi tài khoản quản trị, bản này chưa hỗ trợ khôi phục qua email.
- Bật **Cài đặt → Bảo trì** sẽ kết thúc các phiên ngoài nhóm quản trị. Tắt bảo trì để họ đăng nhập lại. Đổi mật khẩu, vai trò hoặc phòng ban cũng thu hồi phiên cũ của tài khoản liên quan.
- Kiểm tra bằng `npm test` hoặc `node tests/run.cjs`. Riêng `node tests/quan-tri.cjs` kiểm tra API và quyền mà không dùng tài khoản của bạn. Toàn bộ kịch bản mô phỏng phía dưới dành cho tài khoản quản trị.

## 1. Trình diễn gara 3D

### Chơi ngay

1. Chọn **Gara 3D** rồi nhấn **K** hoặc chọn **Kho & lái**. Khi chưa có xe chờ giao, danh sách xe tập mở sẵn. Chọn mẫu xe, kéo ngang trên bệ để xoay mô hình, chọn **Tự lái** hoặc **Thử thách 7 cổng**.
2. Ở ca bình thường, sau khi kiểm tra và thanh toán, nhân viên dắt xe lên thang hạ xuống kho B1. Chọn **Chờ giao** để lấy đúng xe theo biển số hoặc mã RV. Phiếu đang tạm giữ phải được mở lại trong gara trước khi lái.
3. Bấm **Về kho** để kết thúc chuyến. Có thể lái lại nhiều lần. Với xe chờ giao, chọn **Giao xe → Xác nhận giao** để thang nâng đưa xe lên trả khách. Nếu ca đang tạm dừng, cần tiếp tục mô phỏng. Xe tập là danh mục riêng, không tạo doanh thu hay phiếu.
4. Mỗi xe trong kho chiếm một trong 12 phiếu đang mở. Khi hết chỗ, hãy giao xe. Trong ca thường, mặc định xe chờ tới khi được xác nhận. Có thể bật **Tự giao sau 90 giây mô phỏng**. Hai lượt demo D và Y mặc định tự giao sau 90 giây ở kho. Mở kho hoặc vào chế độ lái sẽ tạm dừng ca, kể cả bộ đếm này.
5. Bản đồ tự lái là khu vực chơi riêng gồm 10 đại lộ, 25 giao lộ và khoảng 24 km đường theo tim tuyến. Chạy tự do để khám phá hoặc qua 7 cổng xanh theo thứ tự để tính thời gian. Rẽ theo mũi tên và bản đồ, giảm tốc trước khi vào giao lộ. Mỗi va chạm khi tính giờ cộng 2 giây. Chạm lề hoặc xe lưu thông làm giảm tốc. Đây là mô hình lái arcade, các xe nền đi theo làn định sẵn. Các thông số do dự án đặt cho trò chơi.

| Điều khiển khi lái | Chức năng |
|---|---|
| W hoặc ↑ | Tăng ga |
| S hoặc ↓ | Phanh rồi lùi |
| A / D hoặc ← / → | Đánh lái |
| Space | Phanh gấp |
| Shift cùng phím ga | Tăng tốc nhanh hơn, nhả Shift để hồi, vẫn giữ trần tốc độ xe |
| C / R | Đổi góc nhìn / Đặt lại xe giữa làn |
| N / M | Ngày đêm / Âm thanh |
| Esc hoặc P | Tạm dừng, tiếp tục hoặc chọn chạy lại |
| K | Từ đường về kho, từ kho về gara |

Điện thoại có các nút cảm ứng trên màn hình. Có thể bấm đồng thời ga và rẽ. Tay cầm theo chuẩn Gamepad của trình duyệt dùng cần trái để rẽ, RT/LT để ga và phanh, A để tăng tốc, B để phanh gấp. Hỗ trợ phụ thuộc vào trình duyệt và thiết bị. Dùng phím mũi tên nếu bộ gõ tiếng Việt ảnh hưởng tới WASD.

| Mẫu | Tối đa trong game (km/h) | Mẫu | Tối đa trong game (km/h) |
|---|---:|---|---:|
| Yamaha R3 | 188 | Kawasaki Z400 | 202 |
| Honda CBR500R | 196 | Honda SH 150i | 122 |
| Kawasaki Ninja 300 | 181 | Yamaha NVX | 128 |
| Honda Vision | 98 | Honda Air Blade | 115 |
| Yamaha Exciter | 137 | REVORA Classic 250 | 132 |
| Honda Winner X | 141 | REVORA Trail 650 | 208 |
| Suzuki Raider | 146 | REVORA Heritage 900 | 218 |
| Yamaha R15 V4 | 149 | BMW S 1000 RR | 317 |
| Kawasaki ZX-25R | 191 | Honda Rebel 500 | 158 |
| Honda CBR250RR | 185 | REVORA Rally X | 177 |
| Yamaha MT-03 | 178 | REVORA Volt S | 124 |
| KTM Duke 390 | 172 | REVORA Café 450 | 166 |
| Yamaha YZF-R1M | 326 | Kawasaki Ninja ZX-10RR | 330 |
| Honda CBR1000RR-R | 334 | Suzuki GSX-R1000R | 322 |
| Ducati Panigale V4 R | 341 | Kawasaki Ninja H2R | 401 |
| REVORA Apex 1000 | 356 | | |

Xe có tên nhập tự do dùng cấu hình mẫu được bộ nhận diện của gara gán. Quãng đường, vận tốc cao nhất và kỷ lục được lưu cục bộ khi tạm dừng hoặc về kho. Lượt đang lái không được khôi phục giữa đường. Phiên demo tách khỏi dữ liệu chính.

### Chạy thử sau xuất xưởng

- Tại Gara tự do, nhấn **Y**, chọn mẫu xe rồi bấm **Nhân viên chạy thử**. Camera bám theo xe đã chọn từ thang chuyển K xuống sân F. Giữ tốc độ **×1** để quan sát. Nhấn **X** để đổi tốc độ hoặc **Y** để kết thúc sớm. Phiên làm việc được khôi phục khi hết demo. Thoát demo hiện tại trước khi mở demo khác.
- Tại sân F, nhân viên đi từ trạm trực ra nhận xe, quan sát, lên yên rồi điều khiển xe vào làn ngoài đường D. Camera tự đổi góc và độ phóng đại. Có thể dùng con lăn hoặc kéo chuột phải để tự điều chỉnh.
- Sau một vòng khoảng 141 m, xe rẽ qua nhánh phía tây. Nếu gara bận, xe chờ ngoài cổng. Vào gara, người lái xuống xe. Kỹ thuật viên tiếp nhận, dắt xe vào khu kiểm tra, nâng xe và thực hiện quy trình kiểm tra tổng thể.
- Trong ca bình thường, mở **M → Tổ lái thử** hoặc **Nhân sự → Tổ lái thử** để chọn xe đang chạy hay xem phiếu. 8 người lái luân phiên, tách riêng với 60 nhân viên gara và nhà máy. Tối đa 3 xe cùng nằm trên tuyến F–D–gara. Dây chuyền đợi khi không còn người lái hoặc lối ra đang bận.
- Hai xe mẫu ở làn trong hoạt động độc lập, được ẩn khi trình diễn bằng **Y**. Số đo tốc độ, quãng đường và thời gian đều thuộc mô phỏng. Chúng không phải kết quả kiểm định thực tế.

### Trình diễn nhà máy Đông trong V18

1. Bấm **M** mở bảng điều hành. Chọn **Xem rộng** để dành trọn bản đồ cho khu nhà máy. Bấm **0** để xem toàn khu hoặc **G** để trở về gara.
2. Nhấn **L**, chọn mẫu xe và một trong 8 màu. Xem trước trên bệ xoay, bấm **Sản xuất 1 xe** hoặc **Đặt lô 3 xe**. Ghi nhớ mã RV của xe đầu lô. Camera tự theo mã này. Nếu còn xe trên chuyền, xe mới đợi đến nhịp cấp kế tiếp.
3. Nhấn **X** đổi tốc độ. Ở ×1, mỗi nhịp mất khoảng 14 giây mô phỏng, một xe cần khoảng 70 giây từ trạm G tới sân F nếu không có gián đoạn. Một nhịp có thể xử lý song song 5 xe. Nút **Cấp xe tự động** trong nhà máy độc lập với **Tự động** nhận khách của gara.
4. Mở **M → Duyệt tay** để dừng chuyền chờ duyệt ở J. Bấm **Duyệt RV-…** cho xe đã kiểm tra. Chọn từng trạm để xem nhân viên, cận cảnh thiết bị, bật bảo trì và mở lại. Nếu chuyền dừng, xem thông báo ở đầu bảng. Kiểm tra cả trạng thái phòng phụ trách và thiết bị liên kết.
5. Xe mới tự động qua sân F, chạy thử rồi về gara với đúng mã RV, mẫu và màu sơn. Phiếu kiểm tra nội bộ có giá 0 đồng. Mở **M → Sổ xuất xưởng** để tra 40 xe gần nhất và xuất CSV có tên người lái, thời gian một vòng, tốc độ cao nhất và số phiếu. Nếu mở được phiên cũ có xe chưa nhận, chọn xe đó trong sổ để đưa vào quy trình.
6. Bấm **Năng lượng** trên bản đồ. Thử ngắt tua-bin và nhấn **N** để xem lượng điện lưới bù vào ban đêm. Các số liệu chỉ để trình diễn. Sản xuất không tự ghi doanh thu hoặc trừ kho dịch vụ.

| Trạm | Chức năng | Hoạt cảnh |
|---|---|---|
| G | Chế tạo khung | Tay máy hàn và xe tự hành |
| H | Sơn tự động | Hai đầu phun và quá trình đổi màu |
| I | Tổng lắp | Cổng nâng, ghép hai bánh |
| J | Thử nghiệm | Con lăn, quét và duyệt xe |
| K | Xuất xưởng | Thang nâng, ray trên cao đến sân F |

**Lưu phiên** — Muốn tiếp tục phần mô phỏng cá nhân, hãy mở cùng địa chỉ, tài khoản và hồ sơ trình duyệt. Demo R3 tạm thời tách khỏi phiên làm việc, nên thoát demo bằng phím D trước khi lập lệnh cần lưu.

### Khám phá bản V18

- Nhấn **0** để nhìn toàn khu, **G** để quay về gara, **C** để xem màu nhận diện của 12 phòng và 8 khu sản xuất, dịch vụ. Chọn một dòng trong bảng màu để đến khu tương ứng.
- Nhấn **T** mở đường chạy thử ở khu D với hai mẫu H2R và R1M. Quan sát người lái nghiêng xe khi vào cua, đổi tốc độ và xem số vòng. Đường thử và sân giao nhận hàng ở khu F minh họa hoạt động bên ngoài xưởng.
- Chọn **E · Bãi xe dịch vụ** trên bản đồ rồi bấm một xe. Dùng **Mẫu trước**, **Mẫu sau** và **Dừng xoay** để xem kiểu dáng. Bấm **Tiếp nhận và theo dõi** để tạo phiếu trong phiên hiện tại và theo xe từ cổng. Phím **D** chạy riêng bản trình diễn R3.
- Phóng gần để xem khách bước xuống, nhân viên chào, dắt xe, cúi kiểm tra, thao tác với dụng cụ và bàn nâng. Đặt tốc độ ×1 để xem động tác rõ nhất.
- Gara có 31 mẫu 3D cách điệu. Nếu nhiều xe cùng mẫu vào gara, ứng dụng thay đổi phụ kiện và chi tiết thân xe để phân biệt tối đa 12 phiếu đang mở cùng lúc. Kiểu dáng có thể dùng lại sau khi trả xe. Tên xe ngoài danh sách dùng một mẫu có sẵn. Đây là mô hình minh họa và có thể khác xe thật.

### Chọn chất lượng hình ảnh

Trong thanh điều phối, bấm **Công cụ → Hiệu năng 3D**. Dòng thông tin hiển thị WebGL hoặc CPU, số khung hình mỗi giây (FPS), mức chi tiết và trạng thái lưu phiên.

- **Tự cân chỉnh** là mặc định. Khi máy xử lý chậm liên tục, gara giảm độ phân giải phần 3D. Khi tốc độ ổn định trở lại, gara tăng dần mức chi tiết.
- **Máy yếu** ưu tiên giảm tải. Khi xem toàn cảnh, nhân vật dùng ít chi tiết hơn. Phóng to hoặc chọn **Theo dõi nhân viên** để xem rõ dáng người.
- **Chi tiết cao** phù hợp khi muốn chụp màn hình. Nếu chuyển động chậm, đổi về **Tự cân chỉnh** hoặc **Máy yếu**.

Khi chuyển sang thẻ khác, gara lưu phiên và ngừng cập nhật. Khi quay lại, tiến độ tiếp tục từ thời điểm bạn rời đi. Nếu trình duyệt chặn lưu hoặc dữ liệu cũ không đọc được, ứng dụng báo phiên tạm để tránh ghi đè dữ liệu cũ. Muốn xóa dữ liệu cũ và bắt đầu lại, dùng **Đặt lại** sau khi đã kiểm tra báo cáo cần giữ.

### Chạy bằng Terminal và kiểm thử (tùy chọn)

Nếu đã có Node.js 22 hoặc 24, mở **Terminal → New Terminal** tại thư mục **revora** và chạy `npm start`. Mở địa chỉ hiện trong Terminal bằng Ctrl + bấm chuột. Cổng của V18 là 5511. Nếu cổng bận, kiểm tra cửa sổ máy chủ đã chạy trước đó. Bấm Ctrl+C để dừng.

Dùng `npm test` để kiểm tra hình dáng 31 mẫu xe, 12 biến thể đồng thời cho mỗi mẫu, chuyển động của 60 nhân viên, quy trình xử lý một xe và 12 xe, dừng phiếu, lưu và khôi phục trạng thái, điều khiển bàn nâng và kiểm định. Bộ kiểm thử V18 còn kiểm tra 400 tư thế người lái và một lô 14 xe chạy thử qua gara. Hai lệnh đều không cần `npm install`. Nếu PowerShell chặn npm, dùng `npm.cmd start` hoặc `npm.cmd test`.

### Nếu gặp sự cố

- **F5 không hiện cấu hình** — Mở đúng thư mục chứa **.vscode/launch.json**. Kiểm tra trình gỡ lỗi JavaScript tích hợp trong VS Code đang bật. Bạn có thể dùng lệnh `node server.cjs` trong Terminal.
- **Bản đồ trắng** — Giải nén lại toàn bộ thư mục, giữ nguyên các tệp đi kèm và mở bằng trình duyệt trên máy tính. Nếu cần, dùng cách chạy bằng Terminal ở trên.
- **Nhân viên đứng yên** — Kiểm tra nút **Tiếp tục** nếu đang tạm dừng. Chọn **10 · Kho phụ tùng** và phóng to để xem nhân viên kiểm kê.

**Xem nhanh** — Nhấn **D** hoặc chọn **Demo R3** để camera theo một chiếc Yamaha R3 từ lúc vào gara tới khi rời cổng. Nhấn **X** để tăng tốc hoặc **D** để quay lại phiên đang làm việc.

### Kịch bản thuyết trình với Yamaha R3

1. Chọn **Toàn khu** hoặc nhấn **0**. Nhấn **F** để giấu hai cột và chọn nút thu gọn thanh điều phối. Dùng con lăn để xem gần. Bấm lại các nút để trở về.
2. Tắt **Tự động** nếu muốn kiểm soát số xe. Mở khu vực 12, chọn **Hồ sơ kiểm định**, bật duyệt tay.
3. Mở **Nghiệp vụ**, chọn **Tạo phiếu**, nhập Yamaha R3, biển số chưa có phiếu mở và chọn thay lốp sau. Hoặc gõ “Yamaha R3 – thay lốp sau” rồi **Gửi**. Phiếu có giá mẫu 510.000 ₫ nếu tắt ưu đãi.
4. Trong hàng đợi, chọn phiếu và bật **Ưu tiên**. Chọn tốc độ ×4. Quan sát thay đổi người phụ trách, bước hiện tại và tồn kho lốp.
5. Tại KV 12, mở phiếu **Chờ duyệt QC**, bấm **Làm lại**. Khi phiếu quay lại kiểm định, chọn **Đạt**. Sau khi thanh toán, mở **Kho & lái → Chờ giao** để xác nhận giao xe. Hệ thống không trừ thêm lốp khi làm lại.
6. Mở **Báo cáo tháng** và bấm **Cập nhật**. Chọn **Xuất CSV** để xem bảng số liệu trong Excel. Nếu Excel hiển thị một cột, dùng Data → From Text/CSV, chọn UTF-8 và dấu phẩy.
7. Mở KV 04, chọn xe đã giao rồi tiếp nhận bảo hành. Phiếu bảo hành cùng dịch vụ có giá 0 ₫ và giữ liên kết với phiếu trước.

## 2. Toàn bộ khu vực, chuyên môn và nghiệp vụ

Mỗi khu vực có 3 người, 1 trợ lý mô phỏng, hồ sơ, trạng thái, số bước hoàn tất và nhật ký. Bấm tên khu trên bản đồ hoặc chọn ở cột trái. Từ bảng phòng có thể định vị, mở trợ lý, xem người phụ trách, tạm dừng và tiếp tục. Tăng ca giúp xử lý các bước tự động tại phòng nhanh gấp 1,4 lần.

| KV | Bộ phận | Ba vị trí chuyên môn | Thao tác chính |
|---|---|---|---|
| 01 | Lễ tân và tiếp nhận | Trưởng lễ tân, cố vấn dịch vụ, điều phối lịch hẹn | Lập phiếu, nhập khách, dòng xe, biển số và dịch vụ |
| 02 | Ban giám đốc | Giám đốc, quản lý vận hành, thư ký | Họp với 3 trưởng phòng, phân tích tải và xem báo cáo |
| 03 | Kinh doanh | Trưởng kinh doanh, tư vấn phụ kiện, tư vấn dịch vụ | Xem showroom và bảng giá, lập phiếu theo gói |
| 04 | CSKH và bảo hành | Trưởng CSKH, chuyên viên bảo hành, tổng đài | Tra cứu xe đã giao, đánh giá mô phỏng, nhận bảo hành |
| 05 | Marketing | Trưởng marketing, nội dung, phân tích thị trường | Bật giảm 10% cho phiếu mới, chạy chiến dịch tạo tối đa 3 khách |
| 06 | Tài chính và kế toán | Kế toán trưởng, thu ngân, kế toán công nợ | Báo giá, thanh toán, sổ thu chi, nộp thuế mô phỏng |
| 07 | Nhân sự | Trưởng nhân sự, điều phối ca, đào tạo | Tìm người, quản lý ca, đào tạo tăng 10% năng suất mỗi cấp |
| 08 | Chẩn đoán | Kỹ sư chẩn đoán, điện tử, cơ khí | Phiếu kiểm tra tổng thể, quản lý máy quét và bàn nâng |
| 09 | Xưởng sửa chữa | Máy và động cơ, điện và điện tử, gầm và phanh lốp | Phân công theo chuyên môn, theo dõi bàn nâng |
| 10 | Kho phụ tùng | Thủ kho, xuất nhập, kiểm kê | Quản lý 8 mặt hàng, xuất theo phiếu, nhập tay hoặc tự động |
| 11 | Rửa xe và detailing | Tổ trưởng, kỹ thuật viên rửa xe, chuyên viên chăm sóc | Tạo dịch vụ rửa xe, theo dõi và bảo trì bệ rửa |
| 12 | Kiểm định chất lượng | Trưởng kiểm định, kiểm soát chất lượng, kiểm tra an toàn | Duyệt tự động hoặc thủ công, yêu cầu làm lại, xem các xe đạt |

## 3. Các khu vực điều khiển

- **Thanh trên** mở thông tin thương hiệu, nhân sự, danh sách phòng ban, trợ lý, hàng đợi, lịch sử giao xe, nghiệp vụ và hướng dẫn. Số trợ lý đang xử lý được tính theo phòng có phiếu. Ở màn hình nhỏ, một số nhãn rút gọn thành biểu tượng.
- **Cột trái** chọn phòng và xem số người trong ca. **Cột phải** mở hồ sơ trợ lý và cảnh báo có gợi ý thao tác. Hai cột cuộn độc lập và có nút ẩn riêng.
- **Điều phối** có nhận xe tự động, tốc độ ×0,5, ×1, ×2, ×4, ×10, tạm dừng, báo cáo tháng, xuất CSV, Zalo, cấu hình Zalo, đặt lại, công cụ, mở rộng nhật ký và thu gọn. Chọn dịch vụ rồi **Chạy** để tạo phiếu mẫu. Chọn trợ lý rồi **Gửi** khi ô nhập trống để mở nghiệp vụ riêng.
- **Bản đồ** có toàn cảnh, trên xuống, chính diện, zoom, xoay, dịch chuyển, vừa bản đồ, tên khu vực, ngày và đêm, toàn màn hình. Kéo chuột trái để xoay, chuột phải hoặc Shift và kéo để dịch. Trên màn cảm ứng, chụm hai ngón để zoom.
- **Đối tượng 3D** gồm người, robot, xe đang chạy, xe mẫu, bàn làm việc, quầy tiếp nhận, bàn họp, kệ, máy quét và bệ dịch vụ. Cửa sổ đổi ánh sáng. Đường đi mở công cụ. Đồ trang trí như cây và ghế dẫn về khu vực hoặc cụm chức năng chứa chúng.
- **Bảo trì thiết bị** có ở KV 08, 09, 11, 12. Bấm thiết bị trong phòng, chọn bảo trì rồi quan sát phiếu dừng. Chọn đưa vào hoạt động để xử lý tiếp. Viền cam và cảnh báo bên phải giúp tìm thiết bị bị dừng.

| Phím | Tác dụng | Phím | Tác dụng |
|---|---|---|---|
| 0 | Vừa toàn bản đồ | F | Ẩn hoặc mở hai cột trên máy tính |
| + hoặc − | Phóng to hoặc thu nhỏ | N | Đổi ngày và đêm |
| Space | Tạm dừng hoặc chạy tiếp | X | Đổi tốc độ |
| B | Nghiệp vụ | S | Nhân sự |
| J | Hàng đợi | R | Báo cáo |
| H | Giờ cao điểm | P | Khuyến mãi |
| Esc | Đóng bảng chi tiết | Enter | Gửi lệnh khi đang nhập |

## 4. Quy tắc tự động và cách xử lý tình huống

Có 9 dịch vụ gồm thay nhớt và lọc gió, bố thắng, bugi và vệ sinh kim phun, lốp sau, sên nhông dĩa, ắc quy, bảo dưỡng tổng quát, detailing và kiểm tra tổng thể. Hai dịch vụ cuối dùng lộ trình rút gọn. Phiếu sửa chữa thông thường đi qua 9 bước từ tiếp nhận đến bàn giao.

- Tự động nhận xe theo thời gian mô phỏng khi có dưới 4 xe hoạt động. Tối đa 12 xe đang xử lý. Giờ cao điểm thêm tối đa 3 xe. Phiếu ưu tiên được xét trước và xử lý nhanh hơn. Có thể tạm giữ riêng từng phiếu.
- Hệ thống ưu tiên nhân viên được chỉ định nếu rảnh, sau đó xét chuyên môn ở xưởng và số bước đã hoàn thành. Nhân viên đang bận không thể nghỉ. Phòng phải còn ít nhất 1 người trực. Mỗi lần đào tạo tốn 200.000 ₫ mô phỏng, tối đa 5 lần mỗi người.
- Kho cảnh báo khi còn tối đa 5 đơn vị. Tự nhập bổ sung 15 mỗi loại sắp hết nếu bật. Nếu thiếu vật tư, phiếu chờ đến khi đủ hàng. Có thể nhập 1–500 đơn vị mỗi lần. Bật chiến dịch marketing phát sinh 300.000 ₫ mô phỏng.
- Nếu xe đứng im, mở phiếu trong hàng đợi để xem nguyên nhân. Kiểm tra tạm dừng toàn hệ thống, tạm giữ phiếu, phòng đang dừng, thiết bị bảo trì, thiếu hàng hoặc chờ duyệt QC.
- Trợ lý chạy cục bộ theo từ khóa và quy tắc. Ví dụ “phân tích”, “họp”, “kiểm kho”, “tăng ca”, “đào tạo”, “khuyến mãi”, “chiến dịch”, “giờ cao điểm”, “kiểm định”, “bảo hành”, “đóng thuế”, “báo cáo”. Một số lệnh mở bảng để bạn chọn và xác nhận.
- Báo cáo tổng hợp theo tháng nhận, tháng thanh toán và tháng giao tương ứng. Khoản thu trừ chi và thuế là chỉ số mô phỏng dòng tiền, chưa hạch toán đầy đủ giá vốn, lương và khấu hao. Mức 8% là giả định cho bài tập. Không có thanh toán hay nộp thuế thật.
- **Zalo** cho phép lưu ghi chú người nhận, xem và sửa nội dung, sao chép, mở Zalo Web. Bạn chọn cuộc trò chuyện, dán và gửi. Ứng dụng không tự gửi tin.
- Dữ liệu mô phỏng nằm trong localStorage của trình duyệt nếu được cho phép. Đổi thiết bị, tài khoản hoặc trình duyệt có thể tạo phiên khác. CSV là bản báo cáo, không dùng để khôi phục phiên. Đặt lại xóa dữ liệu mô phỏng sau khi xác nhận và giữ ghi chú Zalo.

## 5. Cấu trúc mã nguồn trong VS Code

| Tệp | Nội dung chỉnh sửa |
|---|---|
| commerce.js | Quy tắc đơn hàng, khách hàng, nhập kho, thống kê và ví |
| center.js | Mở bảng điều hành trong gara, chuyển phòng, giữ góc nhìn và phiên đăng nhập |
| business.js, dashboard.css | Biểu đồ, số liệu và điều hướng quản trị |
| build-pages.cjs, preview.js | Dựng bản GitHub Pages và môi trường mô phỏng vai trò |
| tests/kinh-doanh.cjs | Kiểm tra tồn kho, doanh thu và trạng thái đơn |
| portal.html, portal.js, portal.css | Đăng nhập, quản trị, hồ sơ cá nhân, sổ công việc 12 phòng |
| access.js | Kiểm tra phiên và quyền thao tác của giao diện 3D |
| uniforms.js | Xem và xoay 12 mẫu đồng phục 3D |
| tests/quan-tri.cjs | Kiểm thử phiên đăng nhập, phân quyền, phiếu và nhật ký |
| index.html | Khung ứng dụng và logo |
| style.css | Bố cục, màu sắc, kích thước, các mức màn hình |
| drive.js, drive.css | Kho B1, mô hình xe, phím, cảm ứng, âm thanh và đồng hồ |
| road-game.js | Tốc độ từng mẫu, điều khiển, va chạm, giao thông và thử thách |
| city.js | Dựng đường phố phối cảnh, vạch kẻ, cây, nhà và xe lưu thông |
| tests/drive.cjs | Tốc độ, phanh, cua, 7 cổng, lưu và giao xe từ B1 |
| data.js | 60 nhân sự, 12 phòng, 8 tổ nhà xưởng, bảng giá và các bước dịch vụ |
| exterior.js | Khu phố, đường bao, xe vận chuyển, cây xanh, bãi đỗ, chiếu sáng và thẻ tên |
| engine.js | Phân công, tính tiền, kiểm định, tồn kho, báo cáo, lưu phiên |
| interface.js | Bảng chi tiết, sự kiện, lệnh tiếng Việt, chia sẻ và xuất CSV |
| scene.js | Mô hình 3D, camera, chuyển động, chọn đối tượng, sơ đồ dự phòng |
| people.js | Nhân vật, tìm đường, chuyển động và thao tác của nhân viên |
| service.js | Tiếp nhận, dắt xe, phân bệ và trả xe |
| production.js | Trạng thái dây chuyền, lô xe, bảng điều hành, năng lượng và sổ xuất xưởng |
| trials.js | Phân công 8 người lái, quỹ đạo, khoảng cách, chuyển xe sang gara |
| trial-view.js | Sân F, tuyến chạy thử, tư thế người lái, bệ xoay và camera |
| tests/lai-thu.cjs | Kiểm tra hành trình, cổng bận, khôi phục phiên và lô 14 xe |
| mill.js | Trạm G–K, robot, ray chuyển, sân F và hoạt cảnh nhà máy Đông |
| campus.js | Đường chạy thử, bãi xe, bệ xoay và sân giao nhận |
| handover.js | Phân công hai nhân viên, điều phối lượt chuyển, dựng vật phẩm, camera và trình diễn bàn giao |
| relay.js | Nút điều phối, sơ đồ B1, nhãn xe và các cảnh trình diễn |
| tests/lien-phong.cjs | Thử chuyển phiếu, phân quyền và tồn kho |
| bikes.js | Dựng hình 31 mẫu xe và phối các biến thể theo phiếu |
| traffic.js | Xe và người lái, lên xuống xe |
| factory.js | Thiết bị nâng chuyển và nhà xưởng |
| track.js | Camera bám theo xe và nhân viên |
| software.js | Dựng hình bằng CPU khi máy thiếu WebGL |
| graphics.js | Độ phân giải, tốc độ khung hình và mức chi tiết nhân viên |
| REVORA.code-workspace | Mở đúng thư mục dự án bằng VS Code |
| .vscode/tasks.json, CHAY-GARA.cmd | Mở bằng trình duyệt mặc định với Ctrl+Shift+B |
| .vscode/launch.json | F5 chạy Node.js và mở trình duyệt mặc định |
| server.cjs, package.json | Máy chủ, API, phân quyền, kho dữ liệu và lệnh kiểm thử |
| tests/ | Các bài kiểm thử mô phỏng độc lập |
| start.js | Khởi động và vòng lặp cập nhật |
| vendor | Three.js r128, biểu tượng Lucide, phông Be Vietnam Pro và giấy phép |

Đây là mô hình phục vụ học tập, dùng dữ liệu minh họa cục bộ. Nhân viên và xe di chuyển theo vị trí đại diện, chưa mô phỏng va chạm vật lý hoặc kết nối thiết bị gara thật. Bản Node.js dùng chung sổ công việc, giao dịch kinh doanh, tài khoản và nhật ký hệ thống trên máy chủ.

## 6. Theo dõi một xe trên bản đồ

Bấm Hàng đợi, chọn một phiếu rồi chọn Theo dõi xe. Bấm biển số để xem lại chi tiết. Dòng tiến độ ở thanh điều phối cập nhật theo từng công đoạn. Bấm 0 để quay về toàn cảnh.

## 7. Tổ hợp nhà xưởng và thiết bị nâng chuyển

Chọn **Nhà xưởng** ở cột trái. Ba xưởng A, B, C cạnh gara có 3 tổ vận hành, mỗi tổ 3 người. Bên kia đại lộ, năm trạm G–K có 15 người. Bốn bệ dịch vụ vẫn điều khiển riêng.

| Xưởng | Trình diễn | Đơn vị liên kết |
|---|---|---|
| A · Đại tu động cơ | Cầu trục nâng, chuyển ngang và hạ cụm động cơ giữa hai bàn | KV 09 |
| B · Lắp ráp mô tô | Bàn chữ X nâng tại trạm, hạ xuống, chạy trên ray rồi nâng tại trạm kế tiếp | KV 12 |
| C · Kho vận phụ tùng | Xe nâng tự hành di chuyển pallet giữa bến nhận và bến xuất | KV 10 |

- Bấm tên xưởng để mở mái và xem cận cảnh. Nút **Đóng mái** hiển thị mái có tấm quang điện. Chọn **Dừng máy**, **Chạy tiếp**, **Chạy 1 lượt** hoặc **Lặp tự động**. Chạy 1 lượt bắt đầu lại lượt hiện tại từ đầu, sau đó dừng ở trạm bên kia. Bấm **0** để về toàn cảnh.
- Các máy chạy theo tốc độ mô phỏng. Khi tạm dừng phòng phụ trách hoặc bảo trì thiết bị của phòng, máy liên kết cũng dừng. Số lượt trình diễn được tính riêng, không làm thay đổi tồn kho, số phiếu hay doanh thu.
- Tại KV 08, 09, 11, 12, chọn bệ trong danh sách hoặc bấm vào thiết bị 3D. Dùng **Nâng** và **Hạ** để xem cơ cấu chữ X. Điều khiển tay tạm giữ xử lý phiếu tại bệ. Nhấn **Tự động** để hệ thống điều khiển theo tiến độ. Mỗi bệ nhận một xe, các xe khác đợi đến lượt. Khi bệ trống, xe mẫu chỉ xuất hiện trong chế độ điều khiển tay.
- Nhấn **H** để thêm tối đa 3 xe, sau đó **J** và **Theo dõi xe đầu tiên**. Xe đi vào hàng có người lái đội mũ, chống chân khi dừng. Trong công đoạn kỹ thuật, xe được hiển thị trên bệ, người lái rời xe. Ở điểm tiếp nhận, khách bước xuống và đi về khu chờ. Nhân viên tới kiểm tra, cầm lái và dắt xe lên bệ.
- Chọn **Nhân sự**, chọn người rồi **Theo dõi nhân viên**. Nhân viên đi quanh đồ nội thất, đến vị trí thao tác và trở về sau công việc.
- Có thể nhập “nhà xưởng”, “cầu trục”, “lắp ráp”, “xe nâng” hoặc “bàn nâng” trong ô lệnh.

Mã nguồn bổ sung gồm **people.js** cho nhân vật và tìm đường, **traffic.js** cho xe và người lái, **factory.js** cho kiến trúc xưởng và cơ cấu nâng chuyển, **track.js** cho camera theo dõi, **software.js** cho chế độ dựng hình bằng CPU. Đây là sa bàn 3D minh họa quy trình cho bài học. Kích thước, tải trọng và thời gian của máy không dùng để thiết kế hay vận hành thiết bị thật.

## 8. Khung cảnh và nhân sự

- Nhấn **V** để chuyển giữa cảnh khu phố và sơ đồ gara. Nhấn **N** để đổi ánh sáng ngày, đêm. Bấm **0** về toàn cảnh, **F** để dành phần lớn màn hình cho bản đồ.
- Ở cột trái chọn **Khu vực** hoặc **Nhà xưởng**. Cột phải chuyển giữa **Trợ lý AI** và **Nhân viên**. Chọn biểu tượng định vị bên cạnh một người để bám theo họ. Khi xem gần, thẻ tên có thể bấm để mở hồ sơ. Nút ghim bản đồ điều khiển cả nhãn khu vực và tên nhân viên.
- 36 nhân viên phòng ban vẫn phụ trách quy trình trên phiếu. 24 nhân viên còn lại thuộc 8 tổ xưởng và trạm xuất hàng. Có thể vào ca, nghỉ, đào tạo và xem số lượt tham gia của từng người. Mỗi tổ giữ ít nhất một người trực. Mỗi tài khoản V18 bắt đầu với đội nhân sự mô phỏng riêng.
- Bấm **S** để tìm theo tên, chuyên môn hoặc lọc theo phòng và xưởng. Với mái đóng, chọn xưởng hoặc theo dõi nhân viên để tự mở mái.

| Tổ | Thành viên và chuyên môn |
|---|---|
| A | Nguyễn Hữu Lộc (đại tu), Tạ Đức Huy (giám sát chuyển động cơ), Lê An Nhiên (cầu trục) |
| B | Ngô Minh Khôi (lắp ráp), Phan Hồng Anh (hoàn thiện), Đỗ Khánh Nam (bàn nâng) |
| C | Đào Bảo Châu (kiểm nhận), Trịnh Tuấn Kiệt (xuất kho), Vũ Thu Uyên (giám sát xe nâng) |

Bối cảnh khu phố, nhân viên và hoạt động vận tải là dữ liệu minh họa. Xe vận tải ngoài đường không tác động tới sổ tồn kho.


## 9. Theo dõi tiếp nhận, sửa chữa và bàn giao

- **Demo R3** chạy một lượt riêng với một xe bảo dưỡng tổng thể. Gara hiện tại tạm dừng, tự trở lại khi khách rời cổng. Các thay đổi trong lượt trình diễn không ghi vào phiên làm việc.
- **J → Theo dõi xe mới** tạo phiếu Yamaha R3 trong hàng đợi đang hoạt động. Phiếu này dùng nhân lực, bệ nâng, phụ tùng và được tính vào báo cáo như các phiếu khác.
- Khách xuống xe khi tới đầu hàng. Người phụ trách đi tới xe, kiểm tra, dắt xe theo lối đi chung rồi cố định bánh trước. Xe được nâng đến độ cao làm việc trước khi bắt đầu tính thời gian chuyên môn. Nhân viên lùi xe xuống dốc sau khi bệ đã hạ và dắt sang khu kế tiếp theo dịch vụ.
- Các bệ có thể làm việc đồng thời. Mỗi bệ chỉ nhận một xe và mỗi lượt dắt xe cần chờ lối chung thông thoáng. Nếu xe chờ lâu, kiểm tra bệ có đang ở chế độ tay, phòng đang tạm dừng hoặc phiếu đang chờ duyệt kiểm định hay không.
- Sau kiểm định và thanh toán, khách quay lại nhận xe, lên yên và lái ra cổng. Nếu bật duyệt tay, chọn **Đạt** để tiếp tục hoặc **Làm lại** để điều xe về xưởng.
- **service.js** quản lý từng chặng, vị trí xe và quyền sử dụng bệ. **traffic.js** vẽ khách và xe. **people.js** điều khiển bước chân, tay và dụng cụ. **factory.js** đồng bộ bệ nâng. Các động tác là hoạt cảnh minh họa, không mô phỏng tháo lắp từng chi tiết cơ khí hay lực tác động lên xe.
