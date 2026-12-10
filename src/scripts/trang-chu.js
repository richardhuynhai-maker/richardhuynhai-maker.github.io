// Trang chủ: đổi ly trên sân khấu, màu chảy thành giọt khi cuộn, bảng "Pha ly này", dải chữ chạy.
// Một vòng requestAnimationFrame cho cả trang: Lenis cuộn mượt chạy trước, rồi từng phần tự đọc vị trí
// của mình và ghi thẳng style. Không có JavaScript thì trang vẫn đọc được: ly đầu tiên, đủ chữ, đủ liên kết.
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { luongHienThi } from '../lib/nhan-luong.js';

const giamChuyenDong = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coChuot = matchMedia('(hover: hover) and (pointer: fine)').matches;
const kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const noi = (a, b, t) => a + (b - a) * t;
/** v nằm ở đâu giữa a và b, kẹp trong 0–1. */
const khoang = (v, a, b) => kep((v - a) / (b - a));
const raCham = (t) => 1 - (1 - t) ** 3;
const vaoRa = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lamTron = (n) => Math.round(n * 10) / 10;

/* ------------------------------------------------------------ vòng lặp chung */
// Mỗi hàm trong moiKhung chỉ ĐỌC vị trí, rồi trả về một hàm GHI (nếu cần đổi gì). Vòng lặp chạy hết phần đọc
// rồi mới chạy phần ghi, để mỗi khung hình trình duyệt chỉ phải tính lại bố cục một lần.
const moiKhung = new Set();
let lenis = null;
function batDauCuon() {
  // Cuộn mượt là thay đổi duy nhất với cách trang cuộn; người chọn giảm chuyển động thì tắt.
  if (!giamChuyenDong) lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
  const ghi = [];
  const lap = (t) => {
    lenis?.raf(t);
    for (const fn of moiKhung) {
      const g = fn(t);
      if (g) ghi.push(g);
    }
    for (const g of ghi) g();
    ghi.length = 0;
    requestAnimationFrame(lap);
  };
  requestAnimationFrame(lap);
}

