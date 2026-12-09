import { categoryMap } from '@/lib/catalog-meta';
import { getCatalogCategoryProducts } from '@/lib/products';
import { PopularProductsPicker } from './popular-products-picker';

const models = [
  { title: 'Changan Hunter Plus', vehicles: ['2020–2025', '2025+'], labels: ['Changan Hunter Plus 2020-2025', 'Changan Hunter Plus 2025+'] },
  { title: 'Great Wall Poer', vehicles: ['2019–2024', '2025+'], labels: ['Great Wall Poer 2019-2024', 'Great Wall Poer 2025+'] },
  { title: 'JAC T9', vehicles: ['2023+'], labels: ['JAC T9 2023+'] },
  { title: 'JAC T6', vehicles: ['2015+'], labels: ['JAC T6 2015+'] },
  { title: 'JAC T8', vehicles: ['2020+'], labels: ['JAC T8 2020+'] },
];

export function PopularProducts() {
  const groups = models.map(({ title, vehicles, labels }) => ({
    title,
    versions: labels.map((vehicle, index) => ({
      vehicle,
      years: vehicles[index],
      categories: ['rollety', 'kungi', 'dugi'].map((slug) => {
        const matches = getCatalogCategoryProducts(slug)
          .filter((product) => product.compatible.includes(vehicle));
        const product = matches.find((item) => item.stock > 0 && item.images.length > 0 && item.badges.includes('Топ'))
          ?? matches.find((item) => item.stock > 0 && item.images.length > 0)
          ?? matches[0];

        return { slug, title: categoryMap[slug].title, product };
      }),
    })),
  }));

  return <PopularProductsPicker groups={groups} />;
}
