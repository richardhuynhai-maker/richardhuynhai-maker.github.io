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
  Rum: 'Rum là rượu chưng cất từ mía, làm từ mật rỉ đường hoặc nước mía ép. Rum có nhiều phong cách, từ nhẹ đến đậm vị; chỉ nhìn màu trắng hay vàng thì không biết được rượu ủ bao lâu hay vị thế nào, nên hãy chọn loại rum theo đúng công thức.',
  Vodka:
    'Vodka không tạo hương có vị khá trung tính, nên hương của nước ép, cà phê hay trái cây trong ly nổi rõ. Một số công thức dùng vodka tạo hương, như hương chanh hay vani; xem phần nguyên liệu của từng ly.',
  Gin: 'Gin là rượu chưng cất có hương chủ đạo từ quả bách xù (juniper), có thể kết hợp thêm thảo mộc, gia vị hoặc vỏ cam chanh tùy nhà làm. Gin hợp với nước tonic, chanh và vermouth.',
  Tequila:
    'Tequila là rượu chưng cất từ cây agave xanh, làm ở Mexico. Khi mua, nên chọn chai ghi "100% agave" trên nhãn.',
  Whiskey:
    'Whiskey là rượu chưng cất từ ngũ cốc lên men, thường được ủ trong thùng gỗ. Các ly whiskey cổ điển thường có vị đậm và dùng ít nước ép.',
  Brandy:
    'Brandy là rượu chưng cất từ rượu vang hoặc nước trái cây lên men, thường được ủ trong thùng gỗ. Cognac là brandy nho làm ở vùng Cognac (Pháp). Các công thức ở đây dùng cognac hoặc một chai brandy nho bất kỳ.',
  'Vang nổ':
    'Vang nổ là rượu vang có ga. Champagne làm ở vùng Champagne (Pháp), prosecco ở Ý, cava ở Tây Ban Nha. Chọn loại ghi brut nếu muốn ly ít ngọt, và để vang thật lạnh trước khi pha.',
  Vang:
    'Nhóm này dùng rượu vang làm phần chính: vang trắng, vang đỏ, hoặc vang cường hóa như sherry (Tây Ban Nha) và port (Bồ Đào Nha), loại được thêm rượu mạnh nên đậm và nặng độ hơn vang thường. Vang đã mở nắp nên đậy kín, cất tủ lạnh và dùng sớm.',
  'Nhiều loại rượu':
    'Các ly ở đây dùng từ hai loại rượu mạnh trở lên làm nền, không có một loại chính, nên thường là những ly khá mạnh. Hãy đong đúng định lượng và uống chậm.',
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
