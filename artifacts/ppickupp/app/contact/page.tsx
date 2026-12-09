import { businessEmail, businessPhones } from '@/lib/business-contacts';
import { pageMetadata } from '@/lib/seo';
import { PremiumHero } from '@/components/premium-hero';
import { ContactForm } from '@/components/contact-form';
import { Icon } from '@/components/icons';

export const metadata = pageMetadata('/contact', {
  title: "Контакты и адреса установочных центров",
  description: "Телефоны и адреса Pickup King. Оставьте заявку на подбор оборудования или запишитесь на установку на пикап.",
});

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  return (
    <>
      <PremiumHero scene="contact" spacious>
        <div className="container-app">
          <p className="section-label">Контакты</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            Связаться с нами
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed sm:text-base text-muted">
            Подберём оборудование, посчитаем стоимость и назовём срок
            изготовления.
          </p>
        </div>
      </PremiumHero>

      <div className="container-app grid gap-8 py-12 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <div className="rounded-card border border-line bg-elevated p-5">
            <p className="section-label">Телефоны</p>
            <div className="mt-3 space-y-2.5">
              {businessPhones.map(({ name, number, href }) => (
                <div key={href} className="flex items-center gap-3">
                  <Icon.Phone className="h-4 w-4 text-accent" />
                  <div>
                    <p className="text-xs text-muted">{name}</p>
                    <a
                      href={href}
                      className="text-sm font-semibold hover:text-accent"
                    >
                      {number}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-card border border-line bg-elevated p-5">
            <p className="section-label">Офисы</p>
            <div className="mt-3 space-y-3">
              {[
                ['Москва', 'Битца, ул. Нагорная, 11А, бокс 16'],
                ['Воронеж', 'ул. Витрука, 13А, офис 315'],
              ].map(([city, addr]) => (
                <div key={city} className="flex items-start gap-3">
                  <Icon.Pin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <p className="text-sm font-semibold">{city}</p>
                    <p className="text-xs text-muted">{addr}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-card border border-line bg-elevated p-5">
            <p className="section-label">Мессенджеры</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {['Telegram', 'MAX', 'WhatsApp', 'ВКонтакте'].map((m) => (
                <a key={m} href="/contact" className="chip">
                  {m}
                </a>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted">
              Почта:{' '}
              <a href={'mailto:' + businessEmail} className="hover:text-accent">
                {businessEmail}
              </a>
            </p>
          </div>
        </div>

        <div id="request" className="scroll-mt-24"><ContactForm fromCart={from === 'cart'} /></div>
      </div>
    </>
  );
}
