// Trang "Cocktail theo rượu nền" (/cong-thuc/ruou-nen/<loai>/).
// Chỉ tạo trang cho loại có từ 3 công thức trở lên, để trang không mỏng; loại ít hơn vẫn lọc được ở /cong-thuc/.
import type { CollectionEntry } from 'astro:content';
import { khongDau } from './site';

type CongThuc = CollectionEntry<'congThuc'>;

export const TOI_THIEU = 3;

/**
 * Vài câu giới thiệu từng loại rượu nền. Chỉ ghi điều phổ biến, dễ kiểm chứng (nguyên liệu làm rượu, mùi vị chung),
 * không ghi số liệu. Loại chưa có ở đây thì trang chỉ hiện phần tóm tắt tự tính từ dữ liệu công thức.
 */
const GIOI_THIEU: Record<string, string> = {
  Rum: 'Rum là rượu chưng cất từ mía, làm từ mật rỉ đường hoặc nước mía ép. Rum trắng có vị nhẹ, hợp với các ly chua ngọt nhiều chanh; rum vàng được ủ trong thùng gỗ nên vị đậm hơn.',
  Vodka:
    'Vodka là rượu chưng cất có vị trung tính, gần như không mùi, nên hương của nước ép, cà phê hay trái cây trong ly nổi rõ. Đây là rượu nền dễ làm quen cho người mới pha.',
  Gin: 'Gin là rượu chưng cất có hương chủ đạo từ quả bách xù (juniper), thêm các loại thảo mộc và vỏ cam chanh. Gin hợp với nước tonic, chanh và vermouth.',
  Tequila:
    'Tequila là rượu chưng cất từ cây agave xanh, làm ở Mexico. Khi mua, nên chọn chai ghi "100% agave" trên nhãn.',
  Whiskey:
    'Whiskey là rượu chưng cất từ ngũ cốc lên men, được ủ trong thùng gỗ. Các ly whiskey cổ điển thường có vị đậm và dùng ít nước ép.',
  'Không cồn':
    'Mocktail là đồ uống pha theo cách của cocktail nhưng không có rượu, dành cho người không uống rượu hoặc cần lái xe.',
};

export interface RuouNen {
  /** Tên loại như trong dữ liệu công thức (trường ruou_nen). */
  goc: string;
  slug: string;
  duongDan: string;
  /** Tên dùng trong tiêu đề: "cocktail rum", "mocktail không cồn". */
  tieuDe: string;
  gioiThieu?: string;
  ds: CongThuc[];
}

export const slugRuouNen = (goc: string) => khongDau(goc).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const doKho = (d: CongThuc['data']) => (d.do_kho === 'Dễ' ? 0 : d.do_kho === 'Trung bình' ? 1 : 2);

/** Các loại rượu nền đủ công thức để có trang riêng, loại nhiều công thức đứng trước. */
export function nhomRuouNen(ds: CongThuc[]): RuouNen[] {
  const nhom = new Map<string, CongThuc[]>();
  for (const r of ds) nhom.set(r.data.ruou_nen, [...(nhom.get(r.data.ruou_nen) ?? []), r]);
  return [...nhom.entries()]
    .filter(([, cac]) => cac.length >= TOI_THIEU)
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'vi'))
    .map(([goc, cac]) => {
      const slug = slugRuouNen(goc);
      return {
        goc,
        slug,
        duongDan: `/cong-thuc/ruou-nen/${slug}/`,
        tieuDe: goc === 'Không cồn' ? 'mocktail không cồn' : `cocktail ${goc.toLowerCase()}`,
        gioiThieu: GIOI_THIEU[goc],
        // Dễ trước, rồi theo thứ tự đã sắp của website (layCongThuc).
        ds: [...cac].sort((a, b) => doKho(a.data) - doKho(b.data)),
      };
    });
}

/** Đường dẫn trang rượu nền của một công thức, nếu loại đó có trang riêng. */
export function trangRuouNen(ds: CongThuc[], goc: string): string | undefined {
  return nhomRuouNen(ds).find((x) => x.goc === goc)?.duongDan;
}
