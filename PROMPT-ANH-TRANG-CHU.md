# Ảnh trang chủ: tạo bằng Nano Banana trong ứng dụng Gemini

Trang chủ làm theo video mẫu: ly đứng riêng trên nền màu, nguyên liệu bay quanh ly, vật trên thẻ kiến thức, ly rỗng ở cuối trang.
Tất cả ảnh đó tạo bằng **Nano Banana** (công cụ tạo ảnh trong Gemini), dùng tài khoản Gemini Pro của bạn.

Cả 139 ly đã có sẵn ảnh **tách nền tự động** từ ảnh công thức cũ (làm bằng ChatGPT), nên trang chủ đã chạy đủ.
Ảnh Nano Banana đẹp hơn: ánh sáng đúng màu nền, mép ly sạch, có nguyên liệu bay. Ly nào có ảnh Nano Banana thì trang tự dùng ảnh đó thay cho ảnh tách nền tự động, nên làm đến đâu dùng đến đó.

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
| E. Làm lại ảnh cũ | tùy ý | Bất kỳ ly nào trong 139 ly | Tùy chọn, làm dần |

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

## E. Làm lại ảnh cũ của bất kỳ ly nào (tùy chọn)

Dùng khi ảnh tách nền tự động của một ly trông chưa đẹp, hoặc muốn ly đó đẹp như sáu ly nổi bật.
Nano Banana nhìn ảnh cũ của bạn rồi vẽ lại đúng ly đó trên nền phẳng, nên ly vẫn giống ảnh cũ.

1. Mở một cuộc trò chuyện mới trong Gemini, chọn công cụ tạo hình ảnh.
2. Đính kèm ảnh cũ của ly đó. Ảnh nằm trong máy bạn, hoặc trong thư mục `public/anh/` của kho GitHub (tên ảnh ghi ở trường `"anh"` của file công thức).
3. Dán câu lệnh dưới đây, **đổi `#XXXXXX` thành mã màu nền của ly đó** trong bảng cuối mục này, rồi gửi.
4. Kiểm ảnh theo mục "Ảnh đạt khi". Ly phải vẫn giống ảnh cũ: cùng dáng ly, cùng màu nước, cùng đồ trang trí.
5. Đổi tên file thành tên ở cột "Tên file" (ví dụ `old-fashioned.png`) rồi gửi cho Claude. Không kịp đổi tên thì nhắn kèm tên ly là được.

```
Using the attached photo, recreate this exact cocktail as a clean studio product photo, vertical 4:5 aspect ratio. Keep the same glass shape, the same drink colour, the same ice and the same garnish, so it is clearly the same drink. Remove everything else: the wall, the bar counter, bottles, background lights and any other objects. The glass stands upright in the centre and fills about 60% of the image height, with plenty of empty space on all four sides; nothing touches the image edges. Background: a seamless, perfectly flat, evenly lit backdrop in one solid colour, hex #XXXXXX, the same colour everywhere right up to every edge: no table, no floor, no horizon line, no gradient, no vignette, no texture. Only a small soft contact shadow directly under the glass. Soft diffused light from the upper left, gentle rim light on the glass, fine condensation if the drink is cold, crisp natural highlights. 85mm lens, everything in sharp focus. No people, no hands, no text, no logos.
```

Màu nền quan trọng vì ly trong suốt: màu nền nhìn xuyên qua ly sẽ nằm luôn trong ảnh. Dùng đúng mã màu của ly thì ly đặt lên trang trông tự nhiên.

<details>
<summary>Bảng màu nền của 139 ly (bấm để mở)</summary>

Màu tính tự động từ màu nước trong ảnh công thức, đúng với website lúc viết hướng dẫn này. Nếu sau này đổi màu một ly thì dùng màu mới.

