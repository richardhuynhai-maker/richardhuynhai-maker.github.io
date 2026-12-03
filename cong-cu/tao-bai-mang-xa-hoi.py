"""Tạo bộ bài nháp mạng xã hội từ dữ liệu công thức.

Chạy từ thư mục dự án:
    python cong-cu/tao-bai-mang-xa-hoi.py

Đọc src/noi-dung/cong-thuc/*.json và src/cau-hinh.json, ghi ra thư mục mang-xa-hoi/:
- cong-thuc/<thu_tu>-<slug>.md: kịch bản video 20 giây, carousel, caption, link có UTM.
- lich-dang.csv: lịch 8 tuần, 3 bài mỗi tuần, khoảng 1/3 là bài không cồn.
Mọi bài đều là NHÁP. Chỉ đăng khi chủ dự án đã duyệt.
"""

import csv
import datetime as dt
import glob
import json
import os
import re
import sys

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
RA = os.path.join(GOC, 'mang-xa-hoi')
BAT_DAU = dt.date(2026, 12, 8)  # Thứ Ba của tuần đầu
NGAY_TRONG_TUAN = [0, 2, 4]  # Thứ Ba, Thứ Năm, Thứ Bảy (tính từ BAT_DAU)
SO_TUAN = 8
NOI_BAT = ['espresso-martini-ca-phe-phin', 'mojito', 'martini-chanh-day', 'lychee-martini-vai']

THAO_TAC = {
    'lac': ('Lắc', 'Lắc mạnh với đá'),
    'khuay': ('Khuấy', 'Khuấy với đá cho lạnh'),
    'dam': ('Dầm', 'Dầm nhẹ'),
    'rot': ('Rót', 'Rót thẳng vào ly, khuấy nhẹ'),
    'xay': ('Xay', 'Xay mịn cùng đá'),
}
TU_KHOA_THAO_TAC = {'lac': 'lắc', 'khuay': 'khuấy', 'dam': 'dầm', 'rot': 'rót', 'xay': 'xay'}
THE_RUOU = {
    'Gin': '#gin', 'Vodka': '#vodka', 'Rum': '#rum', 'Tequila': '#tequila', 'Whiskey': '#whiskey',
    'Brandy': '#brandy', 'Vang nổ': '#prosecco', 'Aperol': '#aperolspritz', 'Cachaça': '#cachaca',
}


def tron(s):
    """Bỏ định dạng Markdown: **đậm** và [chữ](link)."""
    s = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s)
    return s.replace('**', '').strip()


def ngan(s, toi_da=70):
    s = tron(s)
    if len(s) <= toi_da:
        return s
    cat = s[:toi_da].rsplit(' ', 1)[0]
    return cat.rstrip(',;:') + '…'


def bo_ngoac(s):
    return re.sub(r'\s*\([^)]*\)', '', tron(s)).strip()


def link(base, slug, nguon, noi_dung=None):
    return (f'{base}/cong-thuc/{slug}/?utm_source={nguon}&utm_medium=social'
            f'&utm_campaign=cong-thuc&utm_content={noi_dung or slug}')


def co_ban_khong_con(d):
    return any('không cồn' in b['ten'].lower() for b in d.get('bien_tau', []))


def cau_dau(s):
    return re.split(r'(?<=[.!?])\s', tron(s), maxsplit=1)[0].rstrip('.')


def ten_ngan(s):
    """Tên nguyên liệu ngắn cho chữ trên màn hình: bỏ ngoặc và phần sau dấu phẩy."""
    return bo_ngoac(s).split(',')[0].strip()


def cau_cach_pha(d):
    """Câu ngắn về cách pha. Ly rót thẳng mà nhãn cach_pha có ghi chú thêm sau dấu phẩy (ví dụ Tequila Sunrise
    "giữ lớp siro lựu", White Russian "kem nổi trên mặt") dùng chính nhãn đó, vì câu chung "khuấy nhẹ" sẽ dạy sai."""
    if d['kieu'] == 'rot' and ',' in d['cach_pha']:
        return ngan(tron(d['cach_pha']).rstrip('.'), 60)
    return THAO_TAC.get(d['kieu'], ('', 'Pha theo công thức'))[1]


def buoc_thao_tac(d):
    """Câu đầu của bước thao tác chính, ưu tiên bước bắt đầu bằng động từ (Lắc…, Khuấy…)."""
    tu = TU_KHOA_THAO_TAC.get(d['kieu'])
    if tu and d['kieu'] != 'rot':
        cau = [c.strip() for b in d['cac_buoc'] for c in re.split(r'(?<=[.!?])\s', tron(b))]
        chon = next((c for c in cau if c.lower().startswith(tu)), None)
        if chon:
            return ngan(chon.rstrip('.'), 60)
    return cau_cach_pha(d)


