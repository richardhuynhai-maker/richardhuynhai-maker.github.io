// Hồ sơ của một công thức, tính hoàn toàn từ dữ liệu có sẵn: lượng cồn, năng lượng từ cồn và vai trò vị của từng nguyên liệu.
// Dùng chung khi dựng trang (mục Hồ sơ hương vị, Sức khỏe & dinh dưỡng) và trong scripts/kiem-tra-nguon.mjs; thử được bằng Node.
// Không có con số nào gõ tay cho từng công thức: muốn đổi kết quả thì sửa định lượng, độ cồn tham khảo của chai
// (src/chai-ruou.json) hoặc bảng vai trò vị bên dưới. Nguồn của các hằng số ghi ở trang /cach-tinh-luong-con/.

/** Khối lượng riêng của etanol ở 20 °C, g/ml (0,78945 làm tròn). */
export const KHOI_LUONG_RIENG_CON = 0.789;
/** Năng lượng của 1 g cồn, kcal (hệ số quy đổi của FAO). */
export const KCAL_MOI_GAM_CON = 7;
/** 1 đơn vị cồn = 10 g cồn nguyên chất (mức bảng hỏi AUDIT của WHO dùng). */
export const GAM_MOI_DON_VI = 10;
export const TRANG_CACH_TINH = '/cach-tinh-luong-con/';
/** Ngày cập nhật trang Cách tính (đổi khi sửa cách tính, nguồn hoặc độ cồn tham khảo). */
export const NGAY_CACH_TINH = '2026-12-06';

