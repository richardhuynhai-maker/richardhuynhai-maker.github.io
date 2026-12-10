# Ảnh trang chủ: tạo bằng Nano Banana trong ứng dụng Gemini

Trang chủ làm theo video mẫu: ly đứng riêng trên nền màu, nguyên liệu bay quanh ly, vật trên thẻ kiến thức, ly rỗng ở cuối trang.
Tất cả ảnh đó tạo bằng **Nano Banana** (công cụ tạo ảnh trong Gemini), dùng tài khoản Gemini Pro của bạn.
Ảnh nào chưa có thì trang vẫn chạy bằng ảnh cũ, nên làm đến đâu dùng đến đó.

## Cách làm, mỗi ảnh

1. Mở https://gemini.google.com (hoặc ứng dụng Gemini) bằng tài khoản Gemini Pro.
2. Mở **một cuộc trò chuyện mới cho mỗi ảnh**, để ảnh trước không ảnh hưởng ảnh sau.
3. Chọn công cụ tạo hình ảnh (Nano Banana). Nếu có chỗ chọn mô hình, chọn bản tốt nhất (Pro hoặc Tư duy).
4. Bấm nút sao chép ở góc khung câu lệnh bên dưới, dán vào Gemini, gửi.
5. Kiểm ảnh theo 3 điều ở mục "Ảnh đạt khi". Chưa đạt thì gửi thêm câu sửa ở mục "Câu sửa nhanh".
6. Tải ảnh về ở **kích thước đầy đủ**.
7. Gửi ảnh cho Claude: đính kèm vào khung chat. **Không cần đổi tên file**, Claude tự nhận ra ảnh nào là ảnh nào.

### Ảnh đạt khi

- Nhìn bốn mép ảnh chỉ thấy **một màu nền phẳng**: không mặt bàn, không đường chân trời, không vệt tối ở góc.
- Vật nằm trọn trong ảnh, **không chạm mép**.
- Không có chữ, logo, tay người.

Dấu ngôi sao nhỏ của Gemini ở góc dưới bên phải không sao, website tự xóa.

### Câu sửa nhanh

Gửi tiếp trong cùng cuộc trò chuyện:

```
Keep everything else exactly the same, but make the background one perfectly flat solid colour from edge to edge, with no table, no floor, no gradient and no vignette.
```

```
Keep everything else the same, but zoom out so the whole subject fits with wide empty space on all four sides.
```

```
Keep everything else the same, but remove all text, labels and logos.
```

## Thứ tự nên làm

| Nhóm | Số ảnh | Dùng ở đâu | Mức |
|---|---|---|---|
| A. Ảnh ly | 6 | Sân khấu đầu trang và 6 thẻ "Sáu ly trên quầy" | **Bắt buộc**, làm trước |
| B. Tấm nguyên liệu | 6 | Nguyên liệu bay quanh ly ở sân khấu | Nên có |
| C. Ly rỗng | 1 | Phần cuối trang "Nhà bạn có gì?" | Tùy chọn |
| D. Tấm vật kiến thức | 3 | 9 thẻ kiến thức | Tùy chọn |

Màu nền trong mỗi câu lệnh là màu trang khi chọn ly đó, nên giữ nguyên mã màu.

## A. Sáu ảnh ly (bắt buộc)

**A1. Negroni**, nền `#7a1420` đỏ rượu vang

```
Create a photorealistic studio product photo, vertical 4:5 aspect ratio. Subject: a heavy rocks glass with one large clear ice cube, deep ruby-red drink, a wide orange peel twist resting on the ice. The glass stands upright in the centre and fills about 60% of the image height, with plenty of empty space on all four sides; nothing touches the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #7a1420 (deep wine red), the same colour everywhere right up to every edge: no table, no floor, no horizon line, no gradient, no vignette, no texture, no props. Only a small soft contact shadow directly under the glass. Soft diffused light from the upper left, gentle rim light on the glass, fine condensation on the chilled glass, crisp natural highlights. 85mm lens, everything in sharp focus. No people, no hands, no text, no logos, no bottles.
```

**A2. Mojito**, nền `#a9cf8e` xanh bạc hà nhạt

