// llms.txt: bản tóm tắt website dành cho các trợ lý AI như ChatGPT, Gemini, Perplexity.
import type { APIRoute } from 'astro';
import { layCongThuc, layKienThuc, layTrang } from '../lib/du-lieu';
import { CH, CONG_CU, TEN, URL_GOC, tron } from '../lib/site';
import { kiemChung } from '../lib/kiem-chung';
import { nhomRuouNen } from '../lib/ruou-nen';
import { TRANG_KHONG_BINH_LAC, khongCanBinhLac } from '../lib/khong-binh-lac';

export const GET: APIRoute = async () => {
  const congThuc = await layCongThuc();
  const dsKhongBinhLac = khongCanBinhLac(congThuc);
  const phan: string[] = [
    `# ${TEN}`,
    '',
    `> ${CH.gioi_thieu_ngan}`,
    '',
    'Website tiếng Việt về pha chế cocktail tại nhà và quán bar cocktail ở Sài Gòn (TP. Hồ Chí Minh, Việt Nam). ' +
      'Định lượng ghi theo ml. Công thức gốc được đối chiếu với tài liệu pha chế uy tín như danh sách cocktail của ' +
      'Hiệp hội Bartender Quốc tế (IBA); các bản biến tấu được ghi chú rõ. Mỗi công thức ghi mức kiểm chứng ' +
      `(đối chiếu nguồn, pha thử, bartender duyệt), giải thích tại ${URL_GOC}/cach-kiem-chung/.`,
    '',
    '## Công thức',
    '',
    ...congThuc.map(
      (r) => `- [Cách pha ${r.data.ten}](${URL_GOC}/cong-thuc/${r.id}/): ${tron(r.data.mo_ta)} Mức kiểm chứng: ${kiemChung(r.data).nhan}.`,
    ),
    '',
    '## Công thức theo rượu nền',
    '',
    ...nhomRuouNen(congThuc).map(
      (n) => `- [${n.ds.length} công thức ${n.tieuDe}](${URL_GOC}${n.duongDan}): ${n.ds.map((r) => r.data.ten).join(', ')}.`,
    ),
    '',
    ...(dsKhongBinhLac.length
      ? [
          '## Công thức theo dụng cụ',
          '',
          `- [${dsKhongBinhLac.length} cocktail không cần bình lắc](${URL_GOC}${TRANG_KHONG_BINH_LAC}): rót thẳng, khuấy hoặc dầm, gồm ${dsKhongBinhLac.map((r) => r.data.ten).join(', ')}.`,
          '',
        ]
      : []),
    '## Kiến thức',
    '',
    ...(await layKienThuc()).map((b) => `- [${b.data.tieu_de}](${URL_GOC}/kien-thuc/${b.id}/): ${tron(b.data.mo_ta)}`),
    '',
    '## Công cụ',
    '',
    ...CONG_CU.map((c) => `- [${c.ten}](${URL_GOC}${c.duongDan}): ${c.moTa}`),
    '',
    '## Trang khác',
    '',
    ...(await layTrang()).map((t) => `- [${t.data.tieu_de}](${URL_GOC}/${t.id}/): ${tron(t.data.mo_ta)}`),
    '',
  ];
  return new Response(phan.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
