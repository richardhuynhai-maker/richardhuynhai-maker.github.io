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
const moiKhung = new Set();
let lenis = null;
function batDauCuon() {
  // Cuộn mượt là thay đổi duy nhất với cách trang cuộn; người chọn giảm chuyển động thì tắt.
  if (!giamChuyenDong) lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 });
  const lap = (t) => {
    lenis?.raf(t);
    for (const fn of moiKhung) fn(t);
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
function sanKhau(san) {
  const goc = document.documentElement;
  const DL = JSON.parse(document.getElementById('tc-du-lieu').textContent);
  const N = DL.length;
  const loi = [...san.querySelectorAll('[data-loi]')];
  const anh = [...san.querySelectorAll('[data-anh]')];
  const nutChon = [...san.querySelectorAll('[data-chon]')];
  const giua = san.querySelector('[data-keo]');
  const chuNen = san.querySelector('[data-chu-nen]');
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
  let hienTai = 0;
  let soLy = 1;
  let donVi = 'ml';

  /* Chữ lớn sau ly: đo ở cỡ thử rồi chỉnh cho vừa bề ngang sân khấu. */
  const vuaChuNen = () => {
    const THU = 100;
    chuNen.style.fontSize = `${THU}px`;
    const rong = chuNen.offsetWidth;
    if (!rong) return;
    const lon = innerWidth >= 1100;
    const dich = san.clientWidth * (lon ? 0.6 : 0.9);
    chuNen.style.fontSize = `${Math.min((THU * dich) / rong, innerHeight * (lon ? 0.3 : 0.2))}px`;
  };

  /* Ảnh của các ly chưa xem chỉ tải khi sắp cần. */
  const napAnh = (i) => {
    for (const img of anh[(i + N) % N].querySelectorAll('img[data-src]')) {
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
      img.removeAttribute('data-srcset');
    }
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
    const batDau = performance.now();
    duongPhu.style.fill = mau;
    const buoc = (t) => {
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

  const doiAnh = (cu, moi, huong) => {
    napAnh(moi);
    anh[moi].hidden = false;
    if (giamChuyenDong || !anh[cu].animate) {
      anh[cu].hidden = true;
      return;
    }
    for (const a of anh) for (const x of a.getAnimations()) x.cancel();
    anh.forEach((a, i) => (a.hidden = i !== cu && i !== moi));
    anh[cu].animate(
      [
        { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1, filter: 'blur(0px)' },
        { transform: `translate3d(${-huong * 52}%,0,0) rotate(${-huong * 5}deg)`, opacity: 0, filter: 'blur(14px)' },
      ],
      { duration: 620, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' },
    ).onfinish = () => {
      if (hienTai !== cu) anh[cu].hidden = true;
    };
    anh[moi].animate(
      [
        { transform: `translate3d(${huong * 60}%,0,0) rotate(${huong * 6}deg)`, opacity: 0, filter: 'blur(16px)' },
        { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1, filter: 'blur(0px)' },
      ],
      { duration: 900, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    );
  };

  const doiLoi = (cu, moi) => {
    loi.forEach((l, i) => (l.hidden = i !== moi));
    if (giamChuyenDong) return;
    loi[cu].classList.remove('vao');
    loi[moi].classList.remove('vao');
    void loi[moi].offsetWidth;
    loi[moi].classList.add('vao');
  };

  const doiChuNen = (chu) => {
    chuNen.textContent = chu;
    vuaChuNen();
    if (giamChuyenDong || !chuNen.animate) return;
    chuNen.animate(
      [
        { opacity: 0, transform: 'scale(.9)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 900, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    );
  };

  /* Bảng "Pha ly này": định lượng theo số ly và đơn vị đang chọn. */
  const veBang = () => {
    const x = DL[hienTai];
    bang.ten.textContent = x.ten;
    bang.cho.textContent = `cho ${soLy} ly`;
    bang.thongSo.replaceChildren(
      ...x.thongSo.map((t) => {
        const li = document.createElement('li');
        li.textContent = t;
        return li;
      }),
    );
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

  const capNhatBoChon = () => {
    nutChon.forEach((n, i) => (i === hienTai ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current')));
    dem.textContent = String(hienTai + 1).padStart(2, '0');
    thanh.style.setProperty('--k', String((hienTai + 1) / N));
  };

  const chon = (i, huong) => {
    const moi = ((i % N) + N) % N;
    if (moi === hienTai) return;
    const cu = hienTai;
    const h = huong ?? (moi > cu ? 1 : -1);
    hienTai = moi;
    const m = DL[moi].mau;
    goc.style.setProperty('--tc-bg', m.nen);
    goc.style.setProperty('--tc-ghost', m.chu_nen);
    goc.style.setProperty('--tc-ink', m.muc);
    goc.style.setProperty('--tc-acc', m.nhan);
    goc.style.setProperty('--tc-on-acc', m.tren_nhan);
    phu(m.nen);
    doiAnh(cu, moi, h);
    doiLoi(cu, moi);
    doiChuNen(DL[moi].chuNen);
    veBang();
    capNhatBoChon();
    napAnh(moi + 1);
    napAnh(moi - 1);
  };

  /* Bấm ảnh nhỏ, mũi tên, phím trái/phải, hoặc kéo ngang ảnh ly. */
  san.addEventListener('click', (e) => {
    const nut = e.target.closest('[data-chon]');
    if (nut) {
      // Bấm kèm phím bổ trợ thì để trình duyệt mở trang công thức như một liên kết thường.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      chon(Number(nut.dataset.chon));
      return;
    }
    if (e.target.closest('[data-toi]')) chon(hienTai + 1, 1);
    else if (e.target.closest('[data-lui]')) chon(hienTai - 1, -1);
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
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    chon(hienTai + (e.key === 'ArrowRight' ? 1 : -1), e.key === 'ArrowRight' ? 1 : -1);
    nutChon[hienTai].focus({ preventScroll: true });
  });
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
      san.style.setProperty('--px', px.toFixed(4));
      san.style.setProperty('--py', py.toFixed(4));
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
    san.style.setProperty('--cuon', p.toFixed(4));
  });

  vuaChuNen();
  document.fonts?.ready.then(vuaChuNen);
  new ResizeObserver(vuaChuNen).observe(san);
  veBang();
  capNhatBoChon();
  // Nạp sẵn ảnh hai ly kề bên khi trình duyệt rảnh.
  (window.requestIdleCallback ?? ((fn) => setTimeout(fn, 1200)))(() => {
    napAnh(1);
    napAnh(-1);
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
    ve(u);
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
    dai.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(-9deg)`;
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
    tu.forEach((s, k) => (s.style.opacity = noi(0.2, 1, kep(p * (n + 4) - k)).toFixed(3)));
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
    if (nen !== cuoi) {
      cuoi = nen;
      dau.dataset.nen = nen;
    }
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
  batDauCuon();
}
