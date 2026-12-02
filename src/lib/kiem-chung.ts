// Mức kiểm chứng của một công thức, tính từ dữ liệu có thật trong file JSON.
// Không có trường nào để "đặt tay" một mức: muốn lên mức thì phải ghi việc đã làm (nguồn, ngày pha thử, người duyệt).
import type { CollectionEntry } from 'astro:content';
import { ngayVn } from './site';

export const TRANG_KIEM_CHUNG = '/cach-kiem-chung/';

export interface Buoc {
  ten: string;
  xong: boolean;
  chiTiet: string;
}

export interface KiemChung {
  /** 0: chưa có nguồn đối chiếu, 1: đã đối chiếu nguồn, 2: đã pha thử, 3: bartender đã duyệt. */
  muc: 0 | 1 | 2 | 3;
  nhan: string;
  buoc: Buoc[];
}

const NHAN = ['Chưa có nguồn đối chiếu', 'Đã đối chiếu nguồn', 'Đã pha thử', 'Bartender đã duyệt'] as const;

export function kiemChung(d: CollectionEntry<'congThuc'>['data']): KiemChung {
  const { pha_thu: phaThu, duyet } = d.kiem_chung;
  const coNguon = d.nguon.length > 0;
  const buoc: Buoc[] = [
    {
      ten: 'Đối chiếu nguồn',
      xong: coNguon,
      chiTiet: coNguon
        ? `So với ${[...new Set(d.nguon.map((x) => x.ten.split(':')[0]))].join(' và ')}. Chỗ khác được ghi rõ.`
        : 'Không có trong danh sách IBA, chưa có tài liệu đã công bố để so.',
    },
    {
      ten: 'Pha thử',
      xong: Boolean(phaThu),
      chiTiet: phaThu
        ? `Người viết pha thử ngày ${ngayVn(phaThu.ngay)}.${phaThu.ghi_chu ? ` ${phaThu.ghi_chu}` : ''}`
        : 'Chưa pha thử theo đúng định lượng trên trang.',
    },
    {
      ten: 'Bartender duyệt',
      xong: Boolean(duyet),
      chiTiet: duyet ? `${duyet.ten}, ${duyet.vai_tro}, xem lại ngày ${ngayVn(duyet.ngay)}.` : 'Chưa có bartender đang làm nghề xem lại.',
    },
  ];
  // Mức cao nhất đã đạt. Bartender duyệt hay pha thử vẫn tính dù thiếu nguồn, vì đó là việc đã làm thật.
  const muc = duyet ? 3 : phaThu ? 2 : coNguon ? 1 : 0;
  return { muc, nhan: NHAN[muc], buoc };
}
