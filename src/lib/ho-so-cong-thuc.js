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
export const NGAY_CACH_TINH = '2026-12-07';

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

/**
 * Chữ người đọc thấy của một tên nguyên liệu, cùng cách với tron trong src/lib/site.ts (trang công thức hiện tên bằng fmt):
 * bỏ dấu ** của chữ đậm và phần đường dẫn của liên kết nội bộ ("[nước ép nho](/duong-dan/)" chỉ hiện "nước ép nho").
 * Liên kết không bắt đầu bằng "/" không được đổi thành liên kết nên hiện nguyên văn và được đọc nguyên văn.
 * @param {string} s
 */
export const chuHienThi = (s) => String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '$1');

// Chuẩn hóa giống scripts/kiem-tra-nguon.mjs: NFC, chữ thường, gộp khoảng trắng; bản bỏ dấu giữ nguyên số ký tự.
const kyTu =(s) => [...String(s).normalize('NFC').toLowerCase().replace(/\s+/gu, ' ').trim()];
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

// Dấu hiệu dòng không bắt buộc: nằm ngoài ngoặc hoặc đứng một mình trong ngoặc thì áp cho cả dòng,
// nằm trong ngoặc cùng chữ khác thì chỉ áp cho phần trong ngoặc đó. Giữ cả vùng trong ngoặc khi đã có vùng cả dòng,
// để biết chai nào chỉ là cách thay trong ngoặc của một dòng không bắt buộc ("siro vải (nếu không có rượu mùi vải), không bắt buộc").
const DAU_TUY_CHON = /khong bat buoc|tuy chon|tuy thich|neu khong co/g;
/** Các cặp ngoặc của chuỗi, dạng [vị trí "(", vị trí sau ")"]; ngoặc lồng có ngoặc con đứng trước. */
const ngoacCua = (s) => {
  const ngoac = [];
  const mo = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') mo.push(i);
    else if (s[i] === ')' && mo.length) ngoac.push([mo.pop(), i + 1]);
  }
  return ngoac;
};
const nhoNhat = (ds) => [...ds].sort((a, b) => (a[1] - a[0]) - (b[1] - b[0]))[0];
/**
 * Các vùng không bắt buộc của một dòng (chuỗi đã chuẩn hóa và bỏ dấu), dạng [đầu, cuối]; vùng [0, độ dài] là cả dòng.
 * Bộ kiểm nguồn dùng chung hàm này.
 * @param {string} van
 * @returns {[number, number][]}
 */
