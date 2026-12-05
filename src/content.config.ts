// Khai báo các loại nội dung. Astro kiểm tra từng file theo mẫu dưới đây
// và báo lỗi rõ ràng nếu thiếu trường hoặc sai kiểu.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import dsChai from './chai-ruou.json';
import dsTrangTri from './trang-tri.json';

const hoiDap = z.array(z.object({ hoi: z.string(), dap: z.string() })).default([]);
// Kiểu ly: dùng chung cho công thức và bài Các loại ly (scripts/kiem-tra-nguon.mjs đọc danh sách này).
const ly = z.enum(['highball', 'rocks', 'coupe', 'vang', 'martini', 'flute', 'coc_nong']);
// Nhóm cocktail (khung công thức): dùng chung cho công thức và bài 4 nhóm cocktail cơ bản.
const nhom = z.enum(['sour', 'highball', 'khuay', 'trang_mieng']);
// Cách pha: dùng chung cho công thức và bài Thuật ngữ pha chế (nhãn hiển thị là KIEU trong src/lib/site.ts).
const kieu = z.enum(['lac', 'khuay', 'dam', 'rot', 'xay']);
// Đá khi phục vụ: dùng chung cho công thức và bài Đá trong cocktail (nhãn hiển thị là TEN_DA trong src/lib/site.ts).
// vien: ly uống có đá viên; vien_lon: một viên đá lớn; vun: đá bào hoặc đá đập vụn; khong_da: lọc ra ly không đá; xay: xay cùng đá.
const da = z.enum(['vien', 'vien_lon', 'vun', 'khong_da', 'xay']);
// Chai rượu: mã lấy từ src/chai-ruou.json (dùng cho công cụ Pha được gì với chai đang có; scripts/kiem-tra-nguon.mjs đối chiếu với nguyên liệu).
const chai = z.enum(dsChai.chai.map((c) => c.ma) as [string, ...string[]]);
// Kiểu trang trí: mã lấy từ src/trang-tri.json, dùng chung cho công thức và bài Trang trí cocktail (scripts/kiem-tra-nguon.mjs đối chiếu với nguyên liệu và các bước).
const trangTri = z.enum(dsTrangTri.kieu.map((k) => k.ma) as [string, ...string[]]);

// Mục "Mua đồ để pha" (bản thử): mỗi loại một bộ trường riêng, giống luật trong scripts/kiem-tra-nguon.mjs.
// Nguyên liệu có lượng mỗi ly và đơn vị; dụng cụ dùng chung cho cả mẻ; ly thì một cái mỗi ly.
// Liên kết chỉ dẫn sang trang trong website: bắt đầu bằng "/", không "//", không gạch ngược hay khoảng trắng.
// Chữ không rỗng, không có khoảng trắng đầu hay cuối (không tự cắt, để giống CHU_GON của bộ kiểm nguồn).
const lienKetNoiBo = z.string().regex(/^\/(?![/\\])[^\s\\]*$/);
const chuGon = z.string().regex(/^\S(?:[\s\S]*\S)?$/);
const coBanMuaDo = {
  ten: chuGon,
  dung_de: chuGon,
  can_cu: chuGon,
  thay_bang: chuGon.optional(),
  lien_ket: lienKetNoiBo.optional(),
};
const muaDo = z
  .array(
    z.discriminatedUnion('loai', [
      z.object({ loai: z.literal('nguyen_lieu'), ...coBanMuaDo, moi_ly: z.number().positive(), don_vi: chuGon, khoang: z.boolean().optional() }).strict(),
      z.object({ loai: z.literal('dung_cu'), ...coBanMuaDo, dung_chung: z.literal(true) }).strict(),
      z.object({ loai: z.literal('ly'), ...coBanMuaDo, moi_ly: z.literal(1), don_vi: z.literal('cái') }).strict(),
    ]),
  )
  .min(2)
  .max(3)
  .optional();

