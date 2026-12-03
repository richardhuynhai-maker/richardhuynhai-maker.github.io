// Logic dùng chung khi dựng trang và trong trình duyệt; thử được trực tiếp bằng Node.
/** @typedef {{ t: string, luong: string, sl: number | null, dv: string }} NguyenLieu */
/** @typedef {{ s: string, t: string, n: NguyenLieu[] }} CongThuc */
/** @typedef {{ s: string, soLy: number }} LuaChon */
/** @typedef {{ s: string, t: string, luong: string }} Nguon */
/** @typedef {{ id: string, ten: string, dv: string, goc: number, tong: number, nguon: Nguon[] }} DongMua */

/**
 * Phần tên trước dấu phẩy/ngoặc đầu tiên, giữ dấu và gộp khoảng trắng.
 * Bỏ cụm "để lạnh" ở cuối (cách bảo quản, không phải nguyên liệu khác): "soda không đường để lạnh" = "soda không đường".
 * @param {string} ten
 */
export function tenGoc(ten) {
  return ten.normalize('NFC').split(/[,(]/)[0].trim().replace(/\s+/g, ' ').replace(/\s+để lạnh$/iu, '');
}

/** Khóa gộp tên, không suy đoán các tên đồng nghĩa. @param {string} ten */
export function khoa(ten) {
  return tenGoc(ten).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
}

/** Đá được chuẩn bị riêng, kể cả khi công thức có số viên/cốc. @param {string} ten */
export function laDa(ten) {
  return /^đá(?:\s|,|\(|$)/i.test(ten.trim());
}

/**
 * Đọc số đầu tiên (cả phân số); khoảng dùng đầu lớn để mua đủ.
 * Đơn vị lấy ngay sau lượng, không lấy số/đơn vị trong chú thích.
 * @param {string} luong
 * @returns {{ sl: number | null, dv: string }}
 */
export function phanTich(luong) {
  const so = '(\\d+(?:[.,]\\d+)?)(?:\\s*\\/\\s*(\\d+(?:[.,]\\d+)?))?';
  const m = new RegExp(`${so}(?:\\s*[-–—]\\s*${so})?`).exec(luong);
  if (!m) return { sl: null, dv: '' };
  const doc = (tu, mau) => Number(tu.replace(',', '.')) / (mau ? Number(mau.replace(',', '.')) : 1);
  const dau = doc(m[1], m[2]);
  const cuoi = m[3] ? doc(m[3], m[4]) : dau;
  const sl = Math.max(dau, cuoi);
  const duoi = luong.slice(m.index + m[0].length).trim().toLowerCase();
  const donVi = /^(ml|g)(?=\s|[,(]|$)/.exec(duoi);
  const dv = donVi ? donVi[1] : tenGoc(duoi) || 'cái';
  return { sl: Number.isFinite(dau) && Number.isFinite(cuoi) && Number.isFinite(sl) ? sl : null, dv };
}

/**
 * Số kiểu Việt Nam: 1.000,5 / 1,5; cũng nhận dấu chấm thập phân.
 * Không nhận số âm, số mũ, chữ hoặc ô trống; không đoán một phần chuỗi.
 * @param {string | number} giaTri
 */
export function docSo(giaTri) {
  let s = String(giaTri).replace(/\s/g, '');
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d+(,\d+)?$/.test(s)) s = s.replace(',', '.');
  else if (!/^\d+\.\d+$/.test(s)) return NaN;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

/** @param {number} n */
export const hopLeSoLy = (n) => Number.isInteger(n) && n >= 1 && n <= 200;
/** @param {number} n */
export const hopLeDu = (n) => Number.isFinite(n) && n >= 0 && n <= 100;

/** Chỉ giữ công thức thật, số ly hợp lệ; mỗi slug xuất hiện một lần. @param {CongThuc[]} ds @param {LuaChon[]} chon */
function locLuaChon(ds, chon) {
  const co = new Set(ds.map((ct) => ct.s));
  const daThem = new Set();
  return chon.filter((x) => {
    if (!co.has(x.s) || !hopLeSoLy(x.soLy) || daThem.has(x.s)) return false;
    daThem.add(x.s);
    return true;
  });
}

/**
 * Cộng trước, áp dụng mua dư sau; lượng hiển thị không ảnh hưởng phép tính.
 * @param {CongThuc[]} ds
 * @param {LuaChon[]} chon
 * @param {number} [du=10]
 * @returns {{ soLy: number, dong: DongMua[], theoCongThuc: DongMua[] }}
 */
export function congDon(ds, chon, du = 10) {
  const congThuc = new Map(ds.map((ct) => [ct.s, ct]));
  /** @type {Map<string, DongMua>} */
  const tinhDuoc = new Map();
  /** @type {Map<string, DongMua>} */
  const chuaCoSo = new Map();
  let soLy = 0;
  for (const x of locLuaChon(ds, chon)) {
    const ct = congThuc.get(x.s);
    soLy += x.soLy;
    for (const nl of ct.n) {
      if (laDa(nl.t)) continue;
      const coSo = nl.sl !== null && Number.isFinite(nl.sl) && nl.sl >= 0;
      const id = JSON.stringify([khoa(nl.t), nl.dv]);
      const nhom = coSo ? tinhDuoc : chuaCoSo;
      if (!nhom.has(id)) nhom.set(id, { id, ten: tenGoc(nl.t), dv: nl.dv, goc: 0, tong: 0, nguon: [] });
      const d = nhom.get(id);
      if (coSo) d.goc += nl.sl * x.soLy;
      // Giữ định lượng gốc để đọc lại những dòng không có số.
      if (!d.nguon.some((n) => n.s === ct.s && n.luong === nl.luong)) {
        d.nguon.push({ s: ct.s, t: ct.t, luong: nl.luong });
      }
    }
  }
  const he = (100 + (hopLeDu(du) ? du : 10)) / 100;
  const dong = [...tinhDuoc.values()];
  for (const d of dong) d.tong = Number((d.goc * he).toPrecision(15));
  const bac = (dv) => dv === 'ml' ? 0 : dv === 'g' ? 1 : 2;
  dong.sort((a, b) => bac(a.dv) - bac(b.dv)
    || (bac(a.dv) < 2 ? b.tong - a.tong : 0)
    || a.ten.localeCompare(b.ten, 'vi') || a.dv.localeCompare(b.dv, 'vi'));
  const theoCongThuc = [...chuaCoSo.values()].sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
  return { soLy, dong, theoCongThuc };
}

/**
 * Làm tròn LÊN khi hiển thị để không mua thiếu: ml tới bội số 5 (từ 100 ml) hoặc 0,5; g và đơn vị đếm tới số nguyên.
 * Chỉ coi là tròn khi lệch trong phạm vi sai số số thực (100 × 1,1 = 110,00000000000001 phải ra 110, không ra 115);
 * còn lại luôn làm tròn lên, kể cả số rất lớn.
 * @param {number} n @param {string} dv
 */
export function lamTronLuong(n, dv) {
  const buoc = dv === 'ml' ? (n >= 100 ? 5 : 0.5) : 1;
  const q = n / buoc;
  const gan = Math.round(q);
  const k = Math.abs(q - gan) <= 8 * Number.EPSILON * Math.max(1, Math.abs(q)) ? gan : Math.ceil(q);
  return Number((k * buoc).toFixed(2));
}

/** @param {number} n */
export const soDep = (n) => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });

/** Số để điền ô/query: không làm tròn, không dùng số mũ cho phần mua dư rất nhỏ. @param {number} n */
export function soNhap(n) {
  const s = String(n);
  const [chuSo, mu] = s.split('e-');
  return mu ? `0.${'0'.repeat(Number(mu) - 1)}${chuSo.replace('.', '')}` : s;
}

/** Dùng lượng chưa làm tròn để tránh thiếu chai; triệt sai số số thực tại số nguyên. @param {number} tong @param {number} coChai */
export function soChai(tong, coChai) {
  if (!Number.isFinite(tong) || tong < 0 || !Number.isFinite(coChai) || coChai <= 0) return null;
  const n = Math.ceil(Number((tong / coChai).toPrecision(15)));
  return Number.isSafeInteger(n) ? n : null;
}

/** Đọc query không tin cậy; bỏ từng lựa chọn sai, mua dư sai về mặc định 10. @param {string} timKiem @param {CongThuc[]} ds */
export function docThamSo(timKiem, ds) {
  const p = new URLSearchParams(timKiem);
  const chon = (p.get('ct') || '').split(',').flatMap((muc) => {
    const m = /^([a-z0-9-]+):(\d+)$/.exec(muc);
    return m ? [{ s: m[1], soLy: Number(m[2]) }] : [];
  });
  // Query dùng dấu chấm thập phân chuẩn; nhận cả dấu phẩy khi nhập tay.
  const tho = p.get('du') || '';
  const du = /^\d+(?:[.,]\d+)?$/.test(tho) ? Number(tho.replace(',', '.')) : NaN;
  return { chon: locLuaChon(ds, chon), du: hopLeDu(du) ? du : 10 };
}

/** Ghi query dễ đọc, giữ các tham số ngoài công cụ. Cỡ chai chỉ giữ trong phiên đang mở. @param {CongThuc[]} ds @param {LuaChon[]} chon @param {number} du @param {string} [timKiem=''] */
export function ghiThamSo(ds, chon, du, timKiem = '') {
  const p = new URLSearchParams(timKiem);
  p.delete('ct');
  p.delete('du');
  const ct = locLuaChon(ds, chon).map((x) => `${encodeURIComponent(x.s)}:${x.soLy}`).join(',');
  const phan = [];
  if (ct) phan.push(`ct=${ct}`);
  phan.push(`du=${soNhap(hopLeDu(du) ? du : 10)}`);
  if (p.toString()) phan.push(p.toString());
  return `?${phan.join('&')}`;
}
