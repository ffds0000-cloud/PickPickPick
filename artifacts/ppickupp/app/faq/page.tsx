import { pageMetadata } from '@/lib/seo';
import { PremiumHero } from '@/components/premium-hero';
import { faq } from '@/lib/content';

export const metadata = pageMetadata('/faq', {
  title: "Подбор, установка и гарантия — вопросы покупателей",
  description: "Ответы на вопросы о выборе оборудования по модели пикапа, установке, гарантии и доставке заказа Pickup King.",
});

export default function FaqPage() {
  return (
    <>
      <PremiumHero scene="installation">
        <div className="container-app py-12">
          <p className="section-label">FAQ</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            Вопросы и ответы
          </h1>
        </div>
      </PremiumHero>

      <div className="container-app max-w-3xl py-12">
        <div className="space-y-3">
          {faq.map((f) => (
            <details
              key={f.q}
              className="group rounded-card border border-line bg-elevated px-5 py-4"
            >
              <summary className="cursor-pointer list-none text-sm font-semibold marker:hidden">
                {f.q}
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}
