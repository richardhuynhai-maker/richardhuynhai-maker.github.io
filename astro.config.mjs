// Cấu hình Astro cho Saigon Shake & Stir.
// Địa chỉ web lấy từ src/cau-hinh.json, chỉ cần sửa ở đó.
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

const caiDat = JSON.parse(readFileSync(new URL('./src/cau-hinh.json', import.meta.url), 'utf-8'));

export default defineConfig({
  site: caiDat.dia_chi_web,
  trailingSlash: 'always',
  // CSS gắn thẳng vào từng trang: khách từ Google thường chỉ mở một trang, không phải chờ tải file CSS riêng mới thấy chữ.
  build: { format: 'directory', inlineStylesheets: 'always' },
});
