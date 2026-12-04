// Bộ sưu tập "Cocktail không cần bình lắc" (/cong-thuc/khong-can-binh-lac/).
// Tính hoàn toàn từ trường kieu của công thức: rót thẳng (rot) và dầm (dam) đều pha ngay trong ly uống.
// Khuấy (khuay) cần ly trộn riêng, xay (xay) cần máy xay, lắc (lac) cần bình lắc, nên không nằm ở đây.
import type { CollectionEntry } from 'astro:content';

type CongThuc = CollectionEntry<'congThuc'>;

export const TRANG_KHONG_BINH_LAC = '/cong-thuc/khong-can-binh-lac/';

/** Thứ tự nhóm trên trang: rót thẳng trước, dầm sau. */
export const KIEU_KHONG_BINH_LAC = ['rot', 'dam'] as const;

/** Công thức pha thẳng trong ly, nhanh trước; cùng thời gian thì giữ thứ tự của website (layCongThuc). */
export function khongCanBinhLac(ds: CongThuc[]): CongThuc[] {
  const kieu: readonly string[] = KIEU_KHONG_BINH_LAC;
  return ds
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => kieu.includes(r.data.kieu))
    .sort((a, b) => a.r.data.thoi_gian_phut - b.r.data.thoi_gian_phut || a.i - b.i)
    .map(({ r }) => r);
}
