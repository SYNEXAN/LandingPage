# The Saigon Lumière — Landing Page Bất Động Sản TP.HCM (Node.js)

Landing page giới thiệu dự án bất động sản hạng sang tại **Khu đô thị mới Thủ Thiêm, TP. Hồ Chí Minh**, xây dựng bằng **Node.js + Express**.
<img width="1902" height="946" alt="landingSG" src="https://github.com/user-attachments/assets/fc04a2c7-97c4-40e5-93f1-fbd62fa7e2b2" />

## Tính năng chính
- Giao diện chuẩn Editorial Luxury (tối ưu cho cả Desktop và Mobile).
- Hiển thị thông tin tổng quan, bản đồ vị trí Thủ Thiêm (TP.HCM) và khoảng cách kết nối thực tế tới Quận 1, Cầu Ba Son, Landmark 81, Phú Mỹ Hưng, Sân bay Tân Sơn Nhất.
- Bộ lọc giỏ hàng căn hộ theo phân khúc (`1PN`, `2PN`, `3PN`, `Penthouse`, `Shophouse`) lấy dữ liệu động từ API `/api/listings` kèm modal xem chi tiết.
- Công cụ ước tính khoản vay ngân hàng theo VNĐ (tự động tính vốn tự có, số tiền vay và khoản trả hàng tháng).
- Form đăng ký tham quan nhà mẫu & nhận bảng giá có kiểm tra số điện thoại Việt Nam và lưu dữ liệu khách hàng vào `data/leads.json`.

## Cách chạy dự án

```bash
cd /home/luan/Code/LandingPage
npm install
npm start
```

Sau khi chạy, mở trình duyệt tại: `http://localhost:3000`

## Các API có sẵn
- `GET /api/project-info` — Thông tin dự án & khoảng cách kết nối tại TP.HCM.
- `GET /api/listings?category=2PN` — Danh sách căn hộ (hỗ trợ lọc `ALL`, `1PN`, `2PN`, `3PN`, `Penthouse`, `Shophouse`).
- `POST /api/leads` — Gửi form đăng ký tư vấn (lưu vào `data/leads.json`).
- `GET /api/leads` — Xem danh sách khách hàng đã đăng ký.