// Nguồn của các hằng số và quy định ở trên; trang Cách tính liệt kê đủ.
export const NGUON = {
  khoiLuongRieng: { ten: 'Wikipedia: Ethanol (data page), bảng khối lượng riêng theo nhiệt độ: 0,78945 g/cm³ ở 20 °C', url: 'https://en.wikipedia.org/wiki/Ethanol_(data_page)' },
  kcal: { ten: 'FAO Food and Nutrition Paper 77 (2003), chương 3: hệ số năng lượng của cồn 29 kJ/g (7 kcal/g)', url: 'https://www.fao.org/3/Y5022E/y5022e05.htm' },
  donVi: { ten: 'Wikipedia: Standard drink (bảng hỏi AUDIT của WHO dùng đơn vị 10 g cồn nguyên chất)', url: 'https://en.wikipedia.org/wiki/Standard_drink' },
  ruouMui: { ten: 'Quy định (EU) 2019/787, phụ lục I, mục 33: rượu mùi có ít nhất 100 g chất tạo ngọt mỗi lít (70 g với rượu mùi anh đào chưng cất từ anh đào, 80 g với rượu mùi chỉ tạo hương bằng long đởm hoặc ngải)', url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32019R0787' },
  niaaa: { ten: 'NIAAA (Viện Quốc gia về Lạm dụng rượu và Nghiện rượu, Hoa Kỳ): What Is A Standard Drink?, cập nhật 12/2025', url: 'https://www.niaaa.nih.gov/alcohols-effects-health/what-standard-drink' },
  luat: { ten: 'Luật Phòng, chống tác hại của rượu, bia 2019 (số 44/2019/QH14), Điều 5', url: 'https://hethongphapluat.com/luat-phong-chong-tac-hai-cua-ruou-bia-2019/dieu-5' },
};

/**
 * Độ cồn tham khảo của một chai dưới dạng [thấp, cao] (%). Trong src/chai-ruou.json, do_con là một số, một cặp [thấp, cao]
 * khi nguồn chỉ cho khoảng, hoặc null khi chai chỉ dùng theo dash nên không cần.
 * @param {{ do_con: number | [number, number] | null }} c
 * @returns {[number, number] | null}
 */
export const doConCua = (c) => (c.do_con == null ? null : Array.isArray(c.do_con) ? [c.do_con[0], c.do_con[1]] : [c.do_con, c.do_con]);

// Chuẩn hóa giống scripts/kiem-tra-nguon.mjs: NFC, chữ thường, gộp khoảng trắng; bản bỏ dấu giữ nguyên số ký tự.
const kyTu = (s) => [...String(s).normalize('NFC').toLowerCase().replace(/\s+/gu, ' ').trim()];
const boDau1 = (ch) => {
  const x = ch.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  return x.length === 1 ? x : ch;
};
const thoat = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Bản bỏ dấu dùng ranh giới a-z0-9 ("gin" không khớp "ginger"); bản có dấu dùng ranh giới chữ Unicode ("vang" không khớp "vàng").
function timCum(van, cum, coDau = false) {
  const re = coDau
    ? new RegExp(`(?<![\\p{L}\\p{N}])${thoat(cum)}(?![\\p{L}\\p{N}])`, 'gu')
    : new RegExp(`(?<![a-z0-9])${thoat(cum)}(?![a-z0-9])`, 'g');
  return [...van.matchAll(re)].map((m) => [m.index, m.index + m[0].length]);
}
const nam = (vt, [dau, cuoi]) => dau <= vt[0] && vt[1] <= cuoi;

// Dấu hiệu dòng không bắt buộc, giống bộ kiểm: nằm ngoài ngoặc hoặc đứng một mình trong ngoặc thì áp cho cả dòng,
// nằm trong ngoặc cùng chữ khác thì chỉ áp cho phần trong ngoặc đó. Giữ cả vùng trong ngoặc khi đã có vùng cả dòng,
// để biết chai nào chỉ là cách thay trong ngoặc của một dòng không bắt buộc ("siro vải (nếu không có rượu mùi vải), không bắt buộc").
const DAU_TUY_CHON = /khong bat buoc|tuy chon|tuy thich|neu khong co/g;
function vungTuyChon(van) {
  const ngoac = [];
  const mo = [];
  for (let i = 0; i < van.length; i++) {
    if (van[i] === '(') mo.push(i);
    else if (van[i] === ')' && mo.length) ngoac.push([mo.pop(), i + 1]);
  }
  const nhoNhat = (ds) => ds.sort((a, b) => (a[1] - a[0]) - (b[1] - b[0]))[0];
  const vung = [];
  for (const m of van.matchAll(DAU_TUY_CHON)) {
    const vt = [m.index, m.index + m[0].length];
    let g = nhoNhat(ngoac.filter((n) => nam(vt, n)));
    if (!g) { vung.push([0, van.length]); continue; }
    const conLai = (van.slice(g[0] + 1, vt[0]) + van.slice(vt[1], g[1] - 1)).replace(/[\s,.;:–-]/g, '');
    if (!conLai) {
      const cha = nhoNhat(ngoac.filter((n) => n !== g && nam(g, n)));
      if (!cha) { vung.push([0, van.length]); continue; }
      g = cha;
    }
    vung.push(g);
  }
  return vung;
}
/** Bỏ mọi cụm trong ngoặc (kể cả ngoặc lồng), thay bằng khoảng trắng. */
const boNgoac = (s) => {
  let t = s;
  for (let truoc = ''; t !== truoc;) { truoc = t; t = t.replace(/\([^()]*\)/g, ' '); }
  return t;
};

/** Vị trí các lần cụm `k` (viết như trong src/chai-ruou.json) xuất hiện trong dòng; cụm có dấu phải khớp đúng dấu. */
function viTriCum(coDau, van, k) {
  const kc = kyTu(k).join('');
  const kb = kyTu(k).map(boDau1).join('');
  const rieng = /[^\x00-\x7f]/.test(kc);
  return timCum(van, kb).filter((vt) => !rieng || coDau.slice(vt[0], vt[1]) === kc);
}

/**
 * Mọi chỗ khớp chai trong một dòng (đã bỏ cụm không tính và phần "không cồn"), kèm vị trí và cờ thuộc phần không bắt buộc.
 * caDongTuyChon: dấu hiệu không bắt buộc áp cho cả dòng (nằm ngoài ngoặc, hoặc đứng một mình trong ngoặc).
 * Mỗi chỗ khớp có tuy (thuộc phần không bắt buộc nào đó) và tuyTrong (thuộc phần không bắt buộc trong ngoặc, không tính vùng cả dòng).
 */
function khopTrongDong(ten, dsChai) {
  const coDau = kyTu(ten).join('');
  const van = kyTu(ten).map(boDau1).join('');
  if (coDau.length !== van.length) return { coDau, van, khop: [], caDongTuyChon: false, vungTuy: [] };
  const moiKhop = [];
  for (const c of dsChai.chai) for (const k of c.khop) for (const vt of viTriCum(coDau, van, k)) moiKhop.push({ ma: c.ma, vt });
  const doDai = ({ vt }) => vt[1] - vt[0];
  const khopDai = moiKhop.filter((x) => !moiKhop.some((y) => y.ma !== x.ma && nam(x.vt, y.vt) && doDai(y) > doDai(x)));
  const boQua = dsChai.khong_tinh.flatMap((t) => timCum(coDau, kyTu(t).join(''), true)).filter(([, cuoi]) => !/^ \(?có cồn/u.test(coDau.slice(cuoi)));
  const vungKhongCon = [];
  for (const t of dsChai.dong_khong_con) {
    for (const [dau, cuoi] of timCum(coDau, kyTu(t).join(''), true)) {
      const truoc = khopDai.filter((x) => x.vt[1] + 1 === dau && coDau[x.vt[1]] === ' ');
      if (truoc.length) vungKhongCon.push([Math.min(...truoc.map((x) => x.vt[0])), cuoi]);
    }
  }
  const vungTuy = vungTuyChon(van);
  const caDong = ([dau, cuoi]) => dau === 0 && cuoi === van.length;
  const caDongTuyChon = vungTuy.some(caDong);
  const khop = khopDai
    .filter((x) => !boQua.some((b) => nam(x.vt, b)) && !vungKhongCon.some((v) => nam(x.vt, v)))
    .map((x) => ({ ...x, tuy: vungTuy.some((v) => nam(x.vt, v)), tuyTrong: vungTuy.some((v) => !caDong(v) && nam(x.vt, v)) }));
  return { coDau, van, khop, caDongTuyChon, vungTuy };
}

/**
 * Các chai có trong một dòng nguyên liệu, theo đúng luật khớp của bộ kiểm nguồn.
 * @param {string} ten tên nguyên liệu
 * @param {{ chai: { ma: string, khop: string[] }[], khong_tinh: string[], dong_khong_con: string[] }} dsChai
 * @returns {{ ma: string, tuyChon: boolean }[]} mỗi mã một lần; tuyChon khi mọi chỗ khớp đều thuộc phần không bắt buộc
 */
export function chaiTrongDong(ten, dsChai) {
  const theoMa = new Map();
  for (const x of khopTrongDong(ten, dsChai).khop) theoMa.set(x.ma, theoMa.has(x.ma) ? theoMa.get(x.ma) && x.tuy : x.tuy);
  return [...theoMa].map(([ma, tuyChon]) => ({ ma, tuyChon }));
}

/**
 * Độ cồn dùng cho từng chai bắt buộc của một dòng. Chai có "loai_rieng" (Cointreau trong nhóm rượu mùi cam, rum overproof,
 * từng loại sherry) dùng độ cồn của loại riêng khi chỗ khớp nằm trong cụm của loại đó; tên chung ("triple sec") dùng độ cồn của cả chai.
 * Ngoặc chỉ giải nghĩa cho tên chai đứng ngay trước, như "Cointreau (rượu mùi cam)", không được tính thành một lựa chọn khác;
 * ngoặc có "hoặc" hay dấu phẩy là danh sách lựa chọn nên vẫn tính. Trong cặp tên chung và tên loại riêng ("rượu mùi cam (Cointreau)"),
 * tên loại riêng là tên cụ thể hơn nên được giữ, dù đứng trong ngoặc; tên chung đứng ngoài là phần được giải nghĩa. Nhiều ngoặc giải nghĩa
 * nối tiếp ("Cointreau (triple sec) (rượu mùi cam)") đều thuộc tên đứng trước chúng. Chỗ khớp nằm trong nhiều cụm loại riêng thì lấy cụm dài nhất.
 * Lựa chọn dùng chung tên chai ("sherry Amontillado hoặc Palo Cortado") được tính như viết đủ ("… hoặc sherry Palo Cortado").
 * @returns {{ ma: string, rieng: string | null, ten: string, doCon: [number, number] | null, coSo: string, nguon: string | null }[]}
 */
function doConTrongDong(kd, dsChai) {
  const { coDau, van, khop, vungTuy } = kd;
  const chaiTheoMa = new Map(dsChai.chai.map((c) => [c.ma, c]));
  const batBuoc = khop.filter((x) => !x.tuy);
  const riengCua = (x) => {
    let tot = null;
    let dai = -1;
    for (const r of chaiTheoMa.get(x.ma).loai_rieng ?? []) {
      for (const k of r.khop) for (const vt of viTriCum(coDau, van, k)) if (nam(x.vt, vt) && vt[1] - vt[0] > dai) { tot = r; dai = vt[1] - vt[0]; }
    }
    return tot;
  };
  const ngoac = [];
  const mo = [];
  for (let i = 0; i < coDau.length; i++) {
    if (coDau[i] === '(') mo.push(i);
    else if (coDau[i] === ')' && mo.length) ngoac.push([mo.pop(), i + 1]);
  }
  // Cặp giải nghĩa: x nằm trong ngoặc không phải danh sách lựa chọn, y cùng chai đứng trước ngoặc đó (giữa hai bên chỉ có khoảng trắng
  // hoặc các ngoặc giải nghĩa khác). Bỏ một trong hai.
  const bo = new Set();
  for (const x of batBuoc) {
    for (const [dau, cuoi] of ngoac) {
      if (!nam(x.vt, [dau, cuoi]) || /(?<![\p{L}])hoặc(?![\p{L}])|,/u.test(coDau.slice(dau + 1, cuoi - 1))) continue;
      const y = batBuoc.find((z) => z !== x && z.ma === x.ma && z.vt[1] <= dau && !boNgoac(coDau.slice(z.vt[1], dau)).trim());
      if (y) bo.add(riengCua(x) && !riengCua(y) ? y : x);
    }
  }
  const kq = new Map();
  const them = (ma, rieng) => {
    const nguon = rieng ?? chaiTheoMa.get(ma);
    const khoa = `${ma}|${rieng ? rieng.ten : ''}`;
    if (!kq.has(khoa)) kq.set(khoa, { ma, rieng: rieng ? rieng.ten : null, ten: nguon.ten, doCon: doConCua(nguon), coSo: nguon.co_so_do_con, nguon: nguon.nguon_do_con });
  };
  for (const x of batBuoc) if (!bo.has(x)) them(x.ma, riengCua(x));
  // Lựa chọn dùng chung tên chai: phần đuôi của cụm loại riêng (bỏ tên chai đứng đầu, như "Palo Cortado" của "sherry Palo Cortado")
  // được tính khi đứng ngay sau "hoặc" hay dấu phẩy, sau một lần nhắc chai đó ở phần bắt buộc, và không thuộc phần không bắt buộc.
  for (const ma of new Set(batBuoc.map((x) => x.ma))) {
    const c = chaiTheoMa.get(ma);
    for (const r of c.loai_rieng ?? []) {
      const duoi = r.khop.flatMap((k) => c.khop.map((b) => kyTu(b).join('')).filter((b) => kyTu(k).join('').startsWith(`${b} `))
        .map((b) => kyTu(k).join('').slice(b.length + 1)));
      const co = duoi.some((d) => viTriCum(coDau, van, d).some((vt) => /(?:(?<![\p{L}])hoặc|,)\s*$/u.test(coDau.slice(0, vt[0]))
        && batBuoc.some((x) => x.ma === ma && x.vt[1] <= vt[0]) && !vungTuy.some((v) => nam(vt, v))));
      if (co) them(ma, r);
    }
  }
  return [...kq.values()];
}

/**
 * Chuỗi lượng có số âm ("-5 ml", "khoảng −5 ml", "2 × -15 ml"). Dấu gạch đứng sau một số, có thể kèm đơn vị ("15–20 ml",
 * "15 – 20 ml", "15 ml – 30 ml"), là khoảng, không phải số âm; dấu gạch đứng ngay sau dấu nhân là dấu âm.
 */
export const coSoAm = (luong) => {
  const s = kyTu(luong).join('');
  return [...s.matchAll(/[-–−]\s*\d/gu)].some((m) => {
    const truoc = s.slice(0, m.index).trimEnd();
    return !/\p{N}(?:\s*\p{L}+)?$/u.test(truoc) || /(?:^|[^\p{L}])x$|[×*]$/u.test(truoc);
  });
};

const SO_ML = String.raw`\d+(?:[.,]\d+)?`;
const KHOANG_ML = String.raw`(${SO_ML})(?:\s*(?:ml\s*)?(?:[–-]|đến|tới)\s*(${SO_ML}))?\s*ml(?![\p{L}])`;
const LUONG_ML = new RegExp(String.raw`(?<![\d.,/])${KHOANG_ML}`, 'gu');
// Lượng ghi dạng nhân: "2 × 15 ml", "2 x 15 ml", "2–3 × 15 ml" (số lần đứng trước) hoặc "15 ml × 2", "20 ml x 1,5" (số lần đứng sau).
const LAN = String.raw`(${SO_ML})(?:\s*[–-]\s*(${SO_ML}))?`;
const NHAN_TRUOC = new RegExp(String.raw`(?<![\d.,/])${LAN}\s*[×x*]\s*${KHOANG_ML}`, 'gu');
const NHAN_SAU = new RegExp(String.raw`(?<![\d.,/])${KHOANG_ML}\s*[×x*]\s*${LAN}(?![\p{L}\d]|[.,]\d)`, 'gu');
const docSo = (x) => Number(x.replace(',', '.'));
/** Đổi lượng dạng nhân thành lượng thường: "2 × 15–20 ml" thành "30–40 ml", "2–3 × 15 ml" thành "30–45 ml". */
const boNhan = (s) => {
  const ra = (l1, l2, a, b) => {
    const thap = docSo(l1) * docSo(a);
    const cao = docSo(l2 ?? l1) * docSo(b ?? a);
    return thap === cao ? `${thap} ml` : `${thap}–${cao} ml`;
  };
  return s.replace(NHAN_TRUOC, (_, l1, l2, a, b) => ra(l1, l2, a, b)).replace(NHAN_SAU, (_, a, b, l1, l2) => ra(l1, l2, a, b));
};
/**
 * Lượng ml của một dòng có cồn. "40 ml", "Khoảng 60 ml", "15–20 ml", "15 ml – 30 ml", "15 đến 30 ml", "2 × 15 ml",
 * "1 thìa pha chế (khoảng 5 ml)". Xét mọi số ml trong chuỗi: có nhiều số thì lấy từ số nhỏ nhất đến số lớn nhất.
 * Dash và giọt không quy ra ml (không có chuẩn chung), nên không tính. Số âm hay bằng 0, hoặc dấu nhân không đọc được,
 * thì coi như không đọc được lượng (bộ kiểm báo lỗi).
 * @param {string} luong
 * @returns {{ loai: 'ml', thap: number, cao: number, uocLuong: boolean } | { loai: 'it' | 'khong_ro' }}
 */
export function mlCuaDong(luong) {
  const goc = kyTu(luong).join('');
  if (/(?<![\p{L}])(dash|giọt)(?![\p{L}])/u.test(goc)) return { loai: 'it' };
  if (coSoAm(goc)) return { loai: 'khong_ro' };
  const s = boNhan(goc);
  if (/×|(?:\d|(?<![\p{L}])ml)\s*[x*]\s*\d/u.test(s)) return { loai: 'khong_ro' };
  const so = [...s.matchAll(LUONG_ML)].flatMap((m) => [m[1], m[2]].filter(Boolean).map(docSo));
  if (!so.length || so.some((x) => !(x > 0))) return { loai: 'khong_ro' };
  const thap = Math.min(...so);
  const cao = Math.max(...so);
  return { loai: 'ml', thap, cao, uocLuong: thap !== cao || /(?<![\p{L}])khoảng(?![\p{L}])/u.test(s) };
}

/** Dòng chỉ dùng để tráng ly rồi đổ bỏ phần thừa: lượng còn bám lại trong ly không đo được. */
const laTrangLy = (ten) => timCum(kyTu(ten).join(''), 'tráng ly', true).length > 0;
/**
 * Phần rót ly riêng để uống kèm ("rót ly nhỏ để bên cạnh"): người uống vẫn uống nên vẫn tính cồn, nhưng không xếp vào vị của ly chính.
 * Chỉ xét phần ngoài ngoặc: chú thích trong ngoặc về một chai khác ("siro đường (champagne uống kèm ở ly riêng)") không làm dòng thành phần uống kèm.
 */
export const laUongKem = (ten) => {
  const s = boNgoac(kyTu(ten).join(''));
  return ['để bên cạnh', 'uống kèm', 'ly riêng'].some((k) => timCum(s, k, true).length > 0);
};

/**
 * Lượng cồn của 1 ly theo phần bắt buộc của công thức. Mỗi dòng có chai tính ml × độ cồn tham khảo × khối lượng riêng của cồn.
 * Dòng cho chọn nhiều chai ("absinthe hoặc Pernod") hoặc chai có độ cồn dạng khoảng lấy mức thấp nhất và cao nhất.
 * Chai chỉ được nhắc trong phần không bắt buộc của dòng ("30 ml gin (thêm Campari tùy thích)") không góp vào độ cồn của dòng.
 * Không tính (ghi vào boQua kèm lý do): dòng không bắt buộc, dash hay giọt, dòng không ghi ml, dòng tráng ly rồi đổ bỏ.
 * Dòng không bắt buộc có ghi ml được tính riêng (dongTuyChon) để trang ghi thêm lượng cồn khi pha cả các dòng đó (gamThapDayDu, gamCaoDayDu);
 * dòng không bắt buộc có rượu mà lượng không đọc được (không ghi ml, 0 ml...) ghi vào tuyChonKhongRo để bộ kiểm báo lỗi như dòng bắt buộc.
 * Dòng có ml mà chai không có độ cồn tham khảo thì báo lỗi, để bộ kiểm nguồn chặn ngay.
 * @param {{ nguyen_lieu: { luong: string, ten: string }[] }} d
 * @param {{ chai: { ma: string, ten: string, do_con: number | [number, number] | null }[] } & Parameters<typeof chaiTrongDong>[1]} dsChai
 */
export function luongCon(d, dsChai) {
  const chaiTheoMa = new Map(dsChai.chai.map((c) => [c.ma, c]));
  const dong = [];
  const dongTuyChon = [];
  const tuyChonKhongRo = [];
  const boQua = [];
  const tinhDong = (n, kd, l) => {
    const dung = doConTrongDong(kd, dsChai);
    const thieu = dung.filter((x) => !x.doCon).map((x) => x.ma);
    if (thieu.length) throw new Error(`Chưa có độ cồn tham khảo cho ${thieu.join(', ')} (dòng "${n.luong} ${n.ten}")`);
    const thap = Math.min(...dung.map((x) => x.doCon[0]));
    const cao = Math.max(...dung.map((x) => x.doCon[1]));
    return {
      ten: n.ten, luong: n.luong, ma: [...new Set(dung.map((x) => x.ma))], chaiDung: dung, uongKem: laUongKem(n.ten),
      mlThap: l.thap, mlCao: l.cao, uocLuong: l.uocLuong, doConThap: thap, doConCao: cao,
      gamThap: (l.thap * thap) / 100 * KHOI_LUONG_RIENG_CON, gamCao: (l.cao * cao) / 100 * KHOI_LUONG_RIENG_CON,
    };
  };
  const chiNhac = [];
  for (const n of d.nguyen_lieu) {
    const kd = khopTrongDong(n.ten, dsChai);
    if (!kd.khop.length) continue;
    const ma = [...new Set(kd.khop.map((x) => x.ma))];
    const l = mlCuaDong(n.luong);
    if (kd.khop.every((x) => x.tuy)) {
      if (kd.caDongTuyChon) {
        const muc = { ten: n.ten, luong: n.luong, ma, lyDo: 'tuy_chon', tinhDayDu: false };
        boQua.push(muc);
        // Khi pha cả phần không bắt buộc chỉ tính chai của chính dòng, không tính chai chỉ là cách thay trong ngoặc
        // ("15 ml siro vải (nếu không có rượu mùi vải), không bắt buộc" không có rượu mùi vải).
        const khopDayDu = kd.khop.filter((x) => !x.tuyTrong).map((x) => ({ ...x, tuy: false }));
        if (!khopDayDu.length) continue;
        // Lượng không đọc được thì báo trước, kể cả dòng tráng ly, như dòng bắt buộc.
        if (l.loai === 'khong_ro') tuyChonKhongRo.push({ ten: n.ten, luong: n.luong, ma: [...new Set(khopDayDu.map((x) => x.ma))] });
        else if (l.loai === 'ml' && !laTrangLy(n.ten)) {
          const vungTrong = kd.vungTuy.filter(([dau, cuoi]) => !(dau === 0 && cuoi === kd.van.length));
          dongTuyChon.push(tinhDong(n, { ...kd, khop: khopDayDu, vungTuy: vungTrong }, l));
          muc.tinhDayDu = true;
        }
      } else chiNhac.push(...ma);
      continue;
    }
    // Chai chỉ nhắc trong ngoặc không bắt buộc của một dòng có chai bắt buộc khác.
    chiNhac.push(...ma.filter((m) => kd.khop.filter((x) => x.ma === m).every((x) => x.tuy)));
    const maBat = ma.filter((m) => kd.khop.some((x) => x.ma === m && !x.tuy));
    if (l.loai !== 'ml') { boQua.push({ ten: n.ten, luong: n.luong, ma: maBat, lyDo: l.loai }); continue; }
    if (laTrangLy(n.ten)) { boQua.push({ ten: n.ten, luong: n.luong, ma: maBat, lyDo: 'trang_ly' }); continue; }
    dong.push(tinhDong(n, kd, l));
  }
  // Chai chỉ được nhắc trong phần không bắt buộc ("45 ml nếu không có rượu mùi vải"): ghi tên chai, trừ khi chai đã có ở dòng khác.
  const daCo = new Set([...dong, ...boQua].flatMap((x) => x.ma));
  for (const m of new Set(chiNhac)) if (!daCo.has(m)) boQua.push({ ten: chaiTheoMa.get(m).ten, luong: '', ma: [m], lyDo: 'tuy_chon' });
  const tong = (ds, k) => ds.reduce((t, x) => t + x[k], 0);
  const gamThap = tong(dong, 'gamThap');
  const gamCao = tong(dong, 'gamCao');
  return {
    dong, boQua, dongTuyChon, tuyChonKhongRo, gamThap, gamCao,
    gamThapDayDu: gamThap + tong(dongTuyChon, 'gamThap'), gamCaoDayDu: gamCao + tong(dongTuyChon, 'gamCao'),
    uocLuong: dong.some((x) => x.uocLuong || x.doConThap !== x.doConCao),
  };
}

// Thang lượng cồn của Saigon Shake & Stir, chia theo số đơn vị cồn trong 1 ly (không phải cảm nhận vị).
// "Không cồn" chỉ dành cho ly không có cồn; ly có cồn dù rất ít vẫn từ mức "Nhẹ" trở lên.
export const THANG_CON = [
  { tu: 0, ten: 'Không cồn' },
  { tu: 0, ten: 'Nhẹ' },
  { tu: 0.75, ten: 'Vừa' },
  { tu: 1.5, ten: 'Mạnh' },
  { tu: 2.25, ten: 'Rất mạnh' },
];
/** Mức trên thang theo số đơn vị cồn (lấy giữa khoảng thấp–cao): 0 khi không có cồn, còn lại ít nhất là mức 1 ("Nhẹ"). */
export function mucCon(donVi) {
  if (!(donVi > 0)) return 0;
  let i = 1;
  THANG_CON.forEach((m, j) => { if (j > 1 && donVi >= m.tu) i = j; });
  return i;
}

// Vai trò vị của nguyên liệu: chỉ ghi vai trò vốn có của loại nguyên liệu đó (siro thì ngọt, nước cốt chanh thì chua,
// bitters thì đắng...), không chấm độ cân bằng của ly. So trên phần tên chính (trước dấu phẩy hoặc ngoặc), có dấu, chữ thường:
// khop là cụm nằm trọn trong tên, dau là tên bắt đầu bằng cụm đó, dung là tên đúng bằng cụm đó; tru là tên có cụm này thì bỏ qua vai trò
// ("nước hoa cam" là hương hoa, không phải nước cam).
// Rượu mùi tính là ngọt vì theo định nghĩa của EU, rượu mùi phải có ít nhất 100 g đường mỗi lít (trừ vài loại riêng).
// Không tính: dòng để trang trí (trừ muối, đường làm viền ly vì người uống nếm trực tiếp), dòng vỏ trái cây (chỉ lấy tinh dầu thơm), đá.
export const VAI_TRO_VI = [
  { ma: 'ngot', ten: 'Ngọt', khop: ['syrup', 'siro', 'đường', 'mật ong', 'sữa đặc', 'kem dừa ngọt', 'nước mía'], nhomChai: ['ruou_mui'], chai: ['vermouth_do', 'vang_port'] },
  { ma: 'chua', ten: 'Chua', khop: ['nước cốt chanh', 'nước cốt tắc', 'cốt chanh dây', 'ruột chanh dây', 'chanh dây xay nhuyễn', 'nước bưởi', 'nước me chua', 'chanh muối'], dung: ['chanh', 'chanh xanh', 'chanh vàng'] },
  { ma: 'dang', ten: 'Đắng', dau: ['nước tonic', 'cà phê', 'espresso'], chai: ['campari', 'aperol', 'fernet', 'amaro_nonino', 'cynar', 'bitters', 'bitters_cam', 'peychaud'] },
  { ma: 'man', ten: 'Mặn', khop: ['muối', 'xí muội'] },
  { ma: 'cay', ten: 'Cay', khop: ['gừng', 'ginger ale', 'ớt', 'tiêu đen'] },
  { ma: 'beo', ten: 'Béo, mịn', khop: ['kem tươi', 'kem dừa', 'nước cốt dừa', 'sữa đặc', 'lòng đỏ trứng', 'lòng trắng trứng'] },
  { ma: 'thao_moc', ten: 'Thảo mộc, gia vị, trà', khop: ['bạc hà', 'húng quế', 'sả', 'đinh hương', 'quế', 'trà đen'] },
  { ma: 'trai_cay', ten: 'Trái cây', khop: ['nước cam', 'nước dứa', 'nước ép', 'nước dưa hấu', 'nước bưởi', 'nước dừa', 'nước đào', 'đào', 'xoài', 'dứa', 'mít', 'thanh long', 'dưa hấu', 'vải', 'mâm xôi', 'mãng cầu xiêm', 'cam', 'siro lựu', 'chanh dây'], tru: ['nước hoa cam'] },
  { ma: 'co_ga', ten: 'Có ga', khop: ['soda', 'nước tonic', 'bia gừng', 'ginger ale', 'cola'], chai: ['vang_no', 'bia_lager'] },
];

/** Phần tên chính của dòng: trước dấu phẩy hoặc ngoặc đầu tiên. */
const tenChinh = (ten) => String(ten).normalize('NFC').split(/[,(]/)[0].trim().replace(/\s+/g, ' ');
const coTu = (van, tu) => timCum(van, tu, true).length > 0;
const laTrangTri = (ten) => {
  const s = ten.normalize('NFC').toLowerCase();
  return coTu(s, 'trang trí') && !coTu(s, 'viền');
};
const laDa = (ten) => /^đá(?:\s|,|\(|$)/iu.test(ten.normalize('NFC').trim());
const laVo = (chinh) => /^vỏ(?![\p{L}])/u.test(chinh.toLowerCase());

/** Dòng có dấu hiệu không bắt buộc áp cho cả dòng ("…, không bắt buộc", "(tùy chọn)"), có hay không có rượu. */
const laDongTuyChon = (ten) => {
  const van = kyTu(ten).map(boDau1).join('');
  return vungTuyChon(van).some(([dau, cuoi]) => dau === 0 && cuoi === van.length);
};

/**
 * Nguyên liệu theo vai trò vị của ly chính. Mỗi vai trò kèm tên chính của các dòng góp vào vai trò đó, theo thứ tự trong công thức.
 * Không xếp vai trò cho dòng không bắt buộc và phần rót ly riêng uống kèm (ghi vào khongXep để trang nói rõ);
 * chai chỉ được nhắc trong phần không bắt buộc của một dòng (phương án thay) cũng không góp vai trò.
 * @param {{ nguyen_lieu: { luong: string, ten: string }[] }} d
 * @param {{ chai: { ma: string, nhom: string }[] } & Parameters<typeof chaiTrongDong>[1]} dsChai
 * @returns {{ ma: string, ten: string, nguyenLieu: string[] }[] & { khongXep: { ten: string, lyDo: 'tuy_chon' | 'uong_kem' }[] }}
 *   chỉ vai trò có ít nhất một nguyên liệu
 */
export function vaiTroVi(d, dsChai) {
  const nhomCua = new Map(dsChai.chai.map((c) => [c.ma, c.nhom]));
  const kq = VAI_TRO_VI.map((v) => ({ ma: v.ma, ten: v.ten, nguyenLieu: [] }));
  const khongXep = [];
  for (const n of d.nguyen_lieu) {
    const chinh = tenChinh(n.ten);
    if (laDa(n.ten) || laTrangTri(n.ten) || laVo(chinh)) continue;
    if (laDongTuyChon(n.ten) || laUongKem(n.ten)) { khongXep.push({ ten: chinh, lyDo: laDongTuyChon(n.ten) ? 'tuy_chon' : 'uong_kem' }); continue; }
    // "soda không đường", "nước ép cà chua không đường": chữ "đường" ở đây là để nói không có đường.
    const thuongChinh = chinh.toLowerCase().replace(/(?<![\p{L}])không đường(?![\p{L}])/gu, '').replace(/\s+/g, ' ').trim();
    const chai = chaiTrongDong(n.ten, dsChai).filter((x) => !x.tuyChon).map((x) => x.ma);
    VAI_TRO_VI.forEach((v, i) => {
      if ((v.tru ?? []).some((k) => coTu(thuongChinh, k))) return;
      const quaChai = chai.some((ma) => (v.chai ?? []).includes(ma) || (v.nhomChai ?? []).includes(nhomCua.get(ma)));
      const quaChu = (v.khop ?? []).some((k) => coTu(thuongChinh, k))
        || (v.dau ?? []).some((k) => thuongChinh === k || (thuongChinh.startsWith(k) && coTu(thuongChinh, k)))
        || (v.dung ?? []).includes(thuongChinh);
      if ((quaChai || quaChu) && !kq[i].nguyenLieu.includes(chinh)) kq[i].nguyenLieu.push(chinh);
    });
  }
  return Object.assign(kq.filter((v) => v.nguyenLieu.length), { khongXep });
}

/** Số kiểu Việt Nam, làm tròn tới `so` chữ số thập phân. */
export const soVn = (n, so = 0) => n.toLocaleString('vi-VN', { maximumFractionDigits: so, minimumFractionDigits: 0 });
/** "18" hoặc "16–19" khi khoảng thấp–cao lệch nhau sau khi làm tròn. */
export function khoangVn(thap, cao, so = 0) {
  const a = soVn(thap, so);
  const b = soVn(cao, so);
  return a === b ? a : `${a}–${b}`;
}