def soan(d, base):
    ten, slug = d['ten'], d['slug']
    khong_con = d.get('khong_con', False)
    nl = [x for x in d['nguyen_lieu']]
    # Cảnh rót chỉ dùng nguyên liệu lỏng đong bằng ml; đồ trang trí để ở cảnh cuối.
    nl_chinh = [x for x in nl if re.search(r'\d', x['luong']) and 'ml' in x['luong']] or nl[:3]
    so_nl = len(nl)
    hook_a = f'{ten}: {so_nl} nguyên liệu, {d["thoi_gian_phut"]} phút'
    hook_b = (f'Ly {ten} không cồn, cả nhà uống được' if khong_con
              else f'Pha {ten} chuẩn quầy bar ngay tại nhà')
    the = ['#saigonshakestir', '#phachetainha']
    the.append('#mocktail' if khong_con else '#cocktail')
    if d['ruou_nen'] in THE_RUOU:
        the.append(THE_RUOU[d['ruou_nen']])
    nhan_tuoi = '' if khong_con else '\n18+ · Uống có trách nhiệm. Đã uống rượu bia thì không lái xe.'
    anh = f'public/anh/{d["anh"]}' if d.get('anh') else '(chưa có ảnh)'
    nl_ngan = ', '.join(f'{tron(x["luong"])} {ten_ngan(x["ten"])}' for x in nl_chinh)
    cap_threads = (f'{hook_b}.\n{nl_ngan}. {cau_cach_pha(d)}.\n'
                   f'Công thức đầy đủ: {link(base, slug, "threads")}{nhan_tuoi}\nẢnh minh họa tạo bằng AI.')
    if len(cap_threads) > 500:
        cap_threads = (f'{hook_b}.\nCông thức đầy đủ: {link(base, slug, "threads")}{nhan_tuoi}\n'
                       'Ảnh minh họa tạo bằng AI.')

    dong = [
        f'# {ten}: bộ bài nháp mạng xã hội',
        '',
        f'- Trạng thái: **nháp, chưa duyệt.** Không đăng khi chủ dự án chưa duyệt lô này.',
        f'- Trang công thức: {base}/cong-thuc/{slug}/',
        f'- Ảnh có sẵn: `{anh}` (ảnh minh họa tạo bằng AI, phải ghi chú khi đăng)',
        f'- Loại: {"Mocktail, không cồn" if khong_con else "Cocktail có cồn, chỉ hướng tới người từ 18 tuổi"}',
        '',
        '## Video dọc 20 giây (TikTok, Reels, Shorts)',
        '',
        'Quay tay từ trên xuống hoặc ngang quầy, không lộ mặt. Không lời thoại, chỉ chữ trên màn hình và nhạc có bản quyền của nền tảng.',
        '',
        '| Giây | Cảnh | Chữ trên màn hình |',
        '|---|---|---|',
        f'| 0–2 | Cận ly thành phẩm | {hook_a} |',
    ]
    giay = 2.0
    buoc_giay = 8.0 / max(1, min(len(nl_chinh), 5))
    for x in nl_chinh[:5]:
        den = giay + buoc_giay
        dong.append(f'| {giay:.0f}–{den:.0f} | Rót {ten_ngan(x["ten"])} qua jigger | {tron(x["luong"])} {ten_ngan(x["ten"])} |')
        giay = den
    dong += [
        f'| 10–16 | {THAO_TAC.get(d["kieu"], ("", "Pha"))[0]} | {buoc_thao_tac(d)} |',
        f'| 16–20 | Ly thành phẩm, trang trí | Công thức đầy đủ và mẹo: link ở bio |',
        '',
        f'Hook thử A/B: (A) "{hook_a}" · (B) "{hook_b}"',
        '',
        '## Carousel 6 trang (Instagram, Facebook, Threads)',
        '',
        f'1. **Bìa:** ảnh ly. Chữ: "{ten}". Dòng nhỏ: "{ngan(d["ten_phu"], 80)}". Góc: "Lưu lại để pha cuối tuần".',
        '2. **Nguyên liệu (1 ly):**',
    ]
    dong += [f'   - {tron(x["luong"])} {tron(x["ten"])}' for x in nl]
    dong.append('3. **Cách pha:**')
    dong += [f'   {i}. {ngan(b, 110)}' for i, b in enumerate(d['cac_buoc'][:5], 1)]
    dong.append('4. **Mẹo:**')
    dong += [f'   - {ngan(m, 120)}' for m in d.get('meo', [])[:2]]
    bt = d.get('bien_tau', [])
    bt_chon = next((b for b in bt if 'không cồn' in b['ten'].lower()), bt[0] if bt else None)
    if bt_chon:
        dong.append(f'5. **Biến tấu: {tron(bt_chon["ten"])}.** {ngan(bt_chon["mo_ta"], 140)}')
    else:
        dong.append(f'5. **Nguồn gốc:** {ngan(d.get("nguon_goc", ""), 140)}')
    dong += [
        '6. **Cuối:** "Công thức đầy đủ, tính cho nhiều ly và sao chép danh sách nguyên liệu: link ở bio." Logo Saigon Shake & Stir. Dòng nhỏ: "Ảnh minh họa tạo bằng AI".',
        '',
        '## Caption',
        '',
        '**Instagram**',
        '',
        '```',
        f'{hook_b}.',
        f'{tron(d["tom_tat"])}',
        f'Công thức đầy đủ ở link trong bio.{nhan_tuoi}',
        'Ảnh minh họa tạo bằng AI.',
        ' '.join(the),
        '```',
        '',
        f'**Threads** (tối đa 500 ký tự; bản này {len(cap_threads)} ký tự)',
        '',
        '```',
        cap_threads,
        '```',
        '',
        '**Facebook** (được gắn link trực tiếp)',
        '',
        '```',
        f'{hook_b}.',
        f'{tron(d["tom_tat"])}',
        f'Xem công thức, mẹo và bản biến tấu: {link(base, slug, "facebook")}{nhan_tuoi}',
        'Ảnh minh họa tạo bằng AI.',
        '```',
        '',
        '**TikTok**',
        '',
        '```',
        f'{hook_a}. Lưu lại để pha cuối tuần. Công thức đầy đủ ở link trong bio.{nhan_tuoi}',
        ' '.join(the),
        '```',
        '',
        '## Link có UTM',
        '',
        f'- Instagram (link bio): {link(base, slug, "instagram")}',
        f'- Threads: {link(base, slug, "threads")}',
        f'- TikTok (link bio): {link(base, slug, "tiktok")}',
        f'- Facebook: {link(base, slug, "facebook")}',
        '',
        '## Văn bản thay thế cho ảnh (alt)',
        '',
        f'Ly {ten} trên quầy gỗ tối, nền xanh rêu. {ngan(d["ten_phu"], 100)}.',
        '',
    ]
    return '\n'.join(dong)


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    base = json.load(open(os.path.join(GOC, 'src', 'cau-hinh.json'), encoding='utf-8'))['dia_chi_web'].rstrip('/')
    ds = [json.load(open(f, encoding='utf-8')) for f in glob.glob(os.path.join(GOC, 'src', 'noi-dung', 'cong-thuc', '*.json'))]
    ds.sort(key=lambda d: d['thu_tu'])
    thu_muc = os.path.join(RA, 'cong-thuc')
    os.makedirs(thu_muc, exist_ok=True)
    for f in glob.glob(os.path.join(thu_muc, '*.md')):
        os.remove(f)
    for d in ds:
        with open(os.path.join(thu_muc, f'{d["thu_tu"]:02d}-{d["slug"]}.md'), 'w', encoding='utf-8', newline='\n') as g:
            g.write(soan(d, base))

    # Lịch: cứ 3 bài thì 1 bài không cồn (mocktail, hoặc bản không cồn của cocktail).
    khong_con = [d for d in ds if d.get('khong_con')] + [d for d in ds if not d.get('khong_con') and co_ban_khong_con(d)]
    con_lai = [d for d in ds if d['slug'] in NOI_BAT]
    con_lai.sort(key=lambda d: NOI_BAT.index(d['slug']))
    con_lai += [d for d in ds if d not in con_lai and not d.get('khong_con')]
    da_dung = set()
    lich = []
    for tuan in range(SO_TUAN):
        for i, cach in enumerate(NGAY_TRONG_TUAN):
            ngay = BAT_DAU + dt.timedelta(days=tuan * 7 + cach)
            muon_khong_con = (len(lich) % 3) == 2
            hang = khong_con if muon_khong_con else con_lai
            d = next((x for x in hang if x['slug'] not in da_dung), None)
            goc = 'không cồn' if muon_khong_con else 'cocktail'
            if d is None:
                d = next((x for x in ds if x['slug'] not in da_dung), None)
                goc = 'cocktail'
            if d is None:
                break
            da_dung.add(d['slug'])
            if muon_khong_con and not d.get('khong_con'):
                goc = 'bản không cồn của cocktail'
            lich.append({
                'ngay': ngay.isoformat(), 'tuan': tuan + 1, 'cong_thuc': d['ten'], 'goc_bai': goc,
                'kenh': 'TikTok + Instagram/Threads', 'dang_bai': 'Video 20 giây + carousel',
                'file': f'cong-thuc/{d["thu_tu"]:02d}-{d["slug"]}.md', 'trang_thai': 'nháp',
            })
    with open(os.path.join(RA, 'lich-dang.csv'), 'w', encoding='utf-8-sig', newline='') as g:
        w = csv.DictWriter(g, fieldnames=list(lich[0].keys()))
        w.writeheader()
        w.writerows(lich)
    print(f'Đã tạo {len(ds)} bộ bài và lịch {len(lich)} bài trong {RA}')


if __name__ == '__main__':
    main()
