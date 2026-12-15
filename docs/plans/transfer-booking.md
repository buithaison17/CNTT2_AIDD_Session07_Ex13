# Plan: Chuyển lịch

| Task | Làm gì | File | Tự kiểm |
|---|---|---|---|
| 1 | Cột `transferred_from`, API colleagues và transfer | server/db.js, server/transfer.js, server/index.js | AC1 (dữ liệu), AC3, AC4, AC5, AC6, AC7, AC8, AC10 bằng HTTP |
| 2 | GET trả `transferable`, `transferredFrom`; đổi giờ giữ người chuyển | server/index.js | AC9 bằng HTTP |
| 3 | Nút, chọn người, xác nhận, lời báo | src/TransferPanel.jsx, src/MyBookings.jsx | bấm trên trình duyệt: AC1, AC2, AC3, AC5, AC6 |

Mỗi task: làm, kiểm, lưu kết quả vào evidence/, commit; chưa đạt thì không sang task sau.
