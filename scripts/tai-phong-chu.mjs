// Tải phông chữ từ Google Fonts về đặt ngay trên website (public/phong-chu/), chỉ giữ các ký tự cần dùng.
//
// Vì sao: tải phông từ Google Fonts thì trình duyệt phải mở thêm hai tên miền (fonts.googleapis.com, fonts.gstatic.com)
// trước khi hiện chữ, và mỗi kiểu chữ bị chia làm 3 file (latin, latin-ext, vietnamese), tổng gần 700 KB ở trang chủ.
// Ở đây mỗi kiểu chữ là một file, chỉ chứa: chữ Latin không dấu, toàn bộ chữ tiếng Việt, dấu câu thường gặp
// và mọi ký tự đang có trong nội dung (src/). Trục độ đậm, độ rộng chỉ giữ khoảng website thật sự dùng.
//
// Đầu ra (lưu vào git, build không cần mạng):
//   public/phong-chu/*.woff2   các file phông
//   src/styles/phong-chu.css   khai báo @font-face, nạp ở src/layouts/Goc.astro
//
// Phông Google gửi về vẫn chứa cả dải độ đậm, độ rộng của phông gốc; bước cuối dùng fontTools (Python) cắt lại
// đúng khoảng ghi trong khai báo, file nhỏ đi nhiều lần.
//
// Chạy lại khi thêm phông, đổi độ đậm, hoặc nội dung có ký tự lạ mới (ký tự thiếu sẽ hiện bằng phông dự phòng):
//   pip install fonttools brotli
//   node scripts/tai-phong-chu.mjs            (PYTHON=đường-dẫn-python nếu fontTools nằm trong môi trường riêng)
// Cần mạng tới fonts.googleapis.com và fonts.gstatic.com, và lệnh curl.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/** Tên file ra → yêu cầu gửi Google Fonts (cú pháp css2). Đổi độ đậm, độ rộng ở đây. */
const PHONG = {
  // chữ thân bài toàn site
  'be-vietnam-pro': 'Be+Vietnam+Pro:wght@400;500;600;700',
  // tiêu đề các trang thường
  lora: 'Lora:wght@600..700',
  // chữ nền rất to (đậm 900, rộng 125%) và nhãn đậm hẹp (800, rộng 80%; CSS ghi 75–90% đều dùng bản này)
  archivo: 'Archivo:wdth,wght@80,800;125,900',
  // tiêu đề tên ly, cỡ chữ quang học 72 (hợp chữ to), có chữ nghiêng ở bảng "Pha ly này"
  fraunces: 'Fraunces:ital,opsz,wght@0,72,400..500;1,72,400',
  // nhãn nhỏ kiểu máy đánh chữ
  'jetbrains-mono': 'JetBrains+Mono:wght@400..600',
};

const VIET = 'aàáảãạăằắẳẵặâầấẩẫậbcdđeèéẻẽẹêềếểễệfghiìíỉĩịjklmnoòóỏõọôồốổỗộơờớởỡợpqrstuùúủũụưừứửữựvwxyỳýỷỹỵz';
const DAU_CAU = ' !"#$%&\'()*+,-./0123456789:;<=>?@[\\]^_`{|}~ ‘’“”–—…·•→←↑↓↗✓✗×÷°±½¼¾€₫%‰№™©®«»‹›';
function boKyTu() {
  const s = new Set([...VIET, ...VIET.toUpperCase(), ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ...DAU_CAU]);
  const duyet = (thuMuc) => {
    for (const ten of readdirSync(thuMuc)) {
      const p = path.join(thuMuc, ten);
      if (statSync(p).isDirectory()) duyet(p);
      else if (/\.(json|md|astro|ts|js|mjs|css)$/.test(ten)) for (const c of readFileSync(p, 'utf8')) s.add(c);
    }
  };
  duyet('src');
  // bỏ ký tự điều khiển, chữ không phải Latin hay tiếng Việt (biểu tượng cảm xúc để phông của máy lo)
  return [...s].filter((c) => {
    const m = c.codePointAt(0);
    return m >= 0x20 && m !== 0x7f && m < 0x2c00 && !(m >= 0x300 && m < 0x370 && !/[̣̀́̃̉]/.test(c));
  }).sort().join('');
}

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
const tai = (url, ra) => execFileSync('curl', ['-sSfL', '-A', UA, ...(ra ? ['-o', ra] : []), url], { encoding: ra ? undefined : 'utf8', maxBuffer: 1 << 24 });

