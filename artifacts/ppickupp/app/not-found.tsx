import Link from 'next/link';
import { Icon } from '@/components/icons';

export default function NotFound() {
  return (
    <div className="container-app flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-7xl font-extrabold text-accent/25">404</p>
      <h1 className="font-display mt-2 text-2xl font-extrabold">
        Такой страницы нет
      </h1>
      <p className="mt-2 max-w-sm text-sm text-muted">
        Возможно, товар снят с продажи или адрес набран с ошибкой. Загляните в
        каталог — там есть 9 категорий оборудования.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/catalog" className="btn btn-accent">
          В каталог
          <Icon.Arrow className="h-4 w-4" />
        </Link>
        <Link href="/" className="btn btn-outline">
          На главную
        </Link>
      </div>
    </div>
  );
}