| Số | Ly | Tên file | Màu nền |
|---|---|---|---|
| 01 | Negroni | `negroni` | `#7a1420` |
| 02 | Mojito | `mojito` | `#a9cf8e` |
| 03 | Martini chanh dây | `martini-chanh-day` | `#eec23d` |
| 04 | Blue Lagoon | `blue-lagoon` | `#8fcdf2` |
| 05 | Aviation | `aviation` | `#4b2a8f` |
| 06 | Espresso Martini cà phê phin | `espresso-martini-ca-phe-phin` | `#17110d` |
| 07 | Whiskey Sour | `whiskey-sour` | `#e4ac70` |
| 08 | Margarita | `margarita` | `#d4bc6d` |
| 09 | Daiquiri | `daiquiri` | `#d5c190` |
| 10 | Old Fashioned | `old-fashioned` | `#f6a060` |
| 11 | Gin Tonic | `gin-tonic` | `#d1bb78` |
| 12 | Moscow Mule | `moscow-mule` | `#7b360b` |
| 13 | Long Island Iced Tea | `long-island-iced-tea` | `#ff9a66` |
| 14 | Piña Colada | `pina-colada` | `#f0b955` |
| 15 | Aperol Spritz | `aperol-spritz` | `#ff9968` |
| 16 | Cuba Libre | `cuba-libre` | `#381406` |
| 17 | Cosmopolitan | `cosmopolitan` | `#ff95a3` |
| 18 | Dry Martini | `dry-martini` | `#d8af7f` |
| 19 | Manhattan | `manhattan` | `#360700` |
| 20 | Tequila Sunrise | `tequila-sunrise` | `#ffad4d` |
| 21 | Mai Tai | `mai-tai` | `#f3a357` |
| 22 | Lychee Martini | `lychee-martini-vai` | `#dfb78e` |
| 23 | Paloma | `paloma` | `#faa17a` |
| 24 | Caipirinha | `caipirinha` | `#d2be74` |
| 25 | Tom Collins | `tom-collins` | `#dfbe83` |
| 26 | French 75 | `french-75` | `#d6b270` |
| 27 | Sidecar | `sidecar` | `#712f00` |
| 28 | Virgin Mojito | `virgin-mojito` | `#b4c072` |
| 29 | Mocktail chanh dây | `mocktail-chanh-day` | `#fbb229` |
| 30 | Mocktail dưa hấu bạc hà | `mocktail-dua-hau-bac-ha` | `#ff9688` |
| 31 | Sex on the Beach | `sex-on-the-beach` | `#ffaa53` |
| 32 | Mimosa | `mimosa` | `#ff9f46` |
| 33 | White Russian | `white-russian` | `#e1aa7e` |
| 34 | Americano | `americano` | `#7e1400` |
| 35 | Boulevardier | `boulevardier` | `#370600` |
| 36 | Dark 'n' Stormy | `dark-n-stormy` | `#f3b05a` |
| 37 | Bee's Knees | `bees-knees` | `#e5ad6d` |
| 38 | Gin Fizz | `gin-fizz` | `#e1be78` |
| 39 | Mint Julep | `mint-julep` | `#f4a261` |
| 40 | Garibaldi | `garibaldi` | `#8d1e02` |
| 41 | Bloody Mary | `bloody-mary` | `#771900` |
| 42 | Tommy's Margarita | `tommys-margarita` | `#dbbd68` |
| 43 | Gin Basil Smash | `gin-basil-smash` | `#c8bb4b` |
| 44 | Horse's Neck | `horses-neck` | `#e7aa5c` |
| 45 | Bellini | `bellini` | `#eda570` |
| 46 | Black Russian | `black-russian` | `#330b06` |
| 47 | Between the Sheets | `between-the-sheets` | `#e9a869` |
| 48 | Cardinale | `cardinale` | `#820d04` |
| 49 | Champagne Cocktail | `champagne-cocktail` | `#d9b070` |
| 50 | Clover Club | `clover-club` | `#ffa0b0` |
| 51 | Lemon Drop Martini | `lemon-drop-martini` | `#e1ba73` |
| 52 | Sea Breeze | `sea-breeze` | `#8d1c11` |
| 53 | White Lady | `white-lady` | `#d8bc95` |
| 54 | Planter's Punch | `planters-punch` | `#e8aa63` |
| 55 | Canchánchara | `canchanchara` | `#eab25d` |
| 56 | Old Cuban | `old-cuban` | `#dcae77` |
| 57 | Jungle Bird | `jungle-bird` | `#8d1e03` |
| 58 | New York Sour | `new-york-sour` | `#f2ae56` |
| 59 | Hemingway Special | `hemingway-special` | `#e6ad85` |
| 60 | Mary Pickford | `mary-pickford` | `#f9a682` |
| 61 | Don's Special Daiquiri | `dons-special-daiquiri` | `#ebaa5a` |
| 62 | Martinez | `martinez` | `#340a00` |
| 63 | Casino | `casino` | `#d8b484` |
| 64 | South Side | `south-side` | `#d1c370` |
| 65 | Suffering Bastard | `suffering-bastard` | `#edb253` |
| 66 | Penicillin | `penicillin` | `#f0ad53` |
| 67 | Rusty Nail | `rusty-nail` | `#743600` |
| 68 | French Connection | `french-connection` | `#732e00` |
| 69 | Grand Margarita | `grand-margarita` | `#e3b568` |
| 70 | Kir | `kir` | `#efa282` |
| 71 | Russian Spring Punch | `russian-spring-punch` | `#8c1826` |
| 72 | Alexander | `alexander` | `#e5a975` |
| 73 | Grasshopper | `grasshopper` | `#bcc17d` |
| 74 | Stinger | `stinger` | `#dbae79` |
| 75 | Spicy Fifty | `spicy-fifty` | `#e2b976` |
| 76 | Daiquiri xoài | `daiquiri-xoai` | `#f2a456` |
| 77 | Margarita dưa hấu muối ớt | `margarita-dua-hau` | `#8d1d0a` |
| 78 | Gin tonic sả gừng | `gin-tonic-sa-gung` | `#d5b388` |
| 79 | Whiskey sour me | `whiskey-sour-me` | `#7a3700` |
| 80 | Gin tắc xí muội | `gin-tac-xi-muoi` | `#e6b65e` |
| 81 | Whiskey trà đào | `whiskey-tra-dao` | `#7d3400` |
| 82 | Martini cà phê muối | `martini-ca-phe-muoi` | `#2f1004` |
| 83 | Rum nước dừa tắc | `rum-nuoc-dua-tac` | `#dab593` |
| 84 | Paloma ổi hồng muối ớt | `paloma-oi-hong` | `#ff9c77` |
| 85 | Thanh long sour | `thanh-long-sour` | `#8c182d` |
| 86 | Mule sả gừng | `mule-sa-gung` | `#e7b15c` |
| 87 | Gin smash dưa hấu húng quế | `gin-smash-dua-hau` | `#ff9876` |
| 88 | Gin tonic bưởi hồng | `gin-tonic-buoi-hong` | `#f6a785` |
| 89 | Mojito nước dừa | `mojito-nuoc-dua` | `#d9bf90` |
| 90 | Old Fashioned đường thốt nốt | `old-fashioned-duong-thot-not` | `#783000` |
| 91 | Daiquiri mãng cầu | `daiquiri-mang-cau` | `#d6af85` |
| 92 | White Russian cà phê dừa | `white-russian-ca-phe-dua` | `#e2aa7c` |
| 93 | Bia chanh muối | `bia-chanh-muoi` | `#ecaf58` |
| 94 | Aperol Spritz chanh dây | `aperol-spritz-chanh-day` | `#ff9a61` |
| 95 | Mít colada | `mit-colada` | `#eab244` |
| 96 | Sangria trái cây nhiệt đới | `sangria-nhiet-doi` | `#7a1700` |
| 97 | Soda tắc xí muội | `soda-tac-xi-muoi` | `#e2b166` |
| 98 | Trà đào cam sả | `tra-dao-cam-sa` | `#ff9c4b` |
| 99 | Dứa gừng soda | `dua-gung-soda` | `#e8b35e` |
| 100 | Soda chanh muối | `soda-chanh-muoi` | `#deb983` |
| 101 | Cà phê cam tonic | `ca-phe-cam-tonic` | `#ff9b57` |
| 102 | Xoài chanh dây đá xay | `xoai-chanh-day-da-xay` | `#783a00` |
| 103 | Sả gừng mật ong soda | `sa-gung-mat-ong-soda` | `#e1b56a` |
| 104 | Bramble | `bramble` | `#852822` |
| 105 | Corpse Reviver #2 | `corpse-reviver-2` | `#e1bb74` |
| 106 | Hanky Panky | `hanky-panky` | `#360800` |
| 107 | Last Word | `last-word` | `#c7bd53` |
| 108 | Monkey Gland | `monkey-gland` | `#f99e6b` |
| 109 | Paradise | `paradise` | `#f3a44f` |
| 110 | Angel Face | `angel-face` | `#6e3405` |
| 111 | Ramos Gin Fizz | `ramos-fizz` | `#d9b98f` |
| 112 | Singapore Sling | `singapore-sling` | `#ff9878` |
| 113 | Tuxedo | `tuxedo` | `#d4b183` |
| 114 | Vesper | `vesper` | `#d5b087` |
| 115 | French Martini | `french-martini` | `#6f0035` |
| 116 | Espresso Martini | `espresso-martini` | `#2a140a` |
| 117 | Porn Star Martini | `porn-star-martini` | `#eba85b` |
| 118 | Irish Coffee | `irish-coffee` | `#2e1106` |
| 119 | Tipperary | `tipperary` | `#753208` |
| 120 | Remember the Maine | `remember-the-maine` | `#330c00` |
| 121 | Sazerac | `sazerac` | `#6b2900` |
| 122 | Vieux Carré | `vieux-carre` | `#370600` |
| 123 | Brandy Crusta | `brandy-crusta` | `#783604` |
| 124 | Paper Plane | `paper-plane` | `#ff9a60` |
| 125 | Zombie | `zombie` | `#ff9a64` |
| 126 | Three Dots and a Dash | `three-dots-and-a-dash` | `#fca63d` |
| 127 | Missionary's Downfall | `missionarys-downfall` | `#cbbe57` |
| 128 | IBA Tiki | `iba-tiki` | `#f4b244` |
| 129 | Illegal | `illegal` | `#ddb27a` |
| 130 | Naked and Famous | `naked-and-famous` | `#ff9970` |
| 131 | Pisco Sour | `pisco-sour` | `#e4b55f` |
| 132 | Pisco Punch | `pisco-punch` | `#e7ad61` |
| 133 | Ve.n.to | `ve-n-to` | `#e8b45d` |
| 134 | Rabo de Galo | `rabo-de-galo` | `#701b00` |
| 135 | Fernandito | `fernandito` | `#340a04` |
| 136 | Chartreuse Swizzle | `chartreuse-swizzle` | `#e2be61` |
| 137 | Trinidad Sour | `trinidad-sour` | `#360800` |
| 138 | Sherry Cobbler | `sherry-cobbler` | `#f3a55b` |
| 139 | Porto Flip | `porto-flip` | `#e5a975` |

