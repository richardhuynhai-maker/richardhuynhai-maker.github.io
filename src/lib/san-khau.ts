// Danh sách ly cho sân khấu trang chủ: sáu ly chọn sẵn trong src/trang-chu.json đứng đầu, sau đó là mọi công thức còn lại.
// Dùng chung cho trang chủ (src/pages/index.astro) và file dữ liệu trình duyệt tải khi cần (src/pages/du-lieu/san-khau.json.ts),
// nên chữ, màu và định lượng ở hai nơi luôn khớp nhau.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { layCongThuc } from './du-lieu';
import { laDa, tenGoc } from './danh-sach-mua.js';
import { layMauLy } from './mau-ly.js';
import { KIEU, TEN_DA, TEN_LY, TEN_NHOM, chuThoiGian, tron } from './site';
import ND from '../trang-chu.json';

export const coTep = (duongDan: string) => existsSync(path.join(process.cwd(), 'public', duongDan));
export const haiSo = (n: number) => String(n).padStart(2, '0');
export const boNgoac = (s: string) => s.split(' (')[0];
export const cham = (s: string) => (/[.!?…]$/.test(s) ? s : `${s}.`);
const tuyChon = /không bắt buộc|tùy chọn|tùy thích/i;
/** Chiều cao ly trên sân khấu so với khung (ly thấp như rocks không bị phóng to bằng ly cao). */
export const CAO_LY: Record<string, number> = { highball: 1, flute: 1, vang: 0.94, coupe: 0.86, martini: 0.86, coc_nong: 0.84, rocks: 0.7 };

export type MauLy = { nen: string; chay: string; chu_nen: string; muc: string; nhan: string; tren_nhan: string };
/** Biến CSS màu của một ly, như trang chủ dùng. */
export const kieuMau = (m: MauLy) => `--tc-bg:${m.nen};--tc-ghost:${m.chu_nen};--tc-ink:${m.muc};--tc-acc:${m.nhan};--tc-on-acc:${m.tren_nhan}`;

let daLay: Promise<Awaited<ReturnType<typeof dung>>> | undefined;
/** Mọi ly theo thứ tự trên sân khấu (tính một lần cho cả lần build). */
export const layDsSanKhau = () => (daLay ??= dung());

async function dung() {
  const congThuc = await layCongThuc();
  const noiBat = ND.ly.map((c) => {
    const r = congThuc.find((x) => x.id === c.slug);
    if (!r) throw new Error(`src/trang-chu.json: không tìm thấy công thức "${c.slug}" trong src/noi-dung/cong-thuc/`);
    if (!r.data.anh) throw new Error(`src/trang-chu.json: công thức "${c.slug}" chưa có ảnh ("anh")`);
    return { r, c };
  });
  const conLai = congThuc.filter((r) => r.data.anh && !ND.ly.some((c) => c.slug === r.id)).map((r) => ({ r, c: null }));

  return Promise.all(
    [...noiBat, ...conLai].map(async ({ r, c }, i) => {
      const d = r.data;
      const ten = boNgoac(d.ten);
      const nguyenLieu = d.nguyen_lieu.map((n) => {
        const t = tron(n.ten);
        return { luong: n.luong, ten: tenGoc(t) + (tuyChon.test(t) ? ' (tùy chọn)' : ''), tuyChon: tuyChon.test(t), da: laDa(t) };
      });
      // Ly không nằm trong sáu ly chọn sẵn: chữ trên sân khấu lấy từ công thức.
      const nhanTuDong = nguyenLieu.filter((n) => !n.tuyChon && !n.da && [...n.ten].length <= 20).slice(0, 3).map((n) => n.ten);
      return {
        i,
        so: haiSo(i + 1),
        id: r.id,
        d,
        noiBat: !!c,
        ten,
        duongDan: `/cong-thuc/${r.id}/`,
        chuNen: c?.chu_nen ?? ten.toUpperCase(),
        // Nhóm và kiểu ly trùng tên (nhóm highball trong ly highball) thì chỉ ghi một lần.
        khau:
          c?.khau_hieu ??
          [...new Set([TEN_NHOM[d.nhom as keyof typeof TEN_NHOM], TEN_LY[d.ly]].filter(Boolean).map((t) => boNgoac(t)))]
            .filter((t, k, ds) => ds.findIndex((u) => u.toLowerCase() === t.toLowerCase()) === k)
            .join(' · '),
        moTa: cham(d.ten_phu),
        nhan: c?.nhan ?? nhanTuDong,
        doKho: d.do_kho,
        dongNhan: `${d.ruou_nen} · ${KIEU[d.kieu]} · ${chuThoiGian(d)}`,
        tieuDiem: c?.tieu_diem ?? '50% 50%',
        mau: (await layMauLy({ slug: r.id, anh: d.anh })) as MauLy & { toi: boolean },
        thongSo: [KIEU[d.kieu], boNgoac(TEN_LY[d.ly]), TEN_DA[d.da]],
        nguyenLieu: nguyenLieu.map(({ luong, ten }) => ({ luong, ten })),
        hinh: hinhCua(r.id, d.anh),
        caoLy: CAO_LY[d.ly] ?? 0.9,
        noi: [1, 2, 3].filter((n) => coTep(`anh/cat/${r.id}-${n}.webp`)),
      };
    }),
  );
}

