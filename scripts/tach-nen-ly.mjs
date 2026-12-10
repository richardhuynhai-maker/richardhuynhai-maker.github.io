// Tách ly ra khỏi ảnh công thức (bỏ tường xanh, quầy gỗ, đèn mờ phía sau) để đặt ly lên nền màu của chính nó.
//
// Đầu vào: public/anh/<anh> của từng công thức (src/noi-dung/cong-thuc/*.json, trường "anh").
// Đầu ra (lưu vào git, website dùng thẳng, không cần chạy lại khi build):
//   public/anh/ly/<slug>.webp      ly đã tách nền, cắt sát, cao tối đa CAO_LON px
//   public/anh/ly/nho/<slug>.webp  bản nhỏ cao CAO_NHO px, cho thẻ danh sách
//   public/anh/ly/ti/<slug>.webp   bản tí hon cao CAO_TI px, cho hàng chọn ly ở trang chủ (vòng tròn 52 px)
//
// Tách nền bằng mô hình AI chạy ngay trên máy (thư viện @imgly/background-removal-node, không gửi ảnh đi đâu).
// Thư viện này rất nặng (gần 800 MB) nên không nằm trong package.json; cài riêng trước khi chạy:
//   npm install --no-save @imgly/background-removal-node@1.4.5
//   node scripts/tach-nen-ly.mjs [slug ...] [--lai] [--chi-ly]
// Không ghi slug thì làm mọi công thức chưa có ảnh tách nền (thêm --lai để làm lại cả ảnh đã có).
// --chi-ly: chỉ giữ đúng cái ly, bỏ mọi vật rời bên cạnh (lá, lát gừng nằm trên quầy...).
//   Đã dùng cho: gin-smash-dua-hau, dua-gung-soda.
// --chi-ti: chỉ làm lại bản tí hon từ ảnh tách nền đã có (không cần thư viện tách nền, chỉ cần sharp).
// Công thức mới chưa tách nền thì website vẫn dùng ảnh công thức như cũ.
//
// Sau khi mô hình tách nền, script dọn thêm: bỏ các đốm sáng rời (đèn mờ phía sau) và vật đứng tách xa ly,
// xóa phần gần như trong suốt, rồi cắt sát quanh ly.
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const CAO_LON = 900;
const CAO_NHO = 300;
const CAO_TI = 128;
const THU_MUC_CT = 'src/noi-dung/cong-thuc';
const RA = 'public/anh/ly';
const thamSo = process.argv.slice(2);
const LAM_LAI = thamSo.includes('--lai');
const CHI_LY = thamSo.includes('--chi-ly');
const chiLam = thamSo.filter((t) => !t.startsWith('--'));
const TI = { quality: 78, alphaQuality: 85, effort: 6 };

if (thamSo.includes('--chi-ti')) {
  const sharp = (await import('sharp')).default;
  mkdirSync(path.join(RA, 'ti'), { recursive: true });
  const tep = readdirSync(RA).filter((t) => t.endsWith('.webp') && (!chiLam.length || chiLam.includes(t.slice(0, -5))));
  for (const t of tep) await sharp(path.join(RA, t)).resize({ height: CAO_TI, withoutEnlargement: true }).webp(TI).toFile(path.join(RA, 'ti', t));
  console.log(`tach-nen-ly: đã làm ${tep.length} ảnh tí hon trong ${RA}/ti`);
  process.exit(0);
}

let tachNen, sharp;
try {
  ({ removeBackground: tachNen } = await import('@imgly/background-removal-node'));
  sharp = (await import('sharp')).default;
} catch {
  console.error('tach-nen-ly: thiếu thư viện. Chạy trước: npm install --no-save @imgly/background-removal-node@1.4.5');
  process.exit(1);
}

/** Gắn nhãn các vùng liền nhau có alpha ≥ nguong (4 hướng). Trả về nhãn từng điểm và thông tin từng vùng. */
function vungLien(alpha, w, h, nguong) {
  const nhan = new Int32Array(w * h).fill(-1);
  const vung = [];
  const hang = new Int32Array(w * h);
  for (let bd = 0; bd < w * h; bd++) {
    if (nhan[bd] !== -1 || alpha[bd] < nguong) continue;
    const id = vung.length;
    const v = { id, n: 0, x0: w, x1: 0, y0: h, y1: 0, sx: 0 };
    let dau = 0, cuoi = 0;
    hang[cuoi++] = bd;
    nhan[bd] = id;
    while (dau < cuoi) {
      const p = hang[dau++];
      const x = p % w, y = (p - x) / w;
      v.n++; v.sx += x;
      if (x < v.x0) v.x0 = x;
      if (x > v.x1) v.x1 = x;
      if (y < v.y0) v.y0 = y;
      if (y > v.y1) v.y1 = y;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) {
        if (q < 0 || nhan[q] !== -1 || alpha[q] < nguong) continue;
        nhan[q] = id;
        hang[cuoi++] = q;
      }
    }
    vung.push(v);
  }
  return { nhan, vung };
}