/* ------------------------------------------------------------ đường viền giọt chảy */
/** Bộ sinh số giả ngẫu nhiên có hạt giống, để mỗi lần vẽ lại giọt vẫn ở đúng chỗ cũ. */
function ngauNhien(hat) {
  let a = hat >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rải giọt theo bề ngang: x là tâm, r là nửa bề rộng, dai là độ dài 0–1, tre là độ trễ 0–0,35. */
function taoGiot(rong, hat) {
  const ngau = ngauNhien(hat);
  const ds = [];
  let x = -14 + ngau() * 28;
  while (x < rong + 14) {
    const r = 6 + ngau() * ngau() * 22;
    const dai = ngau() < 0.3 ? 0.6 + ngau() * 0.4 : 0.07 + ngau() * 0.4;
    ds.push({ x: x + r, r, dai, tre: ngau() * 0.35 });
    // Chừa ít nhất 30 px giữa hai giọt, đủ chỗ cho hai góc bo lõm.
    x += r * 2 + 30 + ngau() * 44;
  }
  return ds;
}

/**
 * Đường viền một mảng màu có mép dưới chảy thành giọt.
 * @param {{x:number,r:number,dai:number,tre:number}[]} ds
 * @param {number} rong bề ngang (px)
 * @param {number} day mép dưới của mảng màu (px, tính từ đỉnh)
 * @param {(g: {dai:number,tre:number}) => number} doDai độ dài từng giọt (px)
 */
function veGiot(ds, rong, day, doDai) {
  const f = lamTron;
  let d = `M0 ${f(Math.min(-4, day - 4))}V${f(day)}`;
  for (const g of ds) {
    const dai = doDai(g);
    if (dai < 1) continue;
    const bo = Math.min(g.r * 0.9, 14, dai / 2);
    const ry = Math.min(g.r, Math.max(0.5, dai - bo));
    const x0 = g.x - g.r;
    const x1 = g.x + g.r;
    const yCap = day + dai - ry;
    d += `H${f(x0 - bo)}Q${f(x0)} ${f(day)} ${f(x0)} ${f(day + bo)}V${f(yCap)}A${f(g.r)} ${f(ry)} 0 0 0 ${f(x1)} ${f(yCap)}V${f(day + bo)}Q${f(x1)} ${f(day)} ${f(x1 + bo)} ${f(day)}`;
  }
  return `${d}H${f(rong)}V${f(Math.min(-4, day - 4))}Z`;
}

/* ------------------------------------------------------------ sân khấu */
const E_VAO = 'cubic-bezier(0.16, 1, 0.3, 1)';
const E_DOI = 'cubic-bezier(0.65, 0, 0.35, 1)';

function sanKhau(san) {
  const goc = document.documentElement;
  const NHUNG = JSON.parse(document.getElementById('tc-du-lieu').textContent);
  const N = NHUNG.tong;
  // Dữ liệu từng ly theo vị trí trên sân khấu. Sáu ly đầu có sẵn trong trang; các ly khác có sau khi tải file dữ liệu.
  let DL = NHUNG.ly.slice();
  let dangTai = null;
  const taiDuLieu = () =>
    (dangTai ??= fetch('/du-lieu/san-khau.json')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((ds) => {
        if (Array.isArray(ds) && ds.length === N) DL = ds;
        return DL;
      })
      .catch((loi) => {
        dangTai = null;
        throw loi;
      }));

  const khungLoi = san.querySelector('[data-loi-khung]');
  const khuonLoi = san.querySelector('template[data-khuon-loi]');
  const giua = san.querySelector('[data-keo]');
  const khuonAnh = san.querySelector('template[data-khuon-anh]');
  const khuonCua = san.querySelector('template[data-khuon-cua]');
  const loi = new Map([...san.querySelectorAll('[data-loi]')].map((el) => [Number(el.dataset.loi), el]));
  const anh = new Map([...san.querySelectorAll('[data-anh]')].map((el) => [Number(el.dataset.anh), el]));
  const dsChon = san.querySelector('[data-ds-chon]');
  const nutChon = [...san.querySelectorAll('[data-chon]')];
  const chuNen = san.querySelector('[data-chu-nen]');
  const lopBay = san.querySelector('[data-bay]');
  const svgPhu = san.querySelector('[data-phu]');
  const duongPhu = svgPhu.querySelector('path');
  const dem = san.querySelector('[data-dem]');
  const thanh = san.querySelector('[data-thanh]');
  const bang = {
    ten: san.querySelector('[data-b-ten]'),
    nl: san.querySelector('[data-b-nl]'),
    thongSo: san.querySelector('[data-b-thong-so]'),
    cho: san.querySelector('[data-b-cho]'),
    ghi: san.querySelector('[data-b-ghi]'),
    xem: san.querySelector('[data-b-xem]'),
    mua: san.querySelector('[data-b-mua]'),
  };
  const vongQuanh = (i) => ((i % N) + N) % N;
  let hienTai = 0;
  let soLy = 1;
  let donVi = 'ml';

  /* Ly ngoài sáu ly đầu: dựng chữ và ảnh từ khuôn <template> ngay lúc cần. */
  const dungLoi = (i) => {
    if (loi.has(i)) return loi.get(i);
    const x = DL[i];
    const el = khuonLoi.content.firstElementChild.cloneNode(true);
    const o = (k) => el.querySelector(`[data-g="${k}"]`);
    o('so').textContent = x.so;
    o('dongNhan').textContent = x.dongNhan;
    o('ten').textContent = x.ten;
    o('ten').href = x.duongDan;
    o('khau').textContent = x.khau;
    o('moTa').textContent = x.moTa;
    o('nhan').replaceChildren(...x.nhan.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    o('doKho').textContent = x.doKho;
    for (const e of el.querySelectorAll('[data-g]')) e.removeAttribute('data-g');
    el.dataset.loi = String(i);
    el.hidden = true;
    khungLoi.append(el);
    loi.set(i, el);
    return el;
  };
  const dungAnh = (i) => {
    if (anh.has(i)) return anh.get(i);
    const x = DL[i];
    const cua = x.hinh.kieu === 'anh';
    const el = (cua ? khuonCua : khuonAnh).content.firstElementChild.cloneNode(true);
    const img = el.querySelector('[data-g="hinh"]');
    img.removeAttribute('data-g');
    img.dataset.src = x.hinh.src;
    if (x.hinh.srcset) {
      img.dataset.srcset = x.hinh.srcset;
      if (!cua) img.sizes = '(min-width: 1100px) 520px, 330px';
    }
    img.alt = `Ly ${x.ten}`;
    if (cua) el.querySelector('.tc-cua').style.setProperty('--td', x.td);
    el.className = `tc-anh tc-anh--${x.hinh.kieu}`;
    el.style.setProperty('--cao-ly', String(x.caoLy));
    el.dataset.anh = String(i);
    el.hidden = true;
    giua.append(el);
    anh.set(i, el);
    return el;
  };

  /* Chữ lớn sau ly: rất to, tràn ra hai bên như trong ảnh mẫu, nhưng không cao quá 30% màn hình. */
  const vuaChuNen = () => {
    const THU = 100;
    chuNen.style.fontSize = `${THU}px`;
    const rong = chuNen.offsetWidth;
    if (!rong) return;
    const lon = innerWidth >= 1100;
    const dich = san.clientWidth * (lon ? 0.62 : 0.92);
    chuNen.style.fontSize = `${Math.min((THU * dich) / rong, innerHeight * (lon ? 0.3 : 0.2))}px`;
  };

  /* Dữ liệu 139 ly chỉ tải khi cần: khách chạm vào hàng chọn ly, hoặc sân khấu sắp chạy hết sáu ly có sẵn. */
  const canDuLieu = () =>
    taiDuLieu()
      .then(() => {
        napAnh(hienTai + 1);
        napAnh(hienTai - 1);
      })
      .catch(() => {});

  /* Ảnh của các ly chưa xem chỉ tải khi sắp cần. */
  const napAnh = (i) => {
    const k = vongQuanh(i);
    if (!DL[k]) return;
    for (const img of dungAnh(k).querySelectorAll('img[data-src]')) {
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
      img.removeAttribute('data-srcset');
    }
  };

  /* Chờ ảnh ly mới giải mã xong để lúc trượt vào không bị giật; không chờ quá 320 ms. */
  const choAnh = (i) => {
    const img = anh.get(i)?.querySelector('img');
    if (!img?.decode) return Promise.resolve();
    return Promise.race([img.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 320))]);
  };

  /* Màu mới chảy từ đỉnh sân khấu xuống, mép dưới là một hàng giọt. */
  let khungPhu = 0;
  let mauDangPhu = null;
  const phu = (mau) => {
    cancelAnimationFrame(khungPhu);
    if (mauDangPhu) goc.style.setProperty('--san-nen', mauDangPhu);
    if (giamChuyenDong) {
      goc.style.setProperty('--san-nen', mau);
      return;
    }
    mauDangPhu = mau;
    const rong = san.clientWidth;
    const cao = san.clientHeight;
    const ds = taoGiot(rong, 11 + hienTai * 17);
    const dai = Math.min(cao * 0.36, 320);
    // Mốc bắt đầu lấy từ khung hình đầu tiên, cùng đồng hồ với các khung sau.
    let batDau = -1;
    duongPhu.style.fill = mau;
    const buoc = (t) => {
      if (batDau < 0) batDau = t;
      const k = kep((t - batDau) / 1050);
      const day = noi(-dai - 12, cao + 6, vaoRa(k));
      duongPhu.setAttribute('d', veGiot(ds, rong, day, (g) => g.dai * dai));
      if (k < 1) khungPhu = requestAnimationFrame(buoc);
      else {
        goc.style.setProperty('--san-nen', mau);
        duongPhu.setAttribute('d', '');
        mauDangPhu = null;
      }
    };
    khungPhu = requestAnimationFrame(buoc);
  };

  /* Ly cũ trượt ra, ly mới trượt vào từ phía bên kia, cả hai nhòe vì chạy nhanh. */
  const doiAnh = (cu, moi, huong) => {
    napAnh(moi);
    const aCu = anh.get(cu);
    const aMoi = anh.get(moi);
    aMoi.hidden = false;
    if (giamChuyenDong || !aMoi.animate) {
      if (aCu) aCu.hidden = true;
      return;
    }
    for (const [i, a] of anh) {
      for (const x of a.getAnimations()) x.cancel();
      a.hidden = i !== cu && i !== moi;
    }
    aCu?.animate(
      [
        { transform: 'translate3d(0,0,0) rotate(0deg) scale(1)', opacity: 1, filter: 'blur(0px)' },
        { transform: `translate3d(${-huong * 70}%,4%,0) rotate(${-huong * 9}deg) scale(.9)`, opacity: 0, filter: 'blur(18px)' },
      ],
      { duration: 640, easing: E_DOI, fill: 'forwards' },
    ).addEventListener('finish', () => {
      if (hienTai !== cu) aCu.hidden = true;
    });
    aMoi.animate(
      [
        { transform: `translate3d(${huong * 80}%,-3%,0) rotate(${huong * 10}deg) scale(.92)`, opacity: 0, filter: 'blur(20px)' },
        { transform: 'translate3d(0,0,0) rotate(0deg) scale(1)', opacity: 1, filter: 'blur(0px)' },
      ],
      { duration: 980, delay: 60, easing: E_VAO, fill: 'backwards' },
    );
    // Nguyên liệu bay quanh ly (chỉ có với ảnh Nano Banana) đến trễ hơn ly một chút.
    aMoi.querySelectorAll('.tc-noi').forEach((n, k) =>
      n.animate(
        [
          { translate: `${huong * (45 + k * 25)}vw ${(k - 1) * 6}vh`, opacity: 0, filter: 'blur(14px)' },
          { translate: '0 0', opacity: 1, filter: 'blur(0px)' },
        ],
        { duration: 1100 + k * 120, delay: 140 + k * 90, easing: E_VAO, fill: 'backwards' },
      ),
    );
  };

  const doiLoi = (cu, moi) => {
    loi.forEach((l, i) => (l.hidden = i !== moi));
    if (giamChuyenDong) return;
    loi.get(cu)?.classList.remove('vao');
    const l = loi.get(moi);
    l.classList.remove('vao');
    void l.offsetWidth;
    l.classList.add('vao');
  };

  /* Chữ lớn của ly cũ trượt ra, chữ của ly mới trượt vào theo cùng hướng với ly. */
  const doiChuNen = (chu, huong, mauCu) => {
    const cu = !giamChuyenDong && chuNen.animate && chuNen.textContent !== chu ? chuNen.cloneNode(true) : null;
    chuNen.textContent = chu;
    vuaChuNen();
    if (!cu) return;
    cu.removeAttribute('data-chu-nen');
    cu.classList.add('tc-chu-cu');
    // Chữ cũ giữ màu của ly cũ trong lúc trượt ra.
    cu.style.color = mauCu;
    cu.style.transition = 'none';
    chuNen.after(cu);
    cu.animate(
      [
        { transform: 'translate3d(0,0,0)', opacity: 1, filter: 'blur(0px)' },
        { transform: `translate3d(${-huong * 16}vw,0,0)`, opacity: 0, filter: 'blur(22px)' },
      ],
      { duration: 700, easing: E_DOI, fill: 'forwards' },
    ).addEventListener('finish', () => cu.remove());
    chuNen.animate(
      [
        { transform: `translate3d(${huong * 18}vw,0,0)`, opacity: 0, filter: 'blur(22px)' },
        { transform: 'translate3d(0,0,0)', opacity: 1, filter: 'blur(0px)' },
      ],
      { duration: 1100, delay: 120, easing: E_VAO, fill: 'backwards' },
    );
  };

  /* Giọt nước màu của ly mới bắn ngang sân khấu lúc đổi ly. */
  const bayGiot = (m, huong) => {
    if (giamChuyenDong || !lopBay.animate) return;
    const W = san.clientWidth;
    const H = san.clientHeight;
    const ngau = ngauNhien(hienTai * 31 + 7);
    const mau = [m.chay, m.chu_nen, m.nhan].filter((c) => c && c.toLowerCase() !== m.nen.toLowerCase());
    const so = W < 700 ? 8 : 14;
    for (let k = 0; k < so; k++) {
      const r = (W < 700 ? 4 : 6) + ngau() ** 1.6 * (W < 700 ? 26 : 42);
      const g = document.createElement('i');
      g.style.cssText = `width:${2 * r}px;height:${2 * r}px;margin:${-r}px 0 0 ${-r}px;background-color:${mau[k % mau.length]}`;
      lopBay.append(g);
      const y0 = H * (0.16 + ngau() * 0.62);
      const x0 = W / 2 + huong * W * (0.3 + ngau() * 0.35);
      const x1 = W / 2 - huong * W * (0.45 + ngau() * 0.4);
      const y1 = y0 + (ngau() - 0.5) * H * 0.3;
      const keo = 1.4 + ngau() * 1.2;
      g.animate(
        [
          { transform: `translate3d(${x0}px,${y0}px,0) scale(.3)`, opacity: 0, filter: 'blur(4px)' },
          { transform: `translate3d(${noi(x0, x1, 0.35)}px,${noi(y0, y1, 0.35)}px,0) scale(${keo},${1 / keo})`, opacity: 0.95, filter: 'blur(1.5px)', offset: 0.35 },
          { transform: `translate3d(${x1}px,${y1}px,0) scale(.6)`, opacity: 0, filter: 'blur(6px)' },
        ],
        { duration: 760 + ngau() * 520, delay: ngau() * 220, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'both' },
      ).addEventListener('finish', () => g.remove());
    }
  };

  /* Bảng "Pha ly này": định lượng theo số ly và đơn vị đang chọn. */
  const veBang = () => {
    const x = DL[hienTai];
    bang.ten.textContent = x.ten;
    bang.cho.textContent = `cho ${soLy} ly`;
    bang.thongSo.replaceChildren(...x.thongSo.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    bang.nl.replaceChildren(
      ...x.nl.map((n) => {
        const li = document.createElement('li');
        const ten = document.createElement('span');
        const luong = document.createElement('span');
        ten.textContent = n.ten;
        luong.textContent = luongHienThi(n.luong, soLy, donVi);
        li.append(ten, luong);
        return li;
      }),
    );
    bang.ghi.hidden = !(x.kieu === 'lac' && soLy > 2);
    bang.xem.href = x.duongDan;
    bang.mua.href = `/cong-cu/danh-sach-mua/?ct=${encodeURIComponent(x.slug)}:${soLy}`;
  };
  /* Khi đổi ly, chữ trong bảng hiện lại từ nhòe sang rõ, lần lượt từng phần. */
  const doiBang = () => {
    veBang();
    if (giamChuyenDong || !bang.nl.animate) return;
    [bang.ten, bang.thongSo, bang.nl].forEach((el, k) =>
      el.animate(
        [
          { opacity: 0, filter: 'blur(10px)', transform: 'translate3d(0,10px,0)' },
          { opacity: 1, filter: 'blur(0px)', transform: 'translate3d(0,0,0)' },
        ],
        { duration: 700, delay: 160 + k * 80, easing: E_VAO, fill: 'backwards' },
      ),
    );
  };

  /* Hàng chọn ly: chỉ ly đang chọn nằm trong thứ tự Tab, phím trái/phải đi qua các ly. */
  const cuonDenChon = (muot) => {
    const li = nutChon[hienTai]?.parentElement;
    if (!li) return;
    const dich = li.offsetLeft + li.offsetWidth / 2 - dsChon.clientWidth / 2;
    dsChon.scrollTo({ left: Math.max(0, dich), behavior: muot && !giamChuyenDong ? 'smooth' : 'auto' });
  };
  const capNhatBoChon = (muot = true) => {
    nutChon.forEach((n, i) => {
      if (i === hienTai) n.setAttribute('aria-current', 'true');
      else n.removeAttribute('aria-current');
      n.tabIndex = i === hienTai ? 0 : -1;
    });
    dem.textContent = String(hienTai + 1).padStart(2, '0');
    thanh.style.setProperty('--k', String((hienTai + 1) / N));
    cuonDenChon(muot);
  };

  /* Tự đổi ly sau vài giây cho đến khi khách tự chọn; dừng khi chuột đang ở trên chữ hoặc bảng,
     khi sân khấu khuất khỏi màn hình hay thẻ trình duyệt bị ẩn. Nút tròn có vòng đếm thời gian. */
  const nutTu = san.querySelector('[data-tu-chay]');
  const chuTu = san.querySelector('[data-tu-chay-chu]');
  const tuDoiMs = (NHUNG.tuDoiGiay || 0) * 1000;
  let tuDoi = tuDoiMs > 0 && !giamChuyenDong;
  let daDem = 0;
  const veNutTu = () => {
    nutTu.setAttribute('aria-pressed', String(tuDoi));
    chuTu.textContent = tuDoi ? nutTu.dataset.chuDung : nutTu.dataset.chuChay;
    nutTu.style.setProperty('--tien', '0');
  };
  const dungTuDoi = () => {
    if (!tuDoi) return;
    tuDoi = false;
    daDem = 0;
    veNutTu();
  };

  let veChon = 0;
  const chon = async (i, huong, tuDong = false) => {
    const moi = vongQuanh(i);
    if (moi === hienTai) return;
    if (!tuDong) dungTuDoi();
    const ve = ++veChon;
    if (!DL[moi]) {
      try {
        await taiDuLieu();
      } catch {
        // Không tải được dữ liệu: mở thẳng trang công thức như một liên kết thường.
        if (!tuDong) location.href = nutChon[moi].href;
        return;
      }
      if (ve !== veChon || !DL[moi]) return;
    }
    dungLoi(moi);
    dungAnh(moi);
    napAnh(moi);
    await choAnh(moi);
    if (ve !== veChon) return;
    const cu = hienTai;
    const h = huong ?? (moi > cu ? 1 : -1);
    hienTai = moi;
    const mauChuCu = getComputedStyle(chuNen).color;
    const m = DL[moi].mau;
    goc.style.setProperty('--tc-bg', m.nen);
    goc.style.setProperty('--tc-ghost', m.chu_nen);
    goc.style.setProperty('--tc-ink', m.muc);
    goc.style.setProperty('--tc-acc', m.nhan);
    goc.style.setProperty('--tc-on-acc', m.tren_nhan);
    phu(m.nen);
    doiAnh(cu, moi, h);
    doiLoi(cu, moi);
    doiChuNen(DL[moi].chuNen, h, mauChuCu);
    bayGiot(m, h);
    doiBang();
    capNhatBoChon();
    napAnh(moi + 1);
    napAnh(moi - 1);
    // Sắp hết sáu ly có sẵn trong trang thì tải dữ liệu các ly còn lại.
    if (!DL[vongQuanh(moi + 2)] || !DL[vongQuanh(moi - 1)]) canDuLieu();
  };

  /* Bấm ảnh nhỏ, mũi tên, nút ly ngẫu nhiên, phím trái/phải, hoặc kéo ngang ảnh ly. */
  let chanBam = false;
  san.addEventListener('click', (e) => {
    const nut = e.target.closest('[data-chon]');
    if (nut) {
      // Bấm kèm phím bổ trợ thì để trình duyệt mở trang công thức như một liên kết thường.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (chanBam) return;
      chon(Number(nut.dataset.chon));
      return;
    }
    if (e.target.closest('[data-toi]')) chon(hienTai + 1, 1);
    else if (e.target.closest('[data-lui]')) chon(hienTai - 1, -1);
    else if (e.target.closest('[data-ngau-nhien]')) {
      const k = vongQuanh(hienTai + 1 + Math.floor(Math.random() * (N - 1)));
      chon(k, k > hienTai ? 1 : -1);
    }
    const so = e.target.closest('[data-so-ly]');
    const dv = e.target.closest('[data-don-vi]');
    if (so) soLy = Number(so.dataset.soLy);
    if (dv) donVi = dv.dataset.donVi;
    if (so || dv) {
      const nhom = (so ?? dv).parentElement;
      for (const b of nhom.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === (so ?? dv)));
      veBang();
    }
  });
  san.querySelector('.tc-bo-chon').addEventListener('keydown', (e) => {
    const buoc = { ArrowRight: 1, ArrowLeft: -1, Home: -hienTai, End: N - 1 - hienTai }[e.key];
    if (!buoc || !e.target.closest('[data-chon]')) return;
    e.preventDefault();
    chon(hienTai + buoc, buoc > 0 ? 1 : -1).then(() => nutChon[hienTai].focus({ preventScroll: true }));
  });
  // Kéo hàng ảnh nhỏ bằng chuột (cảm ứng và bàn rê đã tự cuộn ngang được).
  let keoDs = null;
  dsChon.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    keoDs = { x: e.clientX, trai: dsChon.scrollLeft, xa: 0 };
    chanBam = false;
  });
  addEventListener('pointermove', (e) => {
    if (!keoDs) return;
    const dx = e.clientX - keoDs.x;
    keoDs.xa = Math.max(keoDs.xa, Math.abs(dx));
    if (keoDs.xa > 6) {
      dsChon.classList.add('dang-keo');
      dsChon.scrollLeft = keoDs.trai - dx;
    }
  });
  addEventListener('pointerup', () => {
    if (!keoDs) return;
    chanBam = keoDs.xa > 6;
    keoDs = null;
    dsChon.classList.remove('dang-keo');
    setTimeout(() => (chanBam = false), 0);
  });
  dsChon.addEventListener('dragstart', (e) => e.preventDefault());

  let keoTu = null;
  giua.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    keoTu = { x: e.clientX, y: e.clientY };
    giua.classList.add('dang-keo');
  });
  const thaKeo = (e) => {
    if (!keoTu) return;
    const dx = e.clientX - keoTu.x;
    const dy = e.clientY - keoTu.y;
    keoTu = null;
    giua.classList.remove('dang-keo');
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) chon(hienTai + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  };
  addEventListener('pointerup', thaKeo);
  addEventListener('pointercancel', () => {
    keoTu = null;
    giua.classList.remove('dang-keo');
  });
  giua.addEventListener('dragstart', (e) => e.preventDefault());

  if (tuDoi) {
    nutTu.hidden = false;
    veNutTu();
    nutTu.addEventListener('click', () => {
      tuDoi = !tuDoi;
      daDem = 0;
      veNutTu();
    });
    let dangDoc = false;
    for (const v of san.querySelectorAll('.tc-trai, .tc-bang')) {
      v.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && (dangDoc = true));
      v.addEventListener('pointerleave', () => (dangDoc = false));
    }
    let dangNhan = false;
    san.addEventListener('focusin', (e) => (dangNhan = e.target !== nutTu && e.target.matches(':focus-visible')));
    san.addEventListener('focusout', () => (dangNhan = false));
    let lanTruoc = 0;
    moiKhung.add((t) => {
      const dt = lanTruoc ? Math.min(t - lanTruoc, 100) : 0;
      lanTruoc = t;
      if (!tuDoi || dangDoc || dangNhan || document.hidden) return;
      const r = san.getBoundingClientRect();
      if (r.bottom < innerHeight * 0.55) return;
      daDem += dt;
      const tien = Math.min(1, daDem / tuDoiMs).toFixed(3);
      const den = daDem >= tuDoiMs;
      if (den) daDem = 0;
      return () => {
        nutTu.style.setProperty('--tien', den ? '0' : tien);
        if (den) chon(hienTai + 1, 1, true);
      };
    });
  }

  // Chỉ hai lớp này dùng --px, --py, --cuon; đặt biến trên chúng thay vì cả sân khấu để mỗi khung hình trình duyệt tính lại ít hơn.
  const lopDich = [giua, chuNen.parentElement];

  /* Con trỏ đẩy nhẹ ảnh ly và chữ nền (chỉ trên máy có chuột). */
  if (coChuot && !giamChuyenDong) {
    let dichX = 0;
    let dichY = 0;
    let px = 0;
    let py = 0;
    san.addEventListener('pointermove', (e) => {
      const r = san.getBoundingClientRect();
      dichX = (e.clientX - r.left) / r.width - 0.5;
      dichY = (e.clientY - r.top) / r.height - 0.5;
    });
    san.addEventListener('pointerleave', () => {
      dichX = 0;
      dichY = 0;
    });
    moiKhung.add(() => {
      if (Math.abs(dichX - px) < 0.0005 && Math.abs(dichY - py) < 0.0005) return;
      px = noi(px, dichX, 0.08);
      py = noi(py, dichY, 0.08);
      return () => {
        for (const el of lopDich) {
          el.style.setProperty('--px', px.toFixed(4));
          el.style.setProperty('--py', py.toFixed(4));
        }
      };
    });
  }

  /* Khi sân khấu trôi lên, ảnh ly và chữ nền đi chậm hơn trang. */
  let cuonCuoi = -1;
  moiKhung.add(() => {
    const r = san.getBoundingClientRect();
    if (r.bottom < 0) return;
    const p = kep(-r.top / r.height);
    if (Math.abs(p - cuonCuoi) < 0.0005) return;
    cuonCuoi = p;
    return () => {
      for (const el of lopDich) el.style.setProperty('--cuon', p.toFixed(4));
    };
  });

  vuaChuNen();
  document.fonts?.ready.then(vuaChuNen);
  new ResizeObserver(() => {
    vuaChuNen();
    cuonDenChon(false);
  }).observe(san);
  veBang();
  capNhatBoChon(false);
  for (const su of ['pointerenter', 'focusin', 'touchstart']) dsChon.parentElement.addEventListener(su, canDuLieu, { once: true, passive: true });
  // Khi trình duyệt rảnh: tải sẵn ảnh ly kế tiếp (ly tự đổi sang sau vài giây).
  (window.requestIdleCallback ?? ((fn) => setTimeout(fn, 1200)))(() => napAnh(1));
}

