import { pageMetadata } from '@/lib/seo';
import { PremiumHero } from '@/components/premium-hero';
import { Icon } from '@/components/icons';

export const metadata = pageMetadata('/delivery', {
  title: "Доставка и оплата оборудования для пикапов",
  description: "Условия доставки оборудования Pickup King по России, способы оплаты, сроки и стоимость отправки заказа.",
});

export default function DeliveryPage() {
  return (
    <>
      <PremiumHero scene="expedition">
        <div className="container-app py-12">
          <p className="section-label">Доставка и оплата</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            Как везём и как считаем
          </h1>
        </div>
      </PremiumHero>

      <div className="container-app max-w-3xl py-12">
        <div className="space-y-8">
          <section>
            <h2 className="font-display text-xl font-extrabold">Доставка</h2>
            <div className="mt-4 space-y-3">
              {[
                ['Самовывоз со склада', 'Москва, Воронеж, Новороссийск, Омск, Тюмень. Бесплатно, в день обращения.'],
                ['Транспортная компания', 'По всей России. Стоимость по тарифу перевозчика, расчёт при оформлении.'],
                ['Доставка до двери', 'С подъёмом и упаковкой. От 1 500 ₽ в зависимости от города.'],
              ].map(([t, d]) => (
                <div key={t} className="rounded-card border border-line bg-elevated p-5">
                  <div className="flex items-center gap-2">
                    <Icon.Truck className="h-4 w-4 text-accent" />
                    <h3 className="text-sm font-semibold">{t}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold">Оплата</h2>
            <div className="mt-4 space-y-3">
              {[
                ['Картой онлайн', 'Оплата на сайте через защищённый шлюз.'],
                ['По счёту для организаций', 'Счёт выставляем в течение часа, полный пакет закрывающих документов.'],
                ['При получении', 'Наличными или картой курьеру.'],
                ['В рассрочку', 'Для оптовых клиентов и заказов от 100 000 ₽.'],
              ].map(([t, d]) => (
                <div key={t} className="rounded-card border border-line bg-elevated p-5">
                  <h3 className="text-sm font-semibold">{t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display text-xl font-extrabold">Сроки</h2>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li className="flex gap-2.5">
                <Icon.Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                Со склада — отправка в течение 1–2 рабочих дней
              </li>
              <li className="flex gap-2.5">
                <Icon.Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                Изготовление — от 14 рабочих дней, зависит от категории
              </li>
              <li className="flex gap-2.5">
                <Icon.Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                Экспедиционный кунг — от 25 рабочих дней
              </li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
