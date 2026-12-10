# Saigon Shake & Stir: hướng dẫn

Website làm bằng **Astro**. Máy chủ của GitHub tự build và đăng website mỗi khi có thay đổi trên nhánh `main`.
Không build trên máy này được, vì Smart App Control của Windows chặn công cụ build của Astro.

## Sửa nội dung ở đâu
- `src/cau-hinh.json`: tên thương hiệu, địa chỉ web, email, link Threads/Instagram/TikTok
- `src/noi-dung/cong-thuc/*.json`: mỗi file là một công thức
- `src/noi-dung/kien-thuc/*.md`: bài kiến thức, viết bằng Markdown
- `src/noi-dung/trang/*.md`: trang Giới thiệu, Cẩm nang quán bar
- `src/styles/global.css`: giao diện (màu sắc, chữ)
- `public/`: file đăng nguyên trạng (biểu tượng, ảnh)

Muốn thêm công thức, chép một file trong `src/noi-dung/cong-thuc/`, đổi tên file (tên file chính là đường dẫn, ví dụ `daiquiri.json` thành `/cong-thuc/daiquiri/`) rồi sửa nội dung. Astro sẽ báo lỗi rõ ràng nếu thiếu trường nào.

Tiêu đề và mô tả trang có ngưỡng độ dài của dự án, để Google ít cắt đoạn hiện trên kết quả tìm kiếm. Google đo theo độ rộng hiển thị và có thể tự viết lại đoạn trích, nên ngưỡng chỉ giảm nguy cơ bị cắt chứ không bảo đảm.
- `tieu_de_seo`: từ 10 đến 60 ký tự, tính cả đuôi " | Saigon Shake & Stir" (22 ký tự), nên phần trước đuôi chỉ còn khoảng 38 ký tự. Đặt từ khóa chính lên đầu, ví dụ "Cách pha Negroni chuẩn tỉ lệ 1:1:1 | Saigon Shake & Stir".
- `mo_ta`: từ 50 đến 160 ký tự. Mỗi trang cần một tiêu đề và một mô tả riêng, không trùng trang nào khác.
- Trong file Markdown, viết hai trường này trên một dòng, trong ngoặc kép: `mo_ta: "…"`.
- CI báo lỗi khi vượt ngưỡng, kể cả với tiêu đề do trang tự dựng (trang rượu nền, công cụ). Ngưỡng khai báo một lần ở `src/gioi-han-seo.json`, dùng chung cho trang web và bước kiểm tra.

Bốn trường bắt buộc dùng danh sách cố định (khai báo trong `src/content.config.ts`): `"ly"`, `"nhom"`, `"da"` dưới đây và `"kieu"` (cách pha, xem phần bài Thuật ngữ pha chế).
- `"ly"`: kiểu ly, một trong `highball`, `rocks`, `coupe`, `vang`, `martini`, `flute`, `coc_nong` (ly chịu nhiệt cho đồ uống nóng). Trang công thức dẫn sang đúng mục trong bài Các loại ly cocktail.
- `"nhom"`: nhóm cocktail, một trong `sour` (rượu, vị chua, vị ngọt), `highball` (rượu và nhiều nước pha), `khuay` (gần như toàn rượu), `trang_mieng` (có kem, dừa hoặc cà phê). Mocktail xếp theo khung của nó (hiện cả ba đều là `sour`). Trang công thức ghi tên nhóm ở đầu mục Biến tấu và dẫn sang bài 4 nhóm cocktail cơ bản, nơi công thức tự hiện trong danh sách của nhóm.
- `"da"`: đá khi phục vụ, một trong `vien` (ly uống có đá viên), `vien_lon` (một viên đá lớn), `vun` (đá bào hoặc đá đập vụn), `khong_da` (trong ly uống không có đá: lắc hoặc khuấy rồi lọc ra, hoặc rót thẳng nguyên liệu đã ướp lạnh như Mimosa), `xay` (xay cùng đá; bắt buộc với món có `"kieu": "xay"` và chỉ dùng cho món đó). Ghi theo đá trong ly uống, không phải đá để lắc. Nếu chính công thức cho chọn cách phục vụ khác (dòng nguyên liệu "đá viên hoặc đá bào", bước "hoặc vào ly coupe không đá", mẹo hay hỏi đáp), ghi loại đó vào `"da_thay"` (danh sách, không bắt buộc). Không tính biến tấu trong mục Biến tấu, vì đó là món khác. Trang công thức có dòng "Đá" dẫn sang đúng mục trong bài [Đá trong cocktail](/kien-thuc/da-trong-cocktail/); bài đó tự liệt kê công thức theo từng loại đá, và build báo lỗi nếu loại đá đang dùng chưa có mục trong `cac_loai_da` của bài.

