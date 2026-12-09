import { pageMetadata } from '@/lib/seo';
import { PremiumHero } from '@/components/premium-hero';
import Link from 'next/link';
import { Icon } from '@/components/icons';
import { PickupBlueprint } from '@/components/pickup-art';

export const metadata = pageMetadata('/about', {
  title: "О компании Pickup King",
  description: "Pickup King производит и устанавливает оборудование для пикапов и внедорожников. Узнайте о компании и географии установки.",
});

export default function AboutPage() {
  return (
    <>
      <PremiumHero scene="fleet">
        <div className="container-app py-12">
          <p className="section-label">О компании</p>
          <h1 className="font-display mt-2 max-w-3xl text-3xl leading-tight font-extrabold sm:text-4xl">
            Проектируем и ставим внедорожное оснащение сами
          </h1>
        </div>
      </PremiumHero>

      <div className="container-app grid gap-10 py-12 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4 text-sm leading-relaxed text-muted">
          <p>
            Мы начинали как установочный центр в одном городе. Клиенты
            привозили пикапы с разборки и просили роллету, которая
            действительно подходила под их кузов. Скоро стало понятно: готовить
            оборудование под конкретный автомобиль выгоднее, чем продавать
            универсальные решения.
          </p>
          <p>
            Сегодня у нас своё производство, чертежный отдел и 32 города, где
            работают наши установочные центры и склады. Мы делаем роллеты,
            кунги, крышки кузова, дуги и экспедиционные аксессуары — и
            отвечаем за результат целиком, включая установку.
          </p>
          <p>
            Принцип простой: если оборудование встало с первого раза и не
            требует доработки «на месте» — значит, мы сделали свою работу
            правильно.
          </p>

          <dl className="grid grid-cols-2 gap-4 pt-4 sm:grid-cols-4">
            {[
              ['5+', 'лет опыта'],
              ['32', 'города'],
              ['68', 'проектов'],
              ['1', 'год гарантии на товары'],
            ].map(([v, l]) => (
              <div
                key={l}
                className="rounded-card border border-line bg-elevated p-4"
              >
                <dt className="font-display text-2xl font-extrabold">{v}</dt>
                <dd className="mt-1 text-xs text-muted">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-4">
          <div className="overflow-hidden rounded-card border border-line bg-elevated">
            <PickupBlueprint className="w-full text-steel/60" />
          </div>
          <div className="rounded-card border border-line bg-elevated p-5">
            <p className="section-label">Принципы</p>
            <ul className="mt-3 space-y-2.5">
              {[
                'Честная совместимость: говорим, если нужна доработка',
                'Изготовление под нестандартный кузов',
                'Гарантия и на оборудование, и на монтаж',
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-sm">
                  <Icon.Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span className="text-muted">{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link href="/contact" className="btn btn-accent w-full">
            Обсудить задачу
          </Link>
        </div>
      </div>
    </>
  );
}
