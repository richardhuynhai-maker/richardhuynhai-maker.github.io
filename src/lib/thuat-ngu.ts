// Bài Thuật ngữ pha chế: mỗi từ có mục #tu-<ma>; từ có kieu ứng với cách pha (kieu) của công thức.
import { getEntry } from 'astro:content';

export const BAI_TN_ID = 'thuat-ngu-pha-che-cocktail';
/** Đường dẫn bài; mỗi thuật ngữ có mục #tu-<ma>. */
export const BAI_THUAT_NGU = `/kien-thuc/${BAI_TN_ID}/`;

/** Mã thuật ngữ theo cách pha (kieu → ma). Rỗng nếu chưa có bài. */
export async function layTuTheoKieu(): Promise<Map<string, string>> {
  const bai = await getEntry('kienThuc', BAI_TN_ID);
  const theoKieu = new Map<string, string>();
  for (const nhom of bai?.data.cac_thuat_ngu ?? []) {
    for (const tu of nhom.cac_tu) if (tu.kieu) theoKieu.set(tu.kieu, tu.ma);
  }
  return theoKieu;
}