Mỗi công thức ghi chai rượu cần có, dùng cho công cụ [Pha được gì với chai rượu đang có](/cong-cu/tu-ruou/):
- `"chai"` (bắt buộc, danh sách): mã các chai phải có để pha, theo `src/chai-ruou.json` (ví dụ `["gin", "campari", "vermouth_do"]` cho Negroni). Mocktail ghi `[]`.
- `"chai_tuy_chon"` (không bắt buộc): chai mà mọi chỗ nhắc tới trong nguyên liệu đều là phần không bắt buộc: ghi "không bắt buộc", "tùy chọn", "tùy thích" hoặc "nếu không có …", như rượu mùi vải trong Lychee Martini. Dấu hiệu nằm ngoài ngoặc, hoặc đứng một mình trong ngoặc như "(tùy chọn)", thì áp cho cả dòng; nằm trong ngoặc cùng chữ khác thì chỉ áp cho chai trong ngoặc đó.
- `"chai_thay"` (không bắt buộc): cách thay mà phần Mẹo hoặc Hỏi đáp của chính công thức cho phép, dạng `{"rum_den": ["rum_vang"]}` (dùng rum vàng thay rum đen) hoặc `{"ruou_mui_ca_phe": ["khong_can_chai"]}` (có cách pha không cần chai đó, như thay bằng syrup). Chỉ ghi cho chai trong `"chai"`; chai thay thế phải được nhắc tới trong Mẹo hoặc Hỏi đáp. Công cụ xếp món thiếu đúng một chai mà có cách thay vào mục "Pha được với cách thay". Không ghi biến tấu trong mục Biến tấu.
- `src/chai-ruou.json` có: `chai` (`ma`, `ten`, `nhom`, `khop`), `nhom`, `ruou_nen`, `tu_co_con`, `khong_tinh`, `dong_khong_con`. `khop` là các cụm từ tìm trong tên nguyên liệu (không dấu, không hoa thường, khớp nguyên cụm nên "gin" không khớp "ginger"). Cụm nằm trọn trong cụm dài hơn của chai khác thì chỉ tính chai của cụm dài: "orange bitters" chỉ tính bitters cam, "apricot brandy" chỉ tính rượu mùi mơ. `tu_co_con` là các từ chỉ đồ uống có cồn (so có dấu, nên "vang" không khớp "vàng"): mỗi lần xuất hiện trong nguyên liệu phải nằm trong một cụm `khop`, trừ cụm trong `khong_tinh` ("bia gừng", "cherry ngâm rượu") và dòng có cụm trong `dong_khong_con` ("không cồn"). Món `khong_con` phải có `ruou_nen` là "Không cồn" và ngược lại. Thêm loại rượu nền mới thì thêm vào mục `ruou_nen`; thêm chai mới thì thêm vào `chai`.

Mỗi công thức ghi kiểu trang trí của ly, dùng cho dòng "Trang trí" trên trang công thức và bài [Trang trí cocktail](/kien-thuc/trang-tri-cocktail/):
- `"trang_tri"` (bắt buộc, danh sách): mã kiểu trang trí theo `src/trang-tri.json` (ví dụ `["vien_ly", "lat_cam_chanh"]` cho Margarita). Ly không trang trí ghi `[]` và trang hiện "Không cần". Mỗi mã phải có trong nguyên liệu hoặc các bước pha; dòng nguyên liệu khớp kiểu nào (như "1 miếng vỏ cam") thì phải ghi kiểu đó, và dòng có chữ "trang trí" phải khớp ít nhất một kiểu.
- `src/trang-tri.json` có: `kieu` (`ma`, `ten` là tên ngắn hiện trên trang công thức, `khop` là cụm từ tìm trong nguyên liệu và các bước, so có dấu; `ca_dong: true` nghĩa là dòng khớp kiểu này chỉ tính kiểu này, như "1 lát chanh, để chà viền ly" chỉ là viền ly), `bo_qua` (cụm không tính là đồ trang trí, như "rượu mùi vỏ cam") và `dong_trang_tri`. Thêm kiểu mới thì thêm cả mục trong `cac_trang_tri` của bài Trang trí cocktail; build báo lỗi nếu kiểu đang dùng chưa có mục hoặc mục không có công thức nào.

