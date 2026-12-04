// Mục "Mua đồ để pha" trên trang công thức: chữ lượng cần mua theo số ly của bộ tính.
// Dùng chung khi dựng trang, trong trình duyệt (src/components/MuaDoDePha.astro) và khi thử bằng Node.
/** @typedef {{ loai: 'nguyen_lieu' | 'dung_cu' | 'ly', moi_ly?: number, don_vi?: string, khoang?: boolean, dung_chung?: boolean }} MucMua */

export const TEN_LOAI = { nguyen_lieu: 'Nguyên liệu', dung_cu: 'Dụng cụ', ly: 'Ly' };

// Số kiểu Việt Nam, một chữ số thập phân: 22,5.
const so = (v) => String(Math.round(v * 10) / 10).replace('.', ',');

/**
 * "khoảng 600 ml cho 4 ly", "4 cái cho 4 ly"; đồ dùng chung (chày dầm) luôn là 1 cái.
 * @param {MucMua} muc @param {number} soLy
 */
export function luongCanMua(muc, soLy) {
  const n = Number.isInteger(soLy) && soLy >= 1 ? soLy : 1;
  if (muc.dung_chung) return n === 1 ? '1 cái' : `1 cái, dùng chung cho ${n} ly`;
  return `${muc.khoang ? 'khoảng ' : ''}${so(muc.moi_ly * n)} ${muc.don_vi} cho ${n} ly`;
}
