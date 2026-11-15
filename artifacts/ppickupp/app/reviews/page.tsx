import type { Metadata } from 'next';
import { PremiumHero } from '@/components/premium-hero';
import { Icon } from '@/components/icons';
import { reviews } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Отзывы',
  description: 'Отзывы владельцев пикапов о нашем оборудовании и установке.',
};

export default function ReviewsPage() {
  return (
    <>
      <PremiumHero scene="expedition">
        <div className="container-app py-12">
          <p className="section-label">Отзывы</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            Глазами владельцев
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-6 rounded-card border border-line bg-elevated px-6 py-5">
            <div>
              <p className="font-display text-4xl font-extrabold">4,9</p>
              <div className="mt-1 flex gap-0.5 text-accent">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Icon.Star key={i} className="h-4 w-4" />
                ))}
              </div>
            </div>
            <p className="text-sm text-muted">
              98 отзывов · 67 оценок на картах
            </p>
          </div>
        </div>
      </PremiumHero>

      <div className="container-app max-w-3xl py-12">
        <div className="space-y-3">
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
                <div className="ml-auto flex gap-0.5 text-accent">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Icon.Star key={i} className="h-3.5 w-3.5" />
                  ))}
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
