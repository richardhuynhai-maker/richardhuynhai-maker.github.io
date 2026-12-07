// Ca hồi quy cho scripts/kiem-tra-nguon.mjs: chép scripts/ và src/ sang thư mục tạm, thêm công thức thử rồi chạy bộ kiểm tra.
// Mỗi ca ghi rõ cần có lỗi hay không; ca nào sai, hoặc công thức thật bị báo lỗi, thì thoát với mã 1. Không ghi gì vào repo.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../', import.meta.url));

// Ca tính toán kiểm trực tiếp thư viện (không cần thư mục tạm): gam cồn, độ cồn đã dùng, chai và lý do bỏ qua,
// để một lỗi cộng nhầm (như cộng absinthe tráng ly) không lọt qua chỉ vì công thức vẫn hợp lệ.
const lib = await import(new URL('../src/lib/ho-so-cong-thuc.js', import.meta.url).href);
const dsChaiThat = JSON.parse(fs.readFileSync(path.join(repo, 'src/chai-ruou.json'), 'utf8'));
let saiTinh = 0;
const gan = (a, b) => Math.abs(a - b) < 1e-6;
const ky = (ten, dung, chiTiet) => { if (!dung) { saiTinh++; console.error(`SAI tính toán ${ten}: ${JSON.stringify(chiTiet)}`); } };
const con = (...nl) => lib.luongCon({ nguyen_lieu: nl.map(([luong, ten]) => ({ luong, ten })) }, dsChaiThat);
const gam = (ml, dc) => (ml * dc) / 100 * lib.KHOI_LUONG_RIENG_CON;
{
  let m = lib.mlCuaDong('-5 ml');
  ky('ml-am', m.loai === 'khong_ro', m);
  m = lib.mlCuaDong('15 đến 30 ml');
  ky('ml-den', m.loai === 'ml' && m.thap === 15 && m.cao === 30 && m.uocLuong, m);
  m = lib.mlCuaDong('15 – 20 ml');
  ky('ml-gach-cach', m.loai === 'ml' && m.thap === 15 && m.cao === 20, m);
  m = lib.mlCuaDong('1/4 thìa pha chế (khoảng 1,25 ml)');
  ky('ml-thia', m.loai === 'ml' && m.thap === 1.25 && m.cao === 1.25 && m.uocLuong, m);
  ky('so-am', lib.coSoAm('-5 ml') && lib.coSoAm('khoảng −5 ml') && lib.coSoAm('2 × -15 ml') && lib.coSoAm('2 x -15 ml') && !lib.coSoAm('15–20 ml') && !lib.coSoAm('15 – 20 ml')
    && !lib.coSoAm('15 ml – 30 ml') && !lib.coSoAm('1–2 quả'), null);
  m = lib.mlCuaDong('15 ml – 30 ml');
  ky('ml-gach-don-vi', m.loai === 'ml' && m.thap === 15 && m.cao === 30 && m.uocLuong, m);
  // Luật nghiêm: phép nhân, phân số trước "ml", ml cộng dash, khoảng ghi ngược hay cách ghi lạ đều là không đọc được lượng (bộ kiểm báo lỗi).
  const khongDoan = ['2 × 15 ml', '2 x 15 ml', '15 ml × 2', '2 × 15–20 ml', '2 × 15', '20 ml x 1,5', '2–3 × 15 ml', '15 ml x 2, lắc đều', '15 ml × 1½',
    '1/2–1 ml', '1 / 2 × 30 ml', '15 ml × 2 ml', '1/2 ml', '15 ml + 1 dash', '1 thìa pha chế (khoảng 5 ml) + 1 dash', '30–15 ml', '0 ml',
    '1 dash nhỏ', 'hai thìa (10 ml)', 'một ít',
    // Số 0, mẫu số 0, khoảng ngược, số quá lớn, quy đổi 0 ml cũng là không đọc được lượng.
    '0 thìa canh (15 ml)', '1/0 thìa canh (15 ml)', '0 dash', '3–1 giọt', '1' + '0'.repeat(400) + ' ml', '2 dash (khoảng 0 ml)',
    '1/0 ml', '0/2 dash',
    // Tên thìa chỉ gồm thìa canh, thìa cà phê, thìa pha chế: chữ khác giữa thìa và ngoặc là cách ghi lạ.
    '1 thìa canh cộng vài dash (15 ml)'].map(lib.mlCuaDong);
  ky('ml-khong-doan', khongDoan.every((x) => x.loai === 'khong_ro'), khongDoan);
  const donGian = ['40 ml', 'Khoảng 60 ml', '22,5 ml', '1 thìa canh (15 ml)'].map(lib.mlCuaDong);
  ky('ml-don-gian', donGian.every((x) => x.loai === 'ml' && x.thap === x.cao) && donGian.map((x) => x.thap).join() === '40,60,22.5,15'
    && !donGian[0].uocLuong && donGian[1].uocLuong && !donGian[2].uocLuong && !donGian[3].uocLuong, donGian);
  // Số ml trong ngoặc sau dash chỉ là quy đổi, dòng vẫn là dash.
  const it = ['2 dash', '2–3 giọt', 'vài giọt', '2 dash (khoảng 2 ml)'].map(lib.mlCuaDong);
  ky('ml-dash-giot', it.every((x) => x.loai === 'it'), it);

  let c = con(['45 ml', 'gin'], ['10 ml', 'absinthe để tráng ly (đổ bỏ phần thừa)'], ['120 ml', 'nước tonic']);
  ky('trang-ly', gan(c.gamThap, gam(45, 40)) && gan(c.gamCao, gam(45, 40)) && c.dong.length === 1 && c.dong[0].ma.join() === 'gin'
    && c.boQua.length === 1 && c.boQua[0].ma.join() === 'absinthe' && c.boQua[0].lyDo === 'trang_ly', c);
  c = con(['30 ml', 'gin (thêm Campari tùy thích)']);
  ky('ngoac-tuy-thich', c.dong[0].doConThap === 40 && c.dong[0].doConCao === 40 && c.dong[0].ma.join() === 'gin'
    && c.boQua.some((x) => x.ma.join() === 'campari' && x.lyDo === 'tuy_chon'), c);
  c = con(['30 ml', 'Cointreau (rượu mùi cam)']);
  ky('cointreau-giai-nghia', c.dong[0].doConThap === 40 && c.dong[0].doConCao === 40 && c.dong[0].chaiDung[0].rieng === 'Cointreau', c.dong[0]);
  // Tên chung đứng ngoài, tên loại riêng trong ngoặc: giữ tên loại riêng (cụ thể hơn).
  c = con(['30 ml', 'rượu mùi cam (Cointreau)']);
  ky('cointreau-trong-ngoac', c.dong[0].doConThap === 40 && c.dong[0].doConCao === 40 && c.dong[0].chaiDung.length === 1
    && c.dong[0].chaiDung[0].rieng === 'Cointreau', c.dong[0]);
  c = con(['30 ml', 'triple sec (rượu mùi cam)']);
  ky('ten-chung-trong-ngoac', c.dong[0].doConThap === 20 && c.dong[0].doConCao === 40 && c.dong[0].chaiDung.length === 1, c.dong[0]);
  c = con(['30 ml', 'triple sec hoặc Cointreau (rượu mùi cam)']);
  ky('triple-sec-hoac-cointreau', c.dong[0].doConThap === 20 && c.dong[0].doConCao === 40, c.dong[0]);
  c = con(['15 ml', 'rượu mùi cam (orange curaçao, Cointreau hoặc triple sec)']);
  ky('ngoac-lua-chon', c.dong[0].doConThap === 20 && c.dong[0].doConCao === 40, c.dong[0]);
  c = con(['15 ml', 'rum trắng Jamaica loại overproof (độ cồn rất cao)']);
  ky('overproof', c.dong[0].doConThap === 63 && c.dong[0].doConCao === 63 && c.dong[0].ma.join() === 'rum_trang', c.dong[0]);
  c = con(['45 ml', 'sherry Amontillado'], ['45 ml', 'sherry Palo Cortado']);
  ky('sherry', gan(c.gamThap, gam(45, 16) + gam(45, 17)) && gan(c.gamCao, gam(45, 17) + gam(45, 22)), c);
  // Lựa chọn dùng chung tên chai: "sherry Amontillado hoặc Palo Cortado" = Amontillado 16–17 hoặc Palo Cortado 17–22.
  c = con(['45 ml', 'sherry Amontillado hoặc Palo Cortado']);
  ky('sherry-dung-chung-ten', c.dong[0].doConThap === 16 && c.dong[0].doConCao === 22 && c.dong[0].chaiDung.length === 2, c.dong[0]);
  // Nhiều ngoặc giải nghĩa nối tiếp đều thuộc tên đứng trước: Cointreau 40%.
  c = con(['30 ml', 'Cointreau (triple sec) (rượu mùi cam)']);
  ky('cointreau-hai-ngoac', c.dong[0].doConThap === 40 && c.dong[0].doConCao === 40 && c.dong[0].chaiDung.length === 1, c.dong[0]);
  // Ngoặc không có "hoặc" mà mọi chai cùng loại với tên đứng trước là giải nghĩa, kể cả khi có dấu phẩy: "(triple sec, 40%)".
  c = con(['30 ml', 'Cointreau (triple sec, 40%)']);
  ky('ngoac-phay-giai-nghia', c.dong[0].doConThap === 40 && c.dong[0].doConCao === 40 && c.dong[0].chaiDung.length === 1, c.dong[0]);
  // Tên đứng trước ngoặc giải nghĩa là cả cụm loại riêng.
  c = con(['15 ml', 'rum trắng Jamaica loại overproof (rum trắng)']);
  ky('overproof-giai-nghia', c.dong[0].doConThap === 63 && c.dong[0].doConCao === 63 && c.dong[0].chaiDung.length === 1, c.dong[0]);
  // Hai tên gọi khác của cùng một loại trong ngoặc là giải nghĩa.
  c = con(['30 ml', 'Cointreau (triple sec, tức rượu mùi cam)']);
  ky('bi-danh-trong-ngoac', c.dong[0].doConThap === 40 && c.dong[0].doConCao === 40 && c.dong[0].chaiDung.length === 1, c.dong[0]);
  // Cụm loại riêng lồng nhau: lấy cụm dài nhất, không phụ thuộc thứ tự khai báo.
  const dsLong = structuredClone(dsChaiThat);
  dsLong.chai.find((x) => x.ma === 'sherry').loai_rieng.push({ ten: 'Sherry Amontillado thử', khop: ['sherry Amontillado thử'], do_con: 19, nguon_do_con: 'wiki_sherry', co_so_do_con: 'thử' });
  c = lib.luongCon({ nguyen_lieu: [{ luong: '45 ml', ten: 'sherry Amontillado thử' }] }, dsLong);
  ky('loai-rieng-dai-nhat', c.dong[0].doConThap === 19 && c.dong[0].doConCao === 19, c.dong[0]);
  // Phần đuôi dùng chung tên chai cũng lấy cụm dài nhất: Palo Cortado 17–22 hoặc Amontillado thử 19, không lấy Amontillado 16–17.
  c = lib.luongCon({ nguyen_lieu: [{ luong: '45 ml', ten: 'sherry Palo Cortado hoặc Amontillado thử' }] }, dsLong);
  ky('duoi-dai-nhat', c.dong[0].doConThap === 17 && c.dong[0].doConCao === 22 && c.dong[0].chaiDung.length === 2, c.dong[0]);
  c = con(['45 ml', 'vodka'], ['15 ml', 'rượu mùi vải (lychee liqueur), không bắt buộc'], ['30 ml', 'nước đường ngâm vải đóng hộp (45 ml nếu không có rượu mùi vải)']);
  ky('tuy-chon-va-thay-the', gan(c.gamThap, gam(45, 40)) && c.boQua.length === 1 && c.boQua[0].ma.join() === 'ruou_mui_vai'
    && c.dongTuyChon.length === 1 && gan(c.gamThapDayDu, gam(45, 40) + gam(15, 24)) && c.boQua[0].tinhDayDu === true, c);
  // Chai chỉ là cách thay trong ngoặc của một dòng không bắt buộc thì không cộng vào bản đầy đủ.
  c = con(['45 ml', 'vodka'], ['15 ml', 'siro vải (nếu không có rượu mùi vải), không bắt buộc']);
  ky('tuy-chon-cach-thay', c.dongTuyChon.length === 0 && gan(c.gamThapDayDu, c.gamThap) && c.boQua.every((x) => !x.tinhDayDu), c);
  // Dòng không bắt buộc có rượu mà lượng không đọc được: không lặng lẽ biến mất khỏi bản đầy đủ, mà ghi vào tuyChonKhongRo.
  c = con(['45 ml', 'gin'], ['0 ml', 'vodka (tùy chọn)']);
  ky('tuy-chon-khong-ro', c.dongTuyChon.length === 0 && c.tuyChonKhongRo.length === 1 && c.tuyChonKhongRo[0].ma.join() === 'vodka', c);
  c = con(['45 ml', 'gin'], ['0 ml', 'vodka để tráng ly (tùy chọn)']);
  ky('tuy-chon-trang-ly-0-ml', c.tuyChonKhongRo.length === 1, c);
  c = con(['45 ml', 'vodka'], ['60 ml', 'vang nổ (prosecco, cava), rót ly nhỏ để bên cạnh, không bắt buộc'], ['50 ml', 'champagne, rót ly nhỏ để bên cạnh']);
  ky('uong-kem', gan(c.gamThap, gam(45, 40) + gam(50, 12)) && c.dong[1].uongKem && gan(c.gamCaoDayDu, gam(45, 40) + gam(50, 12) + gam(60, 12)), c);
  const v = lib.vaiTroVi({ nguyen_lieu: [{ luong: '45 ml', ten: 'vodka' }, { luong: '60 ml', ten: 'vang nổ, rót ly nhỏ để bên cạnh' }, { luong: '120 ml', ten: 'soda (tùy chọn)' }] }, dsChaiThat);
  ky('vai-tro-uong-kem', !v.some((x) => x.ma === 'co_ga') && v.khongXep.length === 2, { v, khongXep: v.khongXep });
  // Luật nghiêm: dòng có chai mà ghi chú tráng ly, uống kèm nằm trong ngoặc, có cụm phủ định hay thay thế, hoặc có ngoặc ghi chưa rõ
  // thì không đoán: dòng không được tính (kể cả ở bản đầy đủ) và có lý do mo_ho để bộ kiểm báo lỗi.
  const MO_HO = [
    ['15 ml', 'siro đường (champagne uống kèm ở ly riêng)', 'ghi_chu_trong_ngoac'],
    ['50 ml', 'champagne (uống kèm)', 'ghi_chu_trong_ngoac'],
    ['30 ml', 'vodka (absinthe để tráng ly), không bắt buộc', 'ghi_chu_trong_ngoac'],
    ['30 ml', 'vodka (absinthe để tráng ly)', 'ghi_chu_trong_ngoac'],
    ['30 ml', 'sherry Amontillado (tráng ly bằng sherry Palo Cortado)', 'ghi_chu_trong_ngoac'],
    ['15 ml', 'siro đường (absinthe để tráng ly và champagne uống kèm)', 'ghi_chu_trong_ngoac'],
    ['50 ml', 'vang nổ (champagne hoặc prosecco, uống kèm)', 'ghi_chu_trong_ngoac'],
    ['30 ml', 'gin (không dùng absinthe (loại xanh) để tráng ly)', 'ghi_chu_trong_ngoac'],
    ['30 ml', 'gin (không dùng absinthe (loại xanh))', 'phu_dinh'],
    ['30 ml', 'sherry Amontillado (không dùng Oloroso hoặc Palo Cortado)', 'phu_dinh'],
    ['30 ml', 'vodka, thay cho gin', 'phu_dinh'],
    ['30 ml', 'rượu mùi cam (Cointreau, triple sec)', 'ngoac_nhieu_loai'],
    ['30 ml', 'vodka (gin)', 'ngoac_khong_dau'],
    ['30 ml', 'sherry Amontillado (sherry Palo Cortado)', 'ngoac_khong_dau'],
    // Ngoặc không đứng ngay sau tên chai (có chữ nối ở giữa) thì không coi là giải nghĩa.
    ['30 ml', 'rum trắng Jamaica loại overproof hoặc loại thường (rum trắng)', 'ngoac_khong_dau'],
    ['30 ml', 'gin pha với vodka (London dry gin)', 'ngoac_khong_dau'],
    // Tên loại riêng phải ghi đủ; đuôi đứng một mình (không sau "hoặc") là chưa rõ.
    ['30 ml', 'sherry (Amontillado)', 'ten_loai_rieng'],
    ['30 ml', 'gin (absinthe để tráng ly', 'ngoac_lech'],
    ['30 ml', 'gin) (absinthe', 'ngoac_lech'],
    ['30 ml', 'gin, không sử dụng absinthe', 'phu_dinh'],
    ['30 ml', 'gin (không cồn)', 'phu_dinh'],
    ['30 ml', 'gin, bỏ absinthe', 'phu_dinh'],
    ['30 ml', 'gin, thêm 10 ml champagne', 'luong_trong_ten'],
    ['30 ml', 'gin, thêm vài giọt absinthe', 'luong_trong_ten'],
    // Soát lần 8: từ nối "hay", "hoặc" ở ngoặc con, tên loại riêng không kèm tên chai, "đổ bỏ" ngoài dòng tráng ly, "chẳng",
    // phân số Unicode, phần rót thêm trong ngoặc tùy chọn, rượu có cồn cùng dòng với rượu không cồn.
    ['30 ml', 'rum trắng Jamaica loại overproof hay loại thường (rum trắng)', 'ngoac_khong_dau'],
    ['30 ml', 'gin (champagne (hoặc prosecco))', 'ngoac_khong_dau'],
    ['45 ml', 'Amontillado', 'ten_loai_rieng'],
    ['45 ml', 'Palo Cortado (tùy chọn)', 'ten_loai_rieng'],
    ['30 ml', 'gin, đổ bỏ absinthe', 'phu_dinh'],
    ['30 ml', 'gin, chẳng dùng absinthe', 'phu_dinh'],
    ['30 ml', 'gin, thêm ½ oz champagne', 'luong_trong_ten'],
    ['30 ml', 'gin (thêm 15 ml champagne tùy chọn)', 'luong_trong_ten'],
    ['30 ml', 'gin hoặc gin không cồn', 'lua_chon_khong_con'],
    // Soát lần 9: tên loại riêng viết thiếu nằm trong phần không bắt buộc cũng là dòng ghi chưa rõ.
    ['45 ml', 'nước ép nho (nếu không có thì dùng Amontillado)', 'ten_loai_rieng'],
    // Soát lần 10: tên viết tắt chỉ mượn tên chai trong cùng ngoặc; tên loại riêng viết lệch (gạch nối, thiếu dấu) cũng là ghi chưa rõ.
    ['45 ml', 'gin (nếu không có thì dùng sherry Amontillado) hoặc Palo Cortado', 'ten_loai_rieng'],
    ['45 ml', 'gin (nếu không có thì dùng sherry Amontillado), Palo Cortado', 'ten_loai_rieng'],
    ['45 ml', 'nước ép nho (nếu không có thì dùng Palo-Cortado)', 'ten_loai_rieng'],
    ['45 ml', 'nước ép nho (nếu không có thì dùng Jamaica loai overproof)', 'ten_loai_rieng'],
    ['30 ml', 'sherry Palo-Cortado', 'ten_loai_rieng'],
    // Soát lần 11: dò trên chữ hiện trên trang, dấu in đậm không che tên loại riêng viết thiếu.
    ['45 ml', '**Palo** Cortado', 'ten_loai_rieng'],
  ];
  for (const [luong, ten, lyDo] of MO_HO) {
    c = con([luong, ten]);
    ky(`mo-ho ${ten}`, c.dong.length === 0 && c.dongTuyChon.length === 0 && c.tuyChonKhongRo.length === 0 && c.boQua.length === 1
      && c.boQua[0].lyDo === 'mo_ho' && c.boQua[0].chiTiet === lyDo, c);
  }
  // Ngoặc giải nghĩa có "hoặc" mà sau "hoặc" không phải tên chai: vẫn là giải nghĩa, Cointreau tính 40%.
  c = con(['30 ml', 'Cointreau (triple sec, dùng lạnh hoặc để ở nhiệt độ phòng)']);
  ky('ngoac-hoac-khong-chai', c.boQua.length === 0 && c.dong.length === 1 && c.dong[0].chaiDung.length === 1
    && c.dong[0].doConThap === 40 && c.dong[0].doConCao === 40 && gan(c.gamThap, gam(30, 40)), c);
  // Đuôi loại riêng đứng sau "hoặc" trong ngoặc lựa chọn được tính: Amontillado 16–17%, Palo Cortado 17–22%.
  c = con(['30 ml', 'sherry (sherry Amontillado hoặc Palo Cortado)']);
  ky('duoi-sau-hoac', c.boQua.length === 0 && c.dong.length === 1 && c.dong[0].chaiDung.length === 2
    && gan(c.gamThap, gam(30, 16)) && gan(c.gamCao, gam(30, 22)), c);
  // "không cồn" ngay sau tên chai (kể cả "rượu ..."): không tính cồn, không phải phủ định.
  for (const ten of ['gin không cồn', 'rượu gin không cồn']) {
    c = con(['30 ml', ten]);
    ky(`khong-con ${ten}`, c.dong.length === 0 && c.boQua.length === 0 && c.gamCao === 0, c);
  }
  // Vùng không cồn dùng chung cho thư viện và bộ kiểm: cụm trong tu_co_con chứa tên chai rồi đến "không cồn" cũng không tính cồn.
  const dsThem = structuredClone(dsChaiThat);
  dsThem.tu_co_con.push('gin thảo mộc');
  c = lib.luongCon({ nguyen_lieu: [{ luong: '30 ml', ten: 'gin thảo mộc không cồn' }] }, dsThem);
  ky('khong-con-tu-co-con', c.dong.length === 0 && c.boQua.length === 0 && lib.chaiTrongDong('gin thảo mộc không cồn', dsThem).length === 0, c);
  // Dòng tráng ly không xếp vai trò nào, theo chai hay theo chữ: vang nổ, soda chỉ để tráng ly không làm ly có ga, "cam" không thành trái cây.
  const vTrang = lib.vaiTroVi({ nguyen_lieu: ['champagne, để tráng ly', 'soda (tráng ly)', 'rượu mùi cam, để tráng ly'].map((ten) => ({ luong: '10 ml', ten })) }, dsChaiThat);
  ky('vai-tro-trang-ly', vTrang.length === 0 && vTrang.khongXep.length === 0, { vTrang, khongXep: vTrang.khongXep });
  // Tên chung đứng trước danh sách toàn loại riêng của chính nó chỉ là tên gọi chung: sherry chung (15%) không thành một lựa chọn.
  c = con(['30 ml', 'sherry (sherry Amontillado hoặc sherry Palo Cortado)']);
  ky('ten-chung-truoc-lua-chon', c.boQua.length === 0 && c.dong[0]?.chaiDung.length === 2 && gan(c.gamThap, gam(30, 16)) && gan(c.gamCao, gam(30, 22)), c);
  // Ngoặc giải nghĩa có chữ mô tả (không phải từ nối) giữa tên và ngoặc vẫn là giải nghĩa.
  c = con(['30 ml', 'rum vàng Jamaica (aged rum)']);
  ky('giai-nghia-co-mo-ta', c.boQua.length === 0 && c.dong.length === 1 && c.dong[0].chaiDung.length === 1, c);
  // Lượng quá lớn làm số gam không hữu hạn: không đọc được lượng.
  c = con(['1' + '0'.repeat(307) + ' ml', 'gin']);
  ky('gam-khong-huu-han', c.dong.length === 0 && c.boQua[0]?.lyDo === 'khong_ro' && c.gamCao === 0, c);
  // "không cồn" ngay sau tên loại riêng viết đủ: không tính cồn, không phải phủ định.
  c = con(['30 ml', 'sherry Amontillado không cồn']);
  ky('khong-con-loai-rieng', c.dong.length === 0 && c.boQua.length === 0, c);
  ky('duoi-thieu-ten', JSON.stringify(lib.chaiTrongDong('45 ml Amontillado', dsChaiThat)) === JSON.stringify([{ ma: 'sherry', tuyChon: false, trangLy: false, uongKem: false }])
    && lib.duoiThieuTen('sherry Amontillado hoặc Palo Cortado', dsChaiThat).length === 0, null);
  ky('ngoac-can-bang', ['gin (a)', 'gin (a (b))', ''].every(lib.ngoacCanBang) && !['gin (a', 'gin) (a', ')('].some(lib.ngoacCanBang), null);
  // Soát lần 11: dò trên chữ hiện trên trang (như tron trong src/lib/site.ts). Đường dẫn của liên kết nội bộ không phải chữ;
  // liên kết không bắt đầu bằng "/" hiện nguyên văn nên được đọc nguyên văn; chữ đậm vẫn là tên viết đủ.
  ky('chu-hien-thi', lib.chuHienThi('**gin** và [rum trắng](/ruou/rum/)') === 'gin và rum trắng'
    && lib.chuHienThi('[gin](https://vi.wikipedia.org/)') === '[gin](https://vi.wikipedia.org/)', null);
  c = con(['45 ml', '[nước ép nho](/cach-tinh-luong-con/#palo-cortado)']);
  ky('lien-ket-noi-bo', c.boQua.length === 0 && c.dong.length === 0
    && lib.chaiTrongDong('[nước ép nho](/cach-tinh-luong-con/#palo-cortado)', dsChaiThat).length === 0, c);
  c = con(['45 ml', 'sherry **Palo Cortado**']);
  ky('chu-dam-ten-du', c.boQua.length === 0 && c.dong[0]?.doConThap === 17 && c.dong[0]?.doConCao === 22, c);
  // Lựa chọn viết tắt ngay sau "hoặc" trong ngoặc lựa chọn được tính như viết đủ: gin 40%, Amontillado 16–17%, Palo Cortado 17–22%.
  for (const ten of ['gin hoặc (sherry Amontillado hoặc Palo Cortado)', 'gin hoặc (sherry Amontillado hoặc sherry Palo Cortado)']) {
    c = con(['30 ml', ten]);
    ky(`viet-tat-ngoac-lua-chon ${ten}`, c.boQua.length === 0 && c.dong[0]?.doConThap === 16 && c.dong[0]?.doConCao === 40
      && c.dong[0]?.chaiDung.length === 3, c);
  }
  // Dòng ghi chưa rõ không xếp vai trò theo chai (vang nổ không thành "Có ga"), vẫn xếp theo tên chính (siro là "Ngọt").
  const v2 = lib.vaiTroVi({ nguyen_lieu: [{ luong: '15 ml', ten: 'siro đường (champagne uống kèm ở ly riêng)' }, { luong: '50 ml', ten: 'vang nổ (champagne hoặc prosecco, uống kèm)' }] }, dsChaiThat);
  ky('vai-tro-mo-ho', v2.some((x) => x.ma === 'ngot') && !v2.some((x) => x.ma === 'co_ga') && v2.khongXep.length === 0, { v2, khongXep: v2.khongXep });
  // Ghi chú viết ngoài ngoặc áp cho cả dòng: vang nổ (giải nghĩa là champagne) vẫn tính cồn, ghi là uống kèm, không xếp vị cho ly chính.
  c = con(['50 ml', 'vang nổ (champagne), uống kèm']);
  const v3 = lib.vaiTroVi({ nguyen_lieu: [{ luong: '50 ml', ten: 'vang nổ (champagne), uống kèm' }] }, dsChaiThat);
  ky('uong-kem-ca-dong', c.dong.length === 1 && c.dong[0].uongKem && c.boQua.length === 0 && gan(c.gamThap, gam(50, 12))
    && !v3.some((x) => x.ma === 'co_ga') && v3.khongXep[0]?.lyDo === 'uong_kem', { c, v3 });
  // Dòng không có chai: ghi chú trong ngoặc vẫn áp cho cả dòng (soda uống kèm không xếp vị cho ly chính).
  const v4 = lib.vaiTroVi({ nguyen_lieu: [{ luong: '60 ml', ten: 'soda (uống kèm)' }] }, dsChaiThat);
  ky('uong-kem-khong-chai', !v4.some((x) => x.ma === 'co_ga') && v4.khongXep[0]?.lyDo === 'uong_kem', { v4, khongXep: v4.khongXep });
  // Tráng ly chỉ suy ra từ ghi chú ngoài ngoặc; dòng ghi chú trong ngoặc là dòng ghi chưa rõ, không suy ra chai nào tráng ly.
  ky('chai-trang-ly', lib.chaiTrongDong('absinthe, để tráng ly (đổ bỏ phần thừa)', dsChaiThat).every((x) => x.trangLy)
    && lib.chaiTrongDong('vodka (gin để tráng ly)', dsChaiThat).every((x) => !x.trangLy), null);
  ky('hoi-do-manh', ['A có mạnh không?', 'A mạnh cỡ nào?', 'A có nặng lắm không', 'A mạnh thế nào?', 'Mule sả gừng có mạnh không?'].every((q) => lib.HOI_DO_MANH.test(q))
    && !['A mạnh hơn B?', 'Có cần lắc mạnh không?', 'Có cần lắc thật mạnh không?', 'Vị gừng có mạnh không?', 'Ly này có vị gừng mạnh không?',
      'Mùi có nặng không?', 'Hương hồi có nặng không?'].some((q) => lib.HOI_DO_MANH.test(q)), null);
  ky('muc-it-con', lib.mucCon(0) === 0 && lib.mucCon(gam(0.2, 40) / lib.GAM_MOI_DON_VI) === 1 && lib.mucCon(2.25) === 4, null);
  // Dữ liệu thật: hai món ghi đích danh Cointreau 40%.
  const that = (slug) => lib.luongCon(JSON.parse(fs.readFileSync(path.join(repo, `src/noi-dung/cong-thuc/${slug}.json`), 'utf8')), dsChaiThat);
  c = that('corpse-reviver-2');
  ky('corpse-reviver-2', gan(c.gamThap, gam(30, 40) * 2 + gam(30, 17)) && gan(c.gamCao, c.gamThap), [c.gamThap, c.gamCao]);
  c = that('singapore-sling');
  ky('singapore-sling', gan(c.gamThap, gam(30, 40) + gam(15, 24) + gam(7.5, 40) * 2) && gan(c.gamCao, c.gamThap), [c.gamThap, c.gamCao]);
}
if (saiTinh) console.error(`${saiTinh} ca tính toán sai`);

