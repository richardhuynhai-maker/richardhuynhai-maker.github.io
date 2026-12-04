// Bộ sưu tập "Cocktail không cần bình lắc" (/cong-thuc/khong-can-binh-lac/).
// Tính hoàn toàn từ trường kieu của công thức: rót thẳng (rot), khuấy (khuay) và dầm (dam) đều không dùng bình lắc.
// Lắc (lac) cần bình lắc; xay (xay) cần máy xay, nên không nằm ở đây.
import type { CollectionEntry } from 'astro:content';
import { tongPhut } from './site';

type CongThuc = CollectionEntry<'congThuc'>;

export const TRANG_KHONG_BINH_LAC = '/cong-thuc/khong-can-binh-lac/';

/** Thứ tự nhóm trên trang. */
export const KIEU_KHONG_BINH_LAC = ['rot', 'khuay', 'dam'] as const;

/** Công thức không cần bình lắc, nhanh trước (tính cả thời gian ngâm); cùng thời gian thì giữ thứ tự của website (layCongThuc). */
export function khongCanBinhLac(ds: CongThuc[]): CongThuc[] {
  const kieu: readonly string[] = KIEU_KHONG_BINH_LAC;
  return ds
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => kieu.includes(r.data.kieu))
    .sort((a, b) => tongPhut(a.r.data) - tongPhut(b.r.data) || a.i - b.i)
    .map(({ r }) => r);
}

/**
 * Công thức có bước nhắc tới một dụng cụ, đọc từ chính các bước pha (cac_buoc).
 * Dùng cho bảng dụng cụ: ví dụ chỉ những ly khuấy trong "ly khuấy" rồi lọc ra mới cần ly khuấy và dụng cụ lọc đá.
 */
export const coBuoc = (r: CongThuc, mau: RegExp) => r.data.cac_buoc.some((s) => mau.test(s));
