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
export const NGAY_CACH_TINH = '2026-12-05';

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
// nằm trong ngoặc cùng chữ khác thì chỉ áp cho phần trong ngoặc đó.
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
    if (!g) return [[0, van.length]];
    const conLai = (van.slice(g[0] + 1, vt[0]) + van.slice(vt[1], g[1] - 1)).replace(/[\s,.;:–-]/g, '');
    if (!conLai) {
      const cha = nhoNhat(ngoac.filter((n) => n !== g && nam(g, n)));
      if (!cha) return [[0, van.length]];
      g = cha;
    }
    vung.push(g);
  }
  return vung;
}

/**
 * Các chai có trong một dòng nguyên liệu, theo đúng luật khớp của bộ kiểm nguồn.
 * @param {string} ten tên nguyên liệu
 * @param {{ chai: { ma: string, khop: string[] }[], khong_tinh: string[], dong_khong_con: string[] }} dsChai
 * @returns {{ ma: string, tuyChon: boolean }[]} mỗi mã một lần; tuyChon khi mọi chỗ khớp đều thuộc phần không bắt buộc
 */
export function chaiTrongDong(ten, dsChai) {
  const coDau = kyTu(ten).join('');
  const van = kyTu(ten).map(boDau1).join('');
  if (coDau.length !== van.length) return [];
  const moiKhop = [];
  for (const c of dsChai.chai) {
    for (const k of c.khop) {
      const kc = kyTu(k).join('');
      const kb = kyTu(k).map(boDau1).join('');
      const rieng = /[^\x00-\x7f]/.test(kc);
      for (const vt of timCum(van, kb)) if (!rieng || coDau.slice(vt[0], vt[1]) === kc) moiKhop.push({ ma: c.ma, vt });
    }
  }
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
  const theoMa = new Map();
  for (const x of khopDai) {
    if (boQua.some((b) => nam(x.vt, b)) || vungKhongCon.some((v) => nam(x.vt, v))) continue;
    const tuy = vungTuy.some((v) => nam(x.vt, v));
    theoMa.set(x.ma, theoMa.has(x.ma) ? theoMa.get(x.ma) && tuy : tuy);
  }
  return [...theoMa].map(([ma, tuyChon]) => ({ ma, tuyChon }));
}

/**
 * Lượng ml của một dòng có cồn. "40 ml", "Khoảng 60 ml", "15–20 ml", "1 thìa pha chế (khoảng 5 ml)".
 * Dash và giọt không quy ra ml (không có chuẩn chung), nên không tính.
 * @param {string} luong
 * @returns {{ loai: 'ml', thap: number, cao: number, uocLuong: boolean } | { loai: 'it' | 'khong_ro' }}
 */
export function mlCuaDong(luong) {
  const s = kyTu(luong).join('');
  if (/(?<![\p{L}])(dash|giọt)(?![\p{L}])/u.test(s)) return { loai: 'it' };
  const m = /(?<![\d.,/])(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*(\d+(?:[.,]\d+)?))?\s*ml(?![\p{L}])/u.exec(s);
  if (!m) return { loai: 'khong_ro' };
  const a = Number(m[1].replace(',', '.'));
  const b = m[2] ? Number(m[2].replace(',', '.')) : a;
  if (!(a > 0) || !(b > 0)) return { loai: 'khong_ro' };
  return { loai: 'ml', thap: Math.min(a, b), cao: Math.max(a, b), uocLuong: a !== b || /(?<![\p{L}])khoảng(?![\p{L}])/u.test(s) };
}

/** Dòng chỉ dùng để tráng ly rồi đổ bỏ phần thừa: lượng còn bám lại trong ly không đo được. */
const laTrangLy = (ten) => timCum(kyTu(ten).join(''), 'tráng ly', true).length > 0;

/**
 * Lượng cồn của 1 ly. Mỗi dòng có chai tính ml × độ cồn tham khảo × khối lượng riêng của cồn.
 * Dòng ghi hai chai thay nhau ("absinthe hoặc Pernod") hoặc chai có độ cồn dạng khoảng lấy mức thấp nhất và cao nhất.
 * Không tính (ghi vào boQua kèm lý do): dòng không bắt buộc, dash hay giọt, dòng không ghi ml, dòng tráng ly rồi đổ bỏ.
 * Dòng có ml mà chai không có độ cồn tham khảo thì báo lỗi, để bộ kiểm nguồn chặn ngay.
 * @param {{ nguyen_lieu: { luong: string, ten: string }[] }} d
 * @param {{ chai: { ma: string, ten: string, do_con: number | [number, number] | null }[] } & Parameters<typeof chaiTrongDong>[1]} dsChai
 */
