// Tách nền ảnh ly cho trang chủ.
//
// Đầu vào (anh-goc/trang-chu/, đuôi .png, .jpg hoặc .webp), ảnh nào cũng trên nền phẳng một màu:
//   <slug>            một ly           -> public/anh/cat/<slug>.webp (1120×1400, ly đứng sát đáy khung)
//                                         và public/anh/cat/nho/<slug>.webp (480×600, cho thẻ thực đơn)
//                                         và public/anh/cat/ti/<slug>.webp (128×160, cho hàng chọn ly)
//   <slug>-noi        tấm 3 nguyên liệu xếp một hàng ngang -> public/anh/cat/<slug>-1.webp, -2, -3
//                     (đếm từ trái sang phải)
//   <slug>-1, -2, -3  từng nguyên liệu riêng lẻ (thay cho tấm -noi)
//   kien-thuc-1..3    tấm 3 vật xếp một hàng ngang cho thẻ kiến thức -> public/anh/cat/kt/<bài>.webp;
//                     bài nào ứng với vật nào: danh sách "anh" trong "kien_thuc" của src/trang-chu.json
//   ly-trong          ly rỗng ở phần cuối trang -> public/anh/cat/ly-trong.webp
//
// Dấu ngôi sao nhỏ mà ứng dụng Gemini đóng ở góc dưới bên phải ảnh được tự xóa.
//
// Lệnh này tự chạy trước mỗi lần `npm run build` (xem "prebuild" trong package.json), nên chỉ cần
// đặt ảnh vào anh-goc/trang-chu/ rồi đẩy lên GitHub. Thư mục public/anh/cat/ là đồ sinh ra, không
// lưu vào git. Ảnh nào không tách được (nền không phẳng, ly chạm mép...) thì bị bỏ qua kèm lời
// nhắc, và trang chủ vẫn dùng ảnh tách nền tự động (public/anh/ly/, xem scripts/tach-nen-ly.mjs)
// cho ly đó, hoặc ảnh công thức đặt trong khung vòm nếu chưa có.
//
// Cách tách: màu nền lấy từ viền ảnh; vùng nền là vùng nối liền với viền có màu gần màu nền.
// Phần bên trong ly không bị đụng tới, kể cả khi màu nước gần giống màu nền. Mép ly được làm mềm
// và khử viền màu để ly đặt lên nền nào cũng không bị quầng. Bóng đổ của ly (chỗ nền bị tối đi)
// được giữ lại thành bóng đen mờ. Đặt lên đúng màu nền gốc thì ảnh tách ra trông y như ảnh gốc.
//
// Chạy tay: node scripts/cat-nen.mjs [--lai] [--vao=thu-muc] [--ra=thu-muc]
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const thamSo = process.argv.slice(2);
const co = (ten) => thamSo.includes(`--${ten}`);
const giaTri = (ten) => thamSo.find((a) => a.startsWith(`--${ten}=`))?.slice(ten.length + 3);
const VAO = path.resolve(giaTri('vao') ?? 'anh-goc/trang-chu');
const RA = path.resolve(giaTri('ra') ?? 'public/anh/cat');
const LAM_LAI = co('lai');

const KHUNG = { rong: 1120, cao: 1400 };
const KHUNG_NHO = { rong: 480, cao: 600 };
const KHUNG_TI = { rong: 128, cao: 160 };
const CANH_NOI = 420; // cạnh dài nhất của ảnh nguyên liệu bay
const CANH_KT = 560; // cạnh dài nhất của ảnh vật trên thẻ kiến thức
const CANH_LY_TRONG = 900;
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

