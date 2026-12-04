// Các hàm dùng chung, chỉ dựa vào thư viện có sẵn của Node.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

export function lietKeTep(thuMuc) {
  return readdirSync(thuMuc, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
    .flatMap((muc) => {
      const tep = path.join(thuMuc, muc.name);
      return muc.isDirectory() ? lietKeTep(tep) : muc.isFile() ? [tep] : [];
    });
}

export function giaiMaEntity(chuoi) {
  const ten = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: '\u00a0' };
  // Chỉ giải mã một lần: &amp;quot; phải thành &quot;, không thành dấu nháy.
  return chuoi.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi, (goc, ma) => {
    if (!ma.startsWith('#')) return ten[ma.toLowerCase()];
    const so = ma[1].toLowerCase() === 'x' ? parseInt(ma.slice(2), 16) : Number(ma.slice(1));
    return so > 0 && so <= 0x10ffff && !(so >= 0xd800 && so <= 0xdfff)
      ? String.fromCodePoint(so) : '\ufffd';
  });
}

/** Tách thẻ và thuộc tính, không tìm href/src bằng regex trên toàn bộ HTML. */
export function docHtml(vanBan) {
  const cacThe = [];
  const doanTho = new Set(['script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noembed', 'noframes']);
  let viTri = 0;
  let trongMau = 0;
  let dauVanBan = 0;
  while (viTri < vanBan.length) {
    // Template có thể chứa đoạn JS minh họa: const mau = '<a href="...">'.
    // Chỉ bỏ chuỗi được trích dẫn trong văn bản; thẻ <a> thật vẫn được đọc.
    const kyTu = vanBan[viTri];
    if (trongMau && /["'`]/.test(kyTu)) {
      const truoc = vanBan.slice(dauVanBan, viTri);
      const sau = vanBan.slice(viTri + 1);
      if (/(?:[=(:,\[]|\breturn)\s*$/.test(truoc) || (!truoc.trim() && /^\s*</.test(sau))) {
        let cuoi = viTri + 1;
        while (cuoi < vanBan.length) {
          if (vanBan[cuoi] === '\\') { cuoi += 2; continue; }
          if (vanBan[cuoi++] === kyTu) break;
        }
        viTri = cuoi;
        continue;
      }
    }
    if (kyTu !== '<') { viTri++; continue; }
    if (vanBan.startsWith('<!--', viTri)) {
      const cuoi = vanBan.indexOf('-->', viTri + 4);
      viTri = cuoi < 0 ? vanBan.length : cuoi + 3;
      continue;
    }
    if (/^<!|^<\?/.test(vanBan.slice(viTri, viTri + 2))) {
      const cuoi = vanBan.indexOf('>', viTri + 2);
      viTri = cuoi < 0 ? vanBan.length : cuoi + 1;
      continue;
    }
    const khop = /^<(\/?)\s*([a-z][\w:-]*)(?=[\s/>])/i.exec(vanBan.slice(viTri));
    if (!khop) { viTri++; continue; }
    const ten = khop[2].toLowerCase();
    const dong = Boolean(khop[1]);
    const batDau = viTri;
    viTri += khop[0].length;
    const thuocTinh = Object.create(null);
    while (viTri < vanBan.length) {
      while (/\s/.test(vanBan[viTri] ?? '') && viTri < vanBan.length) viTri++;
      if (vanBan[viTri] === '>') { viTri++; break; }
      if (vanBan.startsWith('/>', viTri)) { viTri += 2; break; }
      const tenThuocTinh = /^[^\s=/>]+/.exec(vanBan.slice(viTri));
      if (!tenThuocTinh) { viTri++; continue; }
      const khoa = tenThuocTinh[0].toLowerCase();
      viTri += tenThuocTinh[0].length;
      while (/\s/.test(vanBan[viTri] ?? '') && viTri < vanBan.length) viTri++;
      let giaTri = '';
      if (vanBan[viTri] === '=') {
        viTri++;
        while (/\s/.test(vanBan[viTri] ?? '') && viTri < vanBan.length) viTri++;
        const nhay = vanBan[viTri];
        if (nhay === '"' || nhay === "'") {
          const cuoi = vanBan.indexOf(nhay, viTri + 1);
          giaTri = vanBan.slice(viTri + 1, cuoi < 0 ? vanBan.length : cuoi);
          viTri = cuoi < 0 ? vanBan.length : cuoi + 1;
        } else {
          const khongNhay = /^[^\s>]+/.exec(vanBan.slice(viTri));
          giaTri = khongNhay?.[0] ?? '';
          viTri += giaTri.length;
        }
      }
      if (!Object.hasOwn(thuocTinh, khoa)) thuocTinh[khoa] = giaiMaEntity(giaTri);
    }
    if (dong) {
      if (ten === 'template') trongMau = Math.max(0, trongMau - 1);
      // Vị trí thẻ đóng </head> thật đầu tiên; comment, script và chuỗi trong template đã bị bỏ qua ở trên.
      if (ten === 'head' && !trongMau && cacThe.cuoiHead === undefined) cacThe.cuoiHead = batDau;
      dauVanBan = viTri;
      continue;
    }
    const the = { ten, thuocTinh, trongMau: trongMau > 0, viTri: batDau, noiDung: '' };
    cacThe.push(the);
    if (ten === 'template') trongMau++;
    if (doanTho.has(ten)) {
      // Mọi loại script đều là văn bản thô, kể cả application/json và JSON-LD.
      const dongThe = new RegExp(`</${ten}\\s*>`, 'gi');
      dongThe.lastIndex = viTri;
      const cuoi = dongThe.exec(vanBan);
      the.noiDung = vanBan.slice(viTri, cuoi ? cuoi.index : vanBan.length);
      viTri = cuoi ? dongThe.lastIndex : vanBan.length;
    }
    dauVanBan = viTri;
  }
  return cacThe;
}

/** Tách ứng viên srcset; dấu phẩy bên trong URL (nhất là data:) không phải dấu ngăn. */
export function docSrcset(chuoi) {
  const ketQua = [];
  let viTri = 0;
  while (viTri < chuoi.length) {
    while (viTri < chuoi.length && /[\s,]/.test(chuoi[viTri])) viTri++;
    const dau = viTri;
    while (viTri < chuoi.length && !/\s/.test(chuoi[viTri])) viTri++;
    let url = chuoi.slice(dau, viTri);
    if (!url) break;
    if (url.endsWith(',')) {
      url = url.replace(/,+$/, '');
    } else {
      let ngoac = 0;
      while (viTri < chuoi.length) {
        const kyTu = chuoi[viTri++];
        if (kyTu === '(') ngoac++;
        if (kyTu === ')') ngoac--;
        if (kyTu === ',' && ngoac <= 0) break;
      }
    }
    if (url) ketQua.push(url);
  }
  return ketQua;
}

/**
 * Khoảng độ dài [tối thiểu, tối đa] của title và meta description: ngưỡng biên tập của dự án để Google ít cắt
 * đoạn hiện trên kết quả tìm kiếm (Google đo theo độ rộng hiển thị và có thể tự viết lại đoạn trích).
 * Khai báo một lần ở src/gioi-han-seo.json, src/lib/site.ts cũng đọc file này.
 */
const gioiHanSeo = JSON.parse(readFileSync(new URL('../src/gioi-han-seo.json', import.meta.url), 'utf8'));
export const GIOI_HAN = { tieuDe: gioiHanSeo.tieu_de, moTa: gioiHanSeo.mo_ta };

/** Độ dài tính theo ký tự Unicode (dạng NFC, gộp khoảng trắng), không theo đơn vị UTF-16. */
export const doDai = (chuoi) => [...chuoi.normalize('NFC').replace(/\s+/g, ' ').trim()].length;

/** Mô tả lỗi độ dài, hoặc chuỗi rỗng nếu chuỗi nằm trong khoảng [toiThieu, toiDa]. */
export function saiDoDai(chuoi, [toiThieu, toiDa]) {
  const n = doDai(chuoi);
  return n > toiDa ? `dài ${n} ký tự, tối đa ${toiDa}` : n < toiThieu ? `chỉ ${n} ký tự, tối thiểu ${toiThieu}` : '';
}

export function laLienKetNgoai(url) {
  return /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(url);
}

export function baoKetQua(loi, tongKet) {
  if (loi.length) {
    // Mỗi lỗi đúng một dòng, ngay cả khi dữ liệu lỗi chứa xuống dòng.
    for (const dong of loi) console.error(dong.replace(/[\r\n]+/g, ' '));
    process.exitCode = 1;
  } else {
    console.log(tongKet);
  }
}
