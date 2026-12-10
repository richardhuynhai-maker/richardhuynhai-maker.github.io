# Ảnh trang chủ: việc của Nano Banana 3

Trang chủ có một "sân khấu" sáu ly. Chọn ly nào thì cả trang đổi sang màu của ly đó.
Để giống video mẫu, mỗi ly cần một ảnh **đứng riêng trên nền một màu**, không có quầy bar phía sau.
Khi chưa có ảnh này, trang dùng tạm ảnh công thức hiện tại đặt trong khung vòm.

Phần việc chia như sau:

- **Nano Banana 3** tạo ảnh theo câu lệnh bên dưới.
- **Bạn** lưu ảnh vào thư mục `anh-goc/trang-chu/` với đúng tên file trong bảng, rồi đẩy lên GitHub.
- **Website** tự tách nền lúc build (lệnh `scripts/cat-nen.mjs`) và tự chuyển ly đó sang ảnh mới. Không phải sửa dòng code nào.

Có thể làm từng ly một. Ly nào có ảnh thì dùng ảnh mới, ly nào chưa có vẫn dùng ảnh cũ.

## Danh sách ảnh

Sáu ảnh ly là phần bắt buộc. Màu nền phải đúng mã trong bảng, vì đó cũng là màu trang khi chọn ly đó.

| Tên file | Ly | Màu nền |
|---|---|---|
| `negroni.png` | Negroni | `#7a1420` đỏ rượu vang đậm |
| `mojito.png` | Mojito | `#a9cf8e` xanh bạc hà nhạt |
| `martini-chanh-day.png` | Martini chanh dây | `#eec23d` vàng chanh dây |
| `blue-lagoon.png` | Blue Lagoon | `#8fcdf2` xanh da trời nhạt |
| `aviation.png` | Aviation | `#4b2a8f` tím violet đậm |
| `espresso-martini-ca-phe-phin.png` | Espresso Martini cà phê phin | `#17110d` nâu đen cà phê |

Yêu cầu chung cho ảnh ly:

- Khổ dọc 4:5, cạnh dài từ 1600 px trở lên. Lưu PNG hoặc JPG.
- Nền **phẳng, một màu, đều từ mép này sang mép kia**. Không có mặt bàn, không có đường chân trời, không có đạo cụ.
- Cả ly nằm trọn trong khung, cách mỗi mép ảnh ít nhất khoảng 8%. Không có gì chạm mép ảnh.
- Chỉ có một bóng đổ ngắn, mềm ngay dưới chân ly.
- Không người, không tay, không chữ, không logo, không chai rượu có nhãn.

## Câu lệnh cho ảnh ly

Mỗi câu = phần riêng của ly + phần chung. Thay `{MÀU}` bằng mã màu của ly trong bảng.

### Phần chung (thêm vào cuối mỗi câu)

Photorealistic studio photograph of a single cocktail, portrait 4:5. The glass stands upright in the centre, completely inside the frame with clear empty space on all four sides; nothing touches or crosses the image edges. Seamless, perfectly flat, evenly lit backdrop in one solid colour, exactly {MÀU}, filling the whole image right up to every edge: no table, no horizon line, no floor reflection, no gradient, no texture, no props. Only a short, soft contact shadow directly under the glass. Soft diffused light from the upper left, gentle rim light on the glass, visible condensation on chilled glass, natural highlights. Shot on an 85mm lens, the whole drink in sharp focus. No people, no hands, no text, no logos, no bottles.

### Từng ly

Mô tả ly giữ giống ảnh công thức đang có, để người xem nhận ra cùng một ly.

- **negroni** (`#7a1420`): A heavy rocks glass with one large clear ice cube, deep ruby-red drink, a wide orange peel twist resting on the ice.
- **mojito** (`#a9cf8e`): A tall highball glass filled with ice cubes, clear sparkling drink with muddled fresh mint leaves and lime wedges inside, a generous fresh mint sprig on top.
- **martini-chanh-day** (`#eec23d`): A coupe glass with a golden-yellow passion fruit cocktail topped with fine froth, half a purple passion fruit floating on top, no ice in the glass.
- **blue-lagoon** (`#8fcdf2`): A tall highball glass filled with ice, bright clear ocean-blue sparkling drink with bubbles, a thin lime wheel on the rim.
- **aviation** (`#4b2a8f`): A chilled coupe glass served straight up with no ice in the glass, a pale lavender-grey translucent drink, one dark cocktail cherry resting at the bottom of the glass.
- **espresso-martini-ca-phe-phin** (`#17110d`): A coupe glass with a dark coffee-brown drink topped with a creamy light-tan foam and three roasted coffee beans on the foam, no ice in the glass.

