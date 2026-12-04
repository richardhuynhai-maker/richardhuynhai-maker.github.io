// Công cụ "Pha được gì với chai đang có": xếp công thức theo các chai người dùng đang có.
// Dữ liệu mỗi công thức: { s: slug, t: tên, chai: mã chai bắt buộc, tuy: mã chai không bắt buộc }.
// Chỉ xét chai rượu; nước ép, siro, nước có ga và đá xem trong từng công thức.

/**
 * Đọc tham số ?co=ma1,ma2 thành danh sách mã có trong `cacMa`, theo thứ tự của `cacMa`, không trùng.
 * Trả về null khi đường dẫn không có tham số co (để dùng lựa chọn đã lưu trên máy).
 */
export function docThamSo(search, cacMa) {
  const ts = new URLSearchParams(search);
  if (!ts.has('co')) return null;
  const co = new Set(ts.get('co').split(',').map((x) => x.trim()));
  return cacMa.filter((ma) => co.has(ma));
}

/** Ghi lựa chọn vào tham số co, giữ nguyên các tham số khác; trả về chuỗi bắt đầu bằng "?" hoặc chuỗi rỗng. */
export function ghiThamSo(co, search = '') {
  const ts = new URLSearchParams(search);
  if (co.length) ts.set('co', co.join(','));
  else ts.delete('co');
  const chuoi = ts.toString().replace(/%2C/gi, ',');
  return chuoi ? `?${chuoi}` : '';
}

/**
 * Xếp công thức theo các chai đang có (`co` là Set mã chai).
 * - duoc: đủ mọi chai bắt buộc (chai không bắt buộc không tính).
 * - thieuMot: công thức cần từ 2 chai trở lên, đã có ít nhất 1 chai và chỉ thiếu đúng 1 chai;
 *   gom theo chai còn thiếu, nhóm nhiều món đứng trước, bằng nhau thì theo thứ tự trong `thuTuChai`.
 * - khongCon: công thức không cần chai nào (mocktail).
 * Thứ tự công thức trong mỗi nhóm giữ theo `ds`.
 */
export function phanLoai(ds, co, thuTuChai) {
  const duoc = [];
  const khongCon = [];
  const thieu = new Map();
  for (const ct of ds) {
    if (!ct.chai.length) {
      khongCon.push(ct);
      continue;
    }
    const conThieu = ct.chai.filter((ma) => !co.has(ma));
    if (!conThieu.length) duoc.push(ct);
    else if (conThieu.length === 1 && ct.chai.length >= 2) {
      const ma = conThieu[0];
      if (!thieu.has(ma)) thieu.set(ma, []);
      thieu.get(ma).push(ct);
    }
  }
  const viTri = (ma) => {
    const i = thuTuChai.indexOf(ma);
    return i === -1 ? Infinity : i;
  };
  const thieuMot = [...thieu]
    .map(([ma, cacCt]) => ({ ma, ds: cacCt }))
    .sort((a, b) => b.ds.length - a.ds.length || viTri(a.ma) - viTri(b.ma));
  return { duoc, thieuMot, khongCon };
}
