// Thông tin chung của website và các hàm định dạng dùng ở nhiều trang.
import caiDat from '../cau-hinh.json';
import gioiHanSeo from '../gioi-han-seo.json';
import dsTrangTri from '../trang-tri.json';

type MangXaHoi = 'threads' | 'instagram' | 'tiktok';

export const CH = caiDat as {
  ten: string;
  gioi_thieu_ngan: string;
  dia_chi_web: string;
  email: string;
  /** Mã "site token" của Cloudflare Web Analytics (32 ký tự). Để trống thì không gắn thống kê. */
  cloudflare_analytics?: string;
} & Record<MangXaHoi, string>;

export const TEN = CH.ten;
export const URL_GOC = CH.dia_chi_web.replace(/\/+$/, '');

export const MENU: [string, string][] = [
  ['/cong-thuc/', 'Công thức'],
  ['/kien-thuc/', 'Kiến thức'],
  ['/cong-cu/', 'Công cụ'],
  ['/quan-bar/', 'Quán bar Sài Gòn'],
  ['/gioi-thieu/', 'Giới thiệu'],
];

/** Các công cụ miễn phí. Thêm công cụ mới: thêm một dòng ở đây và một trang trong src/pages/cong-cu/. */
export const CONG_CU = [
  {
    duongDan: '/cong-cu/tinh-gia-von/',
    ten: 'Tính giá vốn một ly đồ uống',
    moTa: 'Nhập giá mua và lượng dùng, xem giá vốn mỗi ly, tỷ lệ giá vốn, lãi gộp và giá bán gợi ý. Có sẵn định lượng của mọi công thức trên website.',
    ngay: new Date('2026-12-02'),
  },
  {
    duongDan: '/cong-cu/danh-sach-mua/',
    ten: 'Danh sách mua cho buổi tiệc',
    moTa: 'Chọn nhiều công thức và số ly, cộng dồn nguyên liệu thành danh sách đi chợ, thêm phần mua dư, tính số chai theo cỡ bạn nhập. Chia sẻ lựa chọn bằng đường dẫn.',
    ngay: new Date('2026-12-02'),
  },
  {
    duongDan: '/cong-cu/quy-doi-don-vi/',
    ten: 'Quy đổi đơn vị pha chế: oz, ml, thìa',
    moTa: 'Đổi oz, ml, cl, lít, thìa và cup theo quy ước pha chế hoặc định nghĩa chính xác. Dán cả công thức để đổi sang ml, kèm bảng tra nhanh oz Mỹ.',
    ngay: new Date('2026-12-03'),
  },
  {
    duongDan: '/cong-cu/tu-ruou/',
    ten: 'Pha được gì với chai rượu đang có',
    moTa: 'Đánh dấu chai rượu đang có để xem món pha được ngay, món pha bằng cách thay, món chỉ thiếu một chai và ly không cồn. Lựa chọn lưu trên máy và trong đường dẫn.',
    ngay: new Date('2026-12-04'),
  },
];

export const KIEU = { lac: 'Lắc', khuay: 'Khuấy', dam: 'Dầm', rot: 'Rót thẳng', xay: 'Xay' } as const;
/** Bài giải thích các kiểu ly; mỗi kiểu có mục #ly-<khóa>. */
export const BAI_LY = '/kien-thuc/cac-loai-ly-cocktail/';
export const TEN_LY = {
  highball: 'Highball (ly cao)',
  rocks: 'Rocks (ly thấp)',
  coupe: 'Coupe (ly chân cao)',
  vang: 'Ly vang (chân cao, miệng rộng)',
  martini: 'Ly martini (miệng chữ V)',
  flute: 'Ly flute (ly sâm panh cao)',
  coc_nong: 'Ly chịu nhiệt (đồ uống nóng)',
} as const;
/** Bài Đá trong cocktail; mỗi loại đá có mục #da-<khóa>. */
export const BAI_DA_ID = 'da-trong-cocktail';
export const BAI_DA = `/kien-thuc/${BAI_DA_ID}/`;
export const TEN_DA = {
  vien: 'Đá viên',
  vien_lon: 'Một viên đá lớn',
  vun: 'Đá bào hoặc đá đập vụn',
  khong_da: 'Không đá trong ly',
  xay: 'Xay cùng đá',
} as const;
/** Bài Trang trí cocktail; mỗi kiểu trang trí có mục #tt-<mã> (mã và tên ngắn trong src/trang-tri.json). */
export const BAI_TRANG_TRI_ID = 'trang-tri-cocktail';
export const BAI_TRANG_TRI = `/kien-thuc/${BAI_TRANG_TRI_ID}/`;
export const TEN_TRANG_TRI: Record<string, string> = Object.fromEntries(dsTrangTri.kieu.map((k) => [k.ma, k.ten]));
/** Bài 4 nhóm cocktail cơ bản; mỗi nhóm có mục #nhom-<khóa>. */
export const BAI_NHOM = '/kien-thuc/cac-nhom-cocktail-co-ban/';
export const TEN_NHOM = {
  sour: 'Sour (chua ngọt cân bằng)',
  highball: 'Highball (rượu kéo dài bằng nước pha)',
  khuay: 'Rượu khuấy (gần như toàn rượu)',
  trang_mieng: 'Kiểu tráng miệng (kem, dừa, cà phê)',
} as const;

