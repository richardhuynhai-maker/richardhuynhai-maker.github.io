// Dòng "Trang trí" trong bảng thông số của trang công thức.
// Chữ hiển thị lấy từ chính dòng nguyên liệu của món (ví dụ "1 miếng vỏ chanh vàng, hoặc 1–3 quả ô liu xanh"),
// để giữ đúng tên và quan hệ "hoặc/và" của món; phần nào khớp một kiểu trang trí thì dẫn sang mục #tt-<mã>
// của bài Trang trí cocktail. Mã và cụm khớp lấy từ src/trang-tri.json, cùng nguồn với scripts/kiem-tra-nguon.mjs.
import dsTrangTri from '../trang-tri.json';
import { BAI_TRANG_TRI, TEN_TRANG_TRI } from './site';

type NguyenLieu = { luong: string; ten: string };
/** Một đoạn chữ; có đường dẫn khi đoạn đó là một kiểu trang trí. */
export type DoanTrangTri = [chu: string, lienKet?: string];

const thuong = (s: string) => s.toLocaleLowerCase('vi');
// Chữ hiển thị đã bỏ đuôi "để trang trí", nên cụm khớp cũng bỏ đuôi đó ("bitters để trang trí" → "bitters").
const KIEU = dsTrangTri.kieu.map((k) => ({ ma: k.ma, khop: k.khop.map((x) => thuong(x.replace(/\s*để trang trí$/u, ''))) }));
const BO_QUA = dsTrangTri.bo_qua.map(thuong);
const boCumBoQua = (s: string) => BO_QUA.reduce((t, b) => t.split(b).join(' '), thuong(s));
// "muối hạt nhỏ, để làm viền ly" → viền muối hạt nhỏ; phần sau (", không bắt buộc") giữ nguyên.
const LAM_VIEN = /^(.*?),?\s*để làm viền (?:ly|muối|đường)(.*)$/u;
// Lát chanh dùng chà viền chỉ để muối bám, không phải đồ trang trí.
const CHA_VIEN = /chà viền/u;
// Chỗ tách một dòng thành từng món trang trí, giữ lại chữ nối.
const TACH = /(,\s*(?:hoặc|thêm|cùng)\s+|\s+(?:và|hoặc)\s+|,\s+)/u;
const BO_DUOI = /,?\s*để trang trí/u;

export function trangTriCuaMon(d: { trang_tri: string[]; nguyen_lieu: NguyenLieu[] }): DoanTrangTri[] {
  const lk = (ma: string) => `${BAI_TRANG_TRI}#tt-${ma}`;
  const cacKieu = KIEU.filter((k) => d.trang_tri.includes(k.ma));
  const dong = d.nguyen_lieu.map((x, i) => ({ ...x, i, s: `${x.luong} ${x.ten}` })).filter((x) => !CHA_VIEN.test(x.s));
  // Mỗi kiểu lấy dòng ghi rõ "trang trí"/"làm viền"; món không ghi thì lấy dòng khớp cụm của kiểu đó.
  const chon = new Set<number>();
  for (const k of cacKieu) {
    const khop = dong.filter((x) => k.khop.some((c) => boCumBoQua(x.s).includes(c)));
    const ghiRo = khop.filter((x) => /trang trí|làm viền/u.test(x.s));
    for (const x of ghiRo.length ? ghiRo : khop) chon.add(x.i);
  }
  const maCua = (s: string) => cacKieu.find((k) => k.khop.some((c) => boCumBoQua(s).includes(c)))?.ma;
  const doan: DoanTrangTri[] = [];
  const daDan = new Set<string>();
  [...chon].sort((a, b) => a - b).forEach((i, n) => {
    if (n) doan.push(['; ']);
    const { luong, ten } = d.nguyen_lieu[i];
    const vien = ten.match(LAM_VIEN);
    if (vien && d.trang_tri.includes('vien_ly')) {
      doan.push([`viền ${vien[1]}`, lk('vien_ly')]);
      if (vien[2]) doan.push([vien[2]]);
      daDan.add('vien_ly');
      return;
    }
    `${luong} ${ten}`.replace(BO_DUOI, '').trim().split(TACH).forEach((phan, j) => {
      if (!phan) return;
      const ma = j % 2 ? undefined : maCua(phan);
      if (ma) daDan.add(ma);
      doan.push(ma ? [phan, lk(ma)] : [phan]);
    });
  });
  // Kiểu trang trí không tìm được chữ riêng trong nguyên liệu thì dùng tên chung của kiểu.
  for (const k of cacKieu.filter((x) => !daDan.has(x.ma))) {
    if (doan.length) doan.push(['; ']);
    doan.push([TEN_TRANG_TRI[k.ma], lk(k.ma)]);
  }
  if (doan.length) doan[0] = [doan[0][0].charAt(0).toLocaleUpperCase('vi') + doan[0][0].slice(1), doan[0][1]];
  return doan;
}