## Nguyên liệu bay quanh ly (không bắt buộc)

Trong video mẫu có vài miếng nguyên liệu bay quanh ly và trôi nhẹ theo con trỏ chuột. Mỗi ly nhận tối đa ba ảnh, tên file là tên ly thêm `-1`, `-2`, `-3`. Vị trí trên trang: `-1` ở trên bên trái ly, `-2` ở trên bên phải, `-3` ở dưới bên phải. Thiếu ảnh nào thì trang bỏ trống chỗ đó.

Câu lệnh chung, thay `{VẬT}` và `{MÀU}`:

A single {VẬT}, photorealistic studio photograph, floating in mid-air and slightly tilted, in sharp focus, square 1:1, centred with clear empty space on all four sides. Seamless, perfectly flat, evenly lit backdrop in one solid colour, exactly {MÀU}, filling the whole image: no table, no shadow on a surface, no gradient, no texture. Soft diffused light from the upper left. No hands, no text, no logos.

| Ly | `-1` | `-2` | `-3` |
|---|---|---|---|
| negroni | a wide twist of orange peel | a large clear ice cube | half an orange slice |
| mojito | a fresh mint sprig | a lime wedge | a clear ice cube |
| martini-chanh-day | half a purple passion fruit, cut side showing the seeds | a vanilla pod | a whole purple passion fruit |
| blue-lagoon | a thin lime wheel | a clear ice cube | a lime wedge |
| aviation | a dark maraschino cherry with its stem | a thin twist of lemon peel | a small purple violet flower |
| espresso-martini-ca-phe-phin | three roasted coffee beans | a small stainless-steel Vietnamese phin coffee filter | one roasted coffee bean |

Ví dụ tên file: `negroni-1.png`, `negroni-2.png`, `negroni-3.png`.

## Kiểm ảnh trước khi đưa lên

Ảnh đạt khi:

1. Nhìn bốn mép ảnh chỉ thấy một màu nền. Nếu có mặt bàn, vệt sáng mạnh hay một phần ly chạm mép, tạo lại ảnh.
2. Màu nền gần đúng mã màu trong bảng. Lệch sáng tối một chút không sao, vì bước tách nền đo màu nền ngay trên ảnh. Lệch hẳn sang màu khác (ví dụ đỏ thành cam) thì tạo lại, vì phần thủy tinh trong suốt sẽ mang sai màu.
3. Ly không bị cắt, không có chữ, không có vật lạ.

Bước tách nền tự bỏ qua ảnh có nền không phẳng và ghi một dòng `cat-nen: BỎ QUA ...` trong tab **Actions** của kho GitHub. Trang vẫn build bình thường và giữ ảnh cũ cho ly đó.

Nếu bạn đã tự tách nền bằng công cụ khác, cứ lưu ảnh PNG nền trong suốt vào cùng thư mục với cùng tên file. Bước tách nền nhận ra ảnh đã trong suốt và chỉ đổi cỡ.

## Lưu ý

- Ảnh tách nền dùng ở sân khấu đầu trang và sáu thẻ "Sáu ly trên quầy". Sáu nút tròn chọn ly và trang công thức vẫn dùng ảnh công thức như cũ.
- Trang chủ đã ghi "Ảnh minh họa tạo bằng AI". Giữ dòng này khi dùng ảnh Nano Banana.
- Ảnh tạo từ mô tả chữ là ảnh mới. Đừng tải ảnh của người khác lên làm mẫu.
- Muốn đổi sáu ly hoặc đổi màu, sửa `src/trang-chu.json`. Đổi màu nền của ly nào thì tạo lại ảnh ly đó theo màu mới.
- Bước tách nền mới được thử trên ảnh vẽ thử, chưa thử trên ảnh Nano Banana thật. Lô ảnh đầu tiên nên xem kỹ mép ly trên trang. Nếu mép bị quầng hay bị ăn vào ly, chỉnh các số `NGUONG` ở đầu `scripts/cat-nen.mjs`.