// Chia phần còn lại thành các mảng liền nhau; xóa đốm nhiễu và dấu ngôi sao của Gemini ở góc dưới
// bên phải. Trả về danh sách mảng còn giữ: { dt (số điểm), x0, y0, x1, y1, ds (vị trí các điểm) }.
function donDep(px, w, h) {
  const nhan = new Int32Array(w * h);
  const hang = new Int32Array(w * h);
  const nhoNhat = Math.max(64, Math.round(w * h * 0.0002));
  const mang = [];
  let soNhan = 0;
  for (let bd = 0; bd < w * h; bd++) {
    if (nhan[bd] || px[bd * 4 + 3] < 8) continue;
    soNhan++;
    let dau = 0;
    let cuoi = 0;
    hang[cuoi++] = bd;
    nhan[bd] = soNhan;
    let x0 = w;
    let y0 = h;
    let x1 = 0;
    let y1 = 0;
    while (dau < cuoi) {
      const i = hang[dau++];
      const x = i % w;
      const y = (i / w) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j < 0 || j >= w * h || nhan[j] || px[j * 4 + 3] < 8) continue;
        nhan[j] = soNhan;
        hang[cuoi++] = j;
      }
    }
    const ds = hang.slice(0, cuoi);
    const ngoiSao = x0 > w * 0.8 && y0 > h * 0.8 && cuoi < w * h * 0.01;
    if (cuoi < nhoNhat || ngoiSao) {
      for (const i of ds) px[i * 4 + 3] = 0;
      continue;
    }
    mang.push({ dt: cuoi, x0, y0, x1, y1, ds });
  }
  return mang;
}

const xoaMang = (px, m) => {
  for (const i of m.ds) px[i * 4 + 3] = 0;
};
const hopCua = (ds) => {
  const x0 = Math.min(...ds.map((m) => m.x0));
  const y0 = Math.min(...ds.map((m) => m.y0));
  const x1 = Math.max(...ds.map((m) => m.x1));
  const y1 = Math.max(...ds.map((m) => m.y1));
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
};

// Một vật: bỏ các mảnh vụn quá nhỏ so với mảng lớn nhất, trả về một khung bao.
function motVat(px, mang) {
  const lonNhat = Math.max(...mang.map((m) => m.dt));
  const giu = mang.filter((m) => m.dt >= lonNhat * 0.005);
  for (const m of mang) if (!giu.includes(m)) xoaMang(px, m);
  return [hopCua(giu)];
}

// Tấm nhiều vật xếp một hàng ngang: gom các mảng chồng nhau theo chiều ngang thành từng vật,
// giữ tối đa `so` vật lớn nhất, trả về khung bao của từng vật theo thứ tự từ trái sang phải.
function nhieuVat(px, w, mang, so) {
  const khe = Math.round(w * 0.012);
  const nhom = [];
  for (const m of [...mang].sort((a, b) => a.x0 - b.x0)) {
    const cuoi = nhom.at(-1);
    if (cuoi && m.x0 <= cuoi.x1 + khe) {
      cuoi.ds.push(m);
      cuoi.x1 = Math.max(cuoi.x1, m.x1);
      cuoi.dt += m.dt;
    } else nhom.push({ ds: [m], x1: m.x1, dt: m.dt });
  }
  const lonNhat = Math.max(...nhom.map((n) => n.dt));
  const giu = nhom
    .filter((n) => n.dt >= lonNhat * 0.04)
    .sort((a, b) => b.dt - a.dt)
    .slice(0, so);
  for (const n of nhom) if (!giu.includes(n)) n.ds.forEach((m) => xoaMang(px, m));
  return giu.sort((a, b) => a.ds[0].x0 - b.ds[0].x0).map((n) => hopCua(n.ds));
}

// Trả về { px, w, h, hops } (kênh trong suốt và khung bao từng vật), hoặc { loi } nếu không tách được.
// so: số vật cần lấy trong ảnh (1 cho ảnh một vật, 3 cho tấm nhiều vật).
async function tachNen(duongDan, so) {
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
  }

  const mang = donDep(px, w, h);
  let dac = 0;
  for (let i = 0; i < w * h; i++) if (px[i * 4 + 3] > 127) dac++;
  const phan = dac / (w * h);
  if (!mang.length || phan < 0.01) return { loi: 'sau khi tách không còn lại vật thể nào (vật trùng màu với nền?)' };
  if (phan > 0.85) return { loi: 'không tách được nền (nền không phẳng hoặc không nối liền với viền ảnh)' };
  const hops = so > 1 ? nhieuVat(px, w, mang, so) : motVat(px, mang);
  if (hops.length < so) console.warn(`cat-nen: ${path.basename(duongDan)}: chỉ tìm thấy ${hops.length}/${so} vật (các vật cần cách nhau một khoảng trống).`);
  return { px, w, h, hops };
}

const webp = { quality: 86, alphaQuality: 92, effort: 5 };
const vua = (canh) => ({ width: canh, height: canh, fit: 'inside', withoutEnlargement: true });
const ghiKhung = (anh, k, ra) =>
  sharp(anh).resize({ width: k.rong, height: k.cao, fit: 'contain', position: 'south', background: TRONG }).webp(webp).toFile(ra);

