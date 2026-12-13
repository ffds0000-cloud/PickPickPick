import { BusinessMessengerLinks } from '@/components/business-messenger-links';
import { businessEmail } from '@/lib/business-contacts';
import { BusinessPhoneLinks } from '@/components/business-phone-links';
import { moscowOffice } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';
import { PremiumHero } from '@/components/premium-hero';
import { ContactForm } from '@/components/contact-form';
import { Icon } from '@/components/icons';
import { productMap } from '@/lib/products';

export const metadata = pageMetadata('/contact', {
  title: "Контакты и адреса установочных центров",
  description: "Телефоны и адреса Pickup King. Оставьте заявку на подбор оборудования или запишитесь на установку на пикап.",
});

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ from?: string; product?: string; intent?: string }> }) {
  const { from, product, intent } = await searchParams;
  const selectedProduct = typeof product === 'string' && Object.hasOwn(productMap, product) ? productMap[product] : undefined;
  const productRequest = selectedProduct && (intent === 'price' || intent === 'installation')
    ? `${intent === 'price' ? 'Уточнить цену' : 'Запросить установку'}: ${selectedProduct.title}`
    : '';
  return (
    <>
      <PremiumHero scene="contact" spacious>
        <div className="container-app">
          <p className="section-label">Контакты</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            Связаться с нами
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed sm:text-base text-muted">
            Подберём оборудование для вашего пикапа, посчитаем стоимость и рассчитаем срок доставки.
            Объясним, чем отличаются товары, и поможем организовать самовывоз или записаться на установку.
          </p>
        </div>
      </PremiumHero>

      <div className="container-app grid gap-8 py-12 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <div className="rounded-card border border-line bg-elevated p-5">
            <p className="section-label">Телефоны</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <BusinessPhoneLinks />
            </div>
          </div>

          <section aria-labelledby="office-title" className="flex items-start gap-4 rounded-card border border-line bg-elevated bg-[linear-gradient(145deg,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_85%)] p-5 shadow-card">
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent text-accent-fg" aria-hidden="true">
              <Icon.Pin className="size-5" />
            </span>
            <div>
              <p className="section-label">Офис</p>
              <h2 id="office-title" className="font-display mt-1 text-lg font-bold">{moscowOffice.name}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">{moscowOffice.address}</p>
            </div>
          </section>

          <section aria-labelledby="messenger-title" className="rounded-card border border-white/15 bg-ink-950 bg-[radial-gradient(ellipse_at_top_right,#54324a,transparent_72%)] p-4 text-white shadow-card sm:p-5">
            <h2 id="messenger-title" className="font-display text-lg font-bold">Мессенджеры</h2>
            <BusinessMessengerLinks className="mt-4 grid gap-3" accent dark />
            <p className="mt-4 text-sm text-ink-200">
              Почта:{' '}
              <a href={'mailto:' + businessEmail} className="break-all font-semibold text-[#efcee3] hover:underline">
                {businessEmail}
              </a>
            </p>
          </section>
        </div>

        <div id="request" className="scroll-mt-24"><ContactForm key={productRequest} fromCart={from === 'cart'} initialMessage={from === 'cart' ? '' : productRequest} /></div>
      </div>
    </>
  );
}
