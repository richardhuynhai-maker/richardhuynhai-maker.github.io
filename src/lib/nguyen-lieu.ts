// Bài giải thích rượu mùi và nguyên liệu lạ: mỗi mục có các từ khóa (khop) để tìm công thức dùng nguyên liệu đó.
import { getEntry, type CollectionEntry } from 'astro:content';
import { khongDau } from './site';

export const BAI_NL_ID = 'ruou-mui-va-nguyen-lieu-cocktail';
/** Đường dẫn bài; mỗi nguyên liệu có mục #nl-<ma>. */
export const BAI_NGUYEN_LIEU = `/kien-thuc/${BAI_NL_ID}/`;

type CongThuc = CollectionEntry<'congThuc'>;
export interface MucNguyenLieu {
  ma: string;
  ten: string;
  ten_ngan: string;
  khop: string[];
  mo_ta: string;
}

/** Công thức có nguyên liệu nào chứa một trong các từ khóa (so không dấu, không phân biệt hoa thường). */
export function dungNguyenLieu(r: CongThuc, khop: string[]): boolean {
  const tu = khop.map(khongDau);
  return r.data.nguyen_lieu.some((n) => {
    const ten = khongDau(n.ten);
    return tu.some((k) => ten.includes(k));
  });
}

/** Các mục trong bài giải thích nguyên liệu (rỗng nếu chưa có bài). */
export async function layMucNguyenLieu(): Promise<MucNguyenLieu[]> {
  const bai = await getEntry('kienThuc', BAI_NL_ID);
  return bai?.data.cac_nguyen_lieu ?? [];
}