export function luongCon(d, dsChai) {
  const doCon = new Map(dsChai.chai.map((c) => [c.ma, doConCua(c)]));
  const dong = [];
  const boQua = [];
  for (const n of d.nguyen_lieu) {
    const chai = chaiTrongDong(n.ten, dsChai);
    if (!chai.length) continue;
    const ma = chai.map((x) => x.ma);
    if (chai.every((x) => x.tuyChon)) { boQua.push({ ten: n.ten, luong: n.luong, ma, lyDo: 'tuy_chon' }); continue; }
    const l = mlCuaDong(n.luong);
    if (l.loai !== 'ml') { boQua.push({ ten: n.ten, luong: n.luong, ma, lyDo: l.loai }); continue; }
    if (laTrangLy(n.ten)) { boQua.push({ ten: n.ten, luong: n.luong, ma, lyDo: 'trang_ly' }); continue; }
    const dc = ma.map((x) => doCon.get(x));
    const thieu = ma.filter((x, i) => !dc[i]);
    if (thieu.length) throw new Error(`Chưa có độ cồn tham khảo cho ${thieu.join(', ')} (dòng "${n.luong} ${n.ten}")`);
    const thap = Math.min(...dc.map((x) => x[0]));
    const cao = Math.max(...dc.map((x) => x[1]));
    dong.push({
      ten: n.ten, luong: n.luong, ma, mlThap: l.thap, mlCao: l.cao, uocLuong: l.uocLuong, doConThap: thap, doConCao: cao,
      gamThap: (l.thap * thap) / 100 * KHOI_LUONG_RIENG_CON, gamCao: (l.cao * cao) / 100 * KHOI_LUONG_RIENG_CON,
    });
  }
  const gamThap = dong.reduce((t, x) => t + x.gamThap, 0);
  const gamCao = dong.reduce((t, x) => t + x.gamCao, 0);
  return { dong, boQua, gamThap, gamCao, uocLuong: dong.some((x) => x.uocLuong || x.doConThap !== x.doConCao) };
}

// Thang lượng cồn của Saigon Shake & Stir, chia theo số đơn vị cồn trong 1 ly (không phải cảm nhận vị).
export const THANG_CON = [
  { tu: 0, ten: 'Không cồn' },
  { tu: 0.01, ten: 'Nhẹ' },
  { tu: 0.75, ten: 'Vừa' },
  { tu: 1.5, ten: 'Mạnh' },
  { tu: 2.25, ten: 'Rất mạnh' },
];
/** Mức trên thang theo số đơn vị cồn (lấy giữa khoảng thấp–cao). */
export function mucCon(donVi) {
  let i = 0;
  THANG_CON.forEach((m, j) => { if (donVi >= m.tu) i = j; });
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

/**
 * Nguyên liệu theo vai trò vị. Mỗi vai trò kèm tên chính của các dòng góp vào vai trò đó, theo thứ tự trong công thức.
 * @param {{ nguyen_lieu: { luong: string, ten: string }[] }} d
 * @param {{ chai: { ma: string, nhom: string }[] } & Parameters<typeof chaiTrongDong>[1]} dsChai
 * @returns {{ ma: string, ten: string, nguyenLieu: string[] }[]} chỉ vai trò có ít nhất một nguyên liệu
 */
export function vaiTroVi(d, dsChai) {
  const nhomCua = new Map(dsChai.chai.map((c) => [c.ma, c.nhom]));
  const kq = VAI_TRO_VI.map((v) => ({ ma: v.ma, ten: v.ten, nguyenLieu: [] }));
  for (const n of d.nguyen_lieu) {
    const chinh = tenChinh(n.ten);
    if (laDa(n.ten) || laTrangTri(n.ten) || laVo(chinh)) continue;
    // "soda không đường", "nước ép cà chua không đường": chữ "đường" ở đây là để nói không có đường.
    const thuongChinh = chinh.toLowerCase().replace(/(?<![\p{L}])không đường(?![\p{L}])/gu, '').replace(/\s+/g, ' ').trim();
    const chai = chaiTrongDong(n.ten, dsChai).map((x) => x.ma);
    VAI_TRO_VI.forEach((v, i) => {
      if ((v.tru ?? []).some((k) => coTu(thuongChinh, k))) return;
      const quaChai = chai.some((ma) => (v.chai ?? []).includes(ma) || (v.nhomChai ?? []).includes(nhomCua.get(ma)));
      const quaChu = (v.khop ?? []).some((k) => coTu(thuongChinh, k))
        || (v.dau ?? []).some((k) => thuongChinh === k || (thuongChinh.startsWith(k) && coTu(thuongChinh, k)))
        || (v.dung ?? []).includes(thuongChinh);
      if ((quaChai || quaChu) && !kq[i].nguyenLieu.includes(chinh)) kq[i].nguyenLieu.push(chinh);
    });
  }
  return kq.filter((v) => v.nguyenLieu.length);
}

/** Số kiểu Việt Nam, làm tròn tới `so` chữ số thập phân. */
export const soVn = (n, so = 0) => n.toLocaleString('vi-VN', { maximumFractionDigits: so, minimumFractionDigits: 0 });
/** "18" hoặc "16–19" khi khoảng thấp–cao lệch nhau sau khi làm tròn. */
export function khoangVn(thap, cao, so = 0) {
  const a = soVn(thap, so);
  const b = soVn(cao, so);
  return a === b ? a : `${a}–${b}`;
}