export function vungTuyChon(van) {
  const ngoac = ngoacCua(van);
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

/** Vị trí các lần cụm `k` (viết như trong src/chai-ruou.json) xuất hiện trong dòng; cụm có dấu phải khớp đúng dấu. */
function viTriCum(coDau, van, k) {
  const kc = kyTu(k).join('');
  const kb = kyTu(k).map(boDau1).join('');
  const rieng = /[^\x00-\x7f]/.test(kc);
  return timCum(van, kb).filter((vt) => !rieng || coDau.slice(vt[0], vt[1]) === kc);
}

/** Bỏ mọi cụm trong ngoặc (kể cả ngoặc lồng), thay bằng khoảng trắng. */
const boNgoac = (s) => {
  let t = s;
  for (let truoc = ''; t !== truoc;) { truoc = t; t = t.replace(/\([^()]*\)/g, ' '); }
  return t;
};
/**
 * Ngoặc mở và đóng khớp nhau (không có ")" đứng trước "(" tương ứng, không thiếu ")"). Bộ kiểm nguồn dùng chung hàm này.
 * @param {string} s
 */
export function ngoacCanBang(s) {
  let sau = 0;
  for (const ch of String(s)) {
    if (ch === '(') sau++;
    else if (ch === ')' && --sau < 0) return false;
  }
  return sau === 0;
}

/**
 * Vùng "không cồn" của một dòng (chuỗi có dấu đã chuẩn hóa), dạng [đầu, cuối]: cụm "không cồn" đứng ngay sau tên chai, cụm không tính
 * hay từ chỉ đồ uống có cồn ("gin không cồn", "bia gừng không cồn"); có chữ "rượu" đứng ngay trước thì vùng gồm cả chữ đó
 * ("rượu gin không cồn"). Tên chai trong vùng không phải rượu. Bộ kiểm nguồn dùng chung hàm này.
 * @param {string} coDau
 * @param {[number, number][]} cacVt vị trí tên chai và cụm không tính trong dòng
 * @param {{ chai?: { loai_rieng?: { khop: string[] }[] }[], tu_co_con: string[], dong_khong_con: string[] }} dsChai
 * @returns {[number, number][]}
 */
export function vungKhongCon(coDau, cacVt, dsChai) {
  const tuCon = dsChai.tu_co_con.flatMap((t) => {
    const k = kyTu(t).join('');
    return timCum(coDau, k, true).map((vt) => ({ t: k, vt }));
  });
  // Tên loại riêng viết đủ ("sherry Amontillado không cồn") cũng là tên đứng trước "không cồn".
  const van = kyTu(coDau).map(boDau1).join('');
  const rieng = van.length !== coDau.length ? []
    : (dsChai.chai ?? []).flatMap((c) => (c.loai_rieng ?? []).flatMap((r) => r.khop.flatMap((k) => viTriCum(coDau, van, k))));
  const vung = [];
  for (const [dau, cuoi] of dsChai.dong_khong_con.flatMap((t) => timCum(coDau, kyTu(t).join(''), true))) {
    const truoc = [...cacVt, ...rieng, ...tuCon.map((x) => x.vt)].filter((vt) => vt[1] + 1 === dau && coDau[vt[1]] === ' ');
    if (!truoc.length) continue;
    const dau0 = Math.min(...truoc.map((vt) => vt[0]));
    const chuRuou = tuCon.find((x) => x.t === 'rượu' && x.vt[1] + 1 === dau0 && coDau[x.vt[1]] === ' ');
    vung.push([chuRuou ? chuRuou.vt[0] : dau0, cuoi]);
  }
  return vung;
}

// Ghi chú về cách dùng cả dòng: tráng ly rồi đổ bỏ (lượng còn bám trong ly không đo được), hoặc rót ly riêng để uống kèm.
// Ghi chú luôn nói về cả dòng, nên phải nằm ngoài ngoặc ("absinthe, để tráng ly"); dòng có chai mà ghi chú nằm trong ngoặc
// thì không đoán ghi chú nói về chai nào (dòng ghi chưa rõ, xem khopTrongDong).
const GHI_CHU = [['tráng ly', 'trang_ly'], ['để bên cạnh', 'uong_kem'], ['uống kèm', 'uong_kem'], ['ly riêng', 'uong_kem']];
// Từ phủ định hay thay thế: tên chai trong dòng có từ này có thể chỉ được nhắc chứ không dùng ("không dùng absinthe", "thay cho vodka").
// Không tính các cụm đã có nghĩa riêng: "không bắt buộc", "nếu không có", "không có thì dùng", "không cồn" thuộc vùng không cồn
// (xem vungKhongCon), và "đổ bỏ" trong dòng tráng ly (ghi chú tráng ly ngoài ngoặc: "absinthe, để tráng ly (đổ bỏ phần thừa)").
const TU_PHU_DINH = /(?<![\p{L}])(?:không|chẳng|đừng|chớ|tránh|trừ|thay|chứ|bỏ)(?![\p{L}])/gu;
const coPhuDinh = (coDau, vungKC, laTrangLy) => [...coDau.matchAll(TU_PHU_DINH)].some((m) => {
  const i = m.index;
  const truoc = coDau.slice(0, i);
  if (m[0] === 'bỏ') return !(laTrangLy && truoc.endsWith('đổ '));
  if (m[0] !== 'không') return true;
  const sau = coDau.slice(i);
  return !(sau.startsWith('không bắt buộc') || sau.startsWith('không có thì ') || (truoc.endsWith('nếu ') && sau.startsWith('không có'))
    || vungKC.some(([dau, cuoi]) => dau <= i && i < cuoi));
});
// Lượng ghi trong tên nguyên liệu ("gin, thêm 10 ml champagne", "thêm ½ oz champagne"): một dòng chỉ có một lượng, ghi ở cột lượng.
// Chỉ cho phép lượng thay cho cả dòng trong ngoặc "nếu không có" ("nước đường (45 ml nếu không có rượu mùi vải)").
const PHAN_SO = '[\\u00BC-\\u00BE\\u2150-\\u215E]';
// Từ nối giữa tên chai và ngoặc: có thì ngoặc không đứng ngay sau một tên ("rum A hoặc loại B (rum trắng)", "rum A hay loại B (…)").
const TU_NOI = /(?<![\p{L}])(?:hoặc|hay|và|cùng|với|kèm|thêm|rồi)(?![\p{L}])|[,;/+&]/u;
const LUONG_TRONG_TEN = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:(?:\d+(?:[.,/]\d+)*\s*${PHAN_SO}?|${PHAN_SO})\s*(?:ml|cl|oz|dash|giọt|thìa|muỗng|lít)|vài (?:dash|giọt))(?![\p{L}])`, 'gu');

/** Cụm loại riêng dài nhất chứa chỗ khớp x ({ r, vt }), hoặc null. */
function riengVtCua(x, coDau, van, dsChai) {
  let tot = null;
  for (const r of dsChai.chai.find((c) => c.ma === x.ma)?.loai_rieng ?? []) {
    for (const k of r.khop) {
      for (const vt of viTriCum(coDau, van, k)) if (nam(x.vt, vt) && (!tot || vt[1] - vt[0] > tot.vt[1] - tot.vt[0])) tot = { r, vt };
    }
  }
  return tot;
}

/**
 * Phần đuôi của cụm loại riêng (bỏ tên chai đứng đầu, như "Palo Cortado" của "sherry Palo Cortado") đứng riêng trong dòng, của mọi chai
 * có loại riêng, kể cả khi dòng không có tên chai ("45 ml Amontillado"). Phần đuôi nằm trong cụm loại riêng viết đủ, hay trong vùng
 * loại trừ (phần không bắt buộc), không tính; phần đuôi nằm trong một phần đuôi dài hơn chỉ lấy phần dài hơn. Phần đuôi được dò cả khi
 * viết lệch (thiếu dấu, có gạch nối: "Jamaica loai overproof", "Palo-Cortado"). tinh: phần đuôi viết đúng là một lựa chọn dùng chung tên
 * chai ("sherry Amontillado hoặc Palo Cortado"), tức đứng ngay sau "hoặc" hay dấu phẩy và sau một chỗ khớp của chai đó trong mocs nằm
 * cùng ngoặc với nó (hay cùng nằm ngoài ngoặc); phần đuôi khác là tên loại riêng viết thiếu hay viết sai (dòng ghi chưa rõ).
 * @returns {{ ma: string, r: object, vt: [number, number], tinh: boolean }[]}
 */
function duoiLoaiRieng(coDau, van, mocs, loaiTru, dsChai) {
  const kq = [];
  const ngoac = ngoacCua(coDau);
  // Phạm vi của một chỗ: đầu ngoặc trong cùng chứa nó, -1 khi nằm ngoài mọi ngoặc. Tên viết tắt chỉ mượn tên chai trong cùng phạm vi:
  // "gin (nếu không có thì dùng sherry Amontillado) hoặc Palo Cortado" không mượn được chữ sherry nằm trong ngoặc.
  const phamVi = (vt) => nhoNhat(ngoac.filter((n) => nam(vt, n)))?.[0] ?? -1;
  // Bản dò lỏng: bỏ dấu (đã có trong van) và coi gạch nối là khoảng trắng; độ dài giữ nguyên.
  const vanLong = van.replace(/[-‐‑‒–—]/g, ' ');
  for (const c of dsChai.chai.filter((z) => z.loai_rieng)) {
    const { ma } = c;
    const dauChai = c.khop.map((b) => kyTu(b).join(''));
    const vietDu = (c.loai_rieng ?? []).flatMap((r) => r.khop.flatMap((k) => viTriCum(coDau, van, k)));
    const duoi = [];
    for (const r of c.loai_rieng ?? []) {
      for (const k of r.khop) {
        const kk = kyTu(k).join('');
        for (const b of dauChai.filter((b) => kk.startsWith(`${b} `))) {
          const dk = kk.slice(b.length + 1);
          for (const vt of timCum(vanLong, [...dk].map(boDau1).join(''))) {
            if (vietDu.some((v) => nam(vt, v)) || loaiTru.some((v) => nam(vt, v))) continue;
            const tinh = coDau.slice(vt[0], vt[1]) === dk && /(?:(?<![\p{L}])hoặc|,)\s*$/u.test(coDau.slice(0, vt[0]))
              && mocs.some((x) => x.ma === ma && x.vt[1] <= vt[0] && phamVi(x.vt) === phamVi(vt));
            duoi.push({ ma, r, vt, tinh });
          }
        }
      }
    }
    const doDai = ({ vt }) => vt[1] - vt[0];
    kq.push(...duoi.filter((d) => !duoi.some((e) => nam(d.vt, e.vt) && doDai(e) > doDai(d))));
  }
  return kq;
}

/**
 * Xét các ngoặc có chai của một dòng (chai thuộc phần không bắt buộc trong ngoặc không xét). Ngoặc chỉ được hiểu theo hai cách:
 * danh sách lựa chọn khi có chữ "hoặc" đứng ngay trước một tên chai nằm trực tiếp trong ngoặc ("(orange curaçao, Cointreau hoặc triple sec)"),
 * hoặc giải nghĩa cho tên chai đứng ngay trước ngoặc (giữa tên và ngoặc không có từ nối như "hoặc", "hay", "và", dấu phẩy) khi mọi chai
 * trong ngoặc cùng một loại với chai đó ("rượu mùi cam (Cointreau)", "gin Old Tom (… London dry gin)"). Chữ "hoặc" không đứng trước
 * tên chai ("(triple sec, dùng lạnh hoặc để ở nhiệt độ phòng)") không làm ngoặc thành danh sách lựa chọn. Trong cặp giải nghĩa,
 * chỗ khớp bị bỏ (đánh dấu bo) là tên chung khi tên kia là loại riêng, còn lại là tên trong ngoặc.
 * Cách viết khác trả lý do để dòng bị coi là ghi chưa rõ.
 * @returns {'ngoac_nhieu_loai' | 'ngoac_khong_dau' | null}
 */
function xetNgoac(khop, coDau, van, ngoac, dsChai, vietTat = []) {
  const tinh = khop.filter((x) => !x.tuyTrong);
  const riengVt = (x) => riengVtCua(x, coDau, van, dsChai);
  const loaiCua = (x) => `${x.ma}|${riengVt(x)?.r.ten ?? ''}`;
  const cuoiTen = (x) => riengVt(x)?.vt[1] ?? x.vt[1];
  const trongCung = (x) => nhoNhat(ngoac.filter((n) => nam(x.vt, n)));
  for (const g of ngoac) {
    const trong = tinh.filter((x) => trongCung(x) === g);
    if (!trong.length) continue;
    // Chai đứng trước ngoặc: chỗ khớp gần nhất kết thúc trước ngoặc, không nằm trong một ngoặc đã đóng trước đó. Ngoặc đứng ngay sau
    // tên đó khi giữa hai bên chỉ có chữ mô tả ("rum vàng Jamaica (aged rum)"), không có từ nối: "rum A hay loại B (rum trắng)" không
    // phải giải nghĩa của rum A.
    const y = tinh.filter((z) => z.vt[1] <= g[0] && !ngoac.some((n) => nam(z.vt, n) && n[1] <= g[0])).sort((a, b) => b.vt[0] - a.vt[0])[0];
    const sauTen = y && cuoiTen(y) <= g[0] && !TU_NOI.test(boNgoac(coDau.slice(cuoiTen(y), g[0])));
    // Danh sách lựa chọn: "hoặc" đứng ngay trước một tên chai nằm trực tiếp trong ngoặc này (không tính "hoặc" của ngoặc con),
    // kể cả lựa chọn viết tắt hợp lệ ("(sherry Amontillado hoặc Palo Cortado)", vietTat: vị trí các lựa chọn đó).
    const dauTen = [...trong.map((x) => x.vt), ...vietTat.filter((vt) => nhoNhat(ngoac.filter((n) => nam(vt, n))) === g)].map((vt) => vt[0]);
    const luaChon = [...coDau.slice(g[0], g[1]).matchAll(/(?<![\p{L}])hoặc /gu)]
      .some((m) => dauTen.includes(g[0] + m.index + m[0].length));
    if (luaChon) {
      // Tên chung đứng ngay trước một danh sách toàn loại riêng của chính chai đó ("sherry (sherry Amontillado hoặc sherry Palo Cortado)")
      // chỉ là tên gọi chung của các lựa chọn, không phải một lựa chọn nữa.
      if (sauTen && !riengVt(y) && trong.every((x) => x.ma === y.ma && riengVt(x))) y.bo = true;
      continue;
    }
    if (new Set(trong.map(loaiCua)).size > 1) return 'ngoac_nhieu_loai';
    const x0 = trong[0];
    // Hai loại riêng khác nhau của cùng một chai ("sherry Amontillado (sherry Oloroso)") không phải giải nghĩa.
    if (!y || y.ma !== x0.ma || (riengVt(y) && riengVt(x0) && loaiCua(y) !== loaiCua(x0))) return 'ngoac_khong_dau';
    if (!sauTen) return 'ngoac_khong_dau';
    for (const x of trong) (riengVt(x) && !riengVt(y) ? y : x).bo = true;
  }
  return null;
}

/**
 * Mọi chỗ khớp chai trong một dòng (đã bỏ cụm không tính và vùng "không cồn"), kèm vị trí và cờ thuộc phần
 * không bắt buộc. caDongTuyChon: dấu hiệu không bắt buộc áp cho cả dòng (nằm ngoài ngoặc, hoặc đứng một mình trong ngoặc).
 * Mỗi chỗ khớp có tuy (thuộc phần không bắt buộc nào đó), tuyTrong (thuộc phần không bắt buộc trong ngoặc, không tính vùng cả dòng)
 * và bo (tên bị bỏ trong cặp giải nghĩa, xem xetNgoac). trangLy, uongKem: dòng có ghi chú tráng ly, uống kèm (GHI_CHU) nằm ngoài ngoặc,
 * áp cho cả dòng.
 * Luật nghiêm: không đoán ý người viết. Dòng có chai mà ngoặc mở, đóng không khớp (ngoac_lech), ghi chú nằm trong ngoặc
 * (ghi_chu_trong_ngoac), có từ phủ định hay thay thế (phu_dinh), có lượng ghi trong tên (luong_trong_ten), có ngoặc ghi chưa rõ
 * (ngoac_nhieu_loai, ngoac_khong_dau), có cả chai có cồn và chai ghi "không cồn" (lua_chon_khong_con), hoặc có tên loại riêng viết
 * thiếu tên chai mà không phải lựa chọn sau "hoặc" (ten_loai_rieng, kể cả dòng không có tên chai nào; duoi ghi các chỗ đó)
 * thì moHo ghi lý do; dòng đó không được tính và bộ kiểm nguồn báo lỗi để người viết viết lại.
 */
function khopTrongDong(tenGoc, dsChai) {
  // Đọc đúng chữ hiện trên trang: "**Palo** Cortado" là "Palo Cortado", đường dẫn của liên kết nội bộ không phải chữ.
  const ten = chuHienThi(tenGoc);
  const coDau = kyTu(ten).join('');
  const van = kyTu(ten).map(boDau1).join('');
  if (coDau.length !== van.length) return { coDau, van, khop: [], duoi: [], caDongTuyChon: false, vungTuy: [], trangLy: false, uongKem: false, moHo: null };
  const moiKhop = [];
  for (const c of dsChai.chai) for (const k of c.khop) for (const vt of viTriCum(coDau, van, k)) moiKhop.push({ ma: c.ma, vt });
  const doDai = ({ vt }) => vt[1] - vt[0];
  const khopDai = moiKhop.filter((x) => !moiKhop.some((y) => y.ma !== x.ma && nam(x.vt, y.vt) && doDai(y) > doDai(x)));
  const boQua = dsChai.khong_tinh.flatMap((t) => timCum(coDau, kyTu(t).join(''), true)).filter(([, cuoi]) => !/^ \(?có cồn/u.test(coDau.slice(cuoi)));
  const vungKC = vungKhongCon(coDau, [...khopDai.map((x) => x.vt), ...boQua], dsChai);
  const vungTuy = vungTuyChon(van);
  const caDong = ([dau, cuoi]) => dau === 0 && cuoi === van.length;
  const caDongTuyChon = vungTuy.some(caDong);
  const vungTuyTrong = vungTuy.filter((v) => !caDong(v));
  const khop = khopDai
    .filter((x) => !boQua.some((b) => nam(x.vt, b)) && !vungKC.some((v) => nam(x.vt, v)))
    .map((x) => ({ ...x, tuy: vungTuy.some((v) => nam(x.vt, v)), tuyTrong: vungTuyTrong.some((v) => nam(x.vt, v)) }));
  const ngoac = ngoacCua(coDau);
  const ghiChu = GHI_CHU.flatMap(([cum, loai]) => timCum(coDau, cum, true).map((vt) => ({ vt, loai })));
  // Lượng thay cho cả dòng chỉ được ghi trong ngoặc "nếu không có" ("(45 ml nếu không có rượu mùi vải)").
  const vungThay = vungTuyTrong.filter(([dau, cuoi]) => van.slice(dau, cuoi).includes('neu khong co'));
  const ngoaiVungThay = (m) => !vungThay.some((v) => nam([m.index, m.index + m[0].length], v));
  // Tên loại riêng viết thiếu tên chai ("sherry (Amontillado)", "45 ml Amontillado"): dòng ghi chưa rõ, kể cả khi dòng không có tên chai
  // và kể cả khi tên nằm trong phần không bắt buộc ("nước ép nho (nếu không có thì dùng Amontillado)"): dò trước khi tách phần đó ra.
  const moiDuoi = duoiLoaiRieng(coDau, van, khop, [...vungKC, ...boQua], dsChai);
  const duoi = moiDuoi.filter((d) => !d.tinh).map(({ ma, vt }) => ({ ma, vt, tuy: vungTuy.some((v) => nam(vt, v)) }));
  // Lựa chọn viết tắt hợp lệ ("Palo Cortado" trong "(sherry Amontillado hoặc Palo Cortado)"): xetNgoac coi là một tên rượu trong ngoặc.
  const vietTat = moiDuoi.filter((d) => d.tinh).map(({ vt }) => vt);
  const ngoaiNgoac = ({ vt }) => !ngoac.some((n) => nam(vt, n));
  // Có cả chai có cồn và chai trong vùng không cồn ("gin hoặc gin không cồn"): không tính được phương án 0 g, không đoán.
  const coChaiKhongCon = khopDai.some((x) => vungKC.some((v) => nam(x.vt, v)));
  const moHo = !khop.length && !duoi.length ? null
    : !ngoacCanBang(coDau) ? 'ngoac_lech'
    : ghiChu.some((g) => !ngoaiNgoac(g)) ? 'ghi_chu_trong_ngoac'
    : coPhuDinh(coDau, vungKC, ghiChu.some((g) => g.loai === 'trang_ly' && ngoaiNgoac(g))) ? 'phu_dinh'
    : [...coDau.matchAll(LUONG_TRONG_TEN)].some(ngoaiVungThay) ? 'luong_trong_ten'
    : coChaiKhongCon && khop.length ? 'lua_chon_khong_con'
    : xetNgoac(khop, coDau, van, ngoac, dsChai, vietTat) ?? (duoi.length ? 'ten_loai_rieng' : null);
  // Ghi chú áp cho cả dòng khi nằm ngoài ngoặc; dòng không có chai thì ghi chú trong ngoặc ("soda (uống kèm)") cũng áp cho cả dòng.
  const coGhiChu = (loai) => ghiChu.some((g) => g.loai === loai && (!khop.length || ngoaiNgoac(g)));
  return { coDau, van, khop, duoi, caDongTuyChon, vungTuy, trangLy: coGhiChu('trang_ly'), uongKem: coGhiChu('uong_kem'), moHo };
}

/**
 * Các chai có trong một dòng nguyên liệu, theo đúng luật khớp của bộ kiểm nguồn.
 * @param {string} ten tên nguyên liệu
 * @param {{ chai: { ma: string, khop: string[] }[], khong_tinh: string[], dong_khong_con: string[], tu_co_con: string[] }} dsChai
 * @returns {{ ma: string, tuyChon: boolean, trangLy: boolean, uongKem: boolean }[]} mỗi mã một lần (kể cả chai chỉ có tên loại riêng
 *   viết thiếu, như "Amontillado"); tuyChon khi mọi chỗ khớp đều thuộc phần không bắt buộc, trangLy, uongKem khi dòng có ghi chú
 *   tráng ly, uống kèm (áp cho cả dòng)
 */
export function chaiTrongDong(ten, dsChai) {
  const kd = khopTrongDong(ten, dsChai);
  const tuyChon = new Map();
  for (const x of [...kd.khop, ...kd.duoi]) tuyChon.set(x.ma, (tuyChon.get(x.ma) ?? true) && x.tuy);
  return [...tuyChon].map(([ma, tuy]) => ({ ma, tuyChon: tuy, trangLy: kd.trangLy, uongKem: kd.uongKem }));
}

/**
 * Các chỗ tên loại riêng viết thiếu tên chai trong một dòng ("Amontillado" của sherry), kèm cờ thuộc phần không bắt buộc.
 * Bộ kiểm nguồn dùng chung hàm này để ghi các chai đó như chai có trong dòng.
 * @returns {{ ma: string, vt: [number, number], tuy: boolean }[]}
 */
export const duoiThieuTen = (ten, dsChai) => khopTrongDong(ten, dsChai).duoi;

/**
 * Độ cồn dùng cho từng chai bắt buộc của một dòng. Chai có "loai_rieng" (Cointreau trong nhóm rượu mùi cam, rum overproof,
 * từng loại sherry) dùng độ cồn của loại riêng khi chỗ khớp nằm trong cụm của loại đó; tên chung ("triple sec") dùng độ cồn của cả chai.
 * Tên bị bỏ trong cặp giải nghĩa (xem xetNgoac) không tính; các chai trong ngoặc là danh sách lựa chọn nên đều tính.
 * Chỗ khớp nằm trong nhiều cụm loại riêng thì lấy cụm dài nhất. Lựa chọn dùng chung tên chai ("sherry Amontillado hoặc Palo Cortado")
 * được tính như viết đủ ("… hoặc sherry Palo Cortado"), xem duoiLoaiRieng.
 * @returns {{ ma: string, rieng: string | null, ten: string, doCon: [number, number] | null, coSo: string, nguon: string | null }[]}
 */
function doConTrongDong(kd, dsChai) {
  const { coDau, van, khop, vungTuy } = kd;
  const chaiTheoMa = new Map(dsChai.chai.map((c) => [c.ma, c]));
  const batBuoc = khop.filter((x) => !x.tuy);
  const riengCua = (x) => riengVtCua(x, coDau, van, dsChai)?.r ?? null;
  const kq = new Map();
  const them = (ma, rieng) => {
    const nguon = rieng ?? chaiTheoMa.get(ma);
    const khoa = `${ma}|${rieng ? rieng.ten : ''}`;
    if (!kq.has(khoa)) kq.set(khoa, { ma, rieng: rieng ? rieng.ten : null, ten: nguon.ten, doCon: doConCua(nguon), coSo: nguon.co_so_do_con, nguon: nguon.nguon_do_con });
  };
  for (const x of batBuoc) if (!x.bo) them(x.ma, riengCua(x));
  for (const d of duoiLoaiRieng(coDau, van, batBuoc, vungTuy, dsChai)) if (d.tinh) them(d.ma, d.r);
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

// Luật nghiêm cho lượng: chỉ đọc các cách ghi đơn giản dưới đây, cả chuỗi phải khớp đúng một mẫu; cách ghi khác (phép nhân, phân số
// trước "ml", ml cộng dash...) là không đọc được lượng, bộ kiểm báo lỗi để người viết viết lại.
const SO = String.raw`\d+(?:[.,]\d+)?`;
const DEN = String.raw` ?(?:[–-]|đến|tới) ?`;
// "15 ml", "22,5 ml", "15–20 ml", "15 - 20 ml", "15 ml – 30 ml", "15 đến 30 ml".
const KHOANG_ML = String.raw`(?<a>${SO})(?: ?(?:ml)?${DEN}(?<b>${SO}))? ?ml`;
const MAU_LUONG = {
  // "40 ml", "khoảng 60 ml", "15–20 ml".
  ml: new RegExp(String.raw`^(?<k>khoảng )?${KHOANG_ML}$`, 'u'),
  // Thìa, muỗng (thìa canh, thìa cà phê, thìa pha chế) kèm số ml quy đổi của cả dòng trong ngoặc: "1 thìa canh (15 ml)",
  // "1/2 thìa pha chế (khoảng 2,5 ml)".
  quyDoi: new RegExp(String.raw`^(?<n>\d+(?:\/\d+)?) (?:thìa|muỗng)(?: (?:canh|cà phê|pha chế))? \((?<k>khoảng )?${KHOANG_ML}\)$`, 'u'),
  // Dash, giọt (không quy ra ml): "2 dash", "2–3 giọt", "vài giọt", "2 dash (khoảng 2 ml)".
  it: new RegExp(String.raw`^(?:(?<n>${SO})(?:${DEN}(?<n2>${SO}))?|vài) (?:dash|giọt)(?: \((?:khoảng )?${KHOANG_ML}\))?$`, 'u'),
};
const docSo = (x) => Number(x.replace(',', '.'));
/** Số dương hữu hạn của chuỗi số ("15", "22,5", phân số "1/2"), hoặc null. */
const soDuong = (x) => {
  const [tu, mau = '1'] = x.split('/');
  const v = docSo(tu) / docSo(mau);
  return Number.isFinite(v) && v > 0 ? v : null;
};
/** Khoảng [thấp, cao] từ hai nhóm a, b của mẫu (b không có thì bằng a), hoặc null khi có số không dương, không hữu hạn hay khoảng ngược. */
const khoangCua = (a, b) => {
  const thap = a == null ? null : soDuong(a);
  const cao = b == null ? thap : soDuong(b);
  return thap && cao && thap <= cao ? [thap, cao] : null;
};
/**
 * Lượng ml của một dòng có cồn, theo luật nghiêm (MAU_LUONG): "40 ml", "khoảng 60 ml", "15–20 ml", "15 ml – 30 ml", "15 đến 30 ml",
 * "1 thìa canh (15 ml)", "1 thìa pha chế (khoảng 5 ml)" (số ml trong ngoặc là lượng của cả dòng). Dash và giọt không quy ra ml
 * (không có chuẩn chung), nên không tính. Cách ghi khác, số bằng 0 hay không hữu hạn, mẫu số 0, hay khoảng ghi ngược (số đầu lớn hơn
 * số sau), kể cả ở số thìa, số dash hay số giọt, thì coi như không đọc được lượng (bộ kiểm báo lỗi).
 * @param {string} luong
 * @returns {{ loai: 'ml', thap: number, cao: number, uocLuong: boolean } | { loai: 'it' | 'khong_ro' }}
 */
export function mlCuaDong(luong) {
  const s = kyTu(luong).join('');
  const it = s.match(MAU_LUONG.it);
  if (it) {
    const g = it.groups;
    const demDung = g.n == null || khoangCua(g.n, g.n2);
    return demDung && (g.a == null || khoangCua(g.a, g.b)) ? { loai: 'it' } : { loai: 'khong_ro' };
  }
  const m = s.match(MAU_LUONG.ml) ?? s.match(MAU_LUONG.quyDoi);
  if (!m || (m.groups.n != null && !soDuong(m.groups.n))) return { loai: 'khong_ro' };
  const k = khoangCua(m.groups.a, m.groups.b);
  if (!k) return { loai: 'khong_ro' };
  return { loai: 'ml', thap: k[0], cao: k[1], uocLuong: k[0] !== k[1] || Boolean(m.groups.k) };
}

/**
 * Lượng cồn của 1 ly theo phần bắt buộc của công thức. Mỗi dòng có chai tính ml × độ cồn tham khảo × khối lượng riêng của cồn.
 * Dòng cho chọn nhiều chai ("absinthe hoặc Pernod") hoặc chai có độ cồn dạng khoảng lấy mức thấp nhất và cao nhất.
 * Chai chỉ được nhắc trong phần không bắt buộc của dòng ("30 ml gin (thêm Campari tùy thích)") không góp vào độ cồn của dòng.
 * Không tính (ghi vào boQua kèm lý do): dòng không bắt buộc, dash hay giọt, dòng không đọc được lượng, dòng tráng ly rồi đổ bỏ,
 * dòng ghi chưa rõ theo luật nghiêm (mo_ho, kèm chiTiet là lý do; bộ kiểm báo lỗi).
 * Dòng có ghi chú uống kèm ("rót ly nhỏ để bên cạnh") vẫn tính, vì người uống vẫn uống (dong[].uongKem).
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
      ten: n.ten, luong: n.luong, ma: [...new Set(dung.map((x) => x.ma))], chaiDung: dung, uongKem: kd.uongKem,
      mlThap: l.thap, mlCao: l.cao, uocLuong: l.uocLuong, doConThap: thap, doConCao: cao,
      gamThap: (l.thap * thap) / 100 * KHOI_LUONG_RIENG_CON, gamCao: (l.cao * cao) / 100 * KHOI_LUONG_RIENG_CON,
    };
  };
  const chiNhac = [];
  for (const n of d.nguyen_lieu) {
    const kd = khopTrongDong(n.ten, dsChai);
    if (!kd.khop.length && !kd.duoi.length) continue;
    const ma = [...new Set([...kd.khop, ...kd.duoi].map((x) => x.ma))];
    if (kd.moHo) { boQua.push({ ten: n.ten, luong: n.luong, ma, lyDo: 'mo_ho', chiTiet: kd.moHo }); continue; }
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
        else if (l.loai === 'ml' && !kd.trangLy) {
          const vungTrong = kd.vungTuy.filter(([dau, cuoi]) => !(dau === 0 && cuoi === kd.van.length));
          const t = tinhDong(n, { ...kd, khop: khopDayDu, vungTuy: vungTrong }, l);
          if (Number.isFinite(t.gamCao)) { dongTuyChon.push(t); muc.tinhDayDu = true; }
          else tuyChonKhongRo.push({ ten: n.ten, luong: n.luong, ma: t.ma });
        }
      } else chiNhac.push(...ma);
      continue;
    }
    // Chai chỉ nhắc trong ngoặc không bắt buộc của một dòng có chai bắt buộc khác.
    chiNhac.push(...ma.filter((m) => kd.khop.filter((x) => x.ma === m).every((x) => x.tuy)));
    const maBat = ma.filter((m) => kd.khop.some((x) => x.ma === m && !x.tuy));
    if (l.loai !== 'ml') { boQua.push({ ten: n.ten, luong: n.luong, ma: maBat, lyDo: l.loai }); continue; }
    if (kd.trangLy) { boQua.push({ ten: n.ten, luong: n.luong, ma: maBat, lyDo: 'trang_ly' }); continue; }
    // Lượng quá lớn làm số gam không hữu hạn: coi như không đọc được lượng.
    const t = tinhDong(n, kd, l);
    if (Number.isFinite(t.gamCao)) dong.push(t);
    else boQua.push({ ten: n.ten, luong: n.luong, ma: maBat, lyDo: 'khong_ro' });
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
// Câu hỏi FAQ về độ mạnh của ly ("… có mạnh không?", "… mạnh cỡ nào?", "… có nặng không?"); câu trả lời phải mở đầu bằng mức trên thang.
// Luật nghiêm: câu có từ chỉ thao tác pha ("Có cần lắc thật mạnh không?") hay mùi vị ("Ly này có vị gừng mạnh không?") ở bất cứ chỗ nào
// trong câu thì không coi là hỏi về lượng cồn, kể cả khi câu có ý hỏi cả hai; câu hỏi độ mạnh nên viết riêng.
const KHONG_HOI_CON = 'lắc|khuấy|đập|dầm|ép|nén|bóp|rung|đánh|xay|giã|vắt|đun|lửa|mùi|vị|hương';
export const HOI_DO_MANH = new RegExp(String.raw`^(?!.*(?<![\p{L}])(?:${KHONG_HOI_CON})(?![\p{L}])).*(?<![\p{L}])(mạnh|nặng)( lắm)? (không|cỡ nào|thế nào|ra sao|tới mức nào|đến mức nào|bao nhiêu)\??$`, 'iu');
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
    const kd = khopTrongDong(n.ten, dsChai);
    // Dòng tráng ly: phần tráng được đổ bỏ, ly chính không có, nên không xếp vai trò nào ("soda (tráng ly)" không làm ly có ga).
    if (kd.trangLy) continue;
    if (laDongTuyChon(n.ten) || kd.uongKem) { khongXep.push({ ten: chinh, lyDo: laDongTuyChon(n.ten) ? 'tuy_chon' : 'uong_kem' }); continue; }
    // "soda không đường", "nước ép cà chua không đường": chữ "đường" ở đây là để nói không có đường.
    const thuongChinh = chinh.toLowerCase().replace(/(?<![\p{L}])không đường(?![\p{L}])/gu, '').replace(/\s+/g, ' ').trim();
    // Chai chỉ nhắc trong phần không bắt buộc không góp vai trò. Dòng ghi chưa rõ (moHo, bộ kiểm báo lỗi) không xếp vai trò theo chai.
    const chai = kd.moHo ? [] : [...new Set(kd.khop.filter((x) => !x.tuy).map((x) => x.ma))];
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
