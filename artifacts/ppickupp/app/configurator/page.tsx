import type { Metadata } from 'next';
import { PremiumHero } from '@/components/premium-hero';
import { Configurator } from '@/components/configurator';
import { configuratorBaseName } from '@/lib/configurator';

export const metadata: Metadata = {
  title: '3D-конфигуратор',
  description:
    'Соберите оснащение пикапа в 3D: роллета, кунг, дуги, крышка кузова, диски и экспедиционное оборудование. Вид на модель меняется сразу, расчёт цены — в реальном времени.',
};

export default function ConfiguratorPage() {
  return (
    <>
      <PremiumHero scene="front">
        <div className="container-app py-12">
          <p className="section-label">Конструктор</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            Соберите свой пикап
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Крутите модель мышью, отмечайте опции справа — оснащение появляется
            на кузове сразу, а стоимость пересчитывается на лету. Цены
            совпадают с каталогом, базовая комплектация — {configuratorBaseName}.
          </p>
        </div>
      </PremiumHero>

      <div className="container-app py-10">
        <Configurator />
      </div>

      <section className="border-t border-line bg-sunken py-14">
        <div className="container-app">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                t: 'Точная геометрия',
                d: 'Модель собирается по чертежам конкретного кузова — до миллиметра.',
              },
              {
                t: 'Реальные цены',
                d: 'Стоимость каждой позиции совпадает с прайсом на сайте.',
              },
              {
                t: 'Установка под ключ',
                d: 'Привезём и поставим в своём центре или у дилера в вашем городе.',
              },
              {
                t: 'Гарантия 2–3 года',
                d: 'На все элементы оснащения и на работу монтажной бригады.',
              },
            ].map((c) => (
              <article
                key={c.t}
                className="rounded-card border border-line bg-elevated p-5 shadow-card"
              >
                <h2 className="font-display text-sm font-bold">{c.t}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  {c.d}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
