// Kiểm tra nội dung trước build; giữ các luật của kiem_tra_cong_thuc.py.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GIOI_HAN, baoKetQua, docHtml, giaiMaEntity, laLienKetNgoai, lietKeTep, saiDoDai } from './thu-vien-kiem-tra.mjs';
import { laDa, phanTich, tenGoc } from '../src/lib/danh-sach-mua.js';
import { GAM_MOI_DON_VI, HOI_DO_MANH, THANG_CON, chaiTrongDong, chuHienThi, coSoAm, duoiThieuTen, luongCon, mucCon, ngoacCanBang, vungKhongCon, vungTuyChon } from '../src/lib/ho-so-cong-thuc.js';

const goc = fileURLToPath(new URL('../', import.meta.url));
const loi = [];
const tenTep = (tep) => path.relative(goc, tep).split(path.sep).join('/');
const baoLoi = (tep, vanDe) => loi.push(`${tenTep(tep) || 'src'}: ${vanDe}`);
const doc = (tep) => readFileSync(tep, 'utf8');
const laDoiTuong = (giaTri) => giaTri !== null && typeof giaTri === 'object' && !Array.isArray(giaTri);
const dungKieu = (giaTri, kieu) => kieu === 'mảng' ? Array.isArray(giaTri)
  : kieu === 'đối tượng' ? laDoiTuong(giaTri)
    : kieu === 'số' ? typeof giaTri === 'number' && Number.isFinite(giaTri)
      : typeof giaTri === ({ chuỗi: 'string', boolean: 'boolean' })[kieu];

const batBuoc = {
  ten: 'chuỗi', ten_phu: 'chuỗi', mo_ta: 'chuỗi', tom_tat: 'chuỗi', ly: 'chuỗi', nhom: 'chuỗi', kieu: 'chuỗi', da: 'chuỗi',
  cach_pha: 'chuỗi', do_kho: 'chuỗi', thoi_gian_phut: 'số', ruou_nen: 'chuỗi',
  nguyen_lieu: 'mảng', cac_buoc: 'mảng', ngay_dang: 'chuỗi', ngay_cap_nhat: 'chuỗi', chai: 'mảng', trang_tri: 'mảng',
};
const tuyChon = {
  slug: 'chuỗi', thu_tu: 'số', tieu_de_seo: 'chuỗi', la_bien_tau: 'boolean', meo: 'mảng',
  bien_tau: 'mảng', nguon_goc: 'chuỗi', nguon_lich_su: 'mảng', cong_thuc_rieng: 'boolean', faq: 'mảng', tu_khoa: 'mảng', anh: 'chuỗi',
  khong_con: 'boolean', so_voi_iba: 'chuỗi', nguon: 'mảng', kiem_chung: 'đối tượng', da_thay: 'mảng',
  chai_tuy_chon: 'mảng', chai_thay: 'đối tượng', thoi_gian_ngam_phut: 'số', mua_do: 'mảng',
};

function kiemTraTruong(tep, duLieu, canCo, coTheCo = {}, tienTo = '') {
  if (!laDoiTuong(duLieu)) {
    baoLoi(tep, `${tienTo || 'gốc JSON'} phải là đối tượng`);
    return false;
  }
  const cacTruong = { ...canCo, ...coTheCo };
  for (const truong of Object.keys(canCo)) {
    if (!Object.hasOwn(duLieu, truong)) baoLoi(tep, `thiếu ${tienTo}${truong}`);
  }
  for (const [truong, giaTri] of Object.entries(duLieu)) {
    if (!Object.hasOwn(cacTruong, truong)) baoLoi(tep, `trường lạ ${tienTo}${truong}`);
    else if (!dungKieu(giaTri, cacTruong[truong])) {
      baoLoi(tep, `${tienTo}${truong} sai kiểu (cần ${cacTruong[truong]})`);
    }
  }
  return true;
}

function ngayHopLe(ngay) {
  // Không để Date tự chuyển 2026-02-30 sang tháng 3.
  if (typeof ngay !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(ngay) || ngay.startsWith('0000')) return false;
  const moc = new Date(`${ngay}T00:00:00.000Z`);
  return !Number.isNaN(moc.getTime()) && moc.toISOString().slice(0, 10) === ngay;
}

function urlHopLe(url, chiHttps = false) {
  if (typeof url !== 'string' || (chiHttps && !url.startsWith('https://'))) return false;
  try { new URL(url); return true; } catch { return false; }
}

function layChuoi(duLieu) {
  if (typeof duLieu === 'string') return [duLieu];
  if (Array.isArray(duLieu)) return duLieu.flatMap(layChuoi);
  if (laDoiTuong(duLieu)) return Object.values(duLieu).flatMap(layChuoi);
  return [];
}

