import { ArticleCard } from '@/components/article-card';
import { PremiumHero } from '@/components/premium-hero';
import { articles } from '@/lib/articles';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/blog', {
  title: 'Статьи о тюнинге пикапов: роллеты, крышки, дуги и кунги',
  description: 'Гиды Pickup King по выбору оборудования на кузов пикапа. Сравните роллеты, складные крышки, дуги и кунги и подберите вариант для своей модели.',
});

export default function BlogPage() {
  return (
    <>
      <PremiumHero scene="wheels">
        <div className="container-app py-10 sm:py-12">
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Статьи о тюнинге пикапов</h1>
          <p className="mt-3 max-w-xl text-sm text-muted">Как подобрать роллету, крышку кузова, дугу или кунг под свой пикап.</p>
        </div>
      </PremiumHero>

      <div className="container-app grid gap-4 py-8 sm:grid-cols-2 sm:py-12">
        {articles.map((article) => <ArticleCard key={article.slug} article={article} />)}
      </div>
    </>
  );
}