/** Thời gian của một công thức: phút pha, cộng phút ngâm (nếu có) như Sangria. */
type ThoiGian = { thoi_gian_phut: number; thoi_gian_ngam_phut?: number };
const chuPhut = (n: number) => (n >= 60 && n % 60 === 0 ? `${n / 60} giờ` : `${n} phút`);
/** Tổng số phút tối thiểu từ lúc bắt đầu đến lúc uống được (dùng để sắp xếp và cho totalTime). */
export const tongPhut = (d: ThoiGian) => d.thoi_gian_phut + (d.thoi_gian_ngam_phut ?? 0);
/** Chữ hiển thị: "5 phút", hoặc "10 phút pha, cộng ít nhất 1 giờ ngâm". */
export const chuThoiGian = (d: ThoiGian) =>
  d.thoi_gian_ngam_phut ? `${d.thoi_gian_phut} phút pha, cộng ít nhất ${chuPhut(d.thoi_gian_ngam_phut)} ngâm` : `${d.thoi_gian_phut} phút`;

/** Các kênh mạng xã hội đã điền link trong cau-hinh.json, dạng [link, tên kênh]. */
export function mangXaHoi(): [string, string][] {
  const kenh: [MangXaHoi, string][] = [['threads', 'Threads'], ['instagram', 'Instagram'], ['tiktok', 'TikTok']];
  return kenh.filter(([k]) => CH[k]).map(([k, t]) => [CH[k], t]);
}

const thoat = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const LIEN_KET = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

/** Đổi **chữ đậm** và [chữ](/duong-dan/) trong dữ liệu thành HTML an toàn. */
export function fmt(s: string): string {
  return thoat(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(LIEN_KET, '<a href="$2">$1</a>');
}

/** Bỏ định dạng, dùng cho dữ liệu có cấu trúc và llms.txt. */
export function tron(s: string): string {
  return s.replace(/\*\*(.+?)\*\*/g, '$1').replace(LIEN_KET, '$1');
}

/**
 * Độ dài tối đa của tiêu đề và mô tả trang (ngưỡng biên tập để Google ít cắt), đọc từ src/gioi-han-seo.json,
 * cùng file mà scripts/kiem-tra-dist.mjs dùng để kiểm sau build.
 */
export const TIEU_DE_TOI_DA = gioiHanSeo.tieu_de[1];
export const MO_TA_TOI_DA = gioiHanSeo.mo_ta[1];

/** Số ký tự Unicode (dạng NFC), đếm giống bước kiểm tra trong scripts/. */
// Cùng cách đếm với doDai trong scripts/thu-vien-kiem-tra.mjs: NFC, gộp khoảng trắng, bỏ đầu cuối.
export const doDai = (s: string) => [...s.normalize('NFC').replace(/\s+/g, ' ').trim()].length;

/**
 * Nối tên kiểu "A, B và C". Nếu dài quá toiDa ký tự thì giữ các tên đầu và gói phần còn lại thành "và N món khác".
 * Trả chuỗi rỗng khi không tên nào vừa, để nơi gọi bỏ hẳn phần liệt kê.
 */
export function noiTenVua(ten: string[], toiDa: number): string {
  for (let k = ten.length; k > 0; k--) {
    const chuoi = k < ten.length
      ? `${ten.slice(0, k).join(', ')} và ${ten.length - k} món khác`
      : k > 1 ? `${ten.slice(0, -1).join(', ')} và ${ten.at(-1)}` : ten[0];
    if (doDai(chuoi) <= toiDa) return chuoi;
  }
  return '';
}

/** Chữ thường, bỏ dấu tiếng Việt, dùng cho ô tìm công thức. */
export function khongDau(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
}

export const ngayIso =(d: Date) => d.toISOString().slice(0, 10);
export const ngayVn = (d: Date) => `${d.getUTCDate()}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`;

export function toChuc() {
  const o: Record<string, unknown> = { '@type': 'Organization', name: TEN, url: URL_GOC + '/' };
  const lienKet = mangXaHoi().map(([u]) => u);
  if (lienKet.length) o.sameAs = lienKet;
  return o;
}