/**
 * Ảnh ly tốt nhất đang có, theo thứ tự:
 *   "cat": ảnh Nano Banana tách nền (anh-goc/trang-chu/ → public/anh/cat/, scripts/cat-nen.mjs), có hai cỡ 1120×1400 và 480×600;
 *   "ly":  ly tách tự động khỏi ảnh công thức (public/anh/ly/, scripts/tach-nen-ly.mjs), cắt sát ly;
 *   "anh": ảnh công thức nguyên khung (còn nền tường và quầy), chỉ dùng khi chưa có hai loại trên.
 * nho là bản nhỏ cho thẻ, ti là bản tí hon cho hàng chọn ly ở trang chủ (chưa có thì dùng nho).
 */
const tiHon = (thuMuc: string, slug: string) => (coTep(`anh/${thuMuc}/ti/${slug}.webp`) ? `/anh/${thuMuc}/ti/${slug}.webp` : `/anh/${thuMuc}/nho/${slug}.webp`);

export function hinhCua(slug: string, anh: string) {
  if (coTep(`anh/cat/${slug}.webp`) && coTep(`anh/cat/nho/${slug}.webp`))
    return { kieu: 'cat' as const, src: `/anh/cat/${slug}.webp`, srcset: `/anh/cat/nho/${slug}.webp 480w, /anh/cat/${slug}.webp 1120w`, nho: `/anh/cat/nho/${slug}.webp`, ti: tiHon('cat', slug) };
  if (coTep(`anh/ly/${slug}.webp`) && coTep(`anh/ly/nho/${slug}.webp`))
    return { kieu: 'ly' as const, src: `/anh/ly/${slug}.webp`, srcset: '', nho: `/anh/ly/nho/${slug}.webp`, ti: tiHon('ly', slug) };
  return { kieu: 'anh' as const, src: `/anh/${anh}`, srcset: `/anh/nho/${anh} 600w, /anh/${anh} 1200w`, nho: `/anh/nho/${anh}`, ti: `/anh/nho/${anh}` };
}

export type LySanKhau = Awaited<ReturnType<typeof layDsSanKhau>>[number];

/** Phần dữ liệu trình duyệt cần để đổi sang một ly và tính lại định lượng. */
export const duLieuTrinhDuyet = (x: LySanKhau) => ({
  so: x.so,
  slug: x.id,
  ten: x.ten,
  duongDan: x.duongDan,
  chuNen: x.chuNen,
  khau: x.khau,
  moTa: x.moTa,
  nhan: x.nhan,
  doKho: x.doKho,
  dongNhan: x.dongNhan,
  hinh: x.hinh,
  caoLy: x.caoLy,
  td: x.tieuDiem,
  mau: { nen: x.mau.nen, chay: x.mau.chay, chu_nen: x.mau.chu_nen, muc: x.mau.muc, nhan: x.mau.nhan, tren_nhan: x.mau.tren_nhan },
  kieu: x.d.kieu,
  thongSo: x.thongSo,
  nl: x.nguyenLieu,
});
