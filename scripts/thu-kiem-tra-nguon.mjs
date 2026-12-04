// Ca hồi quy cho scripts/kiem-tra-nguon.mjs: chép scripts/ và src/ sang thư mục tạm, thêm công thức thử rồi chạy bộ kiểm tra.
// Mỗi ca ghi rõ cần có lỗi hay không; ca nào sai, hoặc công thức thật bị báo lỗi, thì thoát với mã 1. Không ghi gì vào repo.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../', import.meta.url));
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'thu-kiem-tra-'));
for (const d of ['scripts', 'src']) fs.cpSync(path.join(repo, d), path.join(tam, d), { recursive: true });
const ct = path.join(tam, 'src/noi-dung/cong-thuc');
const goc = JSON.parse(fs.readFileSync(path.join(ct, 'gin-tonic.json'), 'utf8'));
const da = { luong: 'Đầy ly', ten: 'đá viên' };
const mock = { khong_con: true, ruou_nen: 'Không cồn', chai: [], chai_tuy_chon: [], trang_tri: [] };

// [cần có lỗi?, phần thay vào công thức gốc Gin Tonic]
const CA = {
  // "không cồn" chỉ áp cho cụm đứng ngay trước; "có cồn" làm cụm bỏ qua ("bia gừng") thành đồ uống có cồn.
  't01-gin-khong-con': [false, { ...mock, nguyen_lieu: [{ luong: '45 ml', ten: 'gin không cồn' }, da] }],
  't02-sake-bia-gung-khong-con': [true, { ...mock, nguyen_lieu: [{ luong: '45 ml', ten: 'sake pha với bia gừng không cồn' }, da] }],
  't03-bia-gung-co-con': [true, { ...mock, nguyen_lieu: [{ luong: '120 ml', ten: 'bia gừng có cồn' }, da] }],
  't04-kahlua-mocktail': [true, { ...mock, nguyen_lieu: [{ luong: '20 ml', ten: 'Kahlúa' }, da] }],
  't05-lager-khong-con': [false, { ...mock, nguyen_lieu: [{ luong: '250 ml', ten: 'bia lager không cồn' }, da] }],
  // Cụm có dấu phải khớp đúng dấu: "vàng đỏ" không phải vang đỏ.
  't06-mau-vang-do': [false, { ...mock, nguyen_lieu: [{ luong: '60 ml', ten: 'nước ép trái cây màu vàng đỏ' }, da] }],
  't07-whisky-scotch': [false, { ruou_nen: 'Whiskey', chai: ['scotch'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [], nguyen_lieu: [{ luong: '60 ml', ten: 'Whisky Scotch' }, da] }],
  't08-ruou-gin': [false, { chai: ['gin'], chai_thay: {}, trang_tri: [], nguyen_lieu: [{ luong: '45 ml', ten: 'rượu gin' }, { luong: '120 ml', ten: 'nước tonic' }, da] }],
  // "(tùy chọn)" trong ngoặc con chỉ áp cho ngoặc cha.
  't09-ngoac-long': [false, { chai: ['gin'], chai_tuy_chon: ['vodka'], chai_thay: {}, trang_tri: [], nguyen_lieu: [{ luong: '45 ml', ten: 'gin (hoặc vodka (tùy chọn))' }, { luong: '120 ml', ten: 'nước tonic' }, da] }],
  // chai_thay sai kiểu thì báo lỗi, không dừng lượt soát; cách thay phải có căn cứ nhắc cả hai chai.
  't10-chai-thay-null': [true, { chai_thay: null }],
  't11-bo-gin': [true, { chai_thay: { gin: ['khong_can_chai'] }, faq: [...goc.faq, { hoi: 'Không có gin thì sao?', dap: 'Bỏ gin, chỉ uống tonic với chanh.' }] }],
  't12-gin-thay-campari': [true, {
    ruou_nen: 'Campari', chai: ['campari', 'vermouth_do'], chai_tuy_chon: [], chai_thay: { campari: ['gin'] }, trang_tri: [],
    nguyen_lieu: [{ luong: '30 ml', ten: 'Campari' }, { luong: '30 ml', ten: 'vermouth đỏ ngọt' }, da],
    meo: ['Khuấy nhẹ.'], faq: [{ hoi: 'Americano khác Negroni thế nào?', dap: 'Americano không có gin, thay bằng soda.' }],
  }],
  // Trang trí: lát chanh chà viền chỉ là viền ly; nguyên liệu để dầm hay làm siro không phải đồ trang trí.
  't13-cha-vien-khong-lat-chanh': [true, {
    trang_tri: ['vien_ly', 'lat_cam_chanh'],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '1 lát', ten: 'chanh để chà viền ly' }, { luong: '1 đĩa', ten: 'muối để làm viền muối' }, da],
    cac_buoc: ['Chà lát chanh quanh viền ly, lăn qua muối.', 'Rót gin, thêm đá.'],
  }],
  't14-bac-ha-de-dam': [false, { trang_tri: [], nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '8 lá', ten: 'bạc hà để dầm' }, da], cac_buoc: ['Dầm bạc hà với gin.', 'Thêm đá.'] }],
  't15-siro-cherry': [false, { trang_tri: [], nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '15 ml', ten: 'siro cherry' }, da], cac_buoc: ['Khuấy gin với siro.', 'Thêm đá.'] }],
  't16-ot-de-dam': [false, { trang_tri: [], nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '1 quả', ten: 'ớt, để dầm' }, da], cac_buoc: ['Dầm ớt.', 'Rót gin, thêm đá.'] }],
  't17-cherry-maraschino-trang-tri': [false, {
    trang_tri: ['cherry_o_liu'],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '1 quả', ten: 'cherry maraschino ngâm siro để trang trí' }, da],
    cac_buoc: ['Rót gin, thêm đá.', 'Thả cherry vào ly.'],
  }],
};
for (const [ten, [, sua]] of Object.entries(CA)) {
  const r = {
    ...goc, ...sua, slug: ten, thu_tu: 900 + Number(ten.slice(1, 3)),
    tieu_de_seo: `Thử ${ten} | Saigon Shake & Stir`,
    mo_ta: `Ca thử ${ten} cho bộ kiểm tra nội dung, đủ dài để qua giới hạn mô tả của trang web.`,
  };
  fs.writeFileSync(path.join(ct, `${ten}.json`), JSON.stringify(r, null, 2));
}
let out = '';
try {
  out = execFileSync(process.execPath, ['scripts/kiem-tra-nguon.mjs'], { cwd: tam, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
} catch (e) {
  out = `${e.stdout ?? ''}${e.stderr ?? ''}`;
}
fs.rmSync(tam, { recursive: true, force: true });
let sai = 0;
for (const [ten, [kyVong]] of Object.entries(CA)) {
  const dong = out.split('\n').filter((l) => l.includes(`/${ten}.json`));
  if (kyVong === dong.length > 0) continue;
  sai++;
  console.error(`SAI ${ten}: cần ${kyVong ? 'có lỗi' : 'không lỗi'}${dong.length ? `\n  ${dong.join('\n  ')}` : ''}`);
}
const khac = out.split('\n').filter((l) => /\.(json|md|ts|astro): /.test(l) && !Object.keys(CA).some((t) => l.includes(`/${t}.json`)));
if (khac.length) console.error(`Lỗi ngoài ca thử:\n  ${khac.join('\n  ')}`);
if (sai || khac.length) process.exit(1);
console.log(`Ca hồi quy bộ kiểm tra: ${Object.keys(CA).length} ca đều đúng.`);