const congThuc = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/noi-dung/cong-thuc' }),
  schema: z.object({
    slug: z.string().optional(),
    thu_tu: z.number().default(99),
    ten: z.string(),
    tieu_de_seo: z.string().optional(),
    ten_phu: z.string(),
    mo_ta: z.string(),
    tom_tat: z.string(),
    la_bien_tau: z.boolean().default(false),
    khong_con: z.boolean().default(false),
    ly,
    nhom,
    kieu,
    da,
    // Loại đá dùng thay được, theo chính dòng nguyên liệu (ví dụ "đá viên hoặc đá bào").
    da_thay: z.array(da).default([]),
    cach_pha: z.string(),
    do_kho: z.string(),
    thoi_gian_phut: z.number(),
    // Thời gian chờ ngâm (phút, mức tối thiểu ghi trong các bước), tính riêng với thời gian pha; ví dụ Sangria ngâm trái cây ít nhất 1 giờ.
    thoi_gian_ngam_phut: z.number().positive().optional(),
    ruou_nen: z.string(),
    // Chai rượu bắt buộc phải có để pha (rỗng với mocktail), và chai ghi "không bắt buộc" trong nguyên liệu.
    chai: z.array(chai),
    chai_tuy_chon: z.array(chai).default([]),
    // Cách thay mà Mẹo hoặc Hỏi đáp của chính công thức cho phép: chai bắt buộc → chai thay thế, hoặc "khong_can_chai" khi có cách pha không cần chai đó.
    chai_thay: z.record(chai, z.array(z.union([chai, z.literal('khong_can_chai')]))).default({}),
    // Kiểu trang trí của ly (rỗng khi công thức không trang trí). Mỗi mã phải có trong nguyên liệu hoặc các bước pha.
    trang_tri: z.array(trangTri),
    nguyen_lieu: z.array(z.object({ luong: z.string(), ten: z.string() })),
    cac_buoc: z.array(z.string()),
    meo: z.array(z.string()).default([]),
    bien_tau: z.array(z.object({ ten: z.string(), mo_ta: z.string() })).default([]),
    // Mục "Mua đồ để pha" (bản thử, chỉ món không cồn): 2–3 món đúng công dụng, mỗi món ghi lượng mỗi ly hoặc dùng chung.
    // can_cu là chữ có trong nguyên liệu (nguyen_lieu), trong các bước (dung_cu), hoặc mã ly của món (ly); scripts/kiem-tra-nguon.mjs đối chiếu.
    // lien_ket chỉ dẫn sang trang trong website; chưa có liên kết mua hàng.
    mua_do: muaDo,
    // Đoạn Lịch sử. Mỗi ý trong đoạn phải có trong một nguồn của nguon_lich_su (viết lại bằng lời của site, không chép);
    // ý không tìm được nguồn thì bỏ. Công thức riêng của site (cong_thuc_rieng) chỉ kể về chính công thức, không cần nguồn ngoài.
    // Không có nguồn và không phải công thức riêng thì trang không hiện mục Lịch sử.
    nguon_goc: z.string().optional(),
    nguon_lich_su: z.array(z.object({ ten: z.string(), url: z.string().url() })).default([]),
    cong_thuc_rieng: z.boolean().default(false),
    so_voi_iba: z.string().optional(),
    nguon: z.array(z.object({ ten: z.string(), url: z.string().url().optional() })).default([]),
    // Mức kiểm chứng (xem src/lib/kiem-chung.ts). Chỉ điền khi việc đó đã thật sự diễn ra.
    kiem_chung: z
      .object({
        // Người viết đã tự pha đúng định lượng trên trang.
        pha_thu: z.object({ ngay: z.coerce.date(), ghi_chu: z.string().optional() }).optional(),
        // Một bartender đang làm nghề đã xem lại, và đồng ý để ghi tên công khai.
        duyet: z
          .object({ ten: z.string().min(2), vai_tro: z.string().min(2), ngay: z.coerce.date(), url: z.string().url().optional() })
          .optional(),
      })
      .default({}),
    faq: hoiDap,
    tu_khoa: z.array(z.string()).default([]),
    anh: z.string().optional(),
    ngay_dang: z.coerce.date(),
    ngay_cap_nhat: z.coerce.date(),
  }),
});

const kienThuc = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/noi-dung/kien-thuc' }),
  schema: z.object({
    thu_tu: z.number().default(99),
    tieu_de: z.string(),
    tieu_de_seo: z.string().optional(),
    mo_ta: z.string(),
    tom_tat: z.string(),
    thoi_gian_doc: z.number(),
    // Chỉ bài Các loại ly dùng: mỗi mục một kiểu ly, trang tự liệt kê công thức dùng ly đó.
    cac_ly: z.array(z.object({ ly, mo_ta: z.string() })).optional(),
    // Chỉ bài Đá trong cocktail dùng: mỗi mục một loại đá, trang tự liệt kê công thức phục vụ với loại đá đó.
    cac_loai_da: z.array(z.object({ da, mo_ta: z.string() })).optional(),
    // Chỉ bài Trang trí cocktail dùng: mỗi mục một kiểu trang trí (#tt-<mã>), trang tự liệt kê công thức dùng kiểu đó.
    cac_trang_tri: z.array(z.object({ trang_tri: trangTri, tieu_de: z.string(), mo_ta: z.string() })).optional(),
    // Chỉ bài 4 nhóm cocktail dùng: mỗi mục một nhóm, vi_du là slug một công thức trong nhóm để hiện nguyên liệu mẫu.
    cac_nhom: z.array(z.object({ nhom, mo_ta: z.string(), vi_du: z.string() })).optional(),
    // Chỉ bài Rượu mùi và nguyên liệu lạ dùng: khop là các từ khóa tìm trong tên nguyên liệu của công thức (so không dấu).
    cac_nguyen_lieu: z
      .array(
        z.object({
          ma: z.string().regex(/^[a-z0-9-]+$/),
          ten: z.string(),
          ten_ngan: z.string(),
          khop: z.array(z.string().min(3)).min(1),
          mo_ta: z.string(),
        }),
      )
      .optional(),
    // Chỉ bài Thuật ngữ pha chế dùng: mỗi nhóm một mục h2, mỗi từ một mục #tu-<ma>.
    // Từ có kieu tự liệt kê công thức pha theo cách đó, và dòng "Cách pha" của trang công thức dẫn sang từ này.
    // vi_du là slug các công thức minh họa (không cần đủ hết).
    cac_thuat_ngu: z
      .array(
        z.object({
          nhom: z.string(),
          cac_tu: z
            .array(
              z.object({
                ma: z.string().regex(/^[a-z0-9-]+$/),
                tu: z.string(),
                kieu: kieu.optional(),
                vi_du: z.array(z.string()).default([]),
                dinh_nghia: z.string(),
              }),
            )
            .min(1),
        }),
      )
      .min(1)
      .optional(),
    faq: hoiDap,
    ngay_dang: z.coerce.date(),
    ngay_cap_nhat: z.coerce.date(),
  }),
});

const trang = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/noi-dung/trang' }),
  schema: z.object({
    thu_tu: z.number().default(99),
    tieu_de: z.string(),
    tieu_de_seo: z.string().optional(),
    mo_ta: z.string(),
    tom_tat: z.string().optional(),
    loai_schema: z.string().default('WebPage'),
    hien_lien_he: z.boolean().default(false),
    ngay_cap_nhat: z.coerce.date(),
  }),
});

export const collections = { congThuc, kienThuc, trang };
