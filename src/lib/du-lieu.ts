// Lấy nội dung từ src/noi-dung/ theo đúng thứ tự hiển thị.
import { getCollection } from 'astro:content';

export async function layCongThuc() {
  return (await getCollection('congThuc')).sort(
    (a, b) => a.data.thu_tu - b.data.thu_tu || a.data.ten.localeCompare(b.data.ten, 'vi'),
  );
}

export async function layKienThuc() {
  return (await getCollection('kienThuc')).sort(
    (a, b) => a.data.thu_tu - b.data.thu_tu || a.data.tieu_de.localeCompare(b.data.tieu_de, 'vi'),
  );
}

export async function layTrang() {
  return (await getCollection('trang')).sort((a, b) => a.data.thu_tu - b.data.thu_tu);
}

/** Ngày cập nhật gần nhất trong một danh sách bài. */
export function moiNhat(ds: { data: { ngay_cap_nhat: Date } }[]): Date {
  return ds.length ? new Date(Math.max(...ds.map((x) => x.data.ngay_cap_nhat.getTime()))) : new Date();
}
