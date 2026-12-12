# Kiểm thử

## 1. Kiểm thử tự động

Bộ kiểm thử dùng Puppeteer điều khiển Chrome thật trên cấu hình lưu trữ cục bộ (không cần kết nối Supabase).

### Chuẩn bị

```bash
npm install
npx puppeteer browsers install chrome   # nếu máy chưa có Chrome
npm run dev                            # giữ chạy ở cửa sổ riêng
```

Sửa `BASE` trong `scripts/e2e.mjs` cho khớp cổng dev server (mặc định `http://127.0.0.1:5183`), rồi:

```bash
npm run test:e2e
```

Kết quả ghi ra `%TEMP%\kilo\shots\e2e.log` kèm ảnh chụp từng bước.

### Phạm vi kiểm thử tự động (`scripts/e2e.mjs`)

| # | Kịch bản | Kỳ vọng |
| --- | --- | --- |
| 1 | Trang chủ | Hiện tiêu đề, sản vật tiêu biểu và 4 trụ cột STEM |
| 2 | Trang chủ | Không còn nội dung thử nghiệm |
| 3 | Cửa hàng | Đúng 32 thẻ sản phẩm |
| 4 | Lọc theo huyện | Lọc `Huyện Cao Phong` ra đúng các sản phẩm tương ứng |
| 5 | Tìm kiếm không dấu (`mang`) | Ra Măng chua rừng / Măng khô lưỡi lợn |
| 6 | Lọc không dấu | Thu hẹp kết quả tìm kiếm |
| 7 | Thêm vào giỏ | Nút hoạt động, badge giỏ hàng tăng |
| 8 | Trang đặt hàng | Giỏ có sản phẩm |
| 9 | Luồng 2 bước | Bước 1 giỏ → bước 2 thông tin |
| 10 | Đặt hàng | Sinh mã `HSXM-XXXXXX` |
| 11 | Trang thành công | Hiển thị đúng thông tin đơn |
| 12 | Tra cứu | Nhập mã + SĐT ra đúng đơn |
| 13 | Trang khoa học | Có thẻ lật 3D cơ chế sinh – hóa |
| 14 | Khảo sát giá | Hiển thị đủ lợi nhuận ròng `26.934.000 đ` |
| 15 | Tạo sản phẩm theo yêu cầu | Sản phẩm mới xuất hiện trên kệ với nhãn đặt trước |
| 16 | Đếm sản phẩm | Tăng lên 33 trên cửa hàng và 33 dòng bảng dự toán |
| 17 | Admin đăng nhập | Yêu cầu đăng nhập, không lộ thông tin chạy thử |
| 18 | Admin → Đơn hàng | Thấy đơn vừa đặt và đổi trạng thái hoạt động |
| 19 | Admin → Sản phẩm | Tab mở, hiển thị bảng đầy đủ sản phẩm |
| 20 | Admin → Cấu hình | Tab mở |
| 21 | Admin → Báo cáo | Tab mở |
| 22 | Mobile 360px | Không tràn ngang (`overflow <= 2`) |

## 2. Kiểm tra thủ công trước hội chợ

### 2.1. Luồng khách (5 phút, trên điện thoại)

- [ ] Mở trang chủ, thấy 4 trụ cột STEM, sản vật tiêu biểu và số liệu tổng.
- [ ] Vào Cửa hàng, gõ `mang` (không dấu) vẫn tìm ra măng.
- [ ] Lọc theo nhóm, theo huyện và theo dân tộc.
- [ ] Bấm vào thẻ → xem chi tiết, dinh dưỡng, an toàn thực phẩm, lý do giá ưu đãi.
- [ ] Thêm 2 sản phẩm, sửa số lượng, xóa 1 dòng.
- [ ] Vào giỏ: tổng tiền đúng, nút +/- bị khóa khi vượt tồn.
- [ ] Bấm **Tiếp tục nhập thông tin** → điền tên, SĐT sai → thấy lỗi ngay tại ô.
- [ ] Sửa SĐT đúng → bấm **Đặt hàng & nhận mã đơn** → nhận mã, thấy QR VietQR.
- [ ] Bấm tra cứu, nhập mã + SĐT → ra đơn.
- [ ] Tạo sản phẩm theo yêu cầu ở trang Cửa hàng.

### 2.2. Luồng ban tổ chức

- [ ] Đăng nhập `/admin`, badge hiện **Trực tuyến**.
- [ ] Chuông báo đúng số đơn mới.
- [ ] Đổi trạng thái đơn: Mới → Đã xác nhận → Đã thu tiền → Đã giao.
- [ ] Hủy một đơn → vào Sản phẩm thấy tồn tăng lại.
- [ ] Sửa giá một sản phẩm → trang Khảo sát giá cập nhật tổng ngay.
- [ ] Sửa chi phí vận chuyển → lợi nhuận ròng thay đổi tương ứng.
- [ ] Tải ảnh thật cho một sản phẩm → ảnh hiện trên thẻ và trang chi tiết.
- [ ] Đổi mã mời → dùng mã cũ thấy báo lỗi.
- [ ] Xuất CSV mở được bằng Excel, có đủ 32 sản phẩm chính thức.
- [ ] In PDF: ẩn nút bấm, không cắt bảng.

### 2.3. Kiểm tra số liệu tài chính chính thức

| Chỉ tiêu | Giá trị đúng |
| --- | --- |
| Số sản phẩm hiện hành | 32 |
| Tổng số lượng | 1.600 (50 mỗi sản phẩm) |
| Doanh thu dự toán | 130.600.000 đ (giá bán = 70% trung điểm khảo sát) |
| Vốn nhập hàng | 101.950.000 đ |
| Lợi nhuận gộp | 28.650.000 đ |
| Chi phí VC & đóng gói | 1.716.000 đ |
| Lợi nhuận ròng | 26.934.000 đ |
| Tỷ suất ròng | 20,62% |

Cách đối chiếu nhanh: `/khao-sat-gia` → dòng **TỔNG CỘNG** và **LỢI NHUẬN RÒNG DỰ KIẾN**.
Sau khi chạy `supabase/seed.sql`, kiểm tra bằng SQL:

```sql
select count(*) as so_sp, sum(stock) as sl, sum(price*stock) as doanh_thu,
       sum(import_price*stock) as von
from public.products where status <> 'hidden';
```
