// Nhân định lượng theo số ly và đổi ml sang oz cho bảng "Pha ly này" ở trang chủ.
// Logic thuần, chạy được khi dựng trang, trong trình duyệt và khi thử bằng Node.
// Quy tắc nhân giống hệt nút đổi số ly ở trang công thức (src/pages/cong-thuc/[slug].astro):
// sửa một nơi thì sửa cả nơi kia.

/** Từ 10 trở lên làm tròn tới 0,5 (22,5 ml giữ nguyên); dưới 10 giữ một chữ số thập phân. */
const dinhDang = (v) => String(v >= 10 ? Math.round(v * 2) / 2 : Math.round(v * 10) / 10).replace('.', ',');
const ucln = (a, b) => (b ? ucln(b, a % b) : a);
/** Phân số giữ dạng phân số: 1/3 quả × 2 ly = 2/3 quả, 1/2 × 3 = 1 1/2. */
const phanSo = (tu, mau) => {
  const g = ucln(tu, mau);
  const [t, m] = [tu / g, mau / g];
  if (m === 1) return String(t);
  return t > m ? `${Math.floor(t / m)} ${t % m}/${m}` : `${t}/${m}`;
};

/**
 * Nhân mọi số trong chuỗi lượng theo số ly: "30 ml" × 2 = "60 ml", "6–8 lá" × 2 = "12–16 lá".
 * @param {string} luong @param {number} soLy
 */
export function nhanLuong(luong, soLy) {
  if (soLy === 1) return luong;
  return luong.replace(/(\d+(?:[.,]\d+)?)(?:\/(\d+))?/g, (_, a, b) => {
    const v = parseFloat(a.replace(',', '.'));
    if (b && Number.isInteger(v)) return phanSo(v * soLy, Number(b));
    return dinhDang((b ? v / parseFloat(b) : v) * soLy);
  });
}

const PHAN_OZ = { '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/6': '⅙', '5/6': '⅚', '1/8': '⅛', '3/8': '⅜', '5/8': '⅝', '7/8': '⅞' };

/** Một lượng ml thành oz theo quy ước pha chế 30 ml = 1 oz, viết bằng phân số quen dùng ở quầy bar. */
function mlThanhOz(ml) {
  // Tính theo phần 24 của oz (1,25 ml) để ra các mẫu số 2, 3, 4, 6, 8.
  const phan = Math.round((ml / 30) * 24);
  if (phan === 0 || Math.abs(phan / 24 - ml / 30) > 0.011) return String(Math.round((ml / 30) * 100) / 100).replace('.', ',');
  const nguyen = Math.floor(phan / 24);
  const du = phan % 24;
  if (!du) return String(nguyen);
  const g = ucln(du, 24);
  const kyHieu = PHAN_OZ[`${du / g}/${24 / g}`];
  if (!kyHieu) return String(Math.round((ml / 30) * 100) / 100).replace('.', ',');
  return nguyen ? `${nguyen}${kyHieu}` : kyHieu;
}

/**
 * Đổi mọi lượng "N ml" (kể cả khoảng "5–10 ml") trong chuỗi sang oz; phần còn lại giữ nguyên.
 * @param {string} luong
 */
export function doiSangOz(luong) {
  return luong.replace(/(\d+(?:[.,]\d+)?)(?:(\s?[–-]\s?)(\d+(?:[.,]\d+)?))?\s?ml(?![\p{L}])/gu, (_, a, noi, b) => {
    const so = (s) => parseFloat(s.replace(',', '.'));
    return `${mlThanhOz(so(a))}${b ? `${noi}${mlThanhOz(so(b))}` : ''} oz`;
  });
}

/**
 * Lượng hiển thị cho một dòng nguyên liệu.
 * @param {string} luong @param {number} soLy @param {'ml' | 'oz'} donVi
 */
export function luongHienThi(luong, soLy, donVi) {
  const daNhan = nhanLuong(luong, soLy);
  return donVi === 'oz' ? doiSangOz(daNhan) : daNhan;
}
