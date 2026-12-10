// Màu riêng của từng ly, dùng khi dựng trang (trang chủ, danh sách công thức, trang công thức).
// Thứ tự ưu tiên: bảng màu chỉnh tay của ly trên sân khấu trang chủ (src/trang-chu.json) → màu gốc ghi tay trong src/mau-ly.json
// → màu đọc tự động từ ảnh công thức (public/anh/nho/). Muốn đổi màu một ly: thêm "slug": "#mã-màu" vào src/mau-ly.json.
// Đọc ảnh cần thư viện sharp (đi kèm Astro); không nạp được thì mọi ly dùng màu MAC_DINH, trang vẫn dựng được.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { bangMauTuMau, hexSangOklch, laNenToi, rgbSangOklab } from './bang-mau.js';

const goc = process.cwd();
const docJson = (p) => JSON.parse(readFileSync(path.join(goc, p), 'utf8'));

/** Màu gốc khi không đọc được ảnh: hổ phách của quầy bar. */
export const MAC_DINH = '#c98a3a';

// Ảnh công thức đều chụp cùng một kiểu: ly đứng giữa, sau lưng là tường xanh đậm có đèn mờ, dưới là quầy gỗ.
// Hai dải ở mép trái và phải chỉ có tường và quầy. Ảnh được chia thành các băng ngang; trong mỗi băng, màu nào ở khung giữa
// nhiều hơn hẳn ở hai mép thì thuộc về ly (nước, đá, đồ trang trí), màu có ở cả hai nơi (tường, đèn, quầy) tự triệt tiêu.
const KHUNG = { rong: 240, cao: 160, mep: 0.18, giua: [0.36, 0.64], doc: [0.03, 0.9], soBang: 10 };
// Ô lưới OKLab (bước theo L, a, b).
const BUOC = [0.05, 0.025, 0.025];
/** Dưới mức độ đậm này coi là không màu (đá, thủy tinh, ánh đèn trắng). */
const KHONG_MAU = 0.03;

let sharp;
async function napSharp() {
  if (sharp !== undefined) return sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    sharp = null;
    console.warn('mau-ly: không nạp được thư viện "sharp", mọi ly dùng màu mặc định.');
  }
  return sharp;
}

const oLuoi = (L, a, b) => `${Math.round(L / BUOC[0])},${Math.round(a / BUOC[1])},${Math.round(b / BUOC[2])}`;
const sacDo = (a, b) => ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
const lechSac = (h1, h2) => Math.abs(((h1 - h2 + 540) % 360) - 180);

/**
 * Màu chính của ly trong một ảnh công thức: { L, C, h, phan, nhom } hoặc null khi không đọc được ảnh.
 * phan = phần khung giữa thuộc về nhóm màu được chọn (0–1); nhom = "toi" (nước sẫm như cola, cà phê) hoặc "mau".
 * @param {string} tep đường dẫn file ảnh
 */
