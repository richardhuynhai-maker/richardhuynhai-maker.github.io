// Sơ đồ website cho Google và Bing, tự cập nhật theo nội dung.
import type { APIRoute } from 'astro';
import { layCongThuc, layKienThuc, layTrang, moiNhat } from '../lib/du-lieu';
import { nhomRuouNen } from '../lib/ruou-nen';
import { TRANG_KHONG_BINH_LAC, khongCanBinhLac } from '../lib/khong-binh-lac';
import { CONG_CU, URL_GOC, ngayIso } from '../lib/site';
import { NGAY_CACH_TINH, TRANG_CACH_TINH } from '../lib/ho-so-cong-thuc.js';

export const GET: APIRoute = async () => {
  const congThuc = await layCongThuc();
  const kienThuc = await layKienThuc();
  const trang = await layTrang();
  const ds: [string, Date][] = [
    ['/', moiNhat([...congThuc, ...kienThuc, ...trang])],
    ['/cong-thuc/', moiNhat(congThuc)],
    ...nhomRuouNen(congThuc).map((n): [string, Date] => [n.duongDan, moiNhat(n.ds)]),
    [TRANG_KHONG_BINH_LAC, moiNhat(khongCanBinhLac(congThuc))],
    ['/kien-thuc/', moiNhat(kienThuc)],
    ['/cong-cu/', new Date(Math.max(...CONG_CU.map((c) => c.ngay.getTime())))],
    ...CONG_CU.map((c): [string, Date] => [c.duongDan, c.ngay]),
    ...congThuc.map((r): [string, Date] => [`/cong-thuc/${r.id}/`, r.data.ngay_cap_nhat]),
    ...kienThuc.map((b): [string, Date] => [`/kien-thuc/${b.id}/`, b.data.ngay_cap_nhat]),
    ...trang.map((t): [string, Date] => [`/${t.id}/`, t.data.ngay_cap_nhat]),
    [TRANG_CACH_TINH, new Date(NGAY_CACH_TINH)],
  ];
  const dong = ds.map(([p, d]) => `  <url><loc>${URL_GOC}${p}</loc><lastmod>${ngayIso(d)}</lastmod></url>`);
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    dong.join('\n') +
    '\n</urlset>\n';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
