# Nhật ký giao việc: Session07 Ex13, chuyển lịch cho đồng nghiệp

> Agent: Claude (trong khung chat), không phải Antigravity. Học viên giao cả bài trong một lần;
> các câu hỏi đáp dưới đây do Claude tự đặt và **đề xuất câu trả lời**, học viên cần đọc và xác nhận hoặc sửa.

## 1. Lời giao đã dùng

| Lần | Lời giao | Agent trả về gì | Kiểm thế nào |
|---|---|---|---|
| 1 (học viên, nguyên văn) | "hoàn thành đầy đủ đúng output trả về file zip mới" (kèm đề và gói zip) | Toàn bộ bài này | Xem các mục dưới |
| 2 (bản nháp, Claude tự mô phỏng lời giao một câu) | "Thêm tính năng chuyển lịch cho đồng nghiệp." | Nút "Chuyển", hộp hỏi tên, API đổi chủ | Gọi API, bấm trên trình duyệt: ảnh 00, 01, ban-nhap.diff |
| 3 | Task 1 trong plan | server/transfer.js và API | task1-check.txt |
| 4 | Task 2 trong plan | transferable, transferredFrom | task2-check.txt |
| 5 | Task 3 trong plan | TransferPanel.jsx | ui-check.txt, ảnh 02–10 |

Lưu ý: bản nháp do cùng agent đã đọc đề viết, nên không khách quan bằng một phiên agent mới.

### Quy tắc agent tự đặt ở bản nháp
1. Người nhận là chữ gõ tự do: chuyển được cho "Người Không Tồn Tại", "abc xyz".
2. Chuyển ngay, không xác nhận, không cần người nhận đồng ý.
3. Ghi đè `owner` trên dòng cũ, mất dấu người chủ trước.
4. Không kiểm người nhận có trùng giờ.
5. Lịch đã qua hay đang diễn ra vẫn chuyển được.
6. Chuyển cho chính mình vẫn "thành công"; id 999 không tồn tại cũng trả ok.

## 2. Quyết định đã chốt (hỏi đáp)

| Câu hỏi / tình huống | Các cách | Chọn | Lý do |
|---|---|---|---|
| Chuyển ngay hay chờ đồng ý? | ngay / chờ nhận | Ngay, có xác nhận | App chưa có đăng nhập, thông báo |
| Người nhận trùng giờ? | chặn / cảnh báo / cho qua | Chặn, nêu lịch bị trùng | Một người không dự hai cuộc cùng lúc |
| Lưu thế nào? | sửa chủ / hủy + thêm mới | Hủy + thêm mới | Đúng quy ước AGENTS.md, còn lịch sử |
| Lịch đã bắt đầu? | cho / chặn | Chặn | Người nhận không thể chủ trì từ đầu |
| Chọn người nhận? | gõ tự do / danh sách | Danh sách | Tránh tên sai |
| Hai lịch kề giờ? | tính trùng / không | Không | Giống cách kiểm trùng phòng |

Đã sửa spec (bản 2: kề giờ, giữ người chuyển khi đổi giờ, APP_NOW, ngoài phạm vi) và plan
(bản 2: tách task đổi giờ, ghi file và AC). Xem `git log`. Spec và plan commit trước code.

## 3. Chỗ agent làm thiếu

- Lệch gì: lịch đã được chuyển ở nơi khác, tab cũ bấm xác nhận thì báo "Không tìm thấy" nhưng thẻ vẫn còn. Spec ban đầu cũng chỉ nói mã 404.
- Phát hiện: chuyển bằng API trong lúc trình duyệt đang ở bước xác nhận (stale-check.txt, ảnh 08).
- Xử lý: gặp 404 thì bỏ thẻ và báo lý do; bổ sung AC7; kiểm lại (ảnh 09). Phần bổ sung spec này commit cùng code, sau bản 2.

## 4. Đối chiếu tiêu chí

| Tiêu chí | Đã bấm / gọi gì | Kết quả | Chỗ lệch và xử lý |
|---|---|---|---|
| AC1 | Chuyển lịch → Hà → Tiếp tục → Chắc chắn chuyển | Đạt: thẻ mất, Hà có dòng mới | Không (ảnh 03, 05) |
| AC2 | Đến bước xác nhận → Giữ lại | Đạt: dữ liệu không đổi | Không |
| AC3 | Mở danh sách; gọi API to=Nam | Đạt: không có Nam; 400 | Không |
| AC4 | API to="Ai Đó" | Đạt: 400 | Không |
| AC5 | Chuyển lịch 13:00–14:00 cho Hà | Đạt: báo trùng "Phỏng vấn" | Không (ảnh 04) |
| AC6 | APP_NOW 09:30, xem lịch 09:00; API đúng 09:00 | Đạt: không có nút; 409 | Xem giới hạn 1 (ảnh 07) |
| AC7 | API id 999, sai chủ, chuyển lần hai; tab cũ | Đạt: 404, 403, 404 | Thiếu ở tab cũ, đã sửa (mục 3) |
| AC8 | Đọc cơ sở dữ liệu sau khi chuyển | Đạt: dòng cũ có cancelled_at | Không |
| AC9 | Đổi giờ lịch đã chuyển (API) | Đạt: còn transferredFrom | Chỉ kiểm qua API |
| AC10 | Chuyển lịch kề giờ | Đạt | Không |

## 5. Giới hạn còn lại
1. "Đổi giờ" vẫn cho sửa lịch đã bắt đầu (hành vi có sẵn): dời ra sau rồi chuyển được.
2. API tin trường `from`, ai gọi API cũng giả được chủ lịch.
3. Đặt mới và đổi giờ không kiểm trùng người.
4. Giao diện chỉ xem được lịch của Nam; "Nhận từ Hà" kiểm bằng cách chuyển ngược về Nam (ảnh 10).
