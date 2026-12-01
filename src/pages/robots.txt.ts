import type { APIRoute } from 'astro';
import { URL_GOC } from '../lib/site';

export const GET: APIRoute = () =>
  new Response(
    '# Cho phép mọi công cụ tìm kiếm và trợ lý AI đọc website (cần cho SEO và GEO)\n' +
      'User-agent: *\nAllow: /\n\n' +
      `Sitemap: ${URL_GOC}/sitemap.xml\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