Bài `ruou-mui-va-nguyen-lieu-cocktail.md` giải thích nguyên liệu lạ (rượu mùi, vermouth, bitters...). Mỗi mục trong `cac_nguyen_lieu` có 5 trường:
- `ma`: mã mục, chỉ chữ thường không dấu, số và gạch ngang. Mã phải khác nhau và nên giữ cố định, vì link `#nl-<ma>` từ trang công thức trỏ vào đây.
- `ten`: tiêu đề mục. `ten_ngan`: tên ngắn hiện trong dòng "Chưa rõ nguyên liệu?" ở trang công thức.
- `khop`: các từ khóa (ít nhất 3 ký tự) tìm trong tên nguyên liệu của công thức, không phân biệt dấu, hoa thường. Từ khóa khớp cả một phần chữ, nên tránh từ quá chung.
- `mo_ta`: đoạn giải thích.

Công thức có nguyên liệu khớp sẽ tự hiện trong mục đó, và trang công thức có dòng "Chưa rõ nguyên liệu?" dẫn sang. Thêm công thức dùng nguyên liệu lạ mới thì thêm một mục hoặc thêm từ khóa; mục nào không khớp công thức nào thì build báo lỗi.

Bài `thuat-ngu-pha-che-cocktail.md` giải thích thuật ngữ pha chế. Trường `cac_thuat_ngu` chia theo nhóm (`nhom` là tiêu đề nhóm, `cac_tu` là các từ). Mỗi từ có:
- `ma`: mã từ, chỉ chữ thường không dấu, số và gạch ngang. Mã phải khác nhau và nên giữ cố định, vì link `#tu-<ma>` trỏ vào đây.
- `tu`: tên từ hiện trên trang. `dinh_nghia`: đoạn giải thích.
- `kieu` (không bắt buộc): một trong các cách pha của trường `"kieu"` trong công thức (`lac`, `khuay`, `dam`, `rot`, `xay`). Từ có `kieu` tự liệt kê mọi công thức pha theo cách đó, và dòng "Cách pha" trên trang công thức dẫn sang từ này. Mỗi cách pha phải có đúng một từ, thiếu thì build báo lỗi.
- `vi_du` (không bắt buộc): danh sách tên file công thức (không có `.json`) để minh họa, ví dụ `[whiskey-sour]`. Tên sai thì build báo lỗi.

Trong nội dung, `**chữ**` là chữ đậm và `[chữ](/duong-dan/)` là liên kết.

Một số trường không bắt buộc trong file công thức:
- `"khong_con": true`: đồ uống không cồn (mocktail). Đặt `"ruou_nen": "Không cồn"` để hiện đúng ở bộ lọc.
- `"so_voi_iba"`: một đoạn ngắn so sánh công thức trên website với công thức chính thức của IBA (Hiệp hội Bartender Quốc tế), ghi rõ chỗ nào giữ nguyên, chỗ nào điều chỉnh. Ly không có trong danh sách IBA thì ghi rõ như vậy.
- `"nguon"`: danh sách nguồn tham khảo, dạng `[{"ten": "IBA: Mojito", "url": "https://iba-world.com/iba-cocktail/mojito/"}]`. Sách không có link thì chỉ ghi `ten`.

- `"kiem_chung"`: ghi lại việc kiểm chứng đã làm. Trang công thức tự hiện **Mức kiểm chứng** (xem `/cach-kiem-chung/`):
  - Đối chiếu nguồn: tự có ✓ khi `"nguon"` có ít nhất một nguồn.
  - Pha thử: chỉ thêm sau khi bạn đã tự pha đúng định lượng trên trang, ví dụ
    `"kiem_chung": {"pha_thu": {"ngay": "2026-12-05", "ghi_chu": "Giảm syrup còn 15 ml cho đỡ ngọt."}}`
    (`ghi_chu` không bắt buộc; nếu đã chỉnh định lượng thì sửa luôn nguyên liệu và `ngay_cap_nhat`).
  - Bartender duyệt: chỉ thêm khi một bartender đang làm nghề đã xem lại **và đồng ý ghi tên công khai**:
    `"duyet": {"ten": "Tên người duyệt", "vai_tro": "Bartender quán X", "ngay": "2026-12-10"}` (thêm `"url"` nếu họ muốn dẫn link).
  - Không điền trước, không điền thay. Thẻ công thức sẽ hiện nhãn "✓ Đã pha thử" hoặc "✓ Bartender đã duyệt".