function kiemTraNoiDung(tep, vanBan, trangHienTai, cacTrang) {
  const lienKet = [];
  // Các liên kết inline đang dùng bởi fmt() và Markdown; bỏ ảnh ![...](...).
  for (const khop of vanBan.matchAll(/(?<!!)\[[^\]\r\n]*\]\(\s*(?:<([^>]+)>|([^\s)]+))(?:\s+["'][^\r\n]*?["'])?\s*\)/g)) {
    lienKet.push(giaiMaEntity(khop[1] ?? khop[2]));
  }
  for (const the of docHtml(vanBan)) {
    if (Object.hasOwn(the.thuocTinh, 'href')) lienKet.push(the.thuocTinh.href);
  }
  for (const lien of new Set(lienKet)) {
    if (!lien.trim() || laLienKetNgoai(lien.trim())) continue;
    kiemTraLienKetNoiBo(tep, lien, trangHienTai, cacTrang);
  }
}

// Một liên kết nội bộ phải dẫn tới trang có thật (đường dẫn sau khi trình duyệt chuẩn hóa).
function kiemTraLienKetNoiBo(tep, lien, trangHienTai, cacTrang) {
  try {
    let duongDan = decodeURIComponent(new URL(lien, `https://noi-bo.invalid${trangHienTai}`).pathname);
    duongDan = duongDan.replace(/\/index\.html$/, '/');
    if (!path.posix.extname(duongDan) && !duongDan.endsWith('/')) duongDan += '/';
    if (!cacTrang.has(duongDan)) baoLoi(tep, `liên kết nội bộ hỏng: ${lien}`);
  } catch {
    baoLoi(tep, `liên kết nội bộ không hợp lệ: ${lien}`);
  }
}

// Mục "Mua đồ để pha" (bản thử): chỉ bật ở công thức ghi trong src/mua-do-thu.json, chỉ món không cồn, 2–3 món, không lặp.
// Mỗi món có căn cứ trong chính công thức, so TRỌN tên chứ không so chuỗi con:
// - nguyên liệu: can_cu bằng đúng tên chính của một dòng nguyên liệu (tenGoc: bỏ phần sau dấu phẩy hay ngoặc như "hoặc …",
//   cùng cách đọc với công cụ Danh sách mua), tên chính của món cũng bằng can_cu, lượng mỗi ly và cờ khoang khớp dòng đó;
//   dòng đá thì không nhận (Danh sách mua tách đá riêng);
// - dụng cụ: tên chính đúng bằng một tên đã duyệt trong BANG_DUNG_CU (không nhận tên dài hơn như "bình lắc hỏng"), mỗi dụng cụ
//   một lần; can_cu là cụm thao tác của dụng cụ đó (mở đầu bằng động từ, ít nhất hai chữ) và có trong một bước pha ở dạng khẳng định;
// - ly: can_cu là mã ly của công thức, tên chính là tên ly ("Highball" hoặc "Ly highball"; tên đã mở đầu bằng "Ly" thì không thêm nữa).
// Trường theo từng loại và luật khoảng trắng giống schema trong src/content.config.ts.
// Liên kết chỉ dẫn sang trang có thật trong website (chưa gắn liên kết mua hàng).
const GOC_NOI_BO = 'https://noi-bo.invalid';
// Dụng cụ được nhận trong mục: ten là các tên đã duyệt (so trọn tên chính), thao_tac là động từ của nó; khong_tinh là cụm danh từ
// chứa động từ đó nhưng không phải thao tác ("nước lọc"); tên của chính dụng cụ ("bình lắc") cũng tính là cụm danh từ.
// ma dùng để bắt lặp (chày dầm và muddler là một). Thêm dụng cụ hay tên mới thì thêm vào đây sau khi đối chiếu bài Dụng cụ pha chế.
const BANG_DUNG_CU = [
  { ma: 'chay_dam', ten: ['chày dầm', 'muddler'], thao_tac: ['dầm'], khong_tinh: [] },
  { ma: 'binh_lac', ten: ['bình lắc', 'shaker'], thao_tac: ['lắc'], khong_tinh: [] },
  { ma: 'thia_khuay', ten: ['thìa khuấy', 'thìa khuấy dài', 'thìa dài', 'bar spoon'], thao_tac: ['khuấy'], khong_tinh: ['ly khuấy', 'que khuấy'] },
  { ma: 'ray_loc', ten: ['rây lọc', 'rây lọc mịn', 'strainer'], thao_tac: ['lọc'], khong_tinh: ['nước lọc', 'giấy lọc', 'bình lọc', 'dụng cụ lọc'] },
  { ma: 'jigger', ten: ['jigger', 'cốc đong'], thao_tac: ['đong'], khong_tinh: ['ly đong'] },
  { ma: 'may_xay', ten: ['máy xay', 'máy xay sinh tố'], thao_tac: ['xay'], khong_tinh: ['đá xay', 'cà phê xay'] },
];
// Thao tác thành phủ định khi phía trước nó, trong cùng mệnh đề, có từ phủ định ("không lắc", "không bao giờ được phép lắc",
// "tránh 3–4 nhịp lắc") hoặc cụm "thay vì", "thay cho". Mệnh đề ngắt ở dấu câu và ở từ nối ("nếu không có bình thì lắc trong hũ"
// vẫn là khẳng định); dấu gạch nối khoảng số ("3–4") không ngắt mệnh đề. Cụm tả nguyên liệu như "không cồn" không tính là phủ định.
const PHU_DINH_THAO_TAC = new Set(['không', 'đừng', 'chớ', 'chưa', 'khỏi', 'chẳng', 'chả', 'tránh']);
const CUM_PHU_DINH_THAO_TAC = ['thay vì', 'thay cho'];
const TU_NOI_MENH_DE = ['thì', 'rồi', 'và', 'nhưng', 'sau đó'];
const KHONG_LA_PHU_DINH = ['không cồn', 'không đường', 'không đá', 'không ga'];
const thoatRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Cụm chữ đúng ranh giới chữ Unicode (chữ cái và dấu), dùng cho cả thao tác, cụm danh từ và từ nối.
const theoRanhGioi = (cum) => new RegExp(`(?<=[^\\p{L}\\p{M}])${thoatRegex(cum)}(?=[^\\p{L}\\p{M}])`, 'gu');
// Bước pha có cụm thao tác ở dạng khẳng định: đúng ranh giới chữ, động từ đầu không nằm trong một cụm danh từ khongTinh
// ("cho bình lắc vào tủ" không phải thao tác "lắc vào"; "xay cà phê xay thô" vẫn có thao tác "xay cà phê"), không bị phủ định.
function coThaoTacKhangDinh(buoc, cum, khongTinh, thuong) {
  const van = ` ${thuong(buoc)} `;
  const vungDanhTu = khongTinh.flatMap((k) => [...van.matchAll(theoRanhGioi(k))].map((m) => [m.index, m.index + k.length]));
  for (const khop of van.matchAll(theoRanhGioi(cum))) {
    if (vungDanhTu.some(([dau, cuoi]) => khop.index >= dau && khop.index < cuoi)) continue;
    let menhDe = van.slice(0, khop.index).split(/[.,;:!?()—\n]/u).at(-1);
    for (const tu of TU_NOI_MENH_DE) menhDe = ` ${menhDe} `.split(theoRanhGioi(tu)).at(-1);
    for (const k of KHONG_LA_PHU_DINH) menhDe = ` ${menhDe} `.replace(theoRanhGioi(k), ' ');
    const chu = menhDe.split(/[^\p{L}\p{M}]+/u).filter(Boolean);
    const ghep = ` ${chu.join(' ')} `;
    if (!chu.some((t) => PHU_DINH_THAO_TAC.has(t)) && !CUM_PHU_DINH_THAO_TAC.some((c) => ghep.includes(` ${c} `))) return true;
  }
  return false;
}
// Chuỗi không rỗng, không có khoảng trắng đầu hay cuối (cùng luật với chuGon trong src/content.config.ts).
const CHU_GON = /^\S(?:[\s\S]*\S)?$/;
const TRUONG_MUA_DO = {
  nguyen_lieu: [{ moi_ly: 'số', don_vi: 'chuỗi' }, { khoang: 'boolean' }],
  dung_cu: [{ dung_chung: 'boolean' }, {}],
  ly: [{ moi_ly: 'số', don_vi: 'chuỗi' }, {}],
};
function lienKetNoiBo(lien) {
  // Chặn cả dạng trình duyệt tự chuẩn hóa ra ngoài website như "//x", "/\x" hay có khoảng trắng.
  if (!/^\/(?![/\\])[^\s\\]*$/.test(lien)) return false;
  try { return new URL(lien, `${GOC_NOI_BO}/cong-thuc/x/`).origin === GOC_NOI_BO; } catch { return false; }
}
function kiemTraMuaDo(tep, duLieu, { cacTrang, choPhep, tenNganLy }) {
  const ds = duLieu.mua_do;
  const slug = path.basename(tep, '.json');
  if (!choPhep.has(slug)) baoLoi(tep, `mua_do chỉ bật ở công thức thử ghi trong src/mua-do-thu.json (đang có: ${[...choPhep].join(', ') || 'không'})`);
  if (duLieu.khong_con !== true) baoLoi(tep, 'mua_do chỉ dùng cho công thức không cồn (bản thử)');
  if (ds.length < 2 || ds.length > 3) baoLoi(tep, `mua_do cần 2–3 món, đang có ${ds.length}`);
  const thuong = (s) => String(s).normalize('NFC').toLocaleLowerCase('vi').trim();
  const nguyenLieu = Array.isArray(duLieu.nguyen_lieu) ? duLieu.nguyen_lieu : [];
  const cacBuoc = Array.isArray(duLieu.cac_buoc) ? duLieu.cac_buoc : [];
  const daCo = new Set();
  ds.forEach((m, i) => {
    const tienTo = `mua_do[${i}].`;
    if (!laDoiTuong(m) || !Object.hasOwn(TRUONG_MUA_DO, m.loai)) {
      baoLoi(tep, `${tienTo}loai phải là nguyen_lieu, dung_cu hoặc ly (mỗi món là một đối tượng)`);
      return;
    }
    const [rieng, tuyRieng] = TRUONG_MUA_DO[m.loai];
    const canCo = { loai: 'chuỗi', ten: 'chuỗi', dung_de: 'chuỗi', can_cu: 'chuỗi', ...rieng };
    kiemTraTruong(tep, m, canCo, { thay_bang: 'chuỗi', lien_ket: 'chuỗi', ...tuyRieng }, tienTo);
    // Thiếu trường hay sai kiểu đã báo ở trên; bỏ qua món này để dữ liệu hỏng không làm dừng cả lượt soát.
    if (!Object.entries(canCo).every(([k, kieuK]) => dungKieu(m[k], kieuK))) return;
    for (const k of ['ten', 'dung_de', 'can_cu', 'don_vi', 'thay_bang']) {
      if (typeof m[k] === 'string' && !CHU_GON.test(m[k])) baoLoi(tep, `${tienTo}${k} không được rỗng hay có khoảng trắng đầu/cuối`);
    }
    if (m.loai === 'nguyen_lieu' && !(m.moi_ly > 0)) baoLoi(tep, `${tienTo}nguyên liệu cần moi_ly là số dương`);
    if (m.loai === 'dung_cu' && m.dung_chung !== true) baoLoi(tep, `${tienTo}dụng cụ ghi dung_chung: true (một cái dùng cho cả mẻ)`);
    if (m.loai === 'ly' && (m.moi_ly !== 1 || m.don_vi !== 'cái')) baoLoi(tep, `${tienTo}ly ghi moi_ly: 1 và don_vi: "cái"`);
    if (Object.hasOwn(m, 'lien_ket')) {
      // Kiểm thẳng đường dẫn của liên kết (không bọc vào Markdown, để dấu ")" hay phần đuôi lạ không lọt).
      if (!lienKetNoiBo(m.lien_ket)) baoLoi(tep, `${tienTo}lien_ket chỉ được dẫn sang trang trong website (chưa gắn liên kết mua hàng): ${JSON.stringify(m.lien_ket)}`);
      else kiemTraLienKetNoiBo(tep, m.lien_ket, `/cong-thuc/${slug}/`, cacTrang);
    }
    const canCu = thuong(m.can_cu);
    if (!canCu) return;
    // Tên chính của món: bỏ phần ghi thêm sau dấu phẩy hay trong ngoặc, ví dụ "Chày dầm (muddler)" → "chày dầm".
    const tenChinh = thuong(tenGoc(m.ten));
    const khoaMon = [`${m.loai}|${canCu}`, `ten|${tenChinh}`];
    if (m.loai === 'ly') {
      const tenLyNgan = thuong(tenNganLy.get(duLieu.ly) ?? m.can_cu);
      // Tên ngắn đã mở đầu bằng "Ly" ("Ly vang") thì không nhận thêm "Ly Ly vang".
      const tenLyHopLe = tenLyNgan.startsWith('ly ') ? [tenLyNgan] : [tenLyNgan, `ly ${tenLyNgan}`];
      if (m.can_cu !== duLieu.ly) baoLoi(tep, `${tienTo}can_cu của món ly phải là mã ly của công thức (${duLieu.ly})`);
      else if (!tenLyHopLe.includes(tenChinh)) {
        baoLoi(tep, `${tienTo}ten "${m.ten}" phải là tên ly của công thức (${tenLyHopLe.map((t) => `"${t}"`).join(' hoặc ')}, không phân biệt hoa thường)`);
      }
    }
    if (m.loai === 'dung_cu') {
      // So trọn tên chính với tên đã duyệt: "Bình lắc hỏng" hay "Thìa khuấy và bao đựng" không phải tên dụng cụ.
      const dungCu = BANG_DUNG_CU.filter((d) => d.ten.includes(tenChinh));
      const tu = canCu.split(/\s+/);
      for (const d of dungCu) khoaMon.push(`dung_cu_ma|${d.ma}`);
      if (!dungCu.length) baoLoi(tep, `${tienTo}dụng cụ "${m.ten}" chưa có trong BANG_DUNG_CU của bộ kiểm (tên chính phải đúng bằng một tên đã duyệt)`);
      else if (tu.length < 2 || !dungCu.some((d) => d.thao_tac.includes(tu[0]))) {
        baoLoi(tep, `${tienTo}can_cu "${m.can_cu}" phải là cụm thao tác của "${m.ten}", mở đầu bằng ${dungCu.flatMap((d) => d.thao_tac).join('/')} và có ít nhất hai chữ`);
      } else {
        const khongTinh = dungCu.flatMap((d) => [...d.ten, ...d.khong_tinh]);
        if (!cacBuoc.some((b) => typeof b === 'string' && coThaoTacKhangDinh(b, canCu, khongTinh, thuong))) {
          baoLoi(tep, `${tienTo}can_cu "${m.can_cu}" không có trong các bước pha ở dạng khẳng định`);
        }
      }
    }
    if (m.loai === 'nguyen_lieu') {
      if (tenChinh !== canCu) baoLoi(tep, `${tienTo}tên chính của món "${m.ten}" phải đúng bằng căn cứ "${m.can_cu}" (ghi thêm thì để trong ngoặc)`);
      // So trọn tên chính của dòng: "syrup đường, hoặc 3 thìa đường trắng" chỉ là syrup đường; "bạc hà để trang trí" khác "bạc hà".
      const viTri = nguyenLieu.flatMap((n, j) => (typeof n?.ten === 'string' && thuong(tenGoc(n.ten)) === canCu ? [j] : []));
      if (viTri.length !== 1) baoLoi(tep, `${tienTo}can_cu "${m.can_cu}" phải bằng đúng tên chính của một dòng nguyên liệu (đang khớp ${viTri.length})`);
      else {
        khoaMon.push(`dong|${viTri[0]}`);
        const dong = nguyenLieu[viTri[0]];
        // Danh sách mua tách đá riêng (laDa), nên lượng đá không khớp được với công cụ đó.
        if (laDa(dong.ten)) baoLoi(tep, `${tienTo}không đưa đá vào mục Mua đồ (Danh sách mua tách đá riêng): "${dong.ten}"`);
        if (typeof dong.luong !== 'string') baoLoi(tep, `${tienTo}dòng nguyên liệu khớp căn cứ không có lượng`);
        else {
          const { sl, dv } = phanTich(dong.luong);
          if (sl !== m.moi_ly || dv !== m.don_vi) baoLoi(tep, `${tienTo}moi_ly ${m.moi_ly} ${m.don_vi} khác dòng nguyên liệu "${dong.luong}" (${sl} ${dv})`);
          // Dòng ghi "Khoảng …" hoặc một khoảng số ("1–2 trái") thì món ghi khoang: true; dòng ghi lượng đúng thì không ghi.
          const uocLuong = thuong(dong.luong).startsWith('khoảng ') || /\d\s*[–-]\s*\d/u.test(dong.luong);
          if ((m.khoang === true) !== uocLuong) {
            baoLoi(tep, `${tienTo}khoang ${uocLuong ? 'phải là true' : 'không được ghi'} vì dòng nguyên liệu ghi "${dong.luong}"`);
          }
        }
      }
    }
    if (khoaMon.some((k) => daCo.has(k))) baoLoi(tep, `${tienTo}món bị lặp (${m.ten})`);
    for (const k of khoaMon) daCo.add(k);
  });
}

// Tiêu đề và mô tả ghi trong nội dung. Tiêu đề do trang .astro tự dựng thì kiem-tra-dist kiểm sau build.
function kiemTraDoanTimKiem(tep, cacTruong) {
  for (const [truong, gioiHan] of [['tieu_de_seo', GIOI_HAN.tieuDe], ['mo_ta', GIOI_HAN.moTa]]) {
    if (typeof cacTruong[truong] !== 'string') continue;
    const sai = saiDoDai(cacTruong[truong], gioiHan);
    if (sai) baoLoi(tep, `${truong} ${sai} (GIOI_HAN trong scripts/thu-vien-kiem-tra.mjs)`);
  }
}

// Đọc tieu_de_seo và mo_ta trong frontmatter. Hai trường này phải viết trên một dòng, trong ngoặc kép,
// để bước này đo được ngay; dạng YAML khác (không nháy, nháy đơn, nhiều dòng) bị báo lỗi thay vì bỏ qua.
function layDoanTimKiem(tep, vanBan) {
  const khoi = vanBan.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const ketQua = {};
  // Khóa cấp gốc (không thụt lề), kể cả dạng có nháy "mo_ta" hay có khoảng trắng trước dấu hai chấm.
  for (const khopKhoa of khoi.matchAll(/^(?:"(tieu_de_seo|mo_ta)"|'(tieu_de_seo|mo_ta)'|(tieu_de_seo|mo_ta))[ \t]*:(.*)$/gm)) {
    const truong = khopKhoa[1] ?? khopKhoa[2] ?? khopKhoa[3];
    const phanSau = khopKhoa[4];
    // Cho phép chú thích YAML sau dấu nháy đóng: mo_ta: "…"  # ghi chú
    const khop = phanSau.match(/^[ \t]*"((?:[^"\\\r\n]|\\.)*)"[ \t]*(?:#.*)?\r?$/);
    let giaTri;
    try { giaTri = khop && JSON.parse(`"${khop[1]}"`); } catch { giaTri = undefined; }
    if (typeof giaTri === 'string') ketQua[truong] = giaTri;
    else baoLoi(tep, `${truong} cần viết trên một dòng trong ngoặc kép, ví dụ ${truong}: "…"`);
  }
  return ketQua;
}