/* ------------------------------------------------------------ vòng tròn đi theo con trỏ */
// Chỉ trên máy có chuột. Vòng hiện chữ khi con trỏ ở trên vùng có data-tro (ảnh ly, hàng chọn ly, thẻ), còn lại thu nhỏ hết cỡ.
// Con trỏ thật của hệ điều hành vẫn hiện như thường.
function troChuot(vong) {
  if (!coChuot || giamChuyenDong) return;
  const chu = vong.querySelector('[data-tro-chu]');
  let x = -200;
  let y = -200;
  let tx = -200;
  let ty = -200;
  let nhan = '';
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      const n = e.target.closest?.('[data-tro]')?.dataset.tro ?? '';
      if (n === nhan) return;
      nhan = n;
      if (n) chu.textContent = n;
      vong.classList.toggle('hien', !!n);
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    nhan = '';
    vong.classList.remove('hien');
  });
  moiKhung.add(() => {
    if (Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1) return;
    x = noi(x, tx, 0.2);
    y = noi(y, ty, 0.2);
    return () => (vong.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`);
  });
}

/* ------------------------------------------------------------ giọt chảy xuống phần thực đơn */
// Mép trên của phần "Sáu ly trên quầy" đi từ đáy màn hình lên đỉnh: u = 0 → 1.
//   u 0,00–1,00  từng giọt dài ra, mỗi giọt trễ một chút (g.tre), dài nhất khoảng 1/3 màn hình
//   u 0,00–1,00  mảng màu dày thêm 10 px để các giọt dính liền nhau
function giotXuongQuay(quay) {
  const svg = quay.querySelector('[data-giot]');
  const duong = svg.querySelector('path');
  let ds = [];
  let rong = 0;
  let uCuoi = -1;
  const ve = (u) => {
    const dai = Math.min(innerHeight * 0.34, 360);
    duong.setAttribute('d', veGiot(ds, rong, noi(0, 10, u), (g) => g.dai * dai * raCham(khoang(u, g.tre, 1))));
  };
  const doLai = () => {
    rong = svg.clientWidth || quay.clientWidth;
    ds = taoGiot(rong, 5);
    uCuoi = -1;
  };
  doLai();
  new ResizeObserver(doLai).observe(quay);
  moiKhung.add(() => {
    const top = quay.getBoundingClientRect().top;
    const vh = innerHeight;
    if (top > vh * 1.05 || top < -vh * 0.8) return;
    const u = kep(1 - top / vh);
    if (Math.abs(u - uCuoi) < 0.0004) return;
    uCuoi = u;
    return () => ve(u);
  });
}

/* ------------------------------------------------------------ các phần bên dưới */
function locLy(loc) {
  const luoi = document.querySelector('[data-luoi]');
  const the = [...luoi.children];
  const rong = document.querySelector('[data-rong]');
  loc.addEventListener('click', (e) => {
    const nut = e.target.closest('button[data-kieu]');
    if (!nut) return;
    for (const b of loc.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === nut));
    let n = 0;
    for (const t of the) {
      const hop = !nut.dataset.kieu || t.dataset.kieu === nut.dataset.kieu;
      t.hidden = !hop;
      if (!hop) continue;
      n++;
      t.classList.add('is-in');
      if (!giamChuyenDong && t.animate) {
        t.animate(
          [
            { opacity: 0, transform: 'translate3d(0,14px,0) scale(.97)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 520, delay: (n - 1) * 60, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' },
        );
      }
    }
    rong.hidden = n > 0;
  });
}

/** Dải tên ly trôi ngang theo vị trí cuộn, cộng một chút trôi chậm theo thời gian. */
function chuChay(chay) {
  const dai = chay.querySelector('[data-chay-dai]');
  let rongMot = 0;
  const do_ = () => (rongMot = dai.scrollWidth / 3);
  do_();
  document.fonts?.ready.then(do_);
  new ResizeObserver(do_).observe(chay);
  let xCuoi = NaN;
  moiKhung.add((t) => {
    if (!rongMot) return;
    const r = chay.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const x = -((scrollY * 0.55 + (giamChuyenDong ? 0 : t * 0.028)) % rongMot);
    if (Math.abs(x - xCuoi) < 0.05) return;
    xCuoi = x;
    return () => (dai.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(-9deg)`);
  });
}