Trang công thức tự có nút đổi số ly (định lượng nhân theo số ly), nút sao chép danh sách nguyên liệu và nút "In hoặc lưu PDF". Trang danh sách công thức có ô tìm theo nguyên liệu và nút lọc theo rượu nền, cách pha.

Bản in dùng `@media print` ở cuối `src/styles/global.css`. Phần có class `khong-in` chỉ hiện trên màn hình. Phần có class `chi-in` chỉ hiện trên bản in. Muốn bỏ một mục mới khỏi bản in thì thêm class `khong-in` cho mục đó.

Trang [Cocktail không cần bình lắc](/cong-thuc/khong-can-binh-lac/) tự liệt kê mọi công thức có `"kieu"` là `rot`, `khuay` hoặc `dam` (xem `src/lib/khong-binh-lac.ts`). Thêm một công thức rót thẳng, khuấy hay dầm thì trang tự cập nhật. Các dòng Chày dầm, Ly khuấy và Dụng cụ lọc đá trong bảng dụng cụ chỉ hiện khi có công thức cần: hàng Chày dầm gồm mọi món `dam` cộng món kiểu khác có bước nhắc "chày dầm"; hàng Ly khuấy lấy món có bước nhắc "ly khuấy"; hàng Dụng cụ lọc đá lấy món có bước nhắc "lọc". Vì vậy hãy viết bước pha cho đúng tên dụng cụ. Cột "Thay bằng" trong bảng dụng cụ của trang này phải khớp với bảng trong bài Dụng cụ pha chế cơ bản.

## Trang chủ
Trang chủ (`src/pages/index.astro`) là một "sân khấu" ly: chọn ly nào thì cả trang đổi màu theo ly đó, cuộn xuống thì màu chảy thành giọt lên phần thực đơn. Sân khấu có đủ mọi công thức: sáu ly nổi bật đứng đầu, sau đó là các công thức còn lại. Lúc khách chưa chọn gì, sân khấu tự đổi sang ly kế tiếp sau vài giây; khách bấm, kéo hay dùng phím là dừng tự đổi.

- `src/trang-chu.json`: toàn bộ chữ riêng của trang chủ, danh sách sáu ly nổi bật (`"slug"` trùng tên file công thức), chữ nền lớn, câu khẩu hiệu, ba nhãn và bộ màu viết tay của từng ly. `"tu_doi_giay"` trong `"san_khau"` là số giây trước khi tự đổi ly (ghi `0` để tắt). Tên ly, mô tả, nguyên liệu, thời gian và độ khó lấy thẳng từ file công thức, nên sửa công thức là trang chủ đổi theo.
- `src/lib/san-khau.ts`: dựng dữ liệu từng ly cho sân khấu. Ly ngoài sáu ly nổi bật tự lấy chữ từ file công thức: tên (cũng là chữ nền lớn), nhóm cocktail và kiểu ly, mô tả, ba nguyên liệu chính.
- `/du-lieu/san-khau.json` (sinh ra lúc build, từ `src/pages/du-lieu/san-khau.json.ts`): dữ liệu mọi ly. Trang chủ chỉ nhúng sẵn sáu ly đầu; trình duyệt chỉ tải file này khi khách chạm vào hàng chọn ly, hoặc khi sân khấu tự đổi gần hết sáu ly đầu.
- Màu từng ly: `src/lib/mau-ly.js` đọc màu nước trong ảnh công thức (bỏ tường, quầy và đèn phía sau), `src/lib/bang-mau.js` dựng bộ màu (nền, chữ nền, chữ, nút) và tự chỉnh độ sáng để chữ đủ tương phản (chữ ít nhất 7:1, nút ít nhất 4.5:1). Ly nào màu tự lấy chưa đúng thì ghi màu nước đúng vào `src/mau-ly.json`, ví dụ `"cuba-libre": "#4a2618"`. Sáu ly nổi bật dùng bộ màu viết tay trong `src/trang-chu.json`.
- Ảnh ly trên sân khấu, lấy theo thứ tự:
  1. Ảnh Nano Banana đặt trong `anh-goc/trang-chu/<tên file công thức>.png` (hoặc `.jpg`, `.webp`). Bước `prebuild` (`scripts/cat-nen.mjs`) tự tách nền ra `public/anh/cat/` trước mỗi lần build; thư mục này là đồ sinh ra, không lưu vào git. Cách tạo ảnh, nguyên liệu bay, vật trên thẻ kiến thức và ly rỗng cuối trang: xem `PROMPT-ANH-TRANG-CHU.md`.
  2. Ảnh tách nền tự động từ ảnh công thức: `public/anh/ly/<tên file công thức>.webp`, bản nhỏ cho thẻ trong `public/anh/ly/nho/` và bản tí hon (vài KB) cho hàng chọn ly trong `public/anh/ly/ti/` (có lưu vào git). Tạo bằng `scripts/tach-nen-ly.mjs` (cách chạy ghi ở đầu file).
  3. Ảnh công thức đặt trong khung vòm, khi ly chưa có hai loại ảnh trên.