const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'thu-kiem-tra-'));
for (const d of ['scripts', 'src']) fs.cpSync(path.join(repo, d), path.join(tam, d), { recursive: true });
const ct = path.join(tam, 'src/noi-dung/cong-thuc');
const goc = JSON.parse(fs.readFileSync(path.join(ct, 'gin-tonic.json'), 'utf8'));
const da = { luong: 'Đầy ly', ten: 'đá viên' };
// FAQ độ mạnh phải theo mức tính từ định lượng; ca thử đổi định lượng nên bỏ câu này khỏi bản gốc (ca t80, t81 kiểm riêng).
const gocFaq = goc.faq.filter((q) => !lib.HOI_DO_MANH.test(q.hoi.trim()));
const mock = { khong_con: true, ruou_nen: 'Không cồn', chai: [], chai_tuy_chon: [], trang_tri: [] };

// Ba món mẫu cho mục Mua đồ để pha trên nền Gin Tonic (ly highball, bước "Khuấy nhẹ"); tham số đổi món ly, dụng cụ và nguyên liệu.
const muaDo = (ly = {}, dungCu = {}, nl = {}) => [
  { loai: 'nguyen_lieu', ten: 'Nước tonic', dung_de: 'Rót cho đầy ly.', can_cu: 'nước tonic', moi_ly: 150, don_vi: 'ml', ...nl },
  { loai: 'dung_cu', ten: 'Thìa khuấy dài', dung_de: 'Khuấy nhẹ từ đáy lên.', can_cu: 'khuấy nhẹ', dung_chung: true, ...dungCu },
  { loai: 'ly', ten: 'Ly highball', dung_de: 'Ly cao đủ chỗ cho đá.', can_cu: 'highball', moi_ly: 1, don_vi: 'cái', lien_ket: '/kien-thuc/cac-loai-ly-cocktail/#ly-highball', ...ly },
];