function chay() {
  const thuMuc = (ten) => path.join(goc, 'src', 'noi-dung', ten);
  const cacTep = (ten, duoi) => lietKeTep(thuMuc(ten))
    .filter((tep) => path.dirname(tep) === thuMuc(ten) && tep.endsWith(duoi));
  const congThuc = cacTep('cong-thuc', '.json');
  const kienThuc = cacTep('kien-thuc', '.md');
  const trang = cacTep('trang', '.md');
  const tepSchema = path.join(goc, 'src/content.config.ts');
  const tepSite = path.join(goc, 'src/lib/site.ts');
  const tepLy = path.join(goc, 'src/components/Ly.astro');
  const schema = doc(tepSchema);
  const site = doc(tepSite);
  const hinhLy = doc(tepLy);
  function layEnum(ten) {
    // Chỉ nhận khai báo ở đầu dòng ("ten: z.enum([...])" hoặc "const ten = z.enum([...])"), không nhận dòng chú thích.
    const cacKhop = [...schema.matchAll(new RegExp(`^[ \\t]*(?:const[ \\t]+)?${ten}[ \\t]*[:=][ \\t]*z\\.enum\\(\\[([^\\]]+)\\]\\)`, 'gm'))];
    if (cacKhop.length !== 1) {
      throw new Error(`cần đúng một khai báo enum ${ten} trong src/content.config.ts (thấy ${cacKhop.length})`);
    }
    return new Set([...cacKhop[0][1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]));
  }
  function layNhan(ten) {
    // Chỉ nhận khai báo "export const TEN = {" ở đầu dòng, không nhận dòng chú thích; phải có đúng một khai báo.
    const cacKhop = [...site.matchAll(new RegExp(`^[ \\t]*export[ \\t]+const[ \\t]+${ten}[ \\t]*=[ \\t]*\\{([^}]+)\\}`, 'gm'))];
    if (cacKhop.length !== 1) {
      throw new Error(`cần đúng một khai báo export const ${ten} trong src/lib/site.ts (thấy ${cacKhop.length})`);
    }
    return new Set([...cacKhop[0][1].matchAll(/(\w+)\s*:\s*['"]/g)].map((m) => m[1]));
  }
  const kieu = layEnum('kieu');
  const ly = layEnum('ly');
  const nhanKieu = layNhan('KIEU');
  const tenLy = layNhan('TEN_LY');
  // Tên ngắn của từng ly ("Highball (ly cao)" → "Highball") để đối chiếu tên món ly trong mục Mua đồ để pha.
  const tenNganLy = new Map([...(site.match(/^[ \t]*export[ \t]+const[ \t]+TEN_LY[ \t]*=[ \t]*\{([^}]+)\}/m)?.[1] ?? '')
    .matchAll(/(\w+)\s*:\s*'([^'(]+)/g)].map((k) => [k[1], k[2].trim()]));
  // Danh sách công thức được bật mục Mua đồ để pha (bản thử).
  const tepMuaDoThu = path.join(goc, 'src/mua-do-thu.json');
  let muaDoThu = [];
  try {
    const d = JSON.parse(doc(tepMuaDoThu));
    if (laDoiTuong(d) && Array.isArray(d.cong_thuc) && d.cong_thuc.every((x) => typeof x === 'string' && x.trim())) muaDoThu = d.cong_thuc;
    else baoLoi(tepMuaDoThu, 'cần dạng {"cong_thuc": ["slug", ...]}');
  } catch (loiDoc) {
    baoLoi(tepMuaDoThu, `không đọc được: ${loiDoc.message}`);
  }
  const choPhepMuaDo = new Set(muaDoThu);
  const coMuaDo = new Set();
  const nhom = layEnum('nhom');
  const tenNhom = layNhan('TEN_NHOM');
  const da = layEnum('da');
  const tenDa = layNhan('TEN_DA');
  if (da.size !== tenDa.size || [...da].some((ten) => !tenDa.has(ten))) {
    baoLoi(tepSite, `TEN_DA (${[...tenDa].join(', ')}) không khớp enum (${[...da].join(', ')})`);
  }
  if (kieu.size !== nhanKieu.size || [...kieu].some((ten) => !nhanKieu.has(ten))) {
    baoLoi(tepSite, `KIEU (${[...nhanKieu].join(', ')}) không khớp enum (${[...kieu].join(', ')})`);
  }
  if (nhom.size !== tenNhom.size || [...nhom].some((ten) => !tenNhom.has(ten))) {
    baoLoi(tepSite, `TEN_NHOM (${[...tenNhom].join(', ')}) không khớp enum (${[...nhom].join(', ')})`);
  }
  // Danh sách chai rượu (src/chai-ruou.json): dùng cho trường chai/chai_tuy_chon/chai_thay của công thức
  // và công cụ Pha được gì với chai đang có.
  const tepChai = path.join(goc, 'src/chai-ruou.json');
  const dsChai = JSON.parse(doc(tepChai));
  const KHONG_CAN_CHAI = 'khong_can_chai';
  // Mỗi ký tự viết thường (NFC, khoảng trắng gộp thành một dấu cách) và bản bỏ dấu cùng độ dài,
  // để vị trí khớp ở bản bỏ dấu dùng được cho bản có dấu.
  const kyTu = (s) => [...s.normalize('NFC').toLowerCase().replace(/\s+/gu, ' ').trim()];
  const boDau1 = (ch) => {
    const x = ch.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
    return x.length === 1 ? x : ch;
  };
  const chuanHoa = (s) => kyTu(s).map(boDau1).join('');
  const thoat = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Các vị trí khớp nguyên cụm: bản bỏ dấu dùng ranh giới a-z0-9 ("gin" không khớp "ginger"),
  // bản có dấu dùng ranh giới chữ Unicode ("vang" không khớp "vàng").
  const timCum = (van, cum, coDau = false) => {
    const re = coDau
      ? new RegExp(`(?<![\\p{L}\\p{N}])${thoat(cum)}(?![\\p{L}\\p{N}])`, 'gu')
      : new RegExp(`(?<![a-z0-9])${thoat(cum)}(?![a-z0-9])`, 'g');
    return [...van.matchAll(re)].map((m) => [m.index, m.index + m[0].length]);
  };
  const nam = (vt, [dau, cuoi]) => dau <= vt[0] && vt[1] <= cuoi;
  const maNhomChai = new Set();
  const nhomCuaChai = new Map();
  const tenChai = new Map();
  const tuKhopChai = new Map();
  // Cụm khớp của từng chai: bản bỏ dấu để tìm, và bản có dấu nếu cụm có chữ ngoài ASCII. Cụm có dấu phải khớp đúng dấu,
  // để "màu vàng đỏ" không bị tính là vang đỏ; cụm chỉ có chữ ASCII ("gin", "bitters") vẫn khớp không phân biệt dấu.
  const cumChai = [];
  if (!Array.isArray(dsChai.nhom) || !Array.isArray(dsChai.chai) || !laDoiTuong(dsChai.ruou_nen)
    || !['tu_co_con', 'khong_tinh', 'dong_khong_con'].every((k) => Array.isArray(dsChai[k]) && dsChai[k].every((x) => typeof x === 'string' && x.trim()))) {
    throw new Error('src/chai-ruou.json cần nhom, chai, tu_co_con, khong_tinh, dong_khong_con (mảng) và ruou_nen (đối tượng)');
  }
  for (const [i, n] of dsChai.nhom.entries()) {
    if (typeof n?.ma !== 'string' || !/^\w+$/.test(n.ma) || typeof n.ten !== 'string' || !n.ten.trim()) baoLoi(tepChai, `nhom[${i}] cần ma (chữ, số, gạch dưới) và ten`);
    else if (maNhomChai.has(n.ma)) baoLoi(tepChai, `nhom trùng mã ${n.ma}`);
    else maNhomChai.add(n.ma);
  }
  for (const [i, c] of dsChai.chai.entries()) {
    if (typeof c?.ma !== 'string' || !/^\w+$/.test(c.ma) || c.ma === KHONG_CAN_CHAI || typeof c.ten !== 'string' || !c.ten.trim()) {
      baoLoi(tepChai, `chai[${i}] cần ma (chữ, số, gạch dưới, khác ${KHONG_CAN_CHAI}) và ten`);
      continue;
    }
    if (tenChai.has(c.ma)) { baoLoi(tepChai, `chai trùng mã ${c.ma}`); continue; }
    if (!maNhomChai.has(c.nhom)) baoLoi(tepChai, `chai ${c.ma}: nhom ${JSON.stringify(c.nhom)} không có trong danh sách nhom`);
    if (!Array.isArray(c.khop) || !c.khop.length || c.khop.some((k) => typeof k !== 'string' || !k.trim())) baoLoi(tepChai, `chai ${c.ma}: khop cần ít nhất một cụm từ`);
    tenChai.set(c.ma, c.ten);
    nhomCuaChai.set(c.ma, c.nhom);
    for (const k of Array.isArray(c.khop) ? c.khop.filter((x) => typeof x === 'string' && x.trim()) : []) {
      const kk = chuanHoa(k);
      if (tuKhopChai.has(kk)) baoLoi(tepChai, `cụm khớp "${k}" dùng cho cả ${tuKhopChai.get(kk)} và ${c.ma}`);
      else {
        tuKhopChai.set(kk, c.ma);
        const cd = kyTu(k).join('');
        cumChai.push({ boDau: kk, coDau: /[^\x00-\x7f]/.test(cd) ? cd : null, ma: c.ma });
      }
    }
  }
  // Độ cồn tham khảo (mục Sức khỏe và dinh dưỡng, trang /cach-tinh-luong-con/): mỗi chai có do_con là một số, một cặp
  // [thấp, cao] tăng dần hoặc null (chai chỉ dùng theo dash), co_so_do_con ghi cơ sở của con số, và nguon_do_con trỏ vào
  // bảng nguon_do_con (null khi do_con null). Mỗi nguồn trong bảng có url https:// riêng và phải có chai dùng tới.
  const bangNguonDoCon = laDoiTuong(dsChai.nguon_do_con) ? dsChai.nguon_do_con : {};
  if (!laDoiTuong(dsChai.nguon_do_con)) baoLoi(tepChai, 'cần bảng nguon_do_con (đối tượng: mã → { ten, url })');
  const urlNguonDoCon = new Map();
  for (const [k, v] of Object.entries(bangNguonDoCon)) {
    if (!laDoiTuong(v) || typeof v.ten !== 'string' || !v.ten.trim() || !urlHopLe(v.url, true)) baoLoi(tepChai, `nguon_do_con.${k} cần ten và url https:// hợp lệ`);
    else if (urlNguonDoCon.has(v.url)) baoLoi(tepChai, `nguon_do_con.${k} trùng url với nguon_do_con.${urlNguonDoCon.get(v.url)}`);
    else urlNguonDoCon.set(v.url, k);
  }
  const nguonDoConDung = new Set();
  const soDoCon = (x) => typeof x === 'number' && Number.isFinite(x) && x > 0 && x <= 100;
  for (const c of dsChai.chai) {
    if (!laDoiTuong(c) || typeof c.ma !== 'string') continue;
    const dc = c.do_con;
    if (!Object.hasOwn(c, 'do_con') || !(dc === null || soDoCon(dc) || (Array.isArray(dc) && dc.length === 2 && dc.every(soDoCon) && dc[0] < dc[1]))) {
      baoLoi(tepChai, `chai ${c.ma}: do_con phải là số trong (0, 100], cặp [thấp, cao] tăng dần, hoặc null`);
    }
    if (typeof c.co_so_do_con !== 'string' || !c.co_so_do_con.trim()) baoLoi(tepChai, `chai ${c.ma}: thiếu co_so_do_con (cơ sở của độ cồn tham khảo)`);
    if (dc === null || !Object.hasOwn(c, 'do_con')) {
      if (c.nguon_do_con != null) baoLoi(tepChai, `chai ${c.ma}: do_con null thì nguon_do_con cũng phải null`);
    } else if (typeof c.nguon_do_con !== 'string' || !Object.hasOwn(bangNguonDoCon, c.nguon_do_con)) {
      baoLoi(tepChai, `chai ${c.ma}: nguon_do_con ${JSON.stringify(c.nguon_do_con)} không có trong bảng nguon_do_con`);
    } else nguonDoConDung.add(c.nguon_do_con);
    // Loại riêng có độ cồn riêng (Cointreau trong rượu mùi cam, rum overproof, sherry Amontillado...): ten, khop, do_con
    // (số hoặc cặp, không null), co_so_do_con và nguon_do_con như chai. Mỗi cụm khop phải chứa một cụm khớp của chính chai,
    // để chỗ khớp chai nằm trong cụm của loại riêng; cụm không được trùng giữa các loại riêng.
    if (!Object.hasOwn(c, 'loai_rieng')) continue;
    if (!Array.isArray(c.loai_rieng) || !c.loai_rieng.length) { baoLoi(tepChai, `chai ${c.ma}: loai_rieng phải là mảng có ít nhất một loại`); continue; }
    // Cụm có dấu phải khớp đúng dấu như thư viện (viTriCum): "rum trăng overproof" không chứa "rum trắng" dù bỏ dấu thì giống.
    const cumCuaChai = (Array.isArray(c.khop) ? c.khop : []).filter((k) => typeof k === 'string' && k.trim())
      .map((k) => ({ boDau: chuanHoa(k), coDau: kyTu(k).join('') }));
    const chuaCum = (k, x) => timCum(chuanHoa(k), x.boDau)
      .some(([dau, cuoi]) => !/[^\x00-\x7f]/.test(x.coDau) || kyTu(k).join('').slice(dau, cuoi) === x.coDau);
    const cumRieng = new Set();
    c.loai_rieng.forEach((r, i) => {
      const tt = `chai ${c.ma}: loai_rieng[${i}]`;
      if (!laDoiTuong(r) || typeof r.ten !== 'string' || !r.ten.trim()) { baoLoi(tepChai, `${tt} cần ten`); return; }
      const thua = Object.keys(r).filter((k) => !['ten', 'khop', 'do_con', 'nguon_do_con', 'co_so_do_con'].includes(k));
      if (thua.length) baoLoi(tepChai, `${tt} có trường lạ: ${thua.join(', ')}`);
      if (!(soDoCon(r.do_con) || (Array.isArray(r.do_con) && r.do_con.length === 2 && r.do_con.every(soDoCon) && r.do_con[0] < r.do_con[1]))) {
        baoLoi(tepChai, `${tt}: do_con phải là số trong (0, 100] hoặc cặp [thấp, cao] tăng dần`);
      }
      if (typeof r.co_so_do_con !== 'string' || !r.co_so_do_con.trim()) baoLoi(tepChai, `${tt}: thiếu co_so_do_con`);
      if (typeof r.nguon_do_con !== 'string' || !Object.hasOwn(bangNguonDoCon, r.nguon_do_con)) baoLoi(tepChai, `${tt}: nguon_do_con ${JSON.stringify(r.nguon_do_con)} không có trong bảng nguon_do_con`);
      else nguonDoConDung.add(r.nguon_do_con);
      if (!Array.isArray(r.khop) || !r.khop.length || r.khop.some((k) => typeof k !== 'string' || !k.trim())) { baoLoi(tepChai, `${tt}: khop phải là mảng chuỗi không rỗng`); return; }
      for (const k of r.khop) {
        const kk = chuanHoa(k);
        if (cumRieng.has(kk)) baoLoi(tepChai, `${tt}: cụm "${k}" trùng với loại riêng khác`);
        cumRieng.add(kk);
        if (!cumCuaChai.some((x) => chuaCum(k, x))) baoLoi(tepChai, `${tt}: cụm "${k}" không chứa cụm khớp nào của chai ${c.ma} (cụm có dấu phải đúng dấu)`);
      }
    });
  }
  for (const k of Object.keys(bangNguonDoCon)) if (!nguonDoConDung.has(k)) baoLoi(tepChai, `nguon_do_con.${k} không chai nào dùng`);
  const tuCoCon = dsChai.tu_co_con.map((t) => kyTu(t).join(''));
  const khongTinh = dsChai.khong_tinh.map((t) => kyTu(t).join(''));
  for (const [ten, ds] of Object.entries(dsChai.ruou_nen)) {
    if (!Array.isArray(ds) || !ds.length || ds.some((x) => !tenChai.has(x))) baoLoi(tepChai, `ruou_nen "${ten}" cần danh sách mã chai hợp lệ`);
  }
  // Dấu hiệu dòng không bắt buộc. Nằm ngoài ngoặc, hoặc đứng một mình trong ngoặc như "(tùy chọn)", thì áp cho cả dòng;
  // nằm trong ngoặc cùng chữ khác, như "(45 ml nếu không có rượu mùi vải)", thì chỉ áp cho chai trong ngoặc đó.
  // Ngoặc lồng nhau: "(tùy chọn)" đứng một mình trong ngoặc con chỉ áp cho ngoặc cha, không lan ra cả dòng.
  // Vùng tính bằng vungTuyChon của src/lib/ho-so-cong-thuc.js (dùng chung, để bộ kiểm và trang xét cùng một vùng).
  // Lượng cồn của mục Sức khỏe và dinh dưỡng (src/lib/ho-so-cong-thuc.js). Thư viện có bản luật khớp chai riêng (chạy trong trang),
  // nên phải nhận đúng các chai như bộ kiểm này, kể cả chai nào chỉ có ở phần không bắt buộc. Món có cồn phải tính ra lượng cồn
  // lớn hơn 0, và mọi dòng có rượu phải ghi lượng bằng ml, dash hoặc giọt; món không cồn không có dòng nào được tính.
  const CACH_GHI_LUONG = 'chỉ đọc các cách ghi "30 ml", "khoảng 30 ml", "15–20 ml", "1 thìa canh (15 ml)", "1/2 thìa pha chế (khoảng 2,5 ml)", '
    + '"2 dash", "2–3 giọt", "vài giọt"; không ghi phép nhân hay phân số trước ml, lượng ml và dash ghi ở hai dòng riêng';
  const VIET_LAI = {
    ghi_chu_trong_ngoac: 'ghi chú tráng ly hay uống kèm nằm trong ngoặc; ghi chú phải viết ngoài ngoặc, sau dấu phẩy, và áp cho cả dòng (như "absinthe, để tráng ly"); chai khác tách thành dòng riêng',
    phu_dinh: 'dòng có từ phủ định hay thay thế ("không", "chẳng", "đừng", "chớ", "tránh", "trừ", "thay", "chứ", "bỏ"; trừ "không bắt buộc", "nếu không có", "không có thì dùng", và "đổ bỏ" trong dòng tráng ly); bỏ tên chai không dùng khỏi dòng, ghi cách thay ở Mẹo; rượu không cồn ghi "không cồn" ngay sau tên, như "gin không cồn"',
    ngoac_nhieu_loai: 'ngoặc có từ hai loại chai mà không có chữ "hoặc" đứng trước tên chai; nếu là lựa chọn thì viết "A hoặc B", nếu không thì chỉ giữ một tên',
    ngoac_khong_dau: 'ngoặc có chai khác loại với chai đứng trước ngoặc, hoặc ngoặc không đứng ngay sau tên được giải nghĩa (giữa tên và ngoặc có từ nối như "hoặc", "hay", "và", "kèm", "thêm", dấu phẩy), mà không có chữ "hoặc" đứng ngay trước tên chai trong chính ngoặc đó; nếu là lựa chọn thì viết đủ "A hoặc B", nếu là chai khác thì tách thành dòng riêng có lượng',
    ngoac_lech: 'ngoặc mở và đóng không khớp; sửa cho đủ cặp ngoặc',
    luong_trong_ten: 'tên nguyên liệu có ghi lượng (ml, oz, dash, giọt, thìa, kể cả phân số như ½); mỗi dòng chỉ ghi một lượng ở cột lượng, lượng khác (kể cả phần rót thêm tùy chọn) tách thành dòng riêng; chỉ ngoặc "nếu không có" được ghi lượng thay cho cả dòng',
    lua_chon_khong_con: 'dòng có cả rượu và rượu ghi "không cồn" (như "gin hoặc gin không cồn"), không tính được phương án không cồn; dòng ghi bản có cồn, cách pha không cồn ghi ở Mẹo',
    ten_loai_rieng: 'tên loại riêng viết thiếu tên chai hay viết sai (như "Amontillado", "Palo-Cortado" thay cho "sherry Amontillado", "sherry Palo Cortado") mà không phải lựa chọn viết tắt ngay sau "hoặc" hay dấu phẩy, cùng ngoặc với tên chai; viết đủ và đúng tên loại riêng',
  };
  // lanTheoDong: với mỗi dòng nguyên liệu, mã chai → các lần xuất hiện có thuộc phần không bắt buộc hay không (theo bộ kiểm).
  // So từng dòng với thư viện, để một dòng lệch không bị dòng khác cùng chai che mất.
  function kiemTraLuongCon(tep, duLieu, lanTheoDong) {
    if (duLieu.nguyen_lieu.some((n) => typeof n?.ten !== 'string')) return;
    duLieu.nguyen_lieu.forEach((n, i) => {
      const theoThuVien = new Map(chaiTrongDong(n.ten, dsChai).map((c) => [c.ma, c.tuyChon]));
      const theoBoKiem = new Map([...(lanTheoDong[i] ?? new Map())].map(([ma, ds]) => [ma, ds.every(Boolean)]));
      const lech = [...new Set([...theoThuVien.keys(), ...theoBoKiem.keys()])].filter((ma) => theoThuVien.get(ma) !== theoBoKiem.get(ma));
      if (lech.length) baoLoi(tep, `nguyen_lieu[${i}] "${n.ten}": src/lib/ho-so-cong-thuc.js nhận chai khác bộ kiểm (${lech.join(', ')}); sửa cho hai bản luật khớp nhau`);
    });
    if (duLieu.nguyen_lieu.some((n) => typeof n?.luong !== 'string')) return;
    let con;
    try { con = luongCon(duLieu, dsChai); } catch (e) { baoLoi(tep, `không tính được lượng cồn: ${e.message}`); return; }
    // FAQ hỏi ly có mạnh (nặng) không phải mở đầu đúng mức trên thang lượng cồn mà trang tính cho công thức (mục Hồ sơ hương vị),
    // để câu trả lời không nói ngược con số trên cùng trang, kể cả khi định lượng hay độ cồn tham khảo đổi về sau. Món không cồn là mức "Không cồn".
    const muc = duLieu.khong_con === true ? 0 : mucCon((con.gamThap + con.gamCao) / 2 / GAM_MOI_DON_VI);
    const dauFaq = `Mức ${THANG_CON[muc].ten} trên thang lượng cồn của trang`;
    for (const q of Array.isArray(duLieu.faq) ? duLieu.faq : []) {
      if (typeof q?.hoi !== 'string' || typeof q?.dap !== 'string' || !HOI_DO_MANH.test(q.hoi.normalize('NFC').trim())) continue;
      if (!q.dap.normalize('NFC').startsWith(dauFaq)) baoLoi(tep, `FAQ "${q.hoi}" phải mở đầu bằng "${dauFaq}" (mức tính từ công thức)`);
    }
    // Luật nghiêm: dòng ghi chưa rõ thì không đoán, yêu cầu viết lại (cả ở món không cồn, như "45 ml Amontillado").
    for (const b of con.boQua.filter((x) => x.lyDo === 'mo_ho')) {
      baoLoi(tep, `dòng "${b.luong} ${b.ten}" ghi chưa rõ nên không tính được lượng cồn: ${VIET_LAI[b.chiTiet] ?? b.chiTiet}`);
    }
    if (![con.gamThap, con.gamCao, con.gamThapDayDu, con.gamCaoDayDu].every(Number.isFinite)) {
      baoLoi(tep, 'tổng lượng cồn không hữu hạn (lượng ghi quá lớn); sửa lượng cho đúng');
    }
    if (duLieu.khong_con === true) {
      if (con.dong.length) baoLoi(tep, 'công thức không cồn nhưng có dòng được tính lượng cồn');
      return;
    }
    for (const b of con.boQua.filter((x) => x.lyDo === 'khong_ro')) {
      baoLoi(tep, `dòng "${b.luong} ${b.ten}" có rượu nhưng không đọc được lượng (${CACH_GHI_LUONG}); không tính được lượng cồn`);
    }
    // Dòng không bắt buộc cũng phải đọc được lượng, vì trang ghi lượng cồn khi pha cả phần không bắt buộc.
    for (const b of con.tuyChonKhongRo) {
      baoLoi(tep, `dòng không bắt buộc "${b.luong} ${b.ten}" có rượu nhưng không đọc được lượng (${CACH_GHI_LUONG}); không tính được lượng cồn khi pha cả phần không bắt buộc`);
    }
    if (!(con.gamThap > 0)) baoLoi(tep, 'công thức có cồn nhưng tính ra 0 g cồn (mọi dòng có rượu đều bị bỏ qua)');
  }
  // Mỗi công thức ghi chai bắt buộc (chai), chai không bắt buộc (chai_tuy_chon) và cách thay chính công thức cho phép
  // (chai_thay); các danh sách này phải khớp đúng các dòng nguyên liệu.
  function kiemTraChai(tep, duLieu) {
    const bat = duLieu.chai;
    const tuy = Array.isArray(duLieu.chai_tuy_chon) ? duLieu.chai_tuy_chon : [];
    const tatCa = [...bat, ...tuy];
    tatCa.forEach((x, i) => {
      if (!tenChai.has(x)) baoLoi(tep, `chai/chai_tuy_chon có mã lạ: ${JSON.stringify(x)} (xem src/chai-ruou.json)`);
      else if (tatCa.indexOf(x) !== i) baoLoi(tep, `chai/chai_tuy_chon bị lặp: ${x}`);
    });
    if ((duLieu.khong_con === true) !== (duLieu.ruou_nen === 'Không cồn')) {
      baoLoi(tep, 'khong_con: true phải đi cùng ruou_nen "Không cồn", và ngược lại');
    }
    // Chai chỉ dùng để tráng ly vẫn phải ghi trong "chai" vì cần có, nhưng không tính là rượu nền của ly. Rượu nền phải có ít nhất
    // một lần dùng bắt buộc và không phải để tráng ly (dòng "gin (tùy chọn)" không đủ). Phân loại lấy từ thư viện, như phần tính lượng cồn.
    // nenTheoDong: các rượu nền dùng thật trong ly chính của từng dòng (không tính dòng rót ly riêng uống kèm); các chai trong một dòng
    // là lựa chọn của nhau ("gin hoặc vodka"), chỉ một chai vào ly.
    const nenTheoDong = duLieu.nguyen_lieu.filter((n) => typeof n?.ten === 'string')
      .map((n) => chaiTrongDong(n.ten, dsChai).filter((c) => !c.tuyChon && !c.trangLy && !c.uongKem && bat.includes(c.ma)).map((c) => c.ma));
    const batNen = [...new Set(nenTheoDong.flat())];
    // "Nhiều loại rượu": chọn cách nào ở các dòng có lựa chọn thì ly vẫn có ít nhất hai rượu nền khác nhau, tức có ít nhất hai dòng
    // có rượu nền và không chai nào có mặt ở mọi dòng đó ("gin" cùng "gin hoặc vodka" có thể chỉ toàn gin).
    const nenRuou = nenTheoDong.map((ds) => ds.filter((x) => nhomCuaChai.get(x) === 'ruou_nen')).filter((ds) => ds.length);
    const haiNen = nenRuou.length >= 2 && !nenRuou[0].some((x) => nenRuou.every((ds) => ds.includes(x)));
    if (duLieu.khong_con === true) {
      if (tatCa.length) baoLoi(tep, 'công thức không cồn không được ghi chai');
    } else if (!bat.length) {
      baoLoi(tep, 'công thức có cồn cần ít nhất một chai bắt buộc trong "chai"');
    } else if (duLieu.ruou_nen === 'Nhiều loại rượu') {
      if (!haiNen) baoLoi(tep, 'ruou_nen "Nhiều loại rượu" cần ít nhất hai chai rượu nền trong "chai" dùng cùng lúc ở hai dòng khác nhau (các chai trong một dòng là lựa chọn; chọn cách nào ly cũng phải có hai rượu nền khác nhau), không tính chai chỉ để tráng ly, rót ly riêng uống kèm hay không bắt buộc');
    } else if (!Object.hasOwn(dsChai.ruou_nen, duLieu.ruou_nen)) {
      baoLoi(tep, `ruou_nen "${duLieu.ruou_nen}" chưa có trong mục ruou_nen của src/chai-ruou.json`);
    } else if (Array.isArray(dsChai.ruou_nen[duLieu.ruou_nen]) && !dsChai.ruou_nen[duLieu.ruou_nen].some((x) => batNen.includes(x))) {
      baoLoi(tep, `"chai" thiếu chai rượu nền ${duLieu.ruou_nen} (một trong: ${dsChai.ruou_nen[duLieu.ruou_nen].join(', ')}), không tính chai chỉ để tráng ly`);
    }
    // Mã chai → mỗi lần xuất hiện trong nguyên liệu có thuộc phần không bắt buộc hay không (cả món và từng dòng).
    const lanXuatHien = new Map();
    const lanTheoDong = [];
    duLieu.nguyen_lieu.forEach((n, i) => {
      if (typeof n?.ten !== 'string') return;
      if (!ngoacCanBang(chuHienThi(n.ten))) baoLoi(tep, `nguyen_lieu[${i}] "${n.ten}": ngoặc mở và đóng không khớp`);
      // Cột lượng chỉ ghi lượng: tên rượu ở đây ("45 ml (hoặc 30 ml Amontillado)") không được dò hay tính ở đâu cả.
      if (typeof n.luong === 'string') {
        const coDauLuong = kyTu(n.luong).join('');
        const chaiTrongLuong = chaiTrongDong(n.luong, dsChai).map((c) => tenChai.get(c.ma) ?? c.ma);
        const ruouTrongLuong = chaiTrongLuong.length ? chaiTrongLuong : tuCoCon.filter((t) => timCum(coDauLuong, t, true).length);
        if (ruouTrongLuong.length) {
          baoLoi(tep, `nguyen_lieu[${i}] lượng "${n.luong}" có tên rượu (${[...new Set(ruouTrongLuong)].join(', ')}); cột lượng chỉ ghi lượng, tên rượu ghi ở cột tên (lựa chọn khác tách thành dòng riêng)`);
        }
      }
      // Dò trên chữ hiện trên trang (bỏ dấu in đậm, đường dẫn liên kết nội bộ), cùng cách với thư viện.
      const hienThi = chuHienThi(n.ten);
      const coDau = kyTu(hienThi).join('');
      const van = chuanHoa(hienThi);
      if (coDau.length !== van.length) { baoLoi(tep, `nguyen_lieu[${i}] có ký tự lạ, không đối chiếu được chai`); return; }
      const vungTuy = vungTuyChon(van);
      // Cụm khớp nằm trọn trong cụm dài hơn của chai khác thì bỏ: "orange bitters" chỉ tính bitters cam,
      // "apricot brandy" chỉ tính rượu mùi mơ, không tính thêm Angostura hay brandy.
      const moiKhop = cumChai.flatMap(({ boDau, coDau: k, ma }) => timCum(van, boDau)
        .filter((vt) => !k || coDau.slice(vt[0], vt[1]) === k).map((vt) => ({ ma, vt })));
      const doDai = ({ vt }) => vt[1] - vt[0];
      const khopDai = moiKhop.filter((x) => !moiKhop.some((y) => y.ma !== x.ma && nam(x.vt, y.vt) && doDai(y) > doDai(x)));
      // Cụm được bỏ qua ("bia gừng", "cherry maraschino") không tính là đồ uống có cồn, trừ khi ngay sau ghi "có cồn".
      // "không cồn" chỉ áp cho cụm đứng ngay trước nó: "gin không cồn" không phải gin, nhưng "sake pha với bia gừng không cồn" vẫn có sake.
      const boQua = khongTinh.flatMap((t) => timCum(coDau, t, true)).filter(([, cuoi]) => !/^ \(?có cồn/u.test(coDau.slice(cuoi)));
      const tuCon = tuCoCon.flatMap((t) => timCum(coDau, t, true).map((vt) => ({ t, vt })));
      // Vùng "không cồn" dùng chung hàm với thư viện.
      const vungKC = vungKhongCon(coDau, [...khopDai.map((x) => x.vt), ...boQua], dsChai);
      const coCon = (vt) => !boQua.some((b) => nam(vt, b)) && !vungKC.some((v) => nam(vt, v));
      const cacKhop = khopDai.filter((x) => coCon(x.vt));
      lanTheoDong[i] = new Map();
      // Tên loại riêng viết thiếu tên chai ("45 ml Amontillado") vẫn là chai có trong dòng (thư viện xác định, dùng chung).
      const cacDuoi = duoiThieuTen(n.ten, dsChai).map(({ ma, vt }) => ({ ma, vt }));
      for (const { ma, vt } of [...cacKhop, ...cacDuoi]) {
        const tuyChon = vungTuy.some((v) => nam(vt, v));
        for (const bang of [lanXuatHien, lanTheoDong[i]]) {
          if (!bang.has(ma)) bang.set(ma, []);
          bang.get(ma).push(tuyChon);
        }
      }
      // Mọi từ chỉ đồ uống có cồn phải nằm trong một cụm chai đã khai báo; "rượu" đứng ngay trước tên chai ("rượu gin") tính theo chai đó.
      for (const { t, vt } of tuCon) {
        if (cacKhop.some((x) => nam(vt, x.vt)) || !coCon(vt)) continue;
        if (t === 'rượu' && coDau[vt[1]] === ' ' && cacKhop.some((x) => x.vt[0] === vt[1] + 1)) continue;
        baoLoi(tep, `nguyen_lieu[${i}] "${n.ten}": "${t}" chưa thuộc chai nào trong src/chai-ruou.json; ghi rõ loại hoặc thêm cụm khớp`);
      }
    });
    for (const ma of lanXuatHien.keys()) {
      if (!tatCa.includes(ma)) baoLoi(tep, `nguyên liệu có ${tenChai.get(ma)} nhưng "chai"/"chai_tuy_chon" chưa ghi ${ma}`);
    }
    for (const ma of tatCa) {
      if (tenChai.has(ma) && !lanXuatHien.has(ma)) baoLoi(tep, `ghi chai ${ma} nhưng không dòng nguyên liệu nào khớp ${tenChai.get(ma)}`);
    }
    for (const ma of bat) {
      if (lanXuatHien.get(ma)?.every(Boolean)) baoLoi(tep, `${ma} chỉ có ở phần nguyên liệu không bắt buộc: chuyển sang "chai_tuy_chon"`);
    }
    for (const ma of tuy) {
      if (lanXuatHien.get(ma)?.some((x) => !x)) baoLoi(tep, `${ma} nằm trong "chai_tuy_chon" nhưng có dòng nguyên liệu dùng nó như bắt buộc (thiếu "không bắt buộc", "tùy chọn", "tùy thích" hoặc "nếu không có")`);
    }
    kiemTraLuongCon(tep, duLieu, lanTheoDong);
    // chai_thay: { chai bắt buộc: [chai thay thế | "khong_can_chai"] }, chỉ ghi cách thay có trong Mẹo hoặc Hỏi đáp của chính công thức.
    // Sai kiểu (như chai_thay: null) đã báo ở kiemTraTruong; không dừng cả lượt soát.
    if (!laDoiTuong(duLieu.chai_thay)) return;
    // Mỗi cách thay phải có ít nhất một mục Mẹo hoặc một câu Hỏi đáp nhắc cùng lúc chai bị thay và chai thay thế;
    // với "khong_can_chai" là chai bị thay cùng chữ "bỏ", "không có", "không cần", "thiếu" hoặc "thay".
    const mucGoc = [...(Array.isArray(duLieu.meo) ? duLieu.meo : []), ...(Array.isArray(duLieu.faq) ? duLieu.faq.map((f) => `${f?.hoi} ${f?.dap}`) : [])]
      .filter((x) => typeof x === 'string');
    const cacMuc = mucGoc.map(chuanHoa);
    const cacMucCoDau = mucGoc.map((x) => kyTu(x).join(''));
    const nhac = (muc, ma) => [...tuKhopChai].some(([k, m]) => m === ma && timCum(muc, k).length);
    const BO_CHAI = /(?<![a-z0-9])(bo|khong co|khong can|thieu|thay)(?![a-z0-9])/g;
    // Chữ bỏ/thay đứng sau phủ định ("không được bỏ", "đừng thay") không phải căn cứ; xét trên bản có dấu cùng vị trí.
    const PHU_DINH = /(?:không được|không nên|không thể|đừng|chớ|chưa|cấm) $/u;
    const choBo = (j) => [...cacMuc[j].matchAll(BO_CHAI)].some((m) => !PHU_DINH.test(cacMucCoDau[j].slice(Math.max(0, m.index - 12), m.index)));
    const nenCuaMon = Array.isArray(dsChai.ruou_nen[duLieu.ruou_nen]) ? dsChai.ruou_nen[duLieu.ruou_nen] : [];
    for (const [ma, cacThay] of Object.entries(duLieu.chai_thay)) {
      if (!bat.includes(ma)) { baoLoi(tep, `chai_thay.${ma}: chỉ ghi cách thay cho chai trong "chai"`); continue; }
      if (!Array.isArray(cacThay) || !cacThay.length) { baoLoi(tep, `chai_thay.${ma} cần danh sách cách thay`); continue; }
      cacThay.forEach((x, i) => {
        if (x !== KHONG_CAN_CHAI && !tenChai.has(x)) baoLoi(tep, `chai_thay.${ma}[${i}] có mã lạ: ${JSON.stringify(x)}`);
        else if (x === ma || tatCa.includes(x)) baoLoi(tep, `chai_thay.${ma}[${i}]: ${x} trùng chai đã có trong công thức`);
        else if (cacThay.indexOf(x) !== i) baoLoi(tep, `chai_thay.${ma}[${i}] bị lặp: ${x}`);
        else if (x === KHONG_CAN_CHAI && nenCuaMon.includes(ma) && !batNen.some((b) => b !== ma && nenCuaMon.includes(b))) {
          baoLoi(tep, `chai_thay.${ma}[${i}]: không thể bỏ ${tenChai.get(ma)}, chai rượu nền duy nhất của món`);
        } else if (x === KHONG_CAN_CHAI && !cacMuc.some((muc, j) => nhac(muc, ma) && choBo(j))) {
          baoLoi(tep, `chai_thay.${ma}[${i}]: không mục Mẹo hay câu Hỏi đáp nào nói pha được khi không có ${tenChai.get(ma)}`);
        } else if (x !== KHONG_CAN_CHAI && !cacMuc.some((muc) => nhac(muc, ma) && nhac(muc, x))) {
          baoLoi(tep, `chai_thay.${ma}[${i}]: không mục Mẹo hay câu Hỏi đáp nào nhắc cùng lúc ${tenChai.get(ma)} và ${tenChai.get(x)}`);
        }
      });
    }
  }
  // Kiểu trang trí (src/trang-tri.json): trường trang_tri của công thức, bài Trang trí cocktail và dòng "Trang trí" trên trang công thức.
  const tepTrangTri = path.join(goc, 'src/trang-tri.json');
  const dsTrangTri = JSON.parse(doc(tepTrangTri));
  if (!Array.isArray(dsTrangTri.kieu) || !Array.isArray(dsTrangTri.bo_qua) || dsTrangTri.bo_qua.some((x) => typeof x !== 'string' || !x.trim())
    || typeof dsTrangTri.dong_trang_tri !== 'string' || !dsTrangTri.dong_trang_tri.trim()) {
    throw new Error('src/trang-tri.json cần kieu, bo_qua (mảng chuỗi) và dong_trang_tri (chuỗi)');
  }
  const vanTT = (s) => kyTu(s).join('');
  // Cụm trong bo_qua (như "rượu mùi vỏ cam" trong tên blue curaçao) không tính là đồ trang trí.
  const lamTT = (s) => dsTrangTri.bo_qua.reduce((v, b) => v.split(vanTT(b)).join(' '), vanTT(s));
  const khopTT = new Map();
  const cumTT = new Map();
  const caDongTT = new Set();
  for (const [i, k] of dsTrangTri.kieu.entries()) {
    if (typeof k?.ma !== 'string' || !/^\w+$/.test(k.ma) || typeof k.ten !== 'string' || !k.ten.trim()) { baoLoi(tepTrangTri, `kieu[${i}] cần ma (chữ, số, gạch dưới) và ten`); continue; }
    if (khopTT.has(k.ma)) { baoLoi(tepTrangTri, `kieu trùng mã ${k.ma}`); continue; }
    if (!Array.isArray(k.khop) || !k.khop.length || k.khop.some((x) => typeof x !== 'string' || !x.trim())) { baoLoi(tepTrangTri, `kieu ${k.ma}: khop cần ít nhất một cụm từ`); continue; }
    if (Object.hasOwn(k, 'ca_dong') && typeof k.ca_dong !== 'boolean') baoLoi(tepTrangTri, `kieu ${k.ma}: ca_dong phải là true/false`);
    const ds = k.khop.map(vanTT);
    for (const c of ds) {
      if (cumTT.has(c)) baoLoi(tepTrangTri, `cụm khớp "${c}" dùng cho cả ${cumTT.get(c)} và ${k.ma}`);
      else cumTT.set(c, k.ma);
    }
    khopTT.set(k.ma, ds);
    if (k.ca_dong === true) caDongTT.add(k.ma);
  }
  const dongTT = vanTT(dsTrangTri.dong_trang_tri);
  // Cụm đứng ngay sau "siro", "nước ép", "nước cốt" là nguyên liệu pha ("siro cherry"), không phải đồ trang trí.
  const LAM_SIRO = /(?:siro|si rô|syrup|nước ép|nước cốt) $/u;
  const maTrong = (van) => [...khopTT]
    .filter(([, ds]) => ds.some((c) => timCum(van, c, true).some(([dau]) => !LAM_SIRO.test(van.slice(0, dau)))))
    .map(([ma]) => ma);
  // Kiểu "ca_dong" (như viền ly) chiếm cả cụm đang xét: "1 lát chanh để chà viền ly" chỉ là viền ly, không phải lát chanh.
  const maRieng = (van) => {
    const cacMa = maTrong(van);
    const rieng = cacMa.filter((m) => caDongTT.has(m));
    return rieng.length ? rieng : cacMa;
  };
  const DE_DAM = /(?<![\p{L}])(?:dầm|xay)(?![\p{L}])/u;
  // Mỗi dòng nguyên liệu khớp kiểu nào thì công thức phải ghi kiểu đó; kiểu "ca_dong" (như viền ly) chiếm cả dòng,
  // nên "1 lát chanh, để chà viền ly" chỉ tính là viền ly. Dòng ghi "trang trí" phải khớp ít nhất một kiểu.
  // Ngược lại, mỗi kiểu ghi trong trang_tri phải có trong nguyên liệu hoặc các bước pha.
  function kiemTraTrangTri(tep, duLieu) {
    const ds = duLieu.trang_tri;
    ds.forEach((x, i) => {
      if (!khopTT.has(x)) baoLoi(tep, `trang_tri[${i}] có mã lạ: ${JSON.stringify(x)} (xem src/trang-tri.json)`);
      else if (ds.indexOf(x) !== i) baoLoi(tep, `trang_tri bị lặp: ${x}`);
    });
    const coNhac = new Set();
    duLieu.nguyen_lieu.forEach((n, i) => {
      if (typeof n?.luong !== 'string' || typeof n?.ten !== 'string') return;
      const van = lamTT(`${n.luong} ${n.ten}`);
      const ghiTrangTri = timCum(van, dongTT, true).length > 0;
      // Dòng để dầm ("8 lá bạc hà để dầm", "1 quả ớt, để dầm") là nguyên liệu pha, trừ khi cùng dòng có phần để trang trí.
      if (!ghiTrangTri && DE_DAM.test(van)) return;
      const cacMa = maRieng(van);
      cacMa.forEach((m) => coNhac.add(m));
      for (const m of cacMa) if (!ds.includes(m)) baoLoi(tep, `nguyen_lieu[${i}] "${n.ten}" thuộc kiểu trang trí ${m}; thêm ${m} vào trang_tri`);
      if (!cacMa.length && ghiTrangTri) baoLoi(tep, `nguyen_lieu[${i}] "${n.ten}" dùng để trang trí nhưng chưa khớp kiểu nào trong src/trang-tri.json`);
    });
    // Trong bước pha, xét từng vế: "chà lát chanh quanh viền ly, ... cài lát chanh lên miệng ly" có cả viền ly lẫn lát chanh.
    for (const b of Array.isArray(duLieu.cac_buoc) ? duLieu.cac_buoc : []) {
      if (typeof b !== 'string') continue;
      for (const ve of b.split(/[.;,:]/)) {
        const v = lamTT(ve);
        if (DE_DAM.test(v) && !timCum(v, dongTT, true).length) continue;
        maRieng(v).forEach((m) => coNhac.add(m));
      }
    }
    for (const m of new Set(ds)) if (khopTT.has(m) && !coNhac.has(m)) baoLoi(tep, `trang_tri ${m}: nguyên liệu và các bước pha không nhắc tới kiểu này`);
  }
  for (const ten of ly) {
    if (!tenLy.has(ten)) baoLoi(tepSite, `ly ${ten} thiếu tên hiển thị trong TEN_LY`);
    if (!new RegExp(`ly\\s*===\\s*['"]${ten}['"]`).test(hinhLy)) baoLoi(tepLy, `ly ${ten} thiếu hình vẽ`);
  }

  // Mỗi URL chỉ thuộc một nguồn. Ví dụ công thức khong-can-binh-lac.json sẽ trùng URL với trang tĩnh
  // src/pages/cong-thuc/khong-can-binh-lac.astro; khi build, trang tĩnh che mất công thức, nên báo lỗi ngay ở đây.
  const cacTrang = new Set();
  const nguonCuaTrang = new Map();
  function dangKyTrang(duongDan, tep) {
    if (nguonCuaTrang.has(duongDan)) {
      baoLoi(tep, `trùng URL ${duongDan} với ${path.relative(goc, nguonCuaTrang.get(duongDan)).split(path.sep).join('/')}`);
      return;
    }
    nguonCuaTrang.set(duongDan, tep);
    cacTrang.add(duongDan);
  }
  for (const tep of congThuc) dangKyTrang(`/cong-thuc/${path.basename(tep, '.json')}/`, tep);
  for (const tep of kienThuc) dangKyTrang(`/kien-thuc/${path.basename(tep, '.md')}/`, tep);
  for (const tep of trang) dangKyTrang(`/${path.basename(tep, '.md')}/`, tep);
  // Trang "cocktail theo rượu nền" do src/pages/cong-thuc/ruou-nen/[loai].astro sinh, theo đúng quy tắc của src/lib/ruou-nen.ts:
  // loại có từ TOI_THIEU công thức trở lên, slug là tên loại bỏ dấu (như slugRuouNen).
  const tepRuouNen = path.join(goc, 'src/lib/ruou-nen.ts');
  // Bỏ các khối chú thích /* … */ trước, rồi chỉ nhận dòng khai báo ở đầu dòng (không nhận "// export const TOI_THIEU = 99;").
  const maRuouNen = doc(tepRuouNen).replace(/\/\*[\s\S]*?\*\//g, '');
  const toiThieu = Number(/^export const TOI_THIEU = (\d+);/m.exec(maRuouNen)?.[1]);
  if (!toiThieu) baoLoi(tepRuouNen, 'không đọc được TOI_THIEU');
  const demRuouNen = new Map();
  for (const tep of congThuc) {
    let ruouNen;
    try { ruouNen = JSON.parse(doc(tep)).ruou_nen; } catch { continue; } // JSON hỏng được báo ở vòng kiểm tra công thức bên dưới.
    if (typeof ruouNen === 'string') demRuouNen.set(ruouNen, (demRuouNen.get(ruouNen) ?? 0) + 1);
  }
  const tepTrangLoai = path.join(goc, 'src/pages/cong-thuc/ruou-nen/[loai].astro');
  for (const [ruouNen, so] of demRuouNen) {
    if (so < toiThieu) continue;
    const slug = ruouNen.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    dangKyTrang(`/cong-thuc/ruou-nen/${slug}/`, tepTrangLoai);
  }
  // Lấy cả trang tĩnh (như /cong-cu/); route động đã được suy ra từ nội dung ở trên.
  const thuMucTrang = path.join(goc, 'src/pages');
  for (const tep of lietKeTep(thuMucTrang)) {
    const ten = path.relative(thuMucTrang, tep).split(path.sep).join('/');
    if (ten.includes('[') || !/\.(astro|md|html)$/.test(ten)) continue;
    const duongDan = ten.replace(/\.(astro|md|html)$/, '').replace(/(^|\/)index$/, '$1');
    dangKyTrang(duongDan === '404' ? '/404.html' : `/${duongDan.replace(/\/$/, '')}${duongDan ? '/' : ''}`, tep);
  }

  const homNay = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const thuTu = new Map();
  for (const tep of congThuc) {
    let duLieu;
    try { duLieu = JSON.parse(doc(tep)); } catch (loiDoc) {
      baoLoi(tep, `JSON không hợp lệ: ${loiDoc.message}`);
      continue;
    }
    if (!kiemTraTruong(tep, duLieu, batBuoc, tuyChon)) continue;
    if (!ly.has(duLieu.ly)) baoLoi(tep, `ly không thuộc enum: ${JSON.stringify(duLieu.ly)}`);
    if (!nhom.has(duLieu.nhom)) baoLoi(tep, `nhom không thuộc enum: ${JSON.stringify(duLieu.nhom)}`);
    if (!kieu.has(duLieu.kieu)) baoLoi(tep, `kieu không thuộc enum: ${JSON.stringify(duLieu.kieu)}`);
    if (!da.has(duLieu.da)) baoLoi(tep, `da không thuộc enum: ${JSON.stringify(duLieu.da)}`);
    // Món xay luôn xay cùng đá, và chỉ món xay mới ghi da là xay.
    if ((duLieu.da === 'xay') !== (duLieu.kieu === 'xay')) baoLoi(tep, `da "${duLieu.da}" không khớp kieu "${duLieu.kieu}" (món xay phải có da là xay)`);
    if (Array.isArray(duLieu.da_thay)) {
      duLieu.da_thay.forEach((x, i) => {
        if (!da.has(x)) baoLoi(tep, `da_thay[${i}] không thuộc enum: ${JSON.stringify(x)}`);
        if (x === duLieu.da || duLieu.da_thay.indexOf(x) !== i) baoLoi(tep, `da_thay[${i}] trùng da hoặc bị lặp: ${JSON.stringify(x)}`);
      });
    }
    if (Array.isArray(duLieu.chai) && Array.isArray(duLieu.nguyen_lieu)) kiemTraChai(tep, duLieu);
    if (Array.isArray(duLieu.trang_tri) && Array.isArray(duLieu.nguyen_lieu)) kiemTraTrangTri(tep, duLieu);
    if (Object.hasOwn(duLieu, 'mua_do') && Array.isArray(duLieu.mua_do)) {
      coMuaDo.add(path.basename(tep, '.json'));
      kiemTraMuaDo(tep, duLieu, { cacTrang, choPhep: choPhepMuaDo, tenNganLy });
    }
    kiemTraDoanTimKiem(tep, duLieu);
    if (Object.hasOwn(duLieu, 'slug') && duLieu.slug !== path.basename(tep, '.json')) {
      baoLoi(tep, `slug ${JSON.stringify(duLieu.slug)} khác tên file ${path.basename(tep, '.json')}`);
    }
    for (const truong of ['cac_buoc', 'meo', 'tu_khoa']) {
      if (Array.isArray(duLieu[truong])) duLieu[truong].forEach((muc, i) => {
        if (typeof muc !== 'string') baoLoi(tep, `${truong}[${i}] phải là chuỗi`);
      });
    }
    for (const [truong, cacKhoa] of Object.entries({
      nguyen_lieu: { luong: 'chuỗi', ten: 'chuỗi' }, bien_tau: { ten: 'chuỗi', mo_ta: 'chuỗi' },
      nguon: { ten: 'chuỗi' }, faq: { hoi: 'chuỗi', dap: 'chuỗi' }, nguon_lich_su: { ten: 'chuỗi', url: 'chuỗi' },
    })) {
      if (!Array.isArray(duLieu[truong])) continue;
      duLieu[truong].forEach((muc, i) => {
        const tienTo = `${truong}[${i}].`;
        if (!kiemTraTruong(tep, muc, cacKhoa, truong === 'nguon' ? { url: 'chuỗi' } : {}, tienTo)) return;
        if (['nguyen_lieu', 'nguon_lich_su'].includes(truong)) for (const khoa of Object.keys(cacKhoa)) {
          if (typeof muc[khoa] === 'string' && !muc[khoa].trim()) baoLoi(tep, `${tienTo}${khoa} không được rỗng`);
        }
        // Lượng âm ("-5 ml") không có nghĩa; thư viện tính cồn cũng coi là không đọc được.
        if (truong === 'nguyen_lieu' && typeof muc.luong === 'string' && coSoAm(muc.luong)) baoLoi(tep, `${tienTo}luong "${muc.luong}" có số âm`);
        if (['nguon', 'nguon_lich_su'].includes(truong) && Object.hasOwn(muc, 'url') && !urlHopLe(muc.url, true)) {
          baoLoi(tep, `${tienTo}url phải là URL https:// hợp lệ`);
        }
      });
    }
    // Mục Lịch sử: đoạn nguon_goc chỉ được hiện khi mỗi ý có nguồn (nguon_lich_su), hoặc khi đây là công thức riêng của site
    // (cong_thuc_rieng) và đoạn văn chỉ kể về chính công thức. Không có nguồn thì bỏ đoạn, không để đoạn không nguồn nằm im trong dữ liệu.
    const nguonLichSu = Array.isArray(duLieu.nguon_lich_su) ? duLieu.nguon_lich_su : [];
    if (typeof duLieu.nguon_goc === 'string' && !nguonLichSu.length && duLieu.cong_thuc_rieng !== true) {
      baoLoi(tep, 'nguon_goc cần nguon_lich_su (nguồn cho các ý trong đoạn) hoặc cong_thuc_rieng: true; không tìm được nguồn thì bỏ đoạn');
    }
    if (typeof duLieu.nguon_goc === 'string' && !duLieu.nguon_goc.trim()) baoLoi(tep, 'nguon_goc chỉ có khoảng trắng; không có nội dung thì bỏ hẳn trường này');
    else if (nguonLichSu.length && typeof duLieu.nguon_goc !== 'string') baoLoi(tep, 'có nguon_lich_su nhưng không có đoạn nguon_goc');
    const urlLichSu = nguonLichSu.map((x) => x?.url);
    urlLichSu.forEach((u, i) => { if (typeof u === 'string' && urlLichSu.indexOf(u) !== i) baoLoi(tep, `nguon_lich_su[${i}].url bị lặp: ${u}`); });
    for (const truong of ['ngay_dang', 'ngay_cap_nhat']) {
      if (!ngayHopLe(duLieu[truong])) baoLoi(tep, `${truong} không phải ngày hợp lệ (YYYY-MM-DD)`);
    }
    if (laDoiTuong(duLieu.kiem_chung)) for (const [muc, giaTri] of Object.entries(duLieu.kiem_chung)) {
      const tienTo = `kiem_chung.${muc}.`;
      if (!['pha_thu', 'duyet'].includes(muc)) { baoLoi(tep, `trường lạ kiem_chung.${muc}`); continue; }
      const canCo = muc === 'duyet' ? { ngay: 'chuỗi', ten: 'chuỗi', vai_tro: 'chuỗi' } : { ngay: 'chuỗi' };
      const coTheCo = muc === 'duyet' ? { url: 'chuỗi' } : { ghi_chu: 'chuỗi' };
      if (!kiemTraTruong(tep, giaTri, canCo, coTheCo, tienTo)) continue;
      if (!ngayHopLe(giaTri.ngay)) baoLoi(tep, `${tienTo}ngay không phải ngày hợp lệ (YYYY-MM-DD)`);
      else if (giaTri.ngay > homNay) baoLoi(tep, `${tienTo}ngay ở tương lai: ${giaTri.ngay} (hôm nay UTC+7: ${homNay})`);
      if (muc === 'duyet') {
        for (const khoa of ['ten', 'vai_tro']) {
          if (typeof giaTri[khoa] === 'string' && giaTri[khoa].trim().length < 2) {
            baoLoi(tep, `${tienTo}${khoa} cần ít nhất 2 ký tự không tính khoảng trắng hai đầu`);
          }
        }
        if (Object.hasOwn(giaTri, 'url') && !urlHopLe(giaTri.url)) baoLoi(tep, `${tienTo}url không hợp lệ`);
      }
    }
    const soThuTu = Object.hasOwn(duLieu, 'thu_tu') ? duLieu.thu_tu : 99;
    if (dungKieu(soThuTu, 'số')) {
      if (!thuTu.has(soThuTu)) thuTu.set(soThuTu, []);
      thuTu.get(soThuTu).push(tep);
    }
    const noiDung = layChuoi(duLieu).join('\n');
    kiemTraNoiDung(tep, noiDung, `/cong-thuc/${path.basename(tep, '.json')}/`, cacTrang);
    if ((noiDung.match(/\*\*/g) ?? []).length % 2) baoLoi(tep, 'số dấu ** phải chẵn');
  }
  for (const slug of choPhepMuaDo) if (!coMuaDo.has(slug)) baoLoi(tepMuaDoThu, `công thức ${slug} có trong danh sách nhưng không có mua_do (hoặc không tồn tại)`);
  for (const [so, ds] of thuTu) if (ds.length > 1) {
    for (const tep of ds) baoLoi(tep, `trùng thu_tu ${so}: ${ds.map((t) => path.basename(t)).join(', ')}`);
  }
  for (const tep of [...kienThuc, ...trang]) {
    const noiDung = doc(tep);
    const duongDan = `${kienThuc.includes(tep) ? '/kien-thuc' : ''}/${path.basename(tep, '.md')}/`;
    kiemTraNoiDung(tep, noiDung, duongDan, cacTrang);
    kiemTraDoanTimKiem(tep, layDoanTimKiem(tep, noiDung));
    if ((noiDung.match(/\*\*/g) ?? []).length % 2) baoLoi(tep, 'số dấu ** phải chẵn');
  }
  baoKetQua(loi, `Đã kiểm tra ${congThuc.length + kienThuc.length + trang.length} file nội dung (${congThuc.length} công thức, ${kienThuc.length + trang.length} Markdown) và enum/nhãn/hình ly, nhóm cocktail: không có lỗi.`);
}

try { chay(); } catch (loiDoc) {
  baoLoi(goc, `không hoàn tất kiểm tra nguồn: ${loiDoc.message}`);
  baoKetQua(loi, '');
}