- `src/styles/trang-chu.css` và `src/scripts/trang-chu.js`: giao diện và chuyển động, chỉ dùng cho trang chủ. Các trang khác vẫn dùng `src/styles/global.css`.
- `src/lib/nhan-luong.js`: nhân định lượng theo số ly và đổi ml sang oz cho bảng "Pha ly này".
- Trang vẫn đọc được khi tắt JavaScript (hàng ảnh chọn ly thành link thường sang trang công thức), và bỏ hết chuyển động khi máy bật "giảm chuyển động".

Đổi một ly trong sáu ly nổi bật: sửa `"slug"` trong `src/trang-chu.json` sang công thức khác (công thức đó phải có `"anh"`), rồi sửa chữ nền, khẩu hiệu, nhãn và màu cho hợp. Sai `"slug"` thì build báo lỗi ngay.

Thêm công thức mới thì sân khấu tự có thêm ly đó, với màu lấy từ ảnh. Ảnh ly tách nền thì phải tạo thêm: nhờ Claude chạy `scripts/tach-nen-ly.mjs` cho ly mới (lệnh này cần thư viện gần 800 MB nên không chạy lúc build), hoặc tạo ảnh Nano Banana theo mục E của `PROMPT-ANH-TRANG-CHU.md`. Chưa có thì ly mới hiện bằng ảnh công thức trong khung vòm.

## Phông chữ
Phông chữ nằm ngay trên website (`public/phong-chu/`, khai báo trong `src/styles/phong-chu.css`), không tải từ Google Fonts nữa: trang mở nhanh hơn vì không phải gọi thêm tên miền khác, và mỗi file chỉ chứa chữ Latin, toàn bộ chữ tiếng Việt cùng các ký tự website đang dùng (cả bộ khoảng 230 KB, trước đây trang chủ tải gần 700 KB phông).

- Phông cần ngay khi mở trang được tải trước bằng thuộc tính `phongTruoc` của `src/layouts/Goc.astro` (mặc định chữ thân bài; trang chủ và trang công thức thêm chữ tiêu đề).
- Đổi phông, thêm độ đậm, hay nội dung có ký tự lạ (ký hiệu, chữ nước ngoài) thì chạy lại `scripts/tai-phong-chu.mjs` (cần `pip install fonttools brotli`; cách chạy ghi ở đầu file). Ký tự chưa có trong phông vẫn hiện, bằng phông dự phòng của máy.

## Đăng thay đổi
Lưu thay đổi bằng git rồi đẩy lên GitHub:

    git add -A
    git commit -m "Them cong thuc Daiquiri"
    git push

Khoảng 1–2 phút sau website tự cập nhật. Xem tiến trình build ở tab **Actions** trên trang kho GitHub.

## Ảnh công thức
Mỗi công thức cần hai bản ảnh cùng tên, tỉ lệ 3:2:
- `public/anh/ten-anh.jpg`: 1200×800, dùng ở trang công thức và khi chia sẻ link.
- `public/anh/nho/ten-anh.jpg`: 600×400, dùng ở thẻ công thức cho trang tải nhanh.

Sau đó thêm `"anh": "ten-anh.jpg"` vào file công thức. Google cần ảnh thì mới hiện công thức dạng nổi bật.