// [cần có lỗi?, phần thay vào công thức gốc Gin Tonic]
const CA = {
  // "không cồn" chỉ áp cho cụm đứng ngay trước; "có cồn" làm cụm bỏ qua ("bia gừng") thành đồ uống có cồn.
  't01-gin-khong-con': [false, { ...mock, nguyen_lieu: [{ luong: '45 ml', ten: 'gin không cồn' }, da] }],
  't02-sake-bia-gung-khong-con': [true, { ...mock, nguyen_lieu: [{ luong: '45 ml', ten: 'sake pha với bia gừng không cồn' }, da] }],
  't03-bia-gung-co-con': [true, { ...mock, nguyen_lieu: [{ luong: '120 ml', ten: 'bia gừng có cồn' }, da] }],
  't04-kahlua-mocktail': [true, { ...mock, nguyen_lieu: [{ luong: '20 ml', ten: 'Kahlúa' }, da] }],
  't05-lager-khong-con': [false, { ...mock, nguyen_lieu: [{ luong: '250 ml', ten: 'bia lager không cồn' }, da] }],
  // Cụm có dấu phải khớp đúng dấu: "vàng đỏ" không phải vang đỏ.
  't06-mau-vang-do': [false, { ...mock, nguyen_lieu: [{ luong: '60 ml', ten: 'nước ép trái cây màu vàng đỏ' }, da] }],
  't07-whisky-scotch': [false, { ruou_nen: 'Whiskey', chai: ['scotch'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [], nguyen_lieu: [{ luong: '60 ml', ten: 'Whisky Scotch' }, da] }],
  't08-ruou-gin': [false, { chai: ['gin'], chai_thay: {}, trang_tri: [], nguyen_lieu: [{ luong: '45 ml', ten: 'rượu gin' }, { luong: '120 ml', ten: 'nước tonic' }, da] }],
  // "(tùy chọn)" trong ngoặc con chỉ áp cho ngoặc cha.
  't09-ngoac-long': [false, { chai: ['gin'], chai_tuy_chon: ['vodka'], chai_thay: {}, trang_tri: [], nguyen_lieu: [{ luong: '45 ml', ten: 'gin (hoặc vodka (tùy chọn))' }, { luong: '120 ml', ten: 'nước tonic' }, da] }],
  // chai_thay sai kiểu thì báo lỗi, không dừng lượt soát; cách thay phải có căn cứ nhắc cả hai chai.
  't10-chai-thay-null': [true, { chai_thay: null }],
  't11-bo-gin': [true, { chai_thay: { gin: ['khong_can_chai'] }, faq: [...goc.faq, { hoi: 'Không có gin thì sao?', dap: 'Bỏ gin, chỉ uống tonic với chanh.' }] }],
  't12-gin-thay-campari': [true, {
    ruou_nen: 'Campari', chai: ['campari', 'vermouth_do'], chai_tuy_chon: [], chai_thay: { campari: ['gin'] }, trang_tri: [],
    nguyen_lieu: [{ luong: '30 ml', ten: 'Campari' }, { luong: '30 ml', ten: 'vermouth đỏ ngọt' }, da],
    meo: ['Khuấy nhẹ.'], faq: [{ hoi: 'Americano khác Negroni thế nào?', dap: 'Americano không có gin, thay bằng soda.' }],
  }],
  // Trang trí: lát chanh chà viền chỉ là viền ly; nguyên liệu để dầm hay làm siro không phải đồ trang trí.
  't13-cha-vien-khong-lat-chanh': [true, {
    trang_tri: ['vien_ly', 'lat_cam_chanh'],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '1 lát', ten: 'chanh để chà viền ly' }, { luong: '1 đĩa', ten: 'muối để làm viền muối' }, da],
    cac_buoc: ['Chà lát chanh quanh viền ly, lăn qua muối.', 'Rót gin, thêm đá.'],
  }],
  't14-bac-ha-de-dam': [false, { trang_tri: [], nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '8 lá', ten: 'bạc hà để dầm' }, da], cac_buoc: ['Dầm bạc hà với gin.', 'Thêm đá.'] }],
  't15-siro-cherry': [false, { trang_tri: [], nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '15 ml', ten: 'siro cherry' }, da], cac_buoc: ['Khuấy gin với siro.', 'Thêm đá.'] }],
  't16-ot-de-dam': [false, { trang_tri: [], nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '1 quả', ten: 'ớt, để dầm' }, da], cac_buoc: ['Dầm ớt.', 'Rót gin, thêm đá.'] }],
  't17-cherry-maraschino-trang-tri': [false, {
    trang_tri: ['cherry_o_liu'],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '1 quả', ten: 'cherry maraschino ngâm siro để trang trí' }, da],
    cac_buoc: ['Rót gin, thêm đá.', 'Thả cherry vào ly.'],
  }],
  // Vòng 13: cách viết khác của chai có cồn phải bị bắt trong mocktail; "rượu gin không cồn" và Peychaud’s bitters không báo nhầm.
  't18-ruby-port-mocktail': [true, { ...mock, nguyen_lieu: [{ luong: '30 ml', ten: 'ruby port' }, da] }],
  't19-kahlua-khong-dau': [true, { ...mock, nguyen_lieu: [{ luong: '20 ml', ten: 'Kahlua' }, da] }],
  't20-benedictine-khong-dau': [true, { ...mock, nguyen_lieu: [{ luong: '10 ml', ten: 'Benedictine' }, da] }],
  't21-bia-gung-ngoac-co-con': [true, { ...mock, nguyen_lieu: [{ luong: '120 ml', ten: 'bia gừng (có cồn)' }, da] }],
  't22-ruou-gin-khong-con': [false, { ...mock, nguyen_lieu: [{ luong: '45 ml', ten: 'rượu gin không cồn' }, da] }],
  't23-peychaud-nhay-cong': [false, { chai: ['gin', 'peychaud'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [], nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '2 dash', ten: 'Peychaud’s bitters' }, { luong: '120 ml', ten: 'nước tonic' }, da] }],
  // Câu phủ định không phải căn cứ để bỏ chai.
  't24-khong-duoc-bo-lillet': [true, {
    chai: ['gin', 'lillet'], chai_tuy_chon: [], chai_thay: { lillet: ['khong_can_chai'] }, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '15 ml', ten: 'Lillet Blanc' }, da],
    meo: ['Không được bỏ Lillet Blanc, vì ly sẽ mất vị đắng nhẹ.'], faq: [{ hoi: 'Lillet Blanc là gì?', dap: 'Là rượu khai vị của Pháp, pha từ vang trắng.' }],
  }],
  // Bạc hà chỉ để dầm hay để xay không phải đồ trang trí, kể cả khi bước pha nhắc tới.
  't25-bac-ha-chi-dam': [true, { trang_tri: ['bac_ha'], nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '8 lá', ten: 'bạc hà để dầm' }, da], cac_buoc: ['Dầm 8 lá bạc hà.', 'Rót gin, thêm đá.'] }],
  't26-bac-ha-de-xay': [false, { trang_tri: [], nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '10 lá', ten: 'bạc hà để xay' }, da], cac_buoc: ['Xay gin với bạc hà và đá.'] }],
  // Mua đồ để pha (bản thử): chỉ món không cồn, lượng khớp nguyên liệu, căn cứ có trong công thức, không liên kết ra ngoài.
  't27-mua-do-dung': [false, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo() }],
  't28-mua-do-mon-co-con': [true, { mua_do: muaDo() }],
  't29-mua-do-lien-ket-ngoai': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({ lien_ket: 'https://shop.example.com/ly-cao' }) }],
  't30-mua-do-sai-luong': [true, { ...mock, nguyen_lieu: [{ luong: '120 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo() }],
  't31-mua-do-dung-cu-khong-dung': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({}, { can_cu: 'lắc mạnh' }) }],
  // Chỉ công thức ghi trong src/mua-do-thu.json được bật; tên món phải đúng món căn cứ; trường theo từng loại; liên kết sau chuẩn hóa vẫn trong website.
  't32-mua-do-ngoai-danh-sach': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo() }],
  't33-mua-do-sai-ten': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({}, {}, { ten: 'Rum trắng' }) }],
  't34-mua-do-lien-ket-gach-nguoc': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({ lien_ket: '/\\evil.example/ly-cao' }) }],
  't35-mua-do-ly-ml': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({ moi_ly: 2, don_vi: 'ml' }) }],
  't36-mua-do-nguyen-lieu-dung-chung': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({}, {}, { dung_chung: true }) }],
  't37-mua-do-mot-mon': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo().slice(0, 1) }],
  't38-mua-do-du-lieu-hong': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: [null, 'ly', ...muaDo().slice(1)] }],
  't39-mua-do-dung-cu-co-luong': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({}, { moi_ly: 1, don_vi: 'cái' }) }],
  't40-mua-do-sai-ten-ly': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({ ten: 'Ly rocks' }) }],
  // Dụng cụ phải đúng thao tác; nguyên liệu khớp tên chính của dòng, không khớp phần "hoặc …"; liên kết kiểm thẳng đường dẫn;
  // không khoảng trắng thừa; không lặp món.
  't41-mua-do-dung-cu-sai-thao-tac': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({}, { ten: 'Bình lắc' }) }],
  't42-mua-do-khop-phan-thay-the': [true, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, { luong: '20 ml', ten: 'syrup đường, hoặc 3 thìa cà phê đường trắng' }, da],
    mua_do: [...muaDo().slice(1), { loai: 'nguyen_lieu', ten: 'Đường trắng', dung_de: 'Pha ngọt.', can_cu: 'đường trắng', moi_ly: 20, don_vi: 'ml' }],
  }],
  't43-mua-do-lien-ket-ngoac': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({ lien_ket: '/kien-thuc/cac-loai-ly-cocktail/)hong' }) }],
  't44-mua-do-khoang-trang': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({ thay_bang: '   ' }) }],
  't45-mua-do-lap-mon': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: [muaDo()[0], muaDo()[0], muaDo()[2]] }],
  't46-mua-do-dung-cu-la': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({}, { ten: 'Khăn lau' }) }],
  // So trọn tên, không so chuỗi con: tên món dài hơn tên dòng, hay món chỉ chứa tên dụng cụ, đều sai.
  't47-mua-do-ten-dai-hon-dong': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({}, {}, { ten: 'Nước tonic có đường' }) }],
  't48-mua-do-bao-dung-cu': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({}, { ten: 'Bao đựng thìa khuấy' }) }],
  // Thao tác phải ở dạng khẳng định và đúng là thao tác, không phải cụm danh từ ("nước lọc") hay câu phủ định.
  't49-mua-do-can-cu-phu-dinh': [true, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    cac_buoc: ['Rót tonic vào ly đầy đá, không lắc.', 'Khuấy nhẹ.'], mua_do: muaDo({}, { ten: 'Bình lắc', can_cu: 'không lắc' }),
  }],
  't50-mua-do-nuoc-loc': [true, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    cac_buoc: ['Rót nước lọc lạnh vào ly để làm lạnh ly, rồi đổ bỏ.', 'Rót tonic vào ly đầy đá.'], mua_do: muaDo({}, { ten: 'Rây lọc', can_cu: 'lọc lạnh' }),
  }],
  't51-mua-do-buoc-phu-dinh': [true, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    cac_buoc: ['Rót tonic vào ly đầy đá.', 'Không nên lắc mạnh để giữ ga.'], mua_do: muaDo({}, { ten: 'Bình lắc', can_cu: 'lắc mạnh' }),
  }],
  't53-mua-do-phu-dinh-xa': [true, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    cac_buoc: ['Không cần thiết phải lắc mạnh.', 'Tránh lắc mạnh vì tonic sẽ mất ga.', 'Khuấy nhẹ thay vì lắc mạnh.'],
    mua_do: muaDo({}, { ten: 'Bình lắc', can_cu: 'lắc mạnh' }),
  }],
  // Phủ định ở câu trước không làm hỏng thao tác khẳng định ở câu sau.
  't52-mua-do-buoc-khang-dinh': [false, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    cac_buoc: ['Không khuấy. Cho đá vào bình rồi lắc mạnh 10 giây.', 'Rót qua rây vào ly đầy đá.'], mua_do: muaDo({}, { ten: 'Bình lắc', can_cu: 'lắc mạnh' }),
  }],
  // Lượt soát thứ tư: phủ định cả mệnh đề (kể cả khoảng số "3–4"), mệnh đề ngắt ở "thì"; cụm danh từ theo ranh giới chữ.
  't54-mua-do-phu-dinh-nam-chu': [true, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    cac_buoc: ['Rót tonic vào ly đầy đá.', 'Không bao giờ được phép lắc mạnh.'], mua_do: muaDo({}, { ten: 'Bình lắc', can_cu: 'lắc mạnh' }),
  }],
  't55-mua-do-phu-dinh-khoang-so': [true, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    cac_buoc: ['Rót tonic vào ly đầy đá.', 'Tránh 3–4 nhịp lắc mạnh.'], mua_do: muaDo({}, { ten: 'Bình lắc', can_cu: 'lắc mạnh' }),
  }],
  't56-mua-do-neu-thi': [false, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    cac_buoc: ['Nếu không có bình thì lắc mạnh trong hũ có nắp.', 'Rót qua rây vào ly đầy đá.'], mua_do: muaDo({}, { ten: 'Bình lắc', can_cu: 'lắc mạnh' }),
  }],
  't57-mua-do-danh-tu-sau-dong-tu': [false, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    cac_buoc: ['Xay cà phê xay thô thành bột mịn.', 'Rót tonic vào ly đầy đá.'], mua_do: muaDo({}, { ten: 'Máy xay sinh tố', can_cu: 'xay cà phê' }),
  }],
  't58-mua-do-danh-tu-binh-lac': [true, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    cac_buoc: ['Cho bình lắc vào tủ lạnh.', 'Rót tonic vào ly đầy đá.'], mua_do: muaDo({}, { ten: 'Bình lắc', can_cu: 'lắc vào' }),
  }],
  // Tên dụng cụ so trọn với tên đã duyệt; mỗi dụng cụ một lần (chày dầm và muddler là một).
  't59-mua-do-ten-dung-cu-dai': [true, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    cac_buoc: ['Lắc mạnh 10 giây.', 'Rót qua rây vào ly đầy đá.'], mua_do: muaDo({}, { ten: 'Bình lắc hỏng', can_cu: 'lắc mạnh' }),
  }],
  't60-mua-do-lap-dung-cu': [true, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], cac_buoc: ['Dầm nhẹ chanh.', 'Dầm kỹ đường rồi rót tonic.'],
    mua_do: [muaDo()[0], { ...muaDo()[1], ten: 'Chày dầm', can_cu: 'dầm nhẹ' }, { ...muaDo()[1], ten: 'Muddler', can_cu: 'dầm kỹ' }],
  }],
  // Tên ly đã mở đầu bằng "Ly" thì không nhận thêm "Ly"; tên đúng vẫn qua.
  't61-mua-do-ly-lap-chu-ly': [true, {
    ...mock, ly: 'vang', nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    mua_do: muaDo({ ten: 'Ly Ly vang', can_cu: 'vang', lien_ket: '/kien-thuc/cac-loai-ly-cocktail/#ly-vang' }),
  }],
  't62-mua-do-ly-vang': [false, {
    ...mock, ly: 'vang', nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da],
    mua_do: muaDo({ ten: 'Ly vang', can_cu: 'vang', lien_ket: '/kien-thuc/cac-loai-ly-cocktail/#ly-vang' }),
  }],
  // Cờ khoang khớp dòng nguồn; đá không vào mục Mua đồ.
  't63-mua-do-thieu-khoang': [true, { ...mock, nguyen_lieu: [{ luong: 'Khoảng 150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo() }],
  't64-mua-do-thua-khoang': [true, { ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, da], mua_do: muaDo({}, {}, { khoang: true }) }],
  't65-mua-do-da': [true, {
    ...mock, nguyen_lieu: [{ luong: '150 ml', ten: 'nước tonic để lạnh' }, { luong: '150 g', ten: 'đá viên' }],
    mua_do: [...muaDo().slice(1), { loai: 'nguyen_lieu', ten: 'Đá viên', dung_de: 'Làm lạnh ly.', can_cu: 'đá viên', moi_ly: 150, don_vi: 'g' }],
  }],
  // Mục Lịch sử: đoạn nguon_goc cần nguồn https (không lặp) hoặc là công thức riêng; có nguồn thì phải có đoạn.
  't66-lich-su-khong-nguon': [true, { nguon_lich_su: [], cong_thuc_rieng: false }],
  't67-lich-su-cong-thuc-rieng': [false, { nguon_lich_su: [], cong_thuc_rieng: true }],
  't68-lich-su-url-http': [true, { nguon_lich_su: [{ ten: 'Nguồn thử', url: 'http://example.com/a' }] }],
  't69-lich-su-url-lap': [true, { nguon_lich_su: [{ ten: 'Nguồn A', url: 'https://example.com/a' }, { ten: 'Nguồn B', url: 'https://example.com/a' }] }],
  't70-lich-su-khong-doan': [true, { nguon_goc: undefined, nguon_lich_su: [{ ten: 'Nguồn A', url: 'https://example.com/a' }] }],
  // Lượng cồn: dòng có rượu phải ghi ml, dash hay giọt; món có cồn phải ra lớn hơn 0 g; tráng ly rồi đổ bỏ thì không tính;
  // dòng ml gặp chai chưa có độ cồn tham khảo (chỉ dùng theo dash) thì báo lỗi.
  't71-con-khong-ghi-ml': [true, { nguyen_lieu: [{ luong: '1 chén', ten: 'gin' }, { luong: '120 ml', ten: 'nước tonic' }, da] }],
  't72-con-chi-dash': [true, { chai: ['gin'], chai_thay: {}, trang_tri: [], nguyen_lieu: [{ luong: '2 dash', ten: 'gin' }, { luong: '120 ml', ten: 'nước tonic' }, da] }],
  't73-con-trang-ly': [false, {
    chai: ['gin', 'absinthe'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '10 ml', ten: 'absinthe để tráng ly (đổ bỏ phần thừa)' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  't74-con-ml-chai-chua-co-do-con': [true, {
    chai: ['gin', 'peychaud'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '5 ml', ten: 'Peychaud’s bitters' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  // Lượng âm và đoạn lịch sử chỉ có khoảng trắng phải bị chặn.
  't75-luong-am': [true, { nguyen_lieu: [{ luong: '-5 ml', ten: 'gin' }, { luong: '120 ml', ten: 'nước tonic' }, da] }],
  't76-lich-su-khoang-trang': [true, { nguon_goc: '   ', nguon_lich_su: [{ ten: 'Nguồn A', url: 'https://example.com/a' }] }],
  // Dòng không bắt buộc có rượu cũng phải đọc được lượng; "15 ml – 30 ml" là khoảng, không phải số âm.
  't77-tuy-chon-0-ml': [true, {
    chai: ['gin'], chai_tuy_chon: ['vodka'], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '0 ml', ten: 'vodka (tùy chọn)' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  't78-tuy-chon-co-ml': [false, {
    chai: ['gin'], chai_tuy_chon: ['vodka'], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '15 ml', ten: 'vodka (tùy chọn)' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  't79-khoang-co-don-vi': [false, { nguyen_lieu: [{ luong: '45 ml – 60 ml', ten: 'gin' }, { luong: '120 ml', ten: 'nước tonic' }, da] }],
  // FAQ "có mạnh không" phải mở đầu bằng đúng mức tính từ công thức (45 ml gin 40% = 14,2 g, mức Vừa).
  't80-faq-manh-sai-muc': [true, {
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '120 ml', ten: 'nước tonic' }, da],
    faq: [...gocFaq, { hoi: 'Ly này có mạnh không?', dap: 'Mức Mạnh trên thang lượng cồn của trang. Hãy uống có chừng mực.' }],
  }],
  't81-faq-manh-dung-muc': [false, {
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '120 ml', ten: 'nước tonic' }, da],
    faq: [...gocFaq, { hoi: 'Ly này có mạnh không?', dap: 'Mức Vừa trên thang lượng cồn của trang. Hãy uống có chừng mực.' }],
  }],
  // Cách hỏi "mạnh cỡ nào?" cũng là câu hỏi độ mạnh.
  't82-faq-manh-co-nao': [true, {
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '120 ml', ten: 'nước tonic' }, da],
    faq: [...gocFaq, { hoi: 'Ly này mạnh cỡ nào?', dap: 'Rất mạnh. Hãy uống có chừng mực.' }],
  }],
  // Luật nghiêm: ghi chú uống kèm, tráng ly trong ngoặc của dòng có chai thì không đoán, bộ kiểm yêu cầu viết ghi chú ra ngoài ngoặc.
  't83-ghi-chu-uong-kem': [true, {
    chai: ['gin', 'vang_no'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '15 ml', ten: 'siro đường (champagne uống kèm ở ly riêng)' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  't84-trang-ly-trong-ngoac': [true, {
    chai: ['gin'], chai_tuy_chon: ['vodka', 'absinthe'], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '15 ml', ten: 'vodka (absinthe để tráng ly), không bắt buộc' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  // Chai chỉ để tráng ly (ghi chú ngoài ngoặc, áp cho cả dòng) không tính là rượu nền thứ hai của "Nhiều loại rượu".
  't85-nhieu-ruou-trang-ly': [true, {
    ruou_nen: 'Nhiều loại rượu', chai: ['vodka', 'gin'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'vodka' }, { luong: '5 ml', ten: 'gin, để tráng ly (đổ bỏ phần thừa)' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  // Dòng có cụm phủ định: không đoán chai nào được dùng, bộ kiểm yêu cầu viết lại.
  't86-phu-dinh': [true, {
    chai: ['gin', 'absinthe'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin (không dùng absinthe)' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  // Lượng ml cộng dash trong một dòng: phải tách dòng.
  't87-ml-va-dash': [true, {
    chai: ['gin', 'vodka'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '15 ml + 1 dash', ten: 'vodka' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  // Rượu nền phải có một lần dùng bắt buộc và không phải để tráng ly: gin tráng ly cộng gin không bắt buộc chưa đủ.
  't88-nen-tuy-chon-trang-ly': [true, {
    ruou_nen: 'Nhiều loại rượu', chai: ['vodka', 'gin'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'vodka' }, { luong: '5 ml', ten: 'gin, để tráng ly' }, { luong: '15 ml', ten: 'gin (tùy chọn)' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  // Phép nhân không còn được đổi ra ml.
  't89-ml-nhan': [true, {
    chai: ['gin', 'vodka'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '2 × 15 ml', ten: 'vodka' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  // Ngoặc có hai loại chai không có "hoặc", hoặc có chai khác loại với tên đứng trước: không đoán là lựa chọn hay ghi chú.
  't90-ngoac-nhieu-loai': [true, {
    chai: ['gin', 'triple_sec'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '15 ml', ten: 'rượu mùi cam (Cointreau, triple sec)' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  't91-ngoac-khong-dau': [true, {
    chai: ['gin', 'vodka'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '15 ml', ten: 'vodka (gin)' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  // Hai chai trong một dòng "gin hoặc vodka" là lựa chọn, không phải hai rượu nền dùng cùng lúc.
  't92-mot-dong-hai-nen': [true, {
    ruou_nen: 'Nhiều loại rượu', chai: ['gin', 'vodka'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '30 ml', ten: 'gin hoặc vodka' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  // Món không cồn cũng phải trả lời câu hỏi độ mạnh đúng mức "Không cồn".
  't93-faq-khong-con': [true, {
    ...mock, nguyen_lieu: [{ luong: '120 ml', ten: 'nước tonic' }, { luong: '15 ml', ten: 'nước cốt chanh' }, da],
    faq: [...gocFaq, { hoi: 'Ly này có mạnh không?', dap: 'Mức Nhẹ trên thang lượng cồn của trang.' }],
  }],
  't94-faq-khong-con-dung': [false, {
    ...mock, nguyen_lieu: [{ luong: '120 ml', ten: 'nước tonic' }, { luong: '15 ml', ten: 'nước cốt chanh' }, da],
    faq: [...gocFaq, { hoi: 'Ly này có mạnh không?', dap: 'Mức Không cồn trên thang lượng cồn của trang: ly này không có rượu.' }],
  }],
  't95-ngoac-lech': [true, {
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin (London dry' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  // "gin thảo mộc" được thêm vào tu_co_con của bản chép tạm: "gin thảo mộc không cồn" thuộc vùng không cồn ở cả thư viện lẫn bộ kiểm.
  't96-khong-con-tu-co-con': [false, {
    nguyen_lieu: [{ luong: '45 ml', ten: 'gin' }, { luong: '30 ml', ten: 'gin thảo mộc không cồn' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  // Món không cồn có dòng chỉ ghi tên loại riêng ("Amontillado", không có chữ sherry): vẫn là rượu, bộ kiểm phải chặn.
  't97-khong-con-amontillado': [true, {
    ...mock, nguyen_lieu: [{ luong: '120 ml', ten: 'nước tonic' }, { luong: '45 ml', ten: 'Amontillado' }, da],
  }],
  // "Nhiều loại rượu": "gin" cùng "gin hoặc vodka" có thể chỉ toàn gin; vodka rót ly riêng uống kèm không phải rượu nền của ly chính.
  't98-nen-gin-gin-vodka': [true, {
    ruou_nen: 'Nhiều loại rượu', chai: ['gin', 'vodka'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '30 ml', ten: 'gin' }, { luong: '30 ml', ten: 'gin hoặc vodka' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  't99-nen-uong-kem': [true, {
    ruou_nen: 'Nhiều loại rượu', chai: ['gin', 'vodka'], chai_tuy_chon: [], chai_thay: {}, trang_tri: [],
    nguyen_lieu: [{ luong: '30 ml', ten: 'gin' }, { luong: '30 ml', ten: 'vodka, rót ly riêng uống kèm' }, { luong: '120 ml', ten: 'nước tonic' }, da],
  }],
  // Tên loại riêng viết thiếu nằm trong ngoặc "nếu không có" của món không cồn: vẫn là rượu, bộ kiểm phải chặn.
  't100-khong-con-duoi-tuy-chon': [true, {
    ...mock, nguyen_lieu: [{ luong: '120 ml', ten: 'nước tonic' }, { luong: '45 ml', ten: 'nước ép nho (nếu không có thì dùng Amontillado)' }, da],
  }],
  // Cột lượng chỉ ghi lượng: tên rượu ghi ở đây không được dò hay tính ở đâu cả.
  't101-ruou-trong-luong': [true, {
    ...mock, nguyen_lieu: [{ luong: '120 ml', ten: 'nước tonic' }, { luong: '45 ml (hoặc 30 ml Amontillado)', ten: 'nước ép nho' }, da],
  }],
  // Tên loại riêng viết lệch trong ngoặc "nếu không có" của món không cồn.
  't102-khong-con-duoi-viet-lech': [true, {
    ...mock, nguyen_lieu: [{ luong: '120 ml', ten: 'nước tonic' }, { luong: '45 ml', ten: 'nước ép nho (nếu không có thì dùng Palo-Cortado)' }, da],
  }],
  // Dấu in đậm không che tên loại riêng viết thiếu trong món không cồn (trang hiện "Palo Cortado").
  't103-khong-con-chu-dam': [true, {
    ...mock, nguyen_lieu: [{ luong: '120 ml', ten: 'nước tonic' }, { luong: '45 ml', ten: '**Palo** Cortado' }, da],
  }],
  // Đường dẫn của liên kết nội bộ không hiện trên trang nên không phải tên rượu.
  't104-lien-ket-noi-bo': [false, {
    ...mock, nguyen_lieu: [{ luong: '120 ml', ten: 'nước tonic' }, { luong: '45 ml', ten: '[nước ép nho](/cach-tinh-luong-con/#palo-cortado)' }, da],
  }],
};

// Dữ liệu thật: chủ dự án duyệt thử ở Virgin Mojito, rồi (05/12/2026) mở rộng cho đủ 10 công thức không cồn.
// Mở rộng phạm vi phải được duyệt lại rồi mới sửa danh sách này (xếp theo thứ tự chữ cái).
const PHAM_VI_THU = [
  'ca-phe-cam-tonic', 'dua-gung-soda', 'mocktail-chanh-day', 'mocktail-dua-hau-bac-ha', 'sa-gung-mat-ong-soda',
  'soda-chanh-muoi', 'soda-tac-xi-muoi', 'tra-dao-cam-sa', 'virgin-mojito', 'xoai-chanh-day-da-xay',
];
const ctThat = path.join(repo, 'src/noi-dung/cong-thuc');
const coMucThat = fs.readdirSync(ctThat).filter((t) => t.endsWith('.json'))
  .filter((t) => Object.hasOwn(JSON.parse(fs.readFileSync(path.join(ctThat, t), 'utf8')), 'mua_do')).map((t) => t.replace(/\.json$/, '')).sort();
const batThat = JSON.parse(fs.readFileSync(path.join(repo, 'src/mua-do-thu.json'), 'utf8')).cong_thuc;
const phamViSai = [coMucThat, batThat].some((ds) => JSON.stringify([...ds].sort()) !== JSON.stringify(PHAM_VI_THU));
if (phamViSai) console.error(`SAI phạm vi thử Mua đồ: cần đúng ${PHAM_VI_THU.join(', ')}; công thức có mua_do: ${coMucThat.join(', ') || 'không'}; src/mua-do-thu.json: ${batThat.join(', ') || 'không'}`);
// Bật mục Mua đồ trong bản chép tạm cho các ca thử có mua_do, trừ ca kiểm danh sách bật; giữ công thức thật đang bật.
const tepBat = path.join(tam, 'src/mua-do-thu.json');
const dsBat = JSON.parse(fs.readFileSync(tepBat, 'utf8'));
dsBat.cong_thuc.push(...Object.keys(CA).filter((t) => CA[t][1].mua_do && t !== 't32-mua-do-ngoai-danh-sach'));
fs.writeFileSync(tepBat, JSON.stringify(dsBat, null, 2));
for (const [ten, [, sua]] of Object.entries(CA)) {
  const r = {
    ...goc, faq: gocFaq, ...sua, slug: ten, thu_tu: 900 + Number(/^t(\d+)/.exec(ten)[1]),
    tieu_de_seo: `Thử ${ten} | Saigon Shake & Stir`,
    mo_ta: `Ca thử ${ten} cho bộ kiểm tra nội dung, đủ dài để qua giới hạn mô tả của trang web.`,
  };
  fs.writeFileSync(path.join(ct, `${ten}.json`), JSON.stringify(r, null, 2));
}
// Ca t96: thêm "gin thảo mộc" vào tu_co_con của bản chép tạm (chỉ ca này có cụm đó).
const tepChaiTam = path.join(tam, 'src/chai-ruou.json');
const chaiTam = JSON.parse(fs.readFileSync(tepChaiTam, 'utf8'));
chaiTam.tu_co_con.push('gin thảo mộc');
fs.writeFileSync(tepChaiTam, JSON.stringify(chaiTam, null, 2));
const chayKiem = () => {
  try {
    return execFileSync(process.execPath, ['scripts/kiem-tra-nguon.mjs'], { cwd: tam, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (e) {
    return `${e.stdout ?? ''}${e.stderr ?? ''}`;
  }
};
const out = chayKiem();
// Cụm loại riêng viết sai dấu ("rum trăng overproof") thì thư viện không bao giờ khớp; bộ kiểm phải báo lỗi ở src/chai-ruou.json.
chaiTam.chai.find((c) => c.ma === 'rum_trang').loai_rieng[0].khop.push('rum trăng overproof');
fs.writeFileSync(tepChaiTam, JSON.stringify(chaiTam, null, 2));
const outSaiDau = chayKiem();
fs.rmSync(tam, { recursive: true, force: true });
if (!outSaiDau.split('\n').some((l) => l.includes('chai-ruou.json') && l.includes('"rum trăng overproof" không chứa'))) {
  saiTinh++;
  console.error('SAI loai-rieng-sai-dau: bộ kiểm không báo lỗi cụm loại riêng "rum trăng overproof" (sai dấu)');
}
let sai = 0;
// Các ca phải lỗi đúng lý do, không vì lý do khác.
for (const [ca, chu] of [
  ['t83-ghi-chu-uong-kem', 'ghi chú phải viết ngoài ngoặc'], ['t84-trang-ly-trong-ngoac', 'ghi chú phải viết ngoài ngoặc'],
  ['t85-nhieu-ruou-trang-ly', 'không tính chai chỉ để tráng ly'], ['t86-phu-dinh', 'bỏ tên chai không dùng'], ['t87-ml-va-dash', 'hai dòng riêng'],
  ['t88-nen-tuy-chon-trang-ly', 'không tính chai chỉ để tráng ly'], ['t89-ml-nhan', 'không ghi phép nhân'],
  ['t90-ngoac-nhieu-loai', 'có từ hai loại chai'], ['t91-ngoac-khong-dau', 'khác loại với chai đứng trước ngoặc'],
  ['t92-mot-dong-hai-nen', 'dùng cùng lúc ở hai dòng khác nhau'], ['t93-faq-khong-con', 'Mức Không cồn'], ['t95-ngoac-lech', 'ngoặc mở và đóng không khớp'],
  ['t97-khong-con-amontillado', 'tên loại riêng viết thiếu tên chai'], ['t97-khong-con-amontillado', 'chưa ghi sherry'],
  ['t98-nen-gin-gin-vodka', 'chọn cách nào ly cũng phải có hai rượu nền khác nhau'], ['t99-nen-uong-kem', 'rót ly riêng uống kèm hay không bắt buộc'],
  ['t100-khong-con-duoi-tuy-chon', 'tên loại riêng viết thiếu tên chai'], ['t100-khong-con-duoi-tuy-chon', 'chưa ghi sherry'],
  ['t101-ruou-trong-luong', 'cột lượng chỉ ghi lượng'], ['t102-khong-con-duoi-viet-lech', 'tên loại riêng viết thiếu tên chai hay viết sai'],
  ['t102-khong-con-duoi-viet-lech', 'chưa ghi sherry'],
  ['t103-khong-con-chu-dam', 'tên loại riêng viết thiếu tên chai hay viết sai'], ['t103-khong-con-chu-dam', 'chưa ghi sherry'],
]) {
  if (out.split('\n').some((l) => l.includes(`/${ca}.json`) && l.includes(chu))) continue;
  sai++;
  console.error(`SAI ${ca}: bộ kiểm không báo lỗi có chữ "${chu}"`);
}
for (const [ten, [kyVong]] of Object.entries(CA)) {
  const dong = out.split('\n').filter((l) => l.includes(`/${ten}.json`));
  if (kyVong === dong.length > 0) continue;
  sai++;
  console.error(`SAI ${ten}: cần ${kyVong ? 'có lỗi' : 'không lỗi'}${dong.length ? `\n  ${dong.join('\n  ')}` : ''}`);
}
const khac = out.split('\n').filter((l) => /\.(json|md|ts|astro): /.test(l) && !Object.keys(CA).some((t) => l.includes(`/${t}.json`)));
if (khac.length) console.error(`Lỗi ngoài ca thử:\n  ${khac.join('\n  ')}`);
if (sai || khac.length || phamViSai || saiTinh) process.exit(1);
console.log(`Ca hồi quy bộ kiểm tra: ${Object.keys(CA).length} ca đều đúng; các ca tính toán trực tiếp đều đúng; phạm vi thử Mua đồ đúng ${PHAM_VI_THU.length} công thức không cồn đã duyệt.`);
