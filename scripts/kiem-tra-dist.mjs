// Kiểm tra đầu ra tĩnh sau build, hoàn toàn không truy cập mạng.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { GIOI_HAN, baoKetQua, docHtml, docSrcset, doDai, giaiMaEntity, laLienKetNgoai, lietKeTep, saiDoDai } from './thu-vien-kiem-tra.mjs';

const thuMuc = path.resolve(process.argv[2] ?? 'dist');
const loi = [];
const baoLoi = (tep, vanDe) => loi.push(`${tep}: ${vanDe}`);
const doc = (tep) => readFileSync(path.join(thuMuc, tep), 'utf8');

function duongDanTrang(tep) {
  const duongDan = `/${tep.split('/').map(encodeURIComponent).join('/')}`;
  return duongDan.replace(/\/index\.html$/i, '/');
}

function chay() {
  // Cấu hình luôn ở cạnh mã nguồn, độc lập với cwd và thư mục dist được truyền vào.
  const cauHinh = JSON.parse(readFileSync(new URL('../src/cau-hinh.json', import.meta.url), 'utf8'));
  if (typeof cauHinh.dia_chi_web !== 'string') throw new Error('src/cau-hinh.json thiếu dia_chi_web kiểu chuỗi');
  const urlGoc = cauHinh.dia_chi_web.replace(/\/+$/, '');
  const diaChiGoc = new URL(urlGoc);
  if (!['http:', 'https:'].includes(diaChiGoc.protocol) || diaChiGoc.search || diaChiGoc.hash) {
    throw new Error('dia_chi_web phải là URL HTTP(S), không có query hoặc fragment');
  }
  const cacTep = new Set(lietKeTep(thuMuc).map((tep) => path.relative(thuMuc, tep).split(path.sep).join('/')));
  const cacTrang = new Map();
  const boNhoThe = new Map();
  let soBoQua = 0;
  function layThe(tep) {
    if (!boNhoThe.has(tep)) boNhoThe.set(tep, docHtml(doc(tep)));
    return boNhoThe.get(tep);
  }
  for (const tep of cacTep) {
    if (!/\.html$/i.test(tep)) continue;
    const cacThe = layThe(tep);
    if (!cacThe.some((the) => the.ten === 'html' && !the.trongMau)) { soBoQua++; continue; }
    cacTrang.set(tep, cacThe);
  }
  // File HTML không có <html> (ví dụ file xác minh Search Console) được bỏ qua, nhưng trang 404 phải là trang đầy đủ.
  if (!cacTrang.has('404.html')) baoLoi('404.html', 'thiếu trang 404 đầy đủ (có thẻ <html>)');

  function timTep(duongDan) {
    // URL dùng dấu / cả trên Windows; từ chối NUL và đường dẫn vượt thư mục gốc.
    const daGiaiMa = decodeURIComponent(duongDan);
    if (/[\0\\]/.test(daGiaiMa)) throw new Error('đường dẫn chứa NUL hoặc dấu gạch chéo ngược');
    const cacDoan = [];
    for (const doan of daGiaiMa.split('/')) {
      if (!doan || doan === '.') continue;
      if (doan === '..') {
        if (!cacDoan.length) throw new Error('đường dẫn vượt thư mục dist');
        cacDoan.pop();
      } else cacDoan.push(doan);
    }
    const tep = cacDoan.join('/');
    const tepIndex = tep ? `${tep}/index.html` : 'index.html';
    const ungVien = daGiaiMa.endsWith('/') ? [tepIndex]
      : path.posix.extname(tep) ? [tep] : [tep, tepIndex];
    return ungVien.find((ten) => cacTep.has(ten));
  }

  const mocTrang = new Map();
  function coMoc(tep, moc) {
    if (!mocTrang.has(tep)) {
      const cacMoc = new Set();
      // SVG cũng có thể là đích /favicon.svg#bieu-tuong.
      if (/\.(?:html?|svg|xml)$/i.test(tep) || !path.posix.extname(tep)) for (const the of layThe(tep)) {
        if (the.trongMau) continue;
        for (const khoa of ['id', 'name']) if (Object.hasOwn(the.thuocTinh, khoa)) cacMoc.add(the.thuocTinh[khoa]);
      }
      mocTrang.set(tep, cacMoc);
    }
    return mocTrang.get(tep).has(moc);
  }

  function kiemTraLienKet(tep, thuocTinh, giaTri) {
    const lien = giaTri.trim();
    if (laLienKetNgoai(lien)) return;
    try {
      // URL loại query, giải quyết ../ và giữ fragment tách biệt với tên file.
      const url = new URL(lien, `https://noi-bo.invalid${duongDanTrang(tep)}`);
      const dich = timTep(url.pathname);
      if (!dich) { baoLoi(tep, `${thuocTinh} trỏ tới file không tồn tại: ${giaTri}`); return; }
      const moc = decodeURIComponent(url.hash.slice(1));
      if (moc && moc !== 'top' && !coMoc(dich, moc)) {
        baoLoi(tep, `${thuocTinh} có fragment không tồn tại #${moc} trong ${dich}: ${giaTri}`);
      }
    } catch (loiUrl) {
      baoLoi(tep, `${thuocTinh} có URL không hợp lệ: ${giaTri} (${loiUrl.message})`);
    }
  }

  const theoTieuDe = new Map();
  const theoMoTa = new Map();
  for (const [tep, cacThe] of cacTrang) {
    const theTrang = cacThe.filter((the) => !the.trongMau);
    const theHtml = theTrang.filter((the) => the.ten === 'html');
    if (theHtml.some((the) => the.thuocTinh.lang !== 'vi')) baoLoi(tep, '<html> phải có lang="vi"');
    const soH1 = theTrang.filter((the) => the.ten === 'h1').length;
    if (soH1 !== 1) baoLoi(tep, `cần đúng 1 thẻ <h1>, tìm thấy ${soH1}`);
    // Chỉ title và meta description trong <head> là của trang; <title> trong SVG ở thân trang thì bỏ qua.
    // cuoiHead do docHtml ghi lúc gặp thẻ đóng thật, nên "</head>" trong comment hay script không tính.
    const cuoiHead = cacThe.cuoiHead;
    if (cuoiHead === undefined) baoLoi(tep, 'thiếu thẻ đóng </head>');
    const theHead = theTrang.filter((the) => cuoiHead === undefined || the.viTri < cuoiHead);
    const tieuDe = theHead.filter((the) => the.ten === 'title');
    if (!tieuDe.length || tieuDe.some((the) => !giaiMaEntity(the.noiDung).trim())) baoLoi(tep, '<title> thiếu hoặc rỗng');
    const moTa = theHead.filter((the) => the.ten === 'meta' && the.thuocTinh.name?.toLowerCase() === 'description');
    if (!moTa.length || moTa.some((the) => !the.thuocTinh.content?.trim())) baoLoi(tep, '<meta name="description"> thiếu hoặc content rỗng');
    // Đoạn hiện trên Google: trong ngưỡng độ dài GIOI_HAN, và mỗi trang một tiêu đề, một mô tả riêng.
    if (tieuDe.length !== 1 || moTa.length !== 1) baoLoi(tep, `cần đúng 1 <title> và 1 meta description trong <head>, tìm thấy ${tieuDe.length} và ${moTa.length}`);
    for (const [loai, cacChu, gioiHan, nhom] of [
      ['<title>', tieuDe.map((the) => giaiMaEntity(the.noiDung)), GIOI_HAN.tieuDe, theoTieuDe],
      ['meta description', moTa.map((the) => the.thuocTinh.content ?? ''), GIOI_HAN.moTa, theoMoTa],
    ]) for (const chu of cacChu) {
      if (!chu.trim()) continue;
      const sai = saiDoDai(chu, gioiHan);
      if (sai) baoLoi(tep, `${loai} ${sai}: ${chu}`);
      const khoa = chu.normalize('NFC').replace(/\s+/g, ' ').trim();
      nhom.set(khoa, [...(nhom.get(khoa) ?? []), tep]);
    }
    if (tep !== '404.html') {
      const canonical = theTrang.filter((the) => the.ten === 'link' && the.thuocTinh.rel?.toLowerCase().split(/\s+/).includes('canonical'));
      const canCo = urlGoc + duongDanTrang(tep);
      if (canonical.length !== 1 || canonical[0].thuocTinh.href !== canCo) {
        baoLoi(tep, `canonical phải là ${canCo}; nhận ${canonical.map((the) => the.thuocTinh.href ?? '(thiếu href)').join(', ') || '(thiếu)'}`);
      }
    }
    for (const the of cacThe) {
      const tt = the.thuocTinh;
      if (the.ten === 'script' && tt.type?.trim().toLowerCase() === 'application/ld+json') {
        try { JSON.parse(the.noiDung); } catch (loiJson) {
          baoLoi(tep, `JSON-LD không hợp lệ: ${loiJson.message}`);
        }
      }
      if (the.ten === 'img' && !Object.hasOwn(tt, 'alt')) baoLoi(tep, `<img> thiếu thuộc tính alt (src=${tt.src ?? '(không có)'})`);
      for (const khoa of ['href', 'src']) if (Object.hasOwn(tt, khoa)) kiemTraLienKet(tep, khoa, tt[khoa]);
      if (Object.hasOwn(tt, 'srcset')) for (const url of docSrcset(tt.srcset)) kiemTraLienKet(tep, 'srcset', url);
    }
  }

  for (const [loai, nhom] of [['<title>', theoTieuDe], ['meta description', theoMoTa]]) {
    for (const [chu, cacTep] of nhom) if (cacTep.length > 1) baoLoi(cacTep.join(', '), `trùng ${loai}: ${chu}`);
  }
  const soDoan = [...theoTieuDe.keys()].map(doDai);

  const trongSitemap = new Set();
  let soLoc = 0;
  if (!cacTep.has('sitemap.xml')) baoLoi('sitemap.xml', 'thiếu file sitemap');
  else {
    const xml = doc('sitemap.xml').replace(/<!--[\s\S]*?-->/g, '');
    for (const khop of xml.matchAll(/<loc\b[^>]*>([\s\S]*?)<\/loc\s*>|<loc\b[^>]*\/>/gi)) {
      soLoc++;
      const noiDung = (khop[1] ?? '').trim();
      const loc = noiDung.startsWith('<![CDATA[') && noiDung.endsWith(']]>')
        ? noiDung.slice(9, -3) : giaiMaEntity(noiDung);
      try {
        const url = new URL(loc);
        if (url.origin !== diaChiGoc.origin || !loc.startsWith(`${urlGoc}/`)) throw new Error('URL ngoài dia_chi_web');
        const duongDan = url.pathname.slice(diaChiGoc.pathname.replace(/\/$/, '').length) || '/';
        const tep = timTep(duongDan);
        if (!tep || !cacTrang.has(tep)) throw new Error('không có trang HTML tương ứng trong dist');
        trongSitemap.add(tep);
      } catch (loiLoc) {
        baoLoi('sitemap.xml', `loc không hợp lệ: ${loc || '(rỗng)'} (${loiLoc.message})`);
      }
    }
    if (!soLoc) baoLoi('sitemap.xml', 'không có <loc>');
  }
  for (const tep of cacTrang.keys()) {
    if (tep !== '404.html' && !trongSitemap.has(tep)) baoLoi(tep, 'trang không có trong sitemap.xml');
  }
  baoKetQua(loi, `Đã kiểm tra ${cacTrang.size} trang HTML, ${cacTep.size} file và ${soLoc} loc trong sitemap (bỏ qua ${soBoQua} file HTML không có thẻ <html>; tiêu đề dài nhất ${Math.max(0, ...soDoan)} ký tự): không có lỗi.`);
}

try { chay(); } catch (loiDoc) {
  baoLoi(thuMuc, `không hoàn tất kiểm tra dist: ${loiDoc.message}`);
  baoKetQua(loi, '');
}
