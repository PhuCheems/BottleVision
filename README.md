# BottleVision — Web App AI Phân Loại Đồ Uống

Đồ án 2 môn **Nhập môn Công nghệ Thông tin (CSC00004)** — Khoa Công nghệ Thông tin, Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM.

## Link Website (GitHub Pages)
- **Website dùng thử:** https://phucheems.github.io/BottleVision/

## Giới thiệu
**BottleVision** là web app viết bằng HTML, CSS và JavaScript thuần, tích hợp mô hình AI huấn luyện trên **Teachable Machine** để nhận diện và phân loại **9 loại đồ uống đóng chai/lon** phổ biến:
- `7Up`, `C2`, `Coca-Cola`, `Dasani`, `Fanta Cam`, `Fanta Nho`, `LaVie`, `Pepsi`, `Red Bull`.

## Tính năng chính
- **Nhận diện qua Camera theo thời gian thực:** Hỗ trợ chuyển đổi Camera trước/sau trên điện thoại.
- **Bộ lọc chống rung AI (Moving Average + Hysteresis):** Trung bình 8 khung hình gần nhất và khóa ngưỡng vào `≥ 80%` / thoát `< 65%` giúp màn hình không bị giật khi tay rung nhẹ.
- **Giỏ hàng Dây chuyền tự động (Conveyor Mode):** Giữ yên chai nước 1,2 giây để AI tự động thêm vào giỏ kèm âm báo, sau đó tự khóa chống đếm trùng cho tới khi nhấc chai ra hoặc đưa chai tiếp theo vào.
- **Quản lý giỏ & Lịch sử đầy đủ:** Xem lại toàn bộ danh sách các chai đã quét, tăng/giảm số lượng, tính tổng calo & lượng đường và lưu tự động trong trình duyệt.
- **AI điều khiển web (tương tác):** Khi nhận diện chắc chắn, trang web tự động đổi màu chủ đạo theo thương hiệu đồ uống và hiển thị bảng thông tin dinh dưỡng.
- **Tải ảnh lên để kiểm tra:** Thuận tiện khi không dùng camera hoặc khi chạy bộ thử lặp lại.

## Thành viên nhóm
1. Phạm Nguyên Khải
2. Đào Trọng Phú
3. Đoàn Gia Huy
4. Đỗ Văn Thức
5. Nguyễn Gia Bảo

## Công cụ AI đã sử dụng
- **Teachable Machine:** Thu thập dữ liệu ảnh và huấn luyện mô hình phân loại đồ uống.
- **AI trợ lý lập trình:** Hỗ trợ thiết kế giao diện HTML/CSS/JavaScript, bộ lọc chống rung và cơ chế giỏ hàng dây chuyền.
