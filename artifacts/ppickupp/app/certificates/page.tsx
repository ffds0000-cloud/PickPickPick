import Link from 'next/link';
import { CertificateGrid } from '@/components/certificate-grid';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/certificates', {
  title: 'Сертификаты на оборудование для пикапов',
  description: 'Сканы сертификатов на крышки кузова, кунги и аксессуары для пикапов и документ о системе менеджмента качества. Область применения и сроки по документам.',
});

export default function CertificatesPage() {
  return (
    <section className="container-app py-12 sm:py-16">
      <Link href="/#certificates" className="text-sm font-semibold text-accent hover:underline">← На главную</Link>
      <h1 className="font-display mt-4 text-3xl font-extrabold sm:text-4xl">Наши сертификаты</h1>
      <div className="mt-4 max-w-3xl space-y-3 text-sm leading-relaxed text-muted sm:text-base">
        <p>Публикуем документы производителей оборудования для пикапов. Сертификаты на продукцию помогают проверить, какие изделия оценивались на соответствие указанным требованиям. В сканах можно сверить название продукции, изготовителя, номер документа и срок действия.</p>
        <p>Документ ISO 9001 относится к системе менеджмента качества указанного производителя. Для безопасного использования также важно подбирать оборудование под модель и размеры кузова и соблюдать требования к монтажу.</p>
      </div>
      <CertificateGrid />
      <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-4 rounded-card border border-line bg-elevated p-5">
        <p className="max-w-xl text-sm text-muted">Нужен актуальный документ на конкретное изделие? Укажите название товара в заявке, и мы уточним, какие документы к нему относятся.</p>
        <Link href="/contact#request" className="btn btn-accent">Запросить документ</Link>
      </div>
    </section>
  );
}
