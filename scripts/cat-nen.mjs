// Tách nền ảnh ly cho trang chủ.
//
// Đầu vào : anh-goc/trang-chu/<slug>.png|jpg|webp      ảnh ly trên nền phẳng một màu
//           anh-goc/trang-chu/<slug>-1.png (… -2, -3)   nguyên liệu bay quanh ly (không bắt buộc)
// Đầu ra  : public/anh/cat/<slug>.webp       1120×1400, nền trong suốt, ly đứng sát đáy khung
//           public/anh/cat/nho/<slug>.webp   480×600, dùng cho thẻ ở phần "Sáu ly trên quầy"
//           public/anh/cat/<slug>-N.webp     nguyên liệu bay, cắt sát mép
//
// Lệnh này tự chạy trước mỗi lần `npm run build` (xem "prebuild" trong package.json), nên chỉ cần
// đặt ảnh vào anh-goc/trang-chu/ rồi đẩy lên GitHub. Thư mục public/anh/cat/ là đồ sinh ra, không
// lưu vào git. Ảnh nào không tách được (nền không phẳng, ly chạm mép...) thì bị bỏ qua kèm lời
// nhắc, và trang chủ vẫn dùng ảnh công thức đặt trong khung vòm cho ly đó.
//
// Cách tách: màu nền lấy từ viền ảnh; vùng nền là vùng nối liền với viền có màu gần màu nền.
// Phần bên trong ly không bị đụng tới, kể cả khi màu nước gần giống màu nền. Mép ly được làm mềm
// và khử viền màu để ly đặt lên nền nào cũng không bị quầng. Bóng đổ của ly (chỗ nền bị tối đi)
// được giữ lại thành bóng đen mờ. Đặt lên đúng màu nền gốc thì ảnh tách ra trông y như ảnh gốc.
//
// Chạy tay: node scripts/cat-nen.mjs [--lai] [--vao=thu-muc] [--ra=thu-muc]
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const thamSo = process.argv.slice(2);
const co = (ten) => thamSo.includes(`--${ten}`);
const giaTri = (ten) => thamSo.find((a) => a.startsWith(`--${ten}=`))?.slice(ten.length + 3);
const VAO = path.resolve(giaTri('vao') ?? 'anh-goc/trang-chu');
const RA = path.resolve(giaTri('ra') ?? 'public/anh/cat');
const LAM_LAI = co('lai');

const KHUNG = { rong: 1120, cao: 1400 };
const KHUNG_NHO = { rong: 480, cao: 600 };
const CANH_NOI = 420; // cạnh dài nhất của ảnh nguyên liệu bay
const CANH_XU_LY = 1600; // ảnh lớn hơn thì thu lại trước khi tách cho nhanh
const NGUONG = { duoi: 10, tren: 36, loang: 46, bong: 15 }; // khoảng cách màu (0–441) tới màu nền
const O = 12; // cạnh ô lưới khi dựng "bản đồ màu nền"
const TRONG = { r: 0, g: 0, b: 0, alpha: 0 };

if (!existsSync(VAO)) process.exit(0);
const tep = readdirSync(VAO)
  .filter((t) => /\.(png|jpe?g|webp)$/i.test(t))
  .sort();
if (!tep.length) process.exit(0);

let sharp;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.warn('cat-nen: không nạp được thư viện "sharp", bỏ qua bước tách nền. Trang chủ dùng ảnh công thức.');
  process.exit(0);
}

const trungVi = (mang) => {
  const s = Uint8Array.from(mang).sort();
  return s[s.length >> 1];
};

