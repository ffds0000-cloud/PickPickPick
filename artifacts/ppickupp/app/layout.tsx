import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Unbounded } from 'next/font/google';
import './globals.css';
import { siteOrigin } from '@/lib/seo';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { CartProvider } from '@/components/cart-provider';
import { CartDrawer } from '@/components/cart-drawer';
import { AccountProvider } from '@/components/account-provider';
import { ThemeProvider } from '@/components/theme-provider';
import pageBackground from '@/components/page-background.module.css';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
});

const unbounded = Unbounded({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-unbounded',
  display: 'swap',
  weight: ['400', '600', '700', '800'],
});

export const metadata: Metadata = {
  ...(siteOrigin ? { metadataBase: new URL(siteOrigin) } : {}),
  title: {
    default: 'Pickup King — оснащение пикапов и внедорожников',
    template: '%s · Pickup King',
  },
  icons: { icon: '/images/pickup-king-logo-clear.webp' },
  description:
    'Роллеты, кунги, крышки кузова, дуги и экспедиционное оборудование для пикапов. Подбор по автомобилю, доставка и установка в 32 городах.',
  ...(process.env.YANDEX_VERIFICATION ? { verification: { yandex: process.env.YANDEX_VERIFICATION } } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('tayga-theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`,
          }}
        />
      </head>
      <body
        className={`${inter.variable} ${unbounded.variable} antialiased`}
        style={
          {
            '--font-sans': 'var(--font-inter), system-ui, sans-serif',
            '--font-display': 'var(--font-unbounded), Impact, sans-serif',
          } as React.CSSProperties
        }
      >
        <ThemeProvider>
          <AccountProvider>
            <CartProvider>
              <Header />
              <main className={pageBackground.main}>{children}</main>
              <Footer />
              <CartDrawer />
            </CartProvider>
          </AccountProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
