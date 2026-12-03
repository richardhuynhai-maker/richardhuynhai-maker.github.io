// Logic thuần dùng chung lúc dựng trang, trong trình duyệt và khi thử bằng Node.
/** @typedef {'quy-uoc' | 'chinh-xac'} CheDo */
/** @typedef {'ml' | 'cl' | 'l' | 'oz-us' | 'oz-uk' | 'tsp' | 'tbsp' | 'cup'} DonVi */
/** @typedef {{ goc: string, ketQua: string, daDoi: boolean }} DongCongThuc */

export const OZ_MY_ML = 29.5735295625;
export const OZ_ANH_ML = 28.4130625;

/** Hệ số ml giữ nguyên định nghĩa; chỉ làm tròn khi hiển thị. */
export const DON_VI = Object.freeze([
  { ma: 'ml', ten: 'ml', quyUoc: 1, chinhXac: 1 },
  { ma: 'cl', ten: 'cl', quyUoc: 10, chinhXac: 10 },
  { ma: 'l', ten: 'l (lít)', quyUoc: 1000, chinhXac: 1000 },
  { ma: 'oz-us', ten: 'oz Mỹ', quyUoc: 30, chinhXac: OZ_MY_ML },
  { ma: 'oz-uk', ten: 'oz Anh', quyUoc: OZ_ANH_ML, chinhXac: OZ_ANH_ML },
  { ma: 'tsp', ten: 'Thìa cà phê (tsp)', quyUoc: 5, chinhXac: OZ_MY_ML / 6 },
  { ma: 'tbsp', ten: 'Thìa canh (tbsp)', quyUoc: 15, chinhXac: OZ_MY_ML / 2 },
  { ma: 'cup', ten: 'Cup Mỹ', quyUoc: 240, chinhXac: OZ_MY_ML * 8 },
].map((dv) => Object.freeze(dv)));

const PHAN_SO = Object.freeze({ '½': 1 / 2, '¼': 1 / 4, '¾': 3 / 4 });

/**
 * Đọc toàn bộ lượng không âm: 1,5 / 1.5 / 3/4 / 1 1/2 / ½ / 1½.
 * Mặc định 1.000 và 1.000,5 dùng dấu chấm nhóm nghìn, nhóm đầu không bắt đầu bằng 0.
 * Với công thức, tắt nhóm nghìn để dấu chấm/phẩy chỉ là dấu thập phân.
 * Không ghép các số rời nhau, không nhận số mũ, mẫu số 0 hoặc chuỗi sai.
 * @param {string} giaTri
 * @param {{ nhomNghin?: boolean }} [tuyChon]
 * @returns {number} NaN nếu không hợp lệ hoặc vượt phạm vi số hữu hạn.
 */
export function docSo(giaTri, { nhomNghin = true } = {}) {
  const s = String(giaTri).trim();
  let n;
  const kyTu = /^(\d*)[ \t]*([½¼¾])$/.exec(s);
  const phanSo = /^(?:(\d+)[ \t]+)?(\d+)[ \t]*\/[ \t]*(\d+)$/.exec(s);
  if (kyTu) {
    n = Number(kyTu[1] || 0) + PHAN_SO[kyTu[2]];
  } else if (phanSo) {
    const nguyen = Number(phanSo[1] || 0);
    const tu = Number(phanSo[2]);
    const mau = Number(phanSo[3]);
    if (![nguyen, tu, mau].every(Number.isFinite) || mau === 0) return NaN;
    n = nguyen + tu / mau;
  } else if (nhomNghin && /^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)) {
    n = Number(s.replace(/\./g, '').replace(',', '.'));
  } else if (/^\d+(?:[.,]\d+)?$/.test(s)) {
    n = Number(s.replace(',', '.'));
  } else return NaN;
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

/** @param {string} donVi @param {CheDo} [cheDo='quy-uoc'] */
export function heSoMl(donVi, cheDo = 'quy-uoc') {
  const dv = DON_VI.find((x) => x.ma === donVi);
  if (!dv || !['quy-uoc', 'chinh-xac'].includes(cheDo)) return NaN;
  return cheDo === 'quy-uoc' ? dv.quyUoc : dv.chinhXac;
}

/**
 * Đổi lượng chưa làm tròn; không lấy kết quả hiển thị làm đầu vào phép tính.
 * Nhân tỷ lệ hệ số để tránh tràn số trung gian khi hai đơn vị triệt tiêu nhau.
 * @param {number} luong @param {string} tu @param {string} [sang='ml']
 * @param {CheDo} [cheDo='quy-uoc']
 * @returns {number} NaN nếu đầu vào, đơn vị, chế độ hoặc kết quả không hợp lệ.
 */
