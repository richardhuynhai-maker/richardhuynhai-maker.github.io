# Bài nháp mạng xã hội

Thư mục này không nằm trên website. Đây là kho bài nháp cho TikTok, Instagram, Threads và Facebook, tạo tự động từ dữ liệu công thức.

## Tạo lại sau khi sửa hay thêm công thức

```
python cong-cu/tao-bai-mang-xa-hoi.py
```

Lệnh này ghi đè `cong-thuc/*.md` và `lich-dang.csv`. Đừng sửa tay trong các file đó; muốn đổi chữ thì sửa file JSON của công thức hoặc sửa script.

## Có gì trong mỗi bộ bài

- Kịch bản video dọc 20 giây: quay tay, không lộ mặt, chữ trên màn hình.
- Carousel 6 trang.
- Caption riêng cho Instagram, Threads (dưới 500 ký tự), Facebook (có link), TikTok.
- Link có UTM cho từng kênh, để biết kênh nào đưa người đọc về web.
- Văn bản thay thế (alt) cho ảnh.

## Luật khi đăng

1. **Chỉ đăng khi chủ dự án đã duyệt lô đó.** Đổi cột `trang_thai` trong `lich-dang.csv`: nháp → đã duyệt → đã đăng.
2. Ảnh hiện có là ảnh minh họa tạo bằng AI. Bài nào dùng ảnh này phải ghi "Ảnh minh họa tạo bằng AI".
3. Bài có cồn: giữ dòng "18+ · Uống có trách nhiệm". Không cổ vũ uống nhiều, không gắn link mua rượu, không nhắc giá hay nơi bán rượu.
4. Bật giới hạn độ tuổi 18+ cho tài khoản nếu nền tảng có.
5. Khoảng 1/3 lịch là bài không cồn (mocktail, hoặc bản không cồn của một cocktail).
6. Nhạc nền: chỉ dùng thư viện nhạc của nền tảng.
