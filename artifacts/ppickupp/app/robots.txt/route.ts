import type { NextRequest } from 'next/server';
import { siteOrigin } from '@/lib/seo';

export function GET(request: NextRequest) {
  const origin = siteOrigin ?? request.nextUrl.origin;
  const rules = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Clean-param: utm_source&utm_medium&utm_campaign&utm_content&utm_term&utm_id&yclid',
    '',
    'Sitemap: ' + new URL('/sitemap.xml', origin).href,
  ];
  return new Response(rules.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
