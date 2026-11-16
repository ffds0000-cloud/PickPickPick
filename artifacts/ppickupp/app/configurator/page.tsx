import type { Metadata } from 'next';
import { PremiumHero } from '@/components/premium-hero';
import { Configurator } from '@/components/configurator';
import { configuratorBaseName } from '@/lib/configurator';
import { equipmentReferences } from '@/lib/equipment-references';

export const metadata: Metadata = {
  title: '3D-конфигуратор',
  description:
    'Соберите оснащение пикапа в 3D: роллета, кунг, дуги, крышка кузова, диски и экспедиционное оборудование. Визуализация иллюстративная, цены — пример по каталогу.',
};

const notes = [
  { t: 'Иллюстративная модель', d: 'Визуализация показывает идею комплектации, а не точные размеры и посадку оснащения.' },
  { t: 'Цены по каталогу', d: 'Суммы — пример по текущему прайсу. Итог подтверждает менеджер после проверки кузова.' },
  { t: 'Установка', d: 'Подберём монтаж в нашем центре или у партнёра в вашем городе — условия уточняются отдельно.' },
  { t: 'Ссылка на сборку', d: 'Конфигурация сохраняется в адресе страницы — отправьте её менеджеру или другу.' },
];

export default function ConfiguratorPage() {
  return (
    <>
      <PremiumHero scene="front">
        <div className="container-app py-12">
          <p className="section-label">Конструктор</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">Соберите свой пикап</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Вращайте модель, выбирайте цвет, диски и оснащение — сцена и сумма обновляются сразу. Базовая комплектация для расчёта — {configuratorBaseName}.
          </p>
        </div>
      </PremiumHero>

      <div className="container-app py-10">
        <Configurator />
      </div>

      <section className="border-t border-line bg-sunken py-14">
        <div className="container-app">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {notes.map((c) => (
              <article key={c.t} className="rounded-card border border-line bg-elevated p-5 shadow-card">
                <h2 className="font-display text-sm font-bold">{c.t}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{c.d}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-xs leading-relaxed text-muted">
            3D-модель автомобиля:{' '}
            <a className="text-accent underline underline-offset-2" href="https://sketchfab.com/3d-models/gwm-great-wall-pao-ute-566795fbc5a5472b81151a8196d643a6" target="_blank" rel="noopener noreferrer">«GWM Great Wall Pao Ute»</a>{' '}
            — автор Nieve5677, лицензия{' '}
            <a className="text-accent underline underline-offset-2" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>
            . Материалы и масштаб адаптированы для конфигуратора. Остальное оснащение — иллюстративные модели.
          </p>
          <p className="mt-3 max-w-3xl text-xs leading-relaxed text-muted">
            Оснащение — собственная 3D-геометрия без заимствованных моделей, текстур
            и логотипов. Референсы внешнего вида перечислены ниже. Это визуальные
            аналоги, не заводские CAD-модели и не подтверждение совместимости изделий.
            Референс роллеты указан для Sollers ST9 и адаптирован к геометрии Poer.
            Диски и прочее дополнительное оснащение без указанных референсов —
            самостоятельные иллюстративные конструкции. Цены конфигуратора сохранены,
            они не синхронизированы с ценами внешнего магазина.
          </p>
          <ul className="mt-3 max-w-3xl space-y-1 text-xs text-muted" aria-label="Референсы оборудования">
            {equipmentReferences.map((reference) => (
              <li key={reference.url}>
                <a className="text-accent underline underline-offset-2" href={reference.url} target="_blank" rel="noopener noreferrer">{reference.name}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
