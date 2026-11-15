import type { Metadata } from 'next';
import { PremiumHero } from '@/components/premium-hero';
import Link from 'next/link';
import { Icon } from '@/components/icons';

export const metadata: Metadata = {
  title: 'Оптовым клиентам',
  description: 'Условия работы для дилеров и оптовых покупателей.',
};

export default function WholesalePage() {
  return (
    <>
      <PremiumHero scene="fleet">
        <div className="container-app py-12">
          <p className="section-label">Оптовым клиентам</p>
          <h1 className="font-display mt-2 max-w-3xl text-3xl leading-tight font-extrabold sm:text-4xl">
            Дилерские условия и поставки
          </h1>
        </div>
      </PremiumHero>

      <div className="container-app grid gap-8 py-12 lg:grid-cols-2">
        <div className="space-y-4">
          {[
            ['Отсрочка платежа', 'До 30 дней для проверенных клиентов после первых трёх отгрузок.'],
            ['Бонусная программа', 'Накопительная скидка до 12% от оборота.'],
            ['Отсутствующие позиции', 'Привозим под заказ или производим по вашим размерам.'],
            ['Маркетинговая поддержка', 'Каталог, фото, характеристики и обучающие материалы для ваших менеджеров.'],
          ].map(([t, d]) => (
            <div key={t} className="rounded-card border border-line bg-elevated p-5">
              <div className="flex items-center gap-2">
                <Icon.Check className="h-4 w-4 text-accent" />
                <h2 className="text-sm font-semibold">{t}</h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>

        <div className="rounded-card border border-line bg-elevated p-6">
          <h2 className="font-display text-lg font-extrabold">
            Отдел оптовых продаж
          </h2>
          <p className="mt-2 text-sm text-muted">
            Оставьте заявку — пришлём прайс, образцы и условия.
          </p>
          <div className="mt-5 space-y-3">
            <a href="tel:+79204330111" className="btn btn-outline w-full">
              <Icon.Phone className="h-4 w-4" />
              +7 (920) 433-01-11
            </a>
            <a
              href="mailto:wholesale@tayga-auto.ru"
              className="btn btn-outline w-full"
            >
              wholesale@tayga-auto.ru
            </a>
            <Link href="/contact" className="btn btn-accent w-full">
              Заполнить заявку
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