// Loang từ viền ảnh qua những điểm thỏa điều kiện. Trả về mặt nạ 1 = thuộc vùng nền.
function loangTuVien(w, h, thoa) {
  const vung = new Uint8Array(w * h);
  const hang = new Int32Array(w * h);
  let dau = 0;
  let cuoi = 0;
  const them = (i) => {
    if (vung[i] || !thoa(i)) return;
    vung[i] = 1;
    hang[cuoi++] = i;
  };
  for (let x = 0; x < w; x++) {
    them(x);
    them((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    them(y * w);
    them(y * w + w - 1);
  }
  while (dau < cuoi) {
    const i = hang[dau++];
    const x = i % w;
    if (x > 0) them(i - 1);
    if (x < w - 1) them(i + 1);
    if (i >= w) them(i - w);
    if (i < w * (h - 1)) them(i + w);
  }
  return vung;
}

// Màu nền ở từng chỗ (nền chụp studio thường sáng ở giữa, tối dần ra góc): lấy trung bình theo ô
// ở những ô chắc chắn là nền, lấp các ô bị ly che bằng màu ô nền lân cận, rồi làm mượt.
function banDoNen(px, w, h, laNen) {
  const gw = Math.ceil(w / O);
  const gh = Math.ceil(h / O);
  const n = gw * gh;
  const tong = new Float64Array(n * 3);
  const dem = new Uint32Array(n);
  const coVat = new Uint8Array(n);
  for (let y = 0; y < h; y++) {
    const gy = (y / O) | 0;
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const g = gy * gw + ((x / O) | 0);
      if (laNen[i]) {
        tong[g * 3] += px[i * 4];
        tong[g * 3 + 1] += px[i * 4 + 1];
        tong[g * 3 + 2] += px[i * 4 + 2];
        dem[g]++;
      } else coVat[g] = 1;
    }
  }
  const mau = new Float64Array(n * 3);
  const biet = new Uint8Array(n);
  for (let gy = 0; gy < gh; gy++) {
    for (let gx = 0; gx < gw; gx++) {
      const g = gy * gw + gx;
      if (!dem[g]) continue;
      // Ô nằm sát vật thể dễ dính bóng đổ và mép ly: không dùng để đo màu nền.
      let sat = false;
      for (let dy = -1; dy <= 1 && !sat; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const x = gx + dx;
          const y = gy + dy;
          if (x >= 0 && y >= 0 && x < gw && y < gh && coVat[y * gw + x]) {
            sat = true;
            break;
          }
        }
      }
      if (sat) continue;
      for (let c = 0; c < 3; c++) mau[g * 3 + c] = tong[g * 3 + c] / dem[g];
      biet[g] = 1;
    }
  }
  if (!biet.includes(1)) return null;
  for (;;) {
    const moi = [];
    for (let gy = 0; gy < gh; gy++) {
      for (let gx = 0; gx < gw; gx++) {
        const g = gy * gw + gx;
        if (biet[g]) continue;
        let k = 0;
        const s = [0, 0, 0];
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = gx + dx;
            const y = gy + dy;
            if (x < 0 || y < 0 || x >= gw || y >= gh) continue;
            const q = y * gw + x;
            if (!biet[q]) continue;
            for (let c = 0; c < 3; c++) s[c] += mau[q * 3 + c];
            k++;
          }
        }
        if (k) moi.push([g, s[0] / k, s[1] / k, s[2] / k]);
      }
    }
    if (!moi.length) break;
    for (const [g, r, gg, b] of moi) {
      mau[g * 3] = r;
      mau[g * 3 + 1] = gg;
      mau[g * 3 + 2] = b;
      biet[g] = 1;
    }
  }
  for (let lan = 0; lan < 2; lan++) {
    const cu = mau.slice();
    for (let gy = 0; gy < gh; gy++) {
      for (let gx = 0; gx < gw; gx++) {
        let k = 0;
        const s = [0, 0, 0];
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = gx + dx;
            const y = gy + dy;
            if (x < 0 || y < 0 || x >= gw || y >= gh) continue;
            for (let c = 0; c < 3; c++) s[c] += cu[(y * gw + x) * 3 + c];
            k++;
          }
        }
        for (let c = 0; c < 3; c++) mau[(gy * gw + gx) * 3 + c] = s[c] / k;
      }
    }
  }
  // Nội suy song tuyến từ lưới ra từng điểm ảnh.
  return (x, y, ra) => {
    const fx = Math.min(Math.max((x + 0.5) / O - 0.5, 0), gw - 1);
    const fy = Math.min(Math.max((y + 0.5) / O - 0.5, 0), gh - 1);
    const x0 = fx | 0;
    const y0 = fy | 0;
    const x1 = Math.min(x0 + 1, gw - 1);
    const y1 = Math.min(y0 + 1, gh - 1);
    const tx = fx - x0;
    const ty = fy - y0;
    for (let c = 0; c < 3; c++) {
      const a = mau[(y0 * gw + x0) * 3 + c] * (1 - tx) + mau[(y0 * gw + x1) * 3 + c] * tx;
      const b = mau[(y1 * gw + x0) * 3 + c] * (1 - tx) + mau[(y1 * gw + x1) * 3 + c] * tx;
      ra[c] = a * (1 - ty) + b * ty;
    }
  };
}