// Cắt trục biến thiên của phông về đúng khoảng trong khai báo (ví dụ wght 400–500), rồi lưu lại dạng woff2.
const PY = process.env.PYTHON || 'python3';
const CAT_TRUC = `
import sys, json
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
tep, truc = sys.argv[1], json.loads(sys.argv[2])
f = TTFont(tep)
if 'fvar' in f:
    co = {a.axisTag for a in f['fvar'].axes}
    gioi = {k: (v[0] if v[0] == v[1] else tuple(v)) for k, v in truc.items() if k in co}
    if gioi:
        f = instancer.instantiateVariableFont(f, gioi)
f.flavor = 'woff2'
f.save(tep)
`;
const khoang = (s, donVi = '') => {
  const so = (s ?? '').replaceAll(donVi, '').trim().split(/\s+/).filter(Boolean).map(Number);
  return so.length ? [so[0], so[so.length - 1]] : null;
};

const KY_TU = boKyTu();
const RA = 'public/phong-chu';
rmSync(RA, { recursive: true, force: true });
mkdirSync(RA, { recursive: true });
let css = `/* Sinh bởi scripts/tai-phong-chu.mjs, đừng sửa tay. Phông từ Google Fonts (giấy phép SIL Open Font License), chỉ giữ ${[...KY_TU].length} ký tự cần dùng. */\n`;
let tong = 0;
for (const [ten, yeuCau] of Object.entries(PHONG)) {
  const goc = tai(`https://fonts.googleapis.com/css2?family=${yeuCau}&display=swap&text=${encodeURIComponent(KY_TU)}`);
  const khoi = goc.match(/@font-face\s*{[^}]*}/g) ?? [];
  if (!khoi.length) throw new Error(`Không nhận được phông ${ten}`);
  for (const k of khoi) {
    const kieu = /font-style:\s*italic/.test(k) ? '-nghieng' : '';
    const dam = (k.match(/font-weight:\s*([\d ]+);/)?.[1] ?? '').trim().replace(/\s+/g, '-');
    const tep = `${ten}${kieu}${khoi.length > 1 && !kieu ? `-${dam}` : ''}.woff2`;
    const url = k.match(/url\(([^)]+)\)/)[1];
    tai(url, path.join(RA, tep));
    const truc = {};
    const wght = khoang(k.match(/font-weight:\s*([\d ]+);/)?.[1]);
    const wdth = khoang(k.match(/font-stretch:\s*([\d% ]+);/)?.[1], '%');
    if (wght) truc.wght = wght;
    if (wdth) truc.wdth = wdth;
    execFileSync(PY, ['-c', CAT_TRUC, path.join(RA, tep), JSON.stringify(truc)]);
    const kb = statSync(path.join(RA, tep)).size / 1024;
    tong += kb;
    console.log(`  ${tep.padEnd(30)} ${kb.toFixed(0)} KB`);
    css += k
      .replace(/url\([^)]+\)/, `url(/phong-chu/${tep})`)
      .replace(/\s*unicode-range:[^;]*;/, '')
      .replace(/font-display:\s*\w+;/, 'font-display: swap;') + '\n';
  }
}
writeFileSync('src/styles/phong-chu.css', css);
console.log(`Xong: ${tong.toFixed(0)} KB tất cả, ${[...KY_TU].length} ký tự.`);
