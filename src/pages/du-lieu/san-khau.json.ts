// Dữ liệu mọi ly cho sân khấu trang chủ. Trình duyệt chỉ tải file này khi khách chọn một ly ngoài sáu ly chọn sẵn
// (sáu ly đó đã nằm sẵn trong trang chủ). Không phải trang nên không có trong sitemap.
import type { APIRoute } from 'astro';
import { duLieuTrinhDuyet, layDsSanKhau } from '../../lib/san-khau';

export const GET: APIRoute = async () =>
  new Response(JSON.stringify((await layDsSanKhau()).map(duLieuTrinhDuyet)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