/** Câu nói sáng dần từng từ khi cuộn qua. */
function cauSangDan(cau) {
  const tu = [...cau.querySelectorAll('span')];
  let pCuoi = -1;
  moiKhung.add(() => {
    const r = cau.getBoundingClientRect();
    const vh = innerHeight;
    if (r.top > vh || r.bottom < 0) return;
    // Bắt đầu khi câu vào 85% màn hình, sáng hết khi đáy câu lên tới giữa màn hình.
    const p = khoang(vh * 0.85 - r.top, 0, r.height + vh * 0.35);
    if (Math.abs(p - pCuoi) < 0.001) return;
    pCuoi = p;
    const n = tu.length;
    return () => tu.forEach((s, k) => (s.style.opacity = noi(0.2, 1, kep(p * (n + 4) - k)).toFixed(3)));
  });
}

/** Tên thương hiệu vừa khít bề ngang, có giọt chảy dưới chân chữ. */
function chuVuaKhit(el) {
  // Vị trí giọt theo từng chữ (phần trăm bề ngang chữ), đặt đúng chỗ chữ có nét chạm đáy.
  const CHO_GIOT = { S: [44], H: [9, 78], A: [6, 82], K: [9], E: [24, 66], '&': [36], T: [40], I: [28], R: [9] };
  const ngau = ngauNhien(23);
  for (const b of el.querySelectorAll('b[data-chu]')) {
    for (const x of CHO_GIOT[b.dataset.chu] ?? []) {
      if (ngau() < 0.28) continue;
      const i = document.createElement('i');
      i.style.setProperty('--x', `${x + ngau() * 6}%`);
      i.style.setProperty('--w', `${(0.045 + ngau() * 0.045).toFixed(3)}em`);
      i.style.setProperty('--h', `${(0.16 + ngau() * ngau() * 0.5).toFixed(3)}em`);
      b.append(i);
    }
  }
  const cha = el.parentElement;
  const vua = () => {
    const THU = 100;
    el.style.fontSize = `${THU}px`;
    const cs = getComputedStyle(cha);
    const cho = cha.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const rong = el.offsetWidth;
    if (rong > 0) el.style.fontSize = `${(THU * cho) / rong}px`;
  };
  vua();
  document.fonts?.ready.then(vua);
  new ResizeObserver(vua).observe(cha);
}

