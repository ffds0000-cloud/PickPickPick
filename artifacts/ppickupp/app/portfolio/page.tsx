import { pageMetadata } from '@/lib/seo';
import { PremiumHero } from '@/components/premium-hero';
import { PortfolioGrid } from '@/components/portfolio-grid';
import { portfolioWorks } from '@/lib/portfolio';

export const metadata = pageMetadata('/portfolio', {
  title: "Наши работы — установка оборудования на пикапы",
  description: "Фото установки роллет, дуг, крышек кузова и экспедиционных кунгов. Посмотрите работы и подберите похожее оборудование по марке и модели пикапа.",
});

export default function PortfolioPage() {
  return (
    <>
      <PremiumHero scene="front">
        <div className="container-app py-12">
          <h1 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">
            Наши работы
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Фото оборудования и установок. Выберите работу и подберите такой же комплект для своего пикапа.
          </p>
        </div>
      </PremiumHero>

      <div id="examples" className="container-app scroll-mt-24 py-10">
        <h2 className="mb-4 font-display text-xl font-bold">Примеры работ · {portfolioWorks.length}</h2>
        <PortfolioGrid />
      </div>
    </>
  );
}