Ảnh hiện tại được tạo bằng ChatGPT từ câu lệnh trong `PROMPT-ANH.md`, cùng một phong cách cho cả bộ. Trang công thức ghi rõ "Ảnh minh họa tạo bằng AI"; nếu sau này thay bằng ảnh tự chụp thì sửa dòng này trong `src/pages/cong-thuc/[slug].astro`. Ly mới nên tạo bằng câu lệnh cùng kiểu để đồng bộ, hoặc tự chụp tay và ly (không cần lộ mặt). Không dùng ảnh của người khác.

## Bài nháp mạng xã hội
Chạy `python cong-cu/tao-bai-mang-xa-hoi.py` sau khi thêm hay sửa công thức. Lệnh này tạo lại thư mục `mang-xa-hoi/`: mỗi công thức một bộ bài (kịch bản video 20 giây, carousel, caption, link có UTM) và lịch đăng 8 tuần. Thư mục này không lên website. Luật đăng bài ghi trong `mang-xa-hoi/README.md`; chỉ đăng khi chủ dự án đã duyệt.

## Dự án cùng nhóm
Chân trang và trang Giới thiệu có link sang Staygon (staygon.com), gắn UTM `utm_source=saigonshakestir`. Kế hoạch nối hai trang nằm trong thư mục Staygon, file `PHUONG-AN_he-sinh-thai-va-pheu_2026-12-02.md`.

## Thống kê truy cập (Cloudflare Web Analytics)
Miễn phí, không dùng cookie. Cách bật:
1. Đăng nhập dash.cloudflare.com, mở **Analytics & Logs → Web Analytics → Add a site**.
2. Nhập `richardhuynhai-maker.github.io`, chọn cách gắn bằng **JavaScript snippet** (không cần chuyển tên miền về Cloudflare).
3. Trong đoạn mã Cloudflare đưa ra, chép chuỗi 32 ký tự sau `"token":`, dán vào `"cloudflare_analytics"` trong `src/cau-hinh.json`, rồi đăng thay đổi.

Để trống thì website không gắn mã thống kê nào.

## Google và Bing
Website đã được xác minh và đã gửi sitemap trên Google Search Console và Bing Webmaster Tools (ngày 01/12/2026).
Bing quan trọng cho GEO vì ChatGPT tìm kiếm web dựa nhiều vào dữ liệu của Bing.

Đừng xóa hai thứ sau, nếu không sẽ mất xác minh:
- tệp `public/google3d870794fc130304.html` (Google)
- dòng `<meta name="msvalidate.01" ...>` trong `src/layouts/Goc.astro` (Bing)

Mẹo: dán link một bài vào ChatGPT và nhờ nó tóm tắt, để kiểm tra trợ lý AI đọc được trang.

## Kiểm tra tự động khi build

Mỗi lần đẩy lên GitHub, trước khi đăng web, GitHub Actions chạy hai bước kiểm tra. Có lỗi thì bản mới **không được đăng**, web vẫn giữ bản cũ; xem lỗi ở tab Actions của repo.

- `npm run kiem-tra:nguon` (trước build): soát file trong `src/noi-dung/`: trường bắt buộc, kiểu dữ liệu, ngày hợp lệ, `kiem_chung` không có ngày ở tương lai, `thu_tu` không trùng, liên kết nội bộ trỏ tới trang có thật, dấu `**` chẵn, độ dài `tieu_de_seo` và `mo_ta`, `chai`/`chai_tuy_chon` và `trang_tri` khớp nguyên liệu.
- `npm run kiem-tra:dist` (sau build): soát từng trang trong `dist/`: đúng 1 thẻ h1, có title, description và canonical, title không quá 60 ký tự, description 50–160 ký tự, không trang nào trùng title hay description, JSON-LD đọc được, ảnh có alt, link và `#mục` nội bộ không hỏng, sitemap khớp với các trang.

Thêm trường mới vào schema công thức (`src/content.config.ts`) thì thêm cả vào danh sách `batBuoc` hoặc `tuyChon` trong `scripts/kiem-tra-nguon.mjs`, nếu không bước kiểm tra sẽ báo "trường lạ".

## Nguyên tắc nội dung
Cẩm nang quán bar: chỉ thêm những quán bạn đã tự đến hoặc đã tự kiểm tra thông tin.
