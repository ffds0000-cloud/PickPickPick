import type { Metadata } from 'next';

const configuredUrl = process.env.SITE_URL;

export const siteOrigin = configuredUrl ? new URL(configuredUrl).origin : undefined;

export const publicPagePaths = [
  '/', '/catalog', '/service', '/portfolio', '/contact', '/about', '/delivery',
  '/faq', '/certificates', '/reviews', '/blog', '/wholesale', '/configurator', '/privacy',
];

export function siteLink(path: string) {
  return siteOrigin ? new URL(path, siteOrigin).href : path;
}

export function pageMetadata(path: string, metadata: Metadata): Metadata {
  return {
    ...metadata,
    ...(siteOrigin ? { alternates: { canonical: siteLink(path) } } : {}),
    openGraph: {
      locale: 'ru_RU',
      siteName: 'Pickup King',
      ...(metadata.title ? { title: metadata.title } : {}),
      description: metadata.description ?? undefined,
      ...(siteOrigin ? { url: siteLink(path) } : {}),
      ...metadata.openGraph,
    },
  };
}

export function schemaJson(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: siteLink(path),
    })),
  };
}