// Xóa các đốm lẻ nhỏ còn sót lại trên nền (nhiễu, hạt bụi).
function xoaDomLe(px, w, h) {
  const nhan = new Int32Array(w * h);
  const hang = new Int32Array(w * h);
  const nguong = Math.max(64, Math.round(w * h * 0.0002));
  let soNhan = 0;
  for (let bd = 0; bd < w * h; bd++) {
    if (nhan[bd] || !px[bd * 4 + 3]) continue;
    soNhan++;
    let dau = 0;
    let cuoi = 0;
    hang[cuoi++] = bd;
    nhan[bd] = soNhan;
    while (dau < cuoi) {
      const i = hang[dau++];
      const x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j < 0 || j >= w * h || nhan[j] || !px[j * 4 + 3]) continue;
        nhan[j] = soNhan;
        hang[cuoi++] = j;
      }
    }
    if (cuoi < nguong) for (let k = 0; k < cuoi; k++) px[hang[k] * 4 + 3] = 0;
  }
}

// Trả về { px, w, h, hop } đã có kênh trong suốt, hoặc { loi } nếu ảnh không tách được.
async function tachNen(duongDan) {
  const { data: px, info } = await sharp(duongDan)
    .rotate()
    .resize({ width: CANH_XU_LY, height: CANH_XU_LY, fit: 'inside', withoutEnlargement: true })
    .toColourspace('srgb')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const day = Math.max(2, Math.round(Math.min(w, h) * 0.015));
  const vien = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x < day || y < day || x >= w - day || y >= h - day) vien.push(y * w + x);
      else x = w - day - 1;
    }
  }

  // Ảnh đã trong suốt sẵn (PNG tách nền bằng công cụ khác): giữ nguyên, chỉ cắt mép và đổi cỡ.
  const trongSan = vien.filter((i) => px[i * 4 + 3] < 16).length / vien.length > 0.6;
  if (!trongSan) {
    const nen0 = [0, 1, 2].map((c) => trungVi(vien.map((i) => px[i * 4 + c])));
    const kc0 = (i) => Math.hypot(px[i * 4] - nen0[0], px[i * 4 + 1] - nen0[1], px[i * 4 + 2] - nen0[2]);
    const lech = vien.filter((i) => kc0(i) > NGUONG.loang).length / vien.length;
    if (lech > 0.12) {
      return { loi: `viền ảnh không cùng một màu (${Math.round(lech * 100)}% viền lệch màu): nền chưa phẳng, hoặc ly/mặt bàn chạm mép ảnh` };
    }
    const nenTho = loangTuVien(w, h, (i) => kc0(i) < NGUONG.loang);
    const nenTai = banDoNen(px, w, h, nenTho);
    if (!nenTai) return { loi: 'không đo được màu nền' };

    // kc: khoảng cách màu tới nền tại chỗ. toi: với điểm là "nền bị tối đi" (bóng đổ), phần ánh
    // sáng còn lại so với nền (0–1); các điểm khác mang giá trị -1.
    const kc = new Float32Array(w * h);
    const toi = new Float32Array(w * h).fill(-1);
    const b = [0, 0, 0];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        nenTai(x, y, b);
        const r = px[i * 4];
        const g = px[i * 4 + 1];
        const bl = px[i * 4 + 2];
        kc[i] = Math.hypot(r - b[0], g - b[1], bl - b[2]);
        const k = (r * b[0] + g * b[1] + bl * b[2]) / (b[0] * b[0] + b[1] * b[1] + b[2] * b[2] + 1);
        // Bóng thật thường hơi lệch màu so với nền, bóng càng đậm càng lệch: nới sai số theo độ tối.
        const lech = Math.hypot(r - k * b[0], g - k * b[1], bl - k * b[2]);
        if (k < 1 && lech < NGUONG.bong + (1 - k) * 0.2 * Math.hypot(b[0], b[1], b[2])) toi[i] = Math.max(k, 0);
      }
    }
    const nen = loangTuVien(w, h, (i) => kc[i] < NGUONG.tren || toi[i] >= 0);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (!nen[i]) continue;
        if (toi[i] >= 0) {
          // Chênh quá ít so với nền thì coi là nền (nền tối chỉ cần lệch vài mức đã thành "tối đi 20%").
          const m = Math.min(Math.max((kc[i] - 6) / 10, 0), 1);
          const a = (1 - toi[i]) * m * m * (3 - 2 * m);
          px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = 0;
          px[i * 4 + 3] = a < 0.04 ? 0 : Math.round(a * 255);
          continue;
        }
        const t = Math.min(Math.max((kc[i] - NGUONG.duoi) / (NGUONG.tren - NGUONG.duoi), 0), 1);
        const a = t * t * (3 - 2 * t);
        if (a < 0.04) {
          px[i * 4 + 3] = 0;
          continue;
        }
        // Khử viền: trả lại màu thật của vật thể ở những điểm đang lẫn màu nền.
        nenTai(x, y, b);
        for (let c = 0; c < 3; c++) {
          // Chia cho độ đục quá nhỏ sẽ thổi phồng nhiễu ảnh thành đốm, nên chặn dưới ở 0,3.
          px[i * 4 + c] = Math.min(255, Math.max(0, Math.round(b[c] + (px[i * 4 + c] - b[c]) / Math.max(a, 0.3))));
        }
        px[i * 4 + 3] = Math.round(a * 255);
      }
    }
    xoaDomLe(px, w, h);
  }

  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;
  let dac = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = px[(y * w + x) * 4 + 3];
      if (a < 8) continue;
      if (a > 127) dac++;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  const phan = dac / (w * h);
  if (x1 < 0 || phan < 0.02) return { loi: 'sau khi tách không còn lại vật thể nào (ly trùng màu với nền?)' };
  if (phan > 0.85) return { loi: 'không tách được nền (nền không phẳng hoặc không nối liền với viền ảnh)' };
  return { px, w, h, hop: { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 } };
}

