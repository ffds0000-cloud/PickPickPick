import { pageMetadata } from '@/lib/seo';
import { HomePage } from '@/components/home-page';

export const metadata = pageMetadata('/', {
  title: { absolute: 'Pickup King — оборудование и тюнинг для пикапов' },
  description: 'Подбор, продажа и установка оборудования для пикапов. Роллеты, кунги, крышки кузова, дуги и экспедиционное оснащение с подбором по модели автомобиля.',
});

export default function Page() {
  return <HomePage />;
}