/** Đầu trang đổi màu theo phần đang nằm dưới nó. */
function mauDauTrang(dau) {
  const vung = [...document.querySelectorAll('[data-nen]')].filter((v) => v !== dau);
  let cuoi = '';
  let yCuoi = -1;
  moiKhung.add(() => {
    if (scrollY === yCuoi) return;
    yCuoi = scrollY;
    let nen = 'toi';
    for (const v of vung) {
      const r = v.getBoundingClientRect();
      if (r.top <= 36 && r.bottom > 36) {
        nen = v.dataset.nen;
        break;
      }
    }
    if (nen === 'mau' && scrollY > 24) nen = 'mau-cuon';
    if (nen === cuoi) return;
    cuoi = nen;
    return () => (dau.dataset.nen = nen);
  });
}

function hienDan(goc) {
  const ds = goc.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    ds.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (cac) => {
      for (const e of cac) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  ds.forEach((el) => io.observe(el));
}

const tc = document.querySelector('[data-tc]');
if (tc) {
  // Lỗi ở một phần không được làm phần khác đứng yên: mỗi phần tự chạy, và mọi khối luôn được hiện ra.
  const chay = (fn, el) => {
    if (!el) return;
    try {
      fn(el);
    } catch (loi) {
      console.error(loi);
    }
  };
  chay(hienDan, tc);
  chay(sanKhau, tc.querySelector('[data-san]'));
  chay(giotXuongQuay, tc.querySelector('[data-quay]'));
  chay(locLy, tc.querySelector('[data-loc]'));
  chay(chuChay, tc.querySelector('[data-chay]'));
  chay(cauSangDan, tc.querySelector('[data-cau]'));
  chay(chuVuaKhit, tc.querySelector('[data-vua]'));
  chay(mauDauTrang, document.querySelector('.site-header'));
  chay(troChuot, tc.querySelector('[data-tro-vong]'));
  batDauCuon();
}
