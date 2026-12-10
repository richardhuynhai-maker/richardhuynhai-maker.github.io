// Bảng màu của một ly, tính từ một màu gốc (màu của ly trong ảnh, hoặc màu ghi tay trong src/mau-ly.json).
// Chỉ là phép tính, không đọc file: dùng được khi dựng trang và khi thử bằng Node.
// Màu tính trong OKLCH (độ sáng L 0–1, độ đậm C, sắc độ h tính bằng độ) để các ly cùng độ sáng trông sáng ngang nhau;
// mọi cặp chữ/nền đều được dò lại độ sáng đến khi đạt tỉ lệ tương phản WCAG đặt ở TUONG_PHAN.

/** Tỉ lệ tương phản tối thiểu: chữ thường trên nền (AAA) và chữ trên nút (AA). */
export const TUONG_PHAN = { chu: 7, nut: 4.5 };

const tuyenTinh = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const veSrgb = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);

/** sRGB 0–255 → OKLab [L, a, b]. */
export function rgbSangOklab(r, g, b) {
  const R = tuyenTinh(r / 255), G = tuyenTinh(g / 255), B = tuyenTinh(b / 255);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabSangTuyenTinh(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const trongDai = (v) => v.every((x) => x >= -1e-4 && x <= 1 + 1e-4);
const rad = (h) => (h * Math.PI) / 180;

/** Độ đậm lớn nhất còn hiện được trên màn hình sRGB ở độ sáng L, sắc độ h. */
export function doDamToiDa(L, h) {
  let thap = 0, cao = 0.4;
  for (let i = 0; i < 22; i++) {
    const giua = (thap + cao) / 2;
    if (trongDai(oklabSangTuyenTinh(L, giua * Math.cos(rad(h)), giua * Math.sin(rad(h))))) thap = giua;
    else cao = giua;
  }
  return thap;
}

/** OKLCH → "#rrggbb". Độ đậm vượt khả năng của sRGB thì được hạ xuống, giữ nguyên độ sáng và sắc độ. */
export function oklchSangHex({ L, C, h }) {
  const l = Math.min(1, Math.max(0, L));
  const c = Math.min(Math.max(0, C), doDamToiDa(l, h));
  const v = oklabSangTuyenTinh(l, c * Math.cos(rad(h)), c * Math.sin(rad(h)));
  return '#' + v.map((x) => Math.round(Math.min(1, Math.max(0, veSrgb(Math.min(1, Math.max(0, x))))) * 255).toString(16).padStart(2, '0')).join('');
}

/** "#rrggbb" hoặc "#rgb" → { L, C, h }. */
export function hexSangOklch(hex) {
  let s = String(hex).trim().replace(/^#/, '');
  if (s.length === 3) s = [...s].map((k) => k + k).join('');
  if (!/^[0-9a-f]{6}$/i.test(s)) throw new Error(`Mã màu không hợp lệ: ${hex}`);
  const [L, a, b] = rgbSangOklab(parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16));
  return { L, C: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
}

/** Độ chói tương đối theo WCAG 2. */
function doChoi(hex) {
  const s = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => tuyenTinh(parseInt(s.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Tỉ lệ tương phản WCAG 2 giữa hai màu hex (1–21). */
export function tiLeTuongPhan(hex1, hex2) {
  const [a, b] = [doChoi(hex1), doChoi(hex2)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

/** Dò độ sáng của chữ (đi về phía huong: +1 sáng hơn, -1 tối hơn) đến khi đủ tương phản với nền. */
function duTuongPhan(chu, nen, can, huong) {
  let m = { ...chu };
  for (let i = 0; i < 60 && tiLeTuongPhan(oklchSangHex(m), nen) < can; i++) {
    m = { ...m, L: Math.min(1, Math.max(0, m.L + huong * 0.012)) };
    if (m.L === 0 || m.L === 1) break;
  }
  return oklchSangHex(m);
}

const kep = (x, thap, cao) => Math.min(cao, Math.max(thap, x));

/** Màu gốc này cho bảng nền tối không: đủ tối, hoặc là màu đỏ đậm (Campari, rượu vang, quả mọng). */
export const laNenToi = ({ L, C, h }) => L < 0.56 || (L < 0.62 && C >= 0.12 && (h <= 40 || h >= 300));

/**
 * Bảng màu của một ly từ màu gốc { L, C, h }. Màu gốc tối (L < 0,56, hoặc đỏ đậm dưới 0,62) cho bảng nền tối, chữ sáng;
 * còn lại cho nền sáng, chữ tối.
 * Trả về đúng các khóa trang chủ dùng (xem src/trang-chu.json): nen, chay, chu_nen, muc, nhan, tren_nhan, kèm toi (nền tối hay không).
 * @param {{ L: number, C: number, h: number }} goc
 */
export function bangMauTuMau(goc) {
  const h = Number.isFinite(goc.h) ? goc.h : 0;
  const C = Math.max(0, goc.C || 0);
  const toi = laNenToi({ L: goc.L, C, h });
  if (toi) {
    const Ln = kep(goc.L * 0.78, 0.22, 0.42);
    const Cn = Math.min(C * 1.05, 0.15);
    const nen = oklchSangHex({ L: Ln, C: Cn, h });
    return {
      nen,
      chay: oklchSangHex({ L: Ln < 0.26 ? 0.86 : 0.72, C: Ln < 0.26 ? Math.min(C, 0.06) : Math.min(C * 1.35, 0.2), h }),
      chu_nen: oklchSangHex({ L: Ln > 0.3 ? Ln - 0.05 : Ln + 0.07, C: Cn * 0.95, h }),
      muc: duTuongPhan({ L: 0.96, C: Math.min(0.03, Cn * 0.25), h }, nen, TUONG_PHAN.chu, 1),
      ...nut({ L: 0.87, C: Math.min(Cn * 0.55, 0.08), h }, { L: 0.24, C: Math.min(Cn * 0.6, 0.07), h }, -1),
      toi,
    };
  }
  const Ln = kep(0.81 + (goc.L - 0.75) * 0.35, 0.78, 0.88);
  const Cn = Math.min(C * 1.1, 0.16);
  const nen = oklchSangHex({ L: Ln, C: Cn, h });
  return {
    nen,
    chay: nen,
    chu_nen: oklchSangHex({ L: Ln - 0.045, C: Cn * 1.12, h }),
    muc: duTuongPhan({ L: 0.27, C: Math.min(Cn * 0.55, 0.07), h }, nen, TUONG_PHAN.chu, -1),
    ...nut({ L: 0.33, C: Math.min(Cn * 0.75, 0.1), h }, { L: 0.95, C: Math.min(Cn * 0.35, 0.045), h }, 1),
    toi,
  };
}

// Nút: nền nút và chữ trên nút; chữ được đẩy về phía huong đến khi đủ tương phản với nền nút.
function nut(nen, chu, huong) {
  const nhan = oklchSangHex(nen);
  return { nhan, tren_nhan: duTuongPhan(chu, nhan, TUONG_PHAN.nut, huong) };
}