```
Create a photorealistic studio product photo, vertical 4:5 aspect ratio. Subject: a tall highball glass filled with ice cubes, clear sparkling drink with muddled fresh mint leaves and lime wedges inside, a generous fresh mint sprig on top. The glass stands upright in the centre and fills about 65% of the image height, with plenty of empty space on all four sides; nothing touches the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #a9cf8e (soft mint green), the same colour everywhere right up to every edge: no table, no floor, no horizon line, no gradient, no vignette, no texture, no props. Only a small soft contact shadow directly under the glass. Soft diffused light from the upper left, gentle rim light on the glass, fine condensation on the chilled glass, crisp natural highlights. 85mm lens, everything in sharp focus. No people, no hands, no text, no logos, no bottles.
```

**A3. Martini chanh dây**, nền `#eec23d` vàng chanh dây

```
Create a photorealistic studio product photo, vertical 4:5 aspect ratio. Subject: a coupe glass with a golden-yellow passion fruit cocktail topped with fine froth, half a purple passion fruit floating on top, no ice in the glass. The glass stands upright in the centre and fills about 60% of the image height, with plenty of empty space on all four sides; nothing touches the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #eec23d (warm passion-fruit yellow), the same colour everywhere right up to every edge: no table, no floor, no horizon line, no gradient, no vignette, no texture, no props. Only a small soft contact shadow directly under the glass. Soft diffused light from the upper left, gentle rim light on the glass, fine condensation on the chilled glass, crisp natural highlights. 85mm lens, everything in sharp focus. No people, no hands, no text, no logos, no bottles.
```

**A4. Blue Lagoon**, nền `#8fcdf2` xanh da trời nhạt

```
Create a photorealistic studio product photo, vertical 4:5 aspect ratio. Subject: a tall highball glass filled with ice, bright clear ocean-blue sparkling drink with bubbles, a thin lime wheel on the rim. The glass stands upright in the centre and fills about 65% of the image height, with plenty of empty space on all four sides; nothing touches the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #8fcdf2 (light sky blue), the same colour everywhere right up to every edge: no table, no floor, no horizon line, no gradient, no vignette, no texture, no props. Only a small soft contact shadow directly under the glass. Soft diffused light from the upper left, gentle rim light on the glass, fine condensation on the chilled glass, crisp natural highlights. 85mm lens, everything in sharp focus. No people, no hands, no text, no logos, no bottles.
```

**A5. Aviation**, nền `#4b2a8f` tím violet đậm

```
Create a photorealistic studio product photo, vertical 4:5 aspect ratio. Subject: a chilled coupe glass served straight up with no ice in the glass, a pale lavender-grey translucent drink, one dark cocktail cherry resting at the bottom of the glass. The glass stands upright in the centre and fills about 60% of the image height, with plenty of empty space on all four sides; nothing touches the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #4b2a8f (deep violet), the same colour everywhere right up to every edge: no table, no floor, no horizon line, no gradient, no vignette, no texture, no props. Only a small soft contact shadow directly under the glass. Soft diffused light from the upper left, gentle rim light on the glass, fine condensation on the chilled glass, crisp natural highlights. 85mm lens, everything in sharp focus. No people, no hands, no text, no logos, no bottles.
```

**A6. Espresso Martini cà phê phin**, nền `#17110d` nâu đen cà phê

```
Create a photorealistic studio product photo, vertical 4:5 aspect ratio. Subject: a coupe glass with a dark coffee-brown drink topped with a creamy light-tan foam and three roasted coffee beans on the foam, no ice in the glass. The glass stands upright in the centre and fills about 60% of the image height, with plenty of empty space on all four sides; nothing touches the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #17110d (near-black coffee brown), the same colour everywhere right up to every edge: no table, no floor, no horizon line, no gradient, no vignette, no texture, no props. Only a small soft contact shadow directly under the glass. Soft diffused light from the upper left, strong rim light outlining the glass, crisp natural highlights. 85mm lens, everything in sharp focus. No people, no hands, no text, no logos, no bottles.
```

## B. Sáu tấm nguyên liệu bay (nên có)

Mỗi ảnh có 3 nguyên liệu xếp một hàng ngang, website tự cắt ra thành 3 ảnh. Nguyên liệu bên trái bay ở trên bên trái ly, giữa bay ở trên bên phải, bên phải nằm ở dưới bên phải và đè lên ly.

