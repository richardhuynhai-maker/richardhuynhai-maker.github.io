// Công cụ "Pha được gì với chai đang có": xếp công thức theo các chai người dùng đang có.
// Chỉ xét chai rượu; nước ép, siro, nước có ga và đá xem trong từng công thức.

/** Giá trị trong chai_thay: công thức có cách pha không cần chai đó (ví dụ thay rượu mùi bằng syrup). */
export const KHONG_CAN_CHAI = 'khong_can_chai';

/**
 * @typedef {{ s: string, t: string, chai: string[], tuy: string[], thay: Record<string, string[]> }} CongThucChai
 *   s: slug; t: tên; chai: mã chai bắt buộc; tuy: mã chai không bắt buộc;
 *   thay: chai bắt buộc → cách thay chính công thức cho phép (mã chai khác hoặc KHONG_CAN_CHAI).
 * @typedef {{ ct: CongThucChai, ma: string, bang: string[] }} MonThay
 *   Thiếu chai `ma`, pha được bằng các cách trong `bang` (chai đang có hoặc KHONG_CAN_CHAI).
 * @typedef {{ ma: string, ds: CongThucChai[] }} NhomThieu
 * @typedef {{ duoc: CongThucChai[], thay: MonThay[], thieuMot: NhomThieu[], khongCon: CongThucChai[] }} KetQua
 */

/**
 * Đọc tham số ?co=ma1,ma2 thành danh sách mã có trong `cacMa`, theo thứ tự của `cacMa`, không trùng.
 * Trả về null khi đường dẫn không có tham số co (để dùng lựa chọn đã lưu trên máy).
 * @param {string} search
 * @param {string[]} cacMa
 * @returns {string[] | null}
 */
export function docThamSo(search, cacMa) {
  const ts = new URLSearchParams(search);
  if (!ts.has('co')) return null;
  const co = new Set((ts.get('co') ?? '').split(',').map((x) => x.trim()));
  return cacMa.filter((ma) => co.has(ma));
}

/**
 * Ghi lựa chọn vào tham số co, giữ nguyên các tham số khác; trả về chuỗi bắt đầu bằng "?" hoặc chuỗi rỗng.
 * Tủ rỗng: giuRong = true thì vẫn ghi "co=" (người dùng đã chủ động bỏ chọn, người mở đường dẫn không bị nạp tủ cũ).
 * @param {string[]} co
 * @param {string} [search]
 * @param {boolean} [giuRong]
 * @returns {string}
 */
export function ghiThamSo(co, search = '', giuRong = false) {
  const ts = new URLSearchParams(search);
  if (co.length || giuRong) ts.set('co', co.join(','));
  else ts.delete('co');
  const chuoi = ts.toString().replace(/%2C/gi, ',');
  return chuoi ? `?${chuoi}` : '';
}

/**
 * Xếp công thức theo các chai đang có (`co` là Set mã chai).
 * - duoc: đủ mọi chai bắt buộc (chai không bắt buộc không tính).
 * - thay: thiếu đúng 1 chai bắt buộc, nhưng chính công thức cho cách thay mà bạn làm được
 *   (dùng chai khác đang có, hoặc pha không cần chai đó).
 * - thieuMot: công thức cần từ 2 chai trở lên, chỉ thiếu đúng 1 chai và không có cách thay;
 *   gom theo chai còn thiếu, nhóm nhiều món đứng trước, bằng nhau thì theo thứ tự trong `thuTuChai`.
 * - khongCon: công thức không cần chai nào (mocktail).
 * Thứ tự công thức trong mỗi nhóm giữ theo `ds`.
 * @param {CongThucChai[]} ds
 * @param {Set<string>} co
 * @param {string[]} thuTuChai
 * @returns {KetQua}
 */
export function phanLoai(ds, co, thuTuChai) {
  /** @type {CongThucChai[]} */
  const duoc = [];
  /** @type {MonThay[]} */
  const thay = [];
  /** @type {CongThucChai[]} */
  const khongCon = [];
  /** @type {Map<string, CongThucChai[]>} */
  const thieu = new Map();
  for (const ct of ds) {
    if (!ct.chai.length) {
      khongCon.push(ct);
      continue;
    }
    const conThieu = ct.chai.filter((ma) => !co.has(ma));
    if (!conThieu.length) {
      duoc.push(ct);
      continue;
    }
    if (conThieu.length !== 1) continue;
    const ma = conThieu[0];
    const bang = (ct.thay?.[ma] ?? []).filter((x) => x === KHONG_CAN_CHAI || co.has(x));
    if (bang.length) thay.push({ ct, ma, bang });
    else if (ct.chai.length >= 2) {
      if (!thieu.has(ma)) thieu.set(ma, []);
      thieu.get(ma)?.push(ct);
    }
  }
  /** @param {string} ma */
  const viTri = (ma) => {
    const i = thuTuChai.indexOf(ma);
    return i === -1 ? Infinity : i;
  };
  const thieuMot = [...thieu]
    .map(([ma, cacCt]) => ({ ma, ds: cacCt }))
    .sort((a, b) => b.ds.length - a.ds.length || viTri(a.ma) - viTri(b.ma));
  return { duoc, thay, thieuMot, khongCon };
}
