# Spec: Chuyển lịch cho đồng nghiệp

## Mục tiêu
Nam bận, muốn giao một lịch họp đã đặt cho đồng nghiệp mà vẫn giữ phòng và giờ.

## Quy tắc
1. Đồng nghiệp chọn từ danh sách cố định: Nam, Hà, Lan, Minh. Không gõ tự do.
2. Chuyển có hiệu lực ngay, không chờ người nhận đồng ý. Phải qua bước xác nhận.
3. Người nhận có lịch khác trùng giờ (bất kỳ phòng nào) thì chặn, báo lịch bị trùng. Hai lịch kề nhau (10:00 kết thúc, 10:00 bắt đầu) không tính là trùng.
4. Không sửa chủ trên dòng cũ: ghi `cancelled_at` cho dòng cũ, thêm dòng mới, trong một transaction.
5. Chỉ chuyển được lịch chưa bắt đầu.
6. Chỉ chủ lịch được chuyển.
7. Dòng mới ghi `transferred_from` là người chuyển. Đổi giờ sau đó phải giữ thông tin này.
8. "Bây giờ" là giờ máy chạy server. Biến `APP_NOW` (vd `2026-12-14T08:00`) chỉ dùng để kiểm thử.

## Ngoài phạm vi
Đăng nhập (API tin trường `from`), thông báo cho người nhận, kiểm trùng người khi đặt mới hoặc đổi giờ.

## API
`PATCH /api/bookings/:id/transfer` với `{from, to}`.
`GET /api/colleagues` trả danh sách tên.

## Tiêu chí chấp nhận
- AC1: Bấm "Chuyển lịch", chọn Hà, xác nhận: lịch biến khỏi "Lịch của tôi", Hà có lịch cùng phòng, ngày, giờ.
- AC2: Ở bước xác nhận bấm "Giữ lại": không có gì thay đổi.
- AC3: Danh sách chọn không có Nam; API từ chối chuyển cho chính mình.
- AC4: API từ chối tên ngoài danh sách (400).
- AC5: Người nhận trùng giờ: 409, thấy lời báo, dữ liệu không đổi.
- AC6: Lịch đã bắt đầu: không có nút chuyển; API từ chối (409).
- AC7: Lịch không tồn tại, đã hủy hoặc đã chuyển: 404; không phải chủ lịch: 403. Trên giao diện, gặp 404 thì bỏ thẻ cũ và báo lý do.
- AC8: Dòng cũ còn trong cơ sở dữ liệu, có `cancelled_at`.
- AC9: Đổi giờ một lịch đã nhận: `transferred_from` vẫn còn.
- AC10: Lịch kề giờ với lịch người nhận: chuyển được.