export function doiLuong(luong, tu, sang = 'ml', cheDo = 'quy-uoc') {
  if (!Number.isFinite(luong) || luong < 0) return NaN;
  const n = luong * (heSoMl(tu, cheDo) / heSoMl(sang, cheDo));
  return Number.isFinite(n) ? n : NaN;
}

/**
 * Dấu phẩy thập phân, không số mũ/nhóm nghìn/0 thừa: ml tối đa 1 chữ số,
 * các đơn vị khác tối đa 2. Triệt nhiễu số thực (vd. 0,1 + 0,2) ở bước hiển thị.
 * @param {number} n @param {string} [donVi='ml']
 */
export function soDep(n, donVi = 'ml') {
  if (!Number.isFinite(n) || n < 0) return '—';
  // Số gần Number.MAX_VALUE có thể tràn khi chuẩn hóa chữ số có nghĩa.
  const sach = Number(n.toPrecision(15));
  return (Number.isFinite(sach) ? sach : n).toLocaleString('vi-VN', {
    notation: 'standard', useGrouping: false, maximumFractionDigits: donVi === 'ml' ? 1 : 2,
  });
}

const MAU_SO = String.raw`(?:\d+[ \t]+\d+[ \t]*\/[ \t]*\d+|\d*[ \t]*[½¼¾]|\d+[ \t]*\/[ \t]*\d+|\d+(?:[.,]\d+)?)`;
const MAU_DONG = new RegExp(
  `^([ \\t]*)(${MAU_SO})(?:[ \\t]*([-–—])[ \\t]*(${MAU_SO}))?[ \\t]*(fl(?:\\.[ \\t]*|[ \\t]+)oz\\.?|ounces?|oz\\.?|teaspoons?|tsp\\.?|tablespoons?|tbsp\\.?|cups?|cl|ml)(?=$|[\\s,;:()])([^\\r\\n]*)$`, 'i',
);

/**
 * Chỉ đổi lượng + đơn vị ở đầu dòng; oz/fl oz/ounce(s) được hiểu là oz Mỹ.
 * Giữ nguyên phần chữ, thụt đầu dòng và hai đầu khoảng; không đoán dash/bar spoon.
 * Dòng sai hoặc tràn số được giữ nguyên, không chuyển một phần chuỗi.
 * @param {string} dong @param {CheDo} [cheDo='quy-uoc']
 * @returns {DongCongThuc}
 */
export function doiDong(dong, cheDo = 'quy-uoc') {
  const giuNguyen = { goc: dong, ketQua: dong, daDoi: false };
  const m = MAU_DONG.exec(dong);
  if (!m) return giuNguyen;
  const dv = m[5].toLowerCase();
  const ma = /^(?:oz|ounce|fl)/.test(dv) ? 'oz-us'
    : /^(?:tsp|teaspoon)/.test(dv) ? 'tsp'
      : /^(?:tbsp|tablespoon)/.test(dv) ? 'tbsp'
        : /^cup/.test(dv) ? 'cup' : dv;
  const dau = doiLuong(docSo(m[2], { nhomNghin: false }), ma, 'ml', cheDo);
  const cuoi = m[4] === undefined ? dau : doiLuong(docSo(m[4], { nhomNghin: false }), ma, 'ml', cheDo);
  if (!Number.isFinite(dau) || !Number.isFinite(cuoi)) return giuNguyen;
  const luong = m[4] === undefined ? soDep(dau) : `${soDep(dau)}${m[3]}${soDep(cuoi)}`;
  return { goc: dong, ketQua: `${m[1]}${luong} ml${m[6]}`, daDoi: true };
}

/** Giữ thứ tự và dòng trống; chuẩn hóa dấu xuống dòng khi sao chép. @param {string} vanBan @param {CheDo} [cheDo='quy-uoc'] */
export function doiCongThuc(vanBan, cheDo = 'quy-uoc') {
  return vanBan.split(/\r\n|\r|\n/).map((dong) => doiDong(dong, cheDo));
}

/** Bảng tra tính từ cùng hệ số và hàm đổi lượng với công cụ tương tác. */
export function bangTraNhanh() {
  return ['1/4', '1/2', '3/4', '1', '1 1/4', '1 1/2', '2', '3'].map((oz) => ({
    oz,
    quyUoc: doiLuong(docSo(oz), 'oz-us', 'ml', 'quy-uoc'),
    chinhXac: doiLuong(docSo(oz), 'oz-us', 'ml', 'chinh-xac'),
  }));
}
