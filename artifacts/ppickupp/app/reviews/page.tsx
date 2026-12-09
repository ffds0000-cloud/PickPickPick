import { pageMetadata } from '@/lib/seo';
import { PremiumHero } from '@/components/premium-hero';

import { reviews } from '@/lib/content';

export const metadata = pageMetadata('/reviews', {
  title: "Отзывы о компании «Пикап Кинг» и опыт владельцев пикапов",
  description: "Отзывы и опыт владельцев пикапов по подбору и установке роллет, кунгов, крышек кузова и аксессуаров для тюнинга.",
});

export default function ReviewsPage() {
  return (
    <>
      <PremiumHero scene="expedition">
        <div className="container-app py-12">
          <p className="section-label">Отзывы</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            Отзывы глазами владельцев
          </h1>
          <p className="mt-4 text-sm text-muted">
            Отзывы о компании «Пикап Кинг» помогут узнать, как владельцы выбирают оборудование для тюнинга пикапов: роллеты, кунги, крышки кузова и аксессуары.
          </p>
          <button type="button" disabled className="btn btn-outline mt-4">
            Все отзывы на Яндекс Картах
          </button>
        </div>
      </PremiumHero>

      <div className="container-app max-w-3xl py-12">
        <div className="space-y-3">
          <p className="text-xs text-muted">Опыт клиентов МБМ · Яндекс Карты</p>
          {reviews.map((r) => (
            <article
              key={r.name}
              className="rounded-card border border-line bg-elevated p-5"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-sunken text-xs font-bold text-muted">
                  {r.name.charAt(0)}
                </span>
                <div>
                  <p className="text-sm font-semibold">{r.name}</p>
                  <p className="text-xs text-subtle">{r.date}</p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">{r.text}</p>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