// Bài kiến thức ứng với từng vật trên ba tấm kien-thuc-1..3, theo thứ tự trái sang phải.
let baiKienThuc = [];
try {
  baiKienThuc = JSON.parse(readFileSync(path.resolve('src/trang-chu.json'), 'utf8')).kien_thuc?.anh ?? [];
} catch {
  /* không có file nội dung: bỏ qua phần ảnh kiến thức */
}

// Ảnh gốc -> số vật cần lấy và danh sách { ra, ghi } cho từng vật.
function keHoach(goc) {
  const tep = (...p) => path.join(RA, ...p);
  let m;
  if ((m = /^kien-thuc-([1-3])$/.exec(goc))) {
    const bai = baiKienThuc.slice((m[1] - 1) * 3, m[1] * 3);
    return { so: 3, ra: bai.map((b) => ({ ra: tep('kt', `${b}.webp`), ghi: (anh, ra) => sharp(anh).resize(vua(CANH_KT)).webp(webp).toFile(ra) })) };
  }
  if ((m = /^(.+)-noi$/.exec(goc))) {
    return { so: 3, ra: [1, 2, 3].map((n) => ({ ra: tep(`${m[1]}-${n}.webp`), ghi: (anh, ra) => sharp(anh).resize(vua(CANH_NOI)).webp(webp).toFile(ra) })) };
  }
  if (/-[1-3]$/.test(goc)) return { so: 1, ra: [{ ra: tep(`${goc}.webp`), ghi: (anh, ra) => sharp(anh).resize(vua(CANH_NOI)).webp(webp).toFile(ra) }] };
  if (goc === 'ly-trong') return { so: 1, ra: [{ ra: tep('ly-trong.webp'), ghi: (anh, ra) => sharp(anh).resize(vua(CANH_LY_TRONG)).webp(webp).toFile(ra) }] };
  return {
    so: 1,
    ra: [
      {
        ra: tep(`${goc}.webp`),
        ghi: async (anh, ra) => {
          await ghiKhung(anh, KHUNG, ra);
          await ghiKhung(anh, KHUNG_NHO, tep('nho', `${goc}.webp`));
          mkdirSync(tep('ti'), { recursive: true });
          await ghiKhung(anh, KHUNG_TI, tep('ti', `${goc}.webp`));
        },
      },
    ],
  };
}

let xong = 0;
let boQua = 0;
let conMoi = 0;
for (const ten of tep) {
  const vao = path.join(VAO, ten);
  const goc = ten.replace(/\.[^.]+$/, '');
  const kh = keHoach(goc);
  if (!kh.ra.length) {
    console.warn(`cat-nen: BỎ QUA ${ten}: src/trang-chu.json chưa ghi bài kiến thức cho tấm này ("kien_thuc" > "anh").`);
    boQua++;
    continue;
  }
  const tgVao = statSync(vao).mtimeMs;
  if (!LAM_LAI && kh.ra.every((r) => existsSync(r.ra) && statSync(r.ra).mtimeMs >= tgVao)) {
    conMoi++;
    continue;
  }
  let kq;
  try {
    kq = await tachNen(vao, kh.so);
  } catch (e) {
    kq = { loi: `không đọc được file (${e.message})` };
  }
  if (kq.loi) {
    boQua++;
    console.warn(`cat-nen: BỎ QUA ${ten}: ${kq.loi}.`);
    continue;
  }
  const goc4 = sharp(kq.px, { raw: { width: kq.w, height: kq.h, channels: 4 } }).png();
  const toan = await goc4.toBuffer();
  for (const [k, hop] of kq.hops.entries()) {
    const r = kh.ra[k];
    if (!r) break;
    mkdirSync(path.dirname(r.ra), { recursive: true });
    mkdirSync(path.join(RA, 'nho'), { recursive: true });
    const anh = await sharp(toan).extract(hop).png().toBuffer();
    await r.ghi(anh, r.ra);
    console.log(`cat-nen: ${ten} -> ${path.relative(process.cwd(), r.ra)}`);
  }
  xong++;
}
if (xong || boQua) console.log(`cat-nen: xử lý ${xong} ảnh, bỏ qua ${boQua}, giữ nguyên ${conMoi}.`);
