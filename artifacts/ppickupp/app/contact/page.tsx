import type { Metadata } from 'next';
import Image from 'next/image';
import { ContactForm } from '@/components/contact-form';
import { Icon } from '@/components/icons';
import styles from './contact-page.module.css';

export const metadata: Metadata = {
  title: 'Контакты',
  description: 'Телефоны, адреса офисов и форма заявки на подбор оборудования.',
};

export default function ContactPage() {
  return (
    <>
      <section className={styles.hero}>
        <picture className={styles.visual}>
          <source
            media="(max-width: 639px)"
            srcSet="/images/contact-pickup-atelier-mobile.webp"
          />
          <Image
            src="/images/contact-pickup-atelier.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            className={styles.image}
          />
        </picture>
        <div className={styles.shade} aria-hidden="true" />
        <div className={styles.contours} aria-hidden="true" />
        <div className={`container-app ${styles.content}`}>
          <p className={`section-label ${styles.label}`}>Контакты</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            Связаться с нами
          </h1>
          <p className={`mt-5 max-w-md text-sm leading-relaxed sm:text-base ${styles.description}`}>
            Подберём оборудование, посчитаем стоимость и назовём срок
            изготовления.
          </p>
        </div>
        <div className={styles.edge} aria-hidden="true" />
      </section>

      <div className="container-app grid gap-8 py-12 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <div className="rounded-card border border-line bg-elevated p-5">
            <p className="section-label">Телефоны</p>
            <div className="mt-3 space-y-2.5">
              {[
                ['Москва', '+7 (920) 433-01-11'],
                ['Воронеж', '+7 (930) 432-01-11'],
              ].map(([city, tel]) => (
                <div key={city} className="flex items-center gap-3">
                  <Icon.Phone className="h-4 w-4 text-accent" />
                  <div>
                    <p className="text-xs text-muted">{city}</p>
                    <a
                      href={`tel:${tel.replace(/[^+\d]/g, '')}`}
                      className="text-sm font-semibold hover:text-accent"
                    >
                      {tel}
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
              <a href="mailto:info@tayga-auto.ru" className="hover:text-accent">
                info@tayga-auto.ru
              </a>
            </p>
          </div>
        </div>

        <ContactForm />
      </div>
    </>
  );
}