**B1. Negroni**

```
Create a photorealistic studio photo, wide 16:9 aspect ratio. Three separate objects floating in mid-air in one horizontal row, evenly spaced with wide empty gaps between them, shown at a similar size and each slightly tilted: on the left, a wide twist of fresh orange peel; in the middle, a large clear ice cube; on the right, half a slice of orange. The objects do not touch each other or the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #7a1420 (deep wine red), filling the whole image: no table, no shadows on any surface, no gradient, no vignette, no texture. Soft diffused light from the upper left, everything in sharp focus. No hands, no text, no logos.
```

**B2. Mojito**

```
Create a photorealistic studio photo, wide 16:9 aspect ratio. Three separate objects floating in mid-air in one horizontal row, evenly spaced with wide empty gaps between them, shown at a similar size and each slightly tilted: on the left, a fresh mint sprig with five leaves; in the middle, a lime wedge; on the right, a clear ice cube. The objects do not touch each other or the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #a9cf8e (soft mint green), filling the whole image: no table, no shadows on any surface, no gradient, no vignette, no texture. Soft diffused light from the upper left, everything in sharp focus. No hands, no text, no logos.
```

**B3. Martini chanh dây**

```
Create a photorealistic studio photo, wide 16:9 aspect ratio. Three separate objects floating in mid-air in one horizontal row, evenly spaced with wide empty gaps between them, shown at a similar size and each slightly tilted: on the left, half a purple passion fruit with the cut side showing yellow pulp and seeds; in the middle, a dried vanilla pod; on the right, a whole purple passion fruit. The objects do not touch each other or the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #eec23d (warm passion-fruit yellow), filling the whole image: no table, no shadows on any surface, no gradient, no vignette, no texture. Soft diffused light from the upper left, everything in sharp focus. No hands, no text, no logos.
```

**B4. Blue Lagoon**

```
Create a photorealistic studio photo, wide 16:9 aspect ratio. Three separate objects floating in mid-air in one horizontal row, evenly spaced with wide empty gaps between them, shown at a similar size and each slightly tilted: on the left, a thin lime wheel; in the middle, a clear ice cube; on the right, a lime wedge. The objects do not touch each other or the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #8fcdf2 (light sky blue), filling the whole image: no table, no shadows on any surface, no gradient, no vignette, no texture. Soft diffused light from the upper left, everything in sharp focus. No hands, no text, no logos.
```

**B5. Aviation**

```
Create a photorealistic studio photo, wide 16:9 aspect ratio. Three separate objects floating in mid-air in one horizontal row, evenly spaced with wide empty gaps between them, shown at a similar size and each slightly tilted: on the left, a dark maraschino cherry with a long stem; in the middle, a thin twist of lemon peel; on the right, a small purple violet flower. The objects do not touch each other or the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #4b2a8f (deep violet), filling the whole image: no table, no shadows on any surface, no gradient, no vignette, no texture. Soft diffused light from the upper left, everything in sharp focus. No hands, no text, no logos.
```

**B6. Espresso Martini cà phê phin**

```
Create a photorealistic studio photo, wide 16:9 aspect ratio. Three separate objects floating in mid-air in one horizontal row, evenly spaced with wide empty gaps between them, shown at a similar size and each slightly tilted: on the left, a small cluster of three roasted coffee beans touching each other; in the middle, a small stainless-steel Vietnamese phin coffee filter; on the right, two roasted coffee beans touching each other. The objects do not touch each other or the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #17110d (near-black coffee brown), filling the whole image: no table, no shadows on any surface, no gradient, no vignette, no texture. Soft diffused light from the upper left with a strong rim light, everything in sharp focus. No hands, no text, no logos.
```

## C. Ly rỗng cuối trang (tùy chọn)

```
Create a photorealistic studio product photo, vertical 4:5 aspect ratio. Subject: an empty, spotless crystal coupe glass, standing upright in the centre and filling about 60% of the image height, with plenty of empty space on all four sides; nothing touches the image edges. Background: a seamless, perfectly flat backdrop in one solid colour, hex #12100d (near black), the same colour everywhere right up to every edge: no table, no floor, no horizon line, no gradient, no vignette, no texture. Strong soft rim light from both sides outlining the glass in thin bright lines, no other light on the background. 85mm lens, everything in sharp focus. No people, no hands, no text, no logos.
```

