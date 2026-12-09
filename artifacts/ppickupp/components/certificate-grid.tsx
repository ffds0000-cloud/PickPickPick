import Image from 'next/image';

const certificates = [
  { title: 'Система менеджмента качества, ISO 9001:2015', file: 'iso-9001.jpg', type: 'Сертификат системы менеджмента качества' },
  { title: 'Крышки, кунги и хардтопы RAMTRUCK', file: 'ramtruck.jpg', type: 'Сертификат соответствия продукции' },
  { title: 'Стеклопластиковые кунги и крышки ОТПКОМ', file: 'otpkcom.jpg', type: 'Сертификат соответствия продукции' },
  { title: 'Крышки, кунги и аксессуары HAL', file: 'hal.jpg', type: 'Сертификат соответствия продукции' },
];

export function CertificateGrid() {
  return (
    <ul className="mx-auto mt-8 grid max-w-6xl grid-cols-2 items-stretch gap-3 md:grid-cols-4 md:gap-5">
      {certificates.map(({ title, file, type }) => {
        const src = '/images/certificates/' + file;
        return (
          <li key={file}>
            <a href={src} target="_blank" rel="noopener noreferrer"
              aria-label={title + ' — открыть скан в новой вкладке'}
              className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-elevated shadow-card transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent">
              <div className="relative aspect-[3/4] border-b border-line bg-white">
                <Image src={src} alt="" fill unoptimized className="object-contain p-2" />
              </div>
              <div className="flex flex-1 flex-col items-start p-3 sm:p-4">
                <h3 className="text-sm font-bold leading-snug">{title}</h3>
                <p className="mt-1 text-xs text-muted">
                  {type}
                </p>
                <span className="mt-auto pt-3 text-xs font-semibold text-accent group-hover:underline">Открыть скан ↗</span>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