/** Co (co = true) hoặc nở mặt nạ nhị phân theo ô vuông cạnh 2r+1, làm hai lượt ngang rồi dọc. */
function coNo(m, w, h, r, co) {
  const tam = new Uint8Array(w * h);
  const ra = new Uint8Array(w * h);
  const luot = (vao, dau, dai, buoc, soHang, buocHang) => {
    const cong = new Int32Array(dai + 1);
    for (let k = 0; k < soHang; k++) {
      const goc = k * buocHang;
      for (let t = 0; t < dai; t++) cong[t + 1] = cong[t] + vao[goc + t * buoc];
      for (let t = 0; t < dai; t++) {
        const a = Math.max(0, t - r), b = Math.min(dai - 1, t + r);
        const tong = cong[b + 1] - cong[a];
        dau[goc + t * buoc] = co ? (tong === b - a + 1 ? 1 : 0) : (tong > 0 ? 1 : 0);
      }
    }
  };
  luot(m, tam, w, 1, h, w);
  luot(tam, ra, h, w, w, 1);
  return ra;
}

async function lamMot(ct) {
  const vao = path.join('public/anh', ct.anh);
  const blob = new Blob([readFileSync(vao)], { type: 'image/jpeg' });
  const ketQua = await tachNen(blob, { model: 'medium', output: { format: 'image/png' } });
  const { data: px, info } = await sharp(Buffer.from(await ketQua.arrayBuffer())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const alpha = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) alpha[i] = px[i * 4 + 3];

  // --chi-ly: vật nằm sát ly (cuống lá chạm chân ly) vẫn dính vào ly. Co mặt nạ để cắt các cầu nối mảnh,
  // giữ khối lớn nhất, nở lại đúng bằng chừng ấy rồi xóa mọi phần đậm nằm ngoài.
  if (CHI_LY) {
    const r = Math.max(4, Math.round(w * 0.012));
    const m = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) m[i] = alpha[i] >= 40 ? 1 : 0;
    const co = coNo(m, w, h, r, true);
    const coA = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) coA[i] = co[i] * 255;
    const { nhan: nC, vung: vC } = vungLien(coA, w, h, 128);
    if (vC.length) {
      const lon = vC.reduce((a, b) => (b.n > a.n ? b : a)).id;
      const chi = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) chi[i] = nC[i] === lon ? 1 : 0;
      const no = coNo(chi, w, h, r + 1, false);
      for (let i = 0; i < w * h; i++) if (!no[i] && alpha[i] >= 40) alpha[i] = 0;
    }
  }

  // Giữ vùng lớn nhất (cái ly) và những vùng đủ lớn nằm ngay trên ly (đồ trang trí rời, đá...).
  const { nhan, vung } = vungLien(alpha, w, h, 40);
  if (!vung.length) throw new Error('không thấy ly');
  const ly = vung.reduce((a, b) => (b.n > a.n ? b : a));
  const le = (ly.x1 - ly.x0) * 0.08;
  const giu = new Set(
    vung.filter((v) => v === ly || (!CHI_LY && v.n >= ly.n * 0.02 && v.sx / v.n >= ly.x0 - le && v.sx / v.n <= ly.x1 + le)).map((v) => v.id),
  );
  // Mép mềm (alpha < 40) đi theo vùng gần nhất trong 3 px; phần còn lại xóa.
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let ok = nhan[i] !== -1 && giu.has(nhan[i]);
      if (!ok && alpha[i] >= 8 && nhan[i] === -1) {
        for (let dy = -3; dy <= 3 && !ok; dy++)
          for (let dx = -3; dx <= 3 && !ok; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
            const j = yy * w + xx;
            if (nhan[j] !== -1 && giu.has(nhan[j])) ok = true;
          }
      }
      if (!ok || alpha[i] < 8) {
        px[i * 4 + 3] = 0;
        continue;
      }
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  const dem = Math.round((y1 - y0) * 0.02);
  const cat = {
    left: Math.max(0, x0 - dem),
    top: Math.max(0, y0 - dem),
    width: Math.min(w, x1 + dem + 1) - Math.max(0, x0 - dem),
    height: Math.min(h, y1 + dem + 1) - Math.max(0, y0 - dem),
  };
  const sach = sharp(px, { raw: { width: w, height: h, channels: 4 } }).extract(cat);
  const goc = await sach.png().toBuffer();
  mkdirSync(path.join(RA, 'nho'), { recursive: true });
  mkdirSync(path.join(RA, 'ti'), { recursive: true });
  await sharp(goc).resize({ height: Math.min(CAO_LON, cat.height), withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(path.join(RA, `${ct.slug}.webp`));
  await sharp(goc).resize({ height: CAO_NHO, withoutEnlargement: true }).webp({ quality: 80, alphaQuality: 90, effort: 6 }).toFile(path.join(RA, 'nho', `${ct.slug}.webp`));
  await sharp(goc).resize({ height: CAO_TI, withoutEnlargement: true }).webp(TI).toFile(path.join(RA, 'ti', `${ct.slug}.webp`));
  return cat;
}

const ds = readdirSync(THU_MUC_CT)
  .filter((t) => t.endsWith('.json'))
  .map((t) => JSON.parse(readFileSync(path.join(THU_MUC_CT, t), 'utf8')))
  .filter((ct) => ct.anh && (!chiLam.length || chiLam.includes(ct.slug)))
  .filter((ct) => LAM_LAI || chiLam.length || !existsSync(path.join(RA, `${ct.slug}.webp`)));
let xong = 0;
for (const ct of ds) {
  const t = Date.now();
  try {
    const c = await lamMot(ct);
    xong++;
    console.log(`${String(xong).padStart(3)}/${ds.length} ${ct.slug} ${c.width}×${c.height} (${Date.now() - t} ms)`);
  } catch (e) {
    console.warn(`tach-nen-ly: bỏ qua ${ct.slug}: ${e.message}`);
  }
}