</details>

## Phần kỹ thuật (Claude làm, bạn không cần làm)

Ảnh nhận được lưu vào `anh-goc/trang-chu/` với tên sau. Mỗi lần build, `scripts/cat-nen.mjs` tách nền và ghi ra `public/anh/cat/` (thư mục sinh ra, không lưu vào git).

| Ảnh | Tên file |
|---|---|
| A1–A6 | `negroni`, `mojito`, `martini-chanh-day`, `blue-lagoon`, `aviation`, `espresso-martini-ca-phe-phin` |
| B1–B6 | tên ly + `-noi`, ví dụ `negroni-noi` |
| C | `ly-trong` |
| D1–D3 | `kien-thuc-1`, `kien-thuc-2`, `kien-thuc-3` (bài ứng với từng vật: `"kien_thuc"` > `"anh"` trong `src/trang-chu.json`) |

Ảnh mục E đặt tên theo tên file công thức (cột "Tên file" ở bảng mục E), ví dụ `old-fashioned.png`. Tên nào trong 139 ly cũng được, không riêng sáu ly nổi bật.

Ảnh ly trên trang chủ lấy theo thứ tự: ảnh Nano Banana đã tách nền (`public/anh/cat/`), rồi ảnh tách nền tự động từ ảnh công thức (`public/anh/ly/`, tạo bằng `scripts/tach-nen-ly.mjs`), cuối cùng là ảnh công thức đặt trong khung vòm.

Đuôi `.png`, `.jpg` hoặc `.webp` đều được. Ảnh nào nền không phẳng thì bước tách nền bỏ qua và ghi `cat-nen: BỎ QUA ...` trong tab **Actions** của GitHub. Trang vẫn build bình thường và dùng ảnh tách nền tự động ở chỗ đó. Ảnh PNG đã tách nền sẵn (nền trong suốt) cũng dùng được.

## Lưu ý

- Trang chủ đã ghi "Ảnh minh họa tạo bằng AI". Giữ dòng này khi dùng ảnh Nano Banana.
- Đừng tải ảnh của người khác lên Gemini làm mẫu.
- Muốn đổi sáu ly hoặc đổi màu thì sửa `src/trang-chu.json`. Đổi màu ly nào thì tạo lại ảnh A và B của ly đó theo màu mới.
- Bước tách nền mới được thử trên ảnh vẽ thử. Lô ảnh Nano Banana đầu tiên Claude sẽ soi kỹ mép ly trước khi đưa lên.
