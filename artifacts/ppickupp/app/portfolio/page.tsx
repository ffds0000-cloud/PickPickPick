import type { Metadata } from 'next';
import { PremiumHero } from '@/components/premium-hero';
import { PortfolioGrid } from '@/components/portfolio-grid';
import { projects } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Портфолио работ',
  description:
    'Реальные проекты: роллеты, кунги, дуги и крышки кузова, установленные на пикапы наших клиентов.',
};

export default function PortfolioPage() {
  return (
    <>
      <PremiumHero scene="front">
        <div className="container-app py-12">
          <p className="section-label">Портфолио</p>
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            {projects.length} проектов в гараже
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Каждый проект — с фото, составом работ и комментарием мастера.
            Выберите марку, чтобы посмотреть похожие.
          </p>
        </div>
      </PremiumHero>

      <div className="container-app py-10">
        <PortfolioGrid />
      </div>
    </>
  );
}