const webp = { quality: 86, alphaQuality: 92, effort: 5 };
let xong = 0;
let boQua = 0;
let conMoi = 0;
for (const ten of tep) {
  const vao = path.join(VAO, ten);
  const goc = ten.replace(/\.[^.]+$/, '');
  const laNoi = /-[1-3]$/.test(goc);
  const ra = path.join(RA, `${goc}.webp`);
  if (!LAM_LAI && existsSync(ra) && statSync(ra).mtimeMs >= statSync(vao).mtimeMs) {
    conMoi++;
    continue;
  }
  let kq;
  try {
    kq = await tachNen(vao);
  } catch (e) {
    kq = { loi: `không đọc được file (${e.message})` };
  }
  if (kq.loi) {
    boQua++;
    console.warn(`cat-nen: BỎ QUA ${ten}: ${kq.loi}.`);
    continue;
  }
  mkdirSync(path.join(RA, 'nho'), { recursive: true });
  const cat = await sharp(kq.px, { raw: { width: kq.w, height: kq.h, channels: 4 } }).extract(kq.hop).png().toBuffer();
  if (laNoi) {
    await sharp(cat).resize({ width: CANH_NOI, height: CANH_NOI, fit: 'inside', withoutEnlargement: true }).webp(webp).toFile(ra);
  } else {
    const dat = (k) => sharp(cat).resize({ width: k.rong, height: k.cao, fit: 'contain', position: 'south', background: TRONG }).webp(webp);
    await dat(KHUNG).toFile(ra);
    await dat(KHUNG_NHO).toFile(path.join(RA, 'nho', `${goc}.webp`));
  }
  xong++;
  console.log(`cat-nen: ${ten} -> ${path.relative(process.cwd(), ra)}`);
}
if (xong || boQua) console.log(`cat-nen: tách ${xong} ảnh, bỏ qua ${boQua}, giữ nguyên ${conMoi}.`);