## D. Ba tấm vật cho thẻ kiến thức (tùy chọn)

Mỗi tấm 3 vật xếp một hàng ngang, cùng nền kem. Thứ tự vật đã khớp sẵn với 9 bài kiến thức.

**D1.** Lắc và khuấy · Dụng cụ pha chế · Syrup đường

```
Create a photorealistic studio photo, wide 16:9 aspect ratio. Three separate objects in one horizontal row, evenly spaced with wide empty gaps between them, shown at a similar size, each upright and slightly tilted: on the left, a stainless-steel cobbler cocktail shaker; in the middle, a stainless-steel double jigger; on the right, a small neat stack of white sugar cubes. The objects do not touch each other or the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #efe6d4 (warm cream), filling the whole image: no table, no shadows on any surface, no gradient, no vignette, no texture. Soft diffused light from the upper left, everything in sharp focus. No hands, no text, no logos.
```

**D2.** Các loại ly · Các nhóm cocktail · Rượu mùi và nguyên liệu lạ

```
Create a photorealistic studio photo, wide 16:9 aspect ratio. Three separate objects in one horizontal row, evenly spaced with wide empty gaps between them, shown at a similar size, each upright and slightly tilted: on the left, a hammered copper mug; in the middle, half a lime with the cut side facing the camera; on the right, a small amber glass dropper bottle with no label. The objects do not touch each other or the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #efe6d4 (warm cream), filling the whole image: no table, no shadows on any surface, no gradient, no vignette, no texture. Soft diffused light from the upper left, everything in sharp focus. No hands, no text, no logos.
```

**D3.** Thuật ngữ pha chế · Đá trong cocktail · Trang trí cocktail

```
Create a photorealistic studio photo, wide 16:9 aspect ratio. Three separate objects in one horizontal row, evenly spaced with wide empty gaps between them, shown at a similar size, each upright and slightly tilted: on the left, a long stainless-steel bar spoon with a twisted handle, standing upright; in the middle, a large frosty, slightly cloudy white ice cube; on the right, a dark cocktail cherry and a twist of orange peel on a gold cocktail pick. The objects do not touch each other or the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #efe6d4 (warm cream), filling the whole image: no table, no shadows on any surface, no gradient, no vignette, no texture. Soft diffused light from the upper left, everything in sharp focus. No hands, no text, no logos.
```

## Phần kỹ thuật (Claude làm, bạn không cần làm)

Ảnh nhận được lưu vào `anh-goc/trang-chu/` với tên sau. Mỗi lần build, `scripts/cat-nen.mjs` tách nền và ghi ra `public/anh/cat/` (thư mục sinh ra, không lưu vào git).

| Ảnh | Tên file |
|---|---|
| A1–A6 | `negroni`, `mojito`, `martini-chanh-day`, `blue-lagoon`, `aviation`, `espresso-martini-ca-phe-phin` |
| B1–B6 | tên ly + `-noi`, ví dụ `negroni-noi` |
| C | `ly-trong` |
| D1–D3 | `kien-thuc-1`, `kien-thuc-2`, `kien-thuc-3` (bài ứng với từng vật: `"kien_thuc"` > `"anh"` trong `src/trang-chu.json`) |

Đuôi `.png`, `.jpg` hoặc `.webp` đều được. Ảnh nào nền không phẳng thì bước tách nền bỏ qua và ghi `cat-nen: BỎ QUA ...` trong tab **Actions** của GitHub. Trang vẫn build bình thường và giữ ảnh cũ ở chỗ đó. Ảnh PNG đã tách nền sẵn (nền trong suốt) cũng dùng được.

## Lưu ý

- Trang chủ đã ghi "Ảnh minh họa tạo bằng AI". Giữ dòng này khi dùng ảnh Nano Banana.
- Đừng tải ảnh của người khác lên Gemini làm mẫu.
- Muốn đổi sáu ly hoặc đổi màu thì sửa `src/trang-chu.json`. Đổi màu ly nào thì tạo lại ảnh A và B của ly đó theo màu mới.
- Bước tách nền mới được thử trên ảnh vẽ thử. Lô ảnh Nano Banana đầu tiên Claude sẽ soi kỹ mép ly trước khi đưa lên.