export async function mauGocCuaAnh(tep) {
  const s = await napSharp();
  if (!s) return null;
  let px;
  try {
    px = await s(tep).resize(KHUNG.rong, KHUNG.cao, { fit: 'fill' }).removeAlpha().raw().toBuffer();
  } catch {
    return null;
  }
  const { rong: W, cao: H } = KHUNG;
  const lab = new Float32Array(W * H * 3);
  for (let i = 0; i < W * H; i++) lab.set(rgbSangOklab(px[i * 3], px[i * 3 + 1], px[i * 3 + 2]), i * 3);

  const mep = Math.round(W * KHUNG.mep);
  const [x0, x1] = KHUNG.giua.map((t) => Math.round(W * t));
  const [y0, y1] = KHUNG.doc.map((t) => Math.round(H * t));
  // o: ô lưới → { w: số điểm ảnh dư ở khung giữa, L, a, b: tổng màu của các điểm ở khung giữa thuộc ô, n }
  const o = new Map();
  let tongGiua = 0;
  for (let k = 0; k < KHUNG.soBang; k++) {
    const ya = y0 + Math.round(((y1 - y0) * k) / KHUNG.soBang), yb = y0 + Math.round(((y1 - y0) * (k + 1)) / KHUNG.soBang);
    const giua = new Map(), canh = new Map();
    let nGiua = 0, nCanh = 0;
    for (let y = ya; y < yb; y++)
      for (let x = 0; x < W; x++) {
        const laGiua = x >= x0 && x < x1, laMep = x < mep || x >= W - mep;
        if (!laGiua && !laMep) continue;
        const i = (y * W + x) * 3, L = lab[i], a = lab[i + 1], b = lab[i + 2];
        const khoa = oLuoi(L, a, b);
        if (laMep) { canh.set(khoa, (canh.get(khoa) || 0) + 1); nCanh++; continue; }
        nGiua++;
        const g = giua.get(khoa) || { n: 0, L: 0, a: 0, b: 0 };
        g.n++; g.L += L; g.a += a; g.b += b;
        giua.set(khoa, g);
      }
    tongGiua += nGiua;
    for (const [khoa, g] of giua) {
      const du = g.n - ((canh.get(khoa) || 0) * nGiua) / nCanh;
      if (du <= 0) continue;
      const t = o.get(khoa) || { w: 0, n: 0, L: 0, a: 0, b: 0 };
      t.w += du; t.n += g.n; t.L += g.L; t.a += g.a; t.b += g.b;
      o.set(khoa, t);
    }
  }

  // Gom các ô dư thành nhóm: "toi" (nước sẫm) hoặc theo sắc độ (mỗi nhóm rộng 30°). Ô không màu không vào nhóm nào.
  const cacO = [...o.values()].map((t) => {
    const L = t.L / t.n, a = t.a / t.n, b = t.b / t.n;
    return { w: t.w, L, a, b, C: Math.hypot(a, b), h: sacDo(a, b) };
  });
  // Nước sẫm: tối và ngả nâu đỏ (cola, cà phê, rượu nâu). Ô tối ngả xanh ô liu là tường nhìn qua thủy tinh, không tính.
  const laToi = (c) => c.L < 0.34 && c.C < 0.12 && c.C >= 0.02 && c.h >= 15 && c.h <= 75;
  const SO_O = 72;
  const cot = new Float64Array(SO_O);
  let diemToi = 0;
  for (const c of cacO) {
    if (c.L < 0.34) { if (laToi(c)) diemToi += c.w; }
    else if (c.C >= KHONG_MAU) cot[Math.floor(c.h / 5) % SO_O] += c.w * (c.C + 0.02);
  }
  let dinh = 0, cao = -1;
  for (let i = 0; i < SO_O; i++) {
    let v = 0;
    for (let d = -3; d <= 3; d++) v += cot[(i + d + SO_O) % SO_O] * (4 - Math.abs(d));
    if (v > cao) [cao, dinh] = [v, i];
  }
  const hDinh = (dinh + 0.5) * 5;
  const nhomMau = cacO.filter((c) => c.L >= 0.34 && c.C >= KHONG_MAU && lechSac(c.h, hDinh) <= 15);
  const wMau = nhomMau.reduce((t, c) => t + c.w, 0);
  // Nước sẫm thắng khi phủ ít nhất 18% khung giữa và không ít hơn nhóm màu mạnh nhất.
  const nhom = diemToi >= tongGiua * 0.18 && diemToi >= wMau ? cacO.filter(laToi) : nhomMau;
  if (!nhom.length) return { L: 0.86, C: 0, h: 0, phan: 0, nhom: 'mau' };
  let sw = 0, sL = 0, sa = 0, sb = 0, sC = 0;
  for (const c of nhom) { sw += c.w; sL += c.L * c.w; sa += c.a * c.w; sb += c.b * c.w; sC += c.C * c.w; }
  return { L: sL / sw, C: sC / sw, h: sacDo(sa, sb), phan: sw / tongGiua, nhom: nhom === nhomMau ? 'mau' : 'toi' };
}

let ghiTay;
const daTinh = new Map();

/**
 * Bảng màu của một công thức (các khóa như bangMauTuMau), có thêm goc = mã màu gốc đã dùng.
 * @param {{ slug: string, anh: string }} d dữ liệu công thức
 */
export function layMauLy(d) {
  if (!daTinh.has(d.slug)) daTinh.set(d.slug, tinhMau(d));
  return daTinh.get(d.slug);
}

async function tinhMau(d) {
  ghiTay ??= {
    sanKhau: Object.fromEntries(docJson('src/trang-chu.json').ly.map((l) => [l.slug, l.mau])),
    rieng: docJson('src/mau-ly.json').mau,
  };
  const tay = ghiTay.sanKhau[d.slug];
  if (tay) return { ...bangMauTuMau(hexSangOklch(tay.nen)), ...tay, goc: tay.nen, toi: laNenToi(hexSangOklch(tay.nen)) };
  if (ghiTay.rieng[d.slug]) return { ...bangMauTuMau(hexSangOklch(ghiTay.rieng[d.slug])), goc: ghiTay.rieng[d.slug] };
  const m = await mauGocCuaAnh(path.join(goc, 'public', 'anh', 'nho', d.anh));
  const mau = m ?? hexSangOklch(MAC_DINH);
  return { ...bangMauTuMau(mau), goc: null };
}
