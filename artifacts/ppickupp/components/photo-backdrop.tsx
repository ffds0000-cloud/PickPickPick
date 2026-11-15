'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { vehicleImages, type VehicleImage } from '@/lib/vehicle-images';

/**
 * Фоновая фотогалерея: полноэкранные фотографии пикапов с медленной
 * прокруткой (Ken Burns) и переключением между кадрами.
 *
 * Фотографии подгружаются как фон — текст поверх них остаётся читаемым
 * благодаря градиенту-подложке.
 */

const SLIDES = vehicleImages.slice(0, 6);

export function PhotoBackdrop({
  slides = SLIDES,
  interval = 7000,
  className = '',
  captionTop = false,
}: {
  slides?: VehicleImage[];
  interval?: number;
  className?: string;
  /**
   * Переносит подпись и индикаторы наверх. Нужно там, где внизу стоит
   * вырезка автомобиля — иначе атрибуция CC BY-SA попадает под колесо.
   */
  captionTop?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (slides.length < 2) return;
    timer.current = setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      interval,
    );
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [slides.length, interval]);

  // Если картинка успела загрузиться до гидратации, onLoad не сработает —
  // поэтому проверяем complete отдельно. Плюс страховка по таймауту:
  // оверлей «Загрузка» не должен навсегда закрывать первый экран, если
  // картинка не придёт (сеть, кеш, ошибка).
  useEffect(() => {
    let done = false;
    const markReady = () => {
      if (done) return;
      done = true;
      setReady(true);
    };

    const img = document.querySelector<HTMLImageElement>(
      '[data-backdrop-image="0"]',
    );
    if (img?.complete) {
      markReady();
      return;
    }

    const timer = setTimeout(markReady, 2500);
    return () => clearTimeout(timer);
  }, []);

  if (slides.length === 0) return null;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {slides.map((s, i) => (
        <div
          key={s.id}
          aria-hidden={i !== index}
          className="absolute inset-0 transition-opacity duration-[1400ms] ease-out"
          style={{ opacity: i === index ? 1 : 0 }}
        >
          <Image
            src={s.file}
            alt={s.title}
            fill
            priority={i === 0}
            sizes="100vw"
            data-backdrop-image={i}
            onLoad={() => i === 0 && setReady(true)}
            className="object-cover"
            style={{
              animation:
                i === index ? 'kenburns 18s ease-out forwards' : 'none',
            }}
          />
        </div>
      ))}

      {/* затемняющая подложка, чтобы текст читался */}
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950/85 via-ink-950/55 to-ink-950/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-ink-950/30" />

      {/* индикатор кадров */}
      {slides.length > 1 && (
        <div
          className={`absolute right-5 z-10 flex items-center gap-1.5 ${
            captionTop ? 'top-5' : 'bottom-5'
          }`}
        >
          {slides.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setIndex(i)}
              aria-label={`Кадр ${i + 1}: ${s.title}`}
              className={`h-1 rounded-full transition-all ${
                i === index ? 'w-7 bg-accent' : 'w-3 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      )}

      {/* подпись с автором */}
      {slides[index] && (
        <div
          className={`absolute right-5 z-10 max-w-xs rounded bg-ink-950/55 px-1.5 py-1 text-right text-[10px] leading-relaxed text-white/55 backdrop-blur-sm ${
            captionTop
              ? 'top-12 max-sm:top-auto max-sm:bottom-3'
              : 'bottom-12'
          }`}
        >
          <p>{slides[index].title}</p>
          <p>
            {slides[index].credit} · {slides[index].license}
          </p>
        </div>
      )}

      {!ready && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-ink-950">
          <span className="font-display text-xs tracking-[0.2em] text-white/40 uppercase">
            Загрузка
          </span>
        </div>
      )}
    </div>
  );
}

/** Компактная лента фотографий для секций каталога. */
export function PhotoStrip({
  slides,
  title,
  className = '',
}: {
  slides: VehicleImage[];
  title?: string;
  className?: string;
}) {
  if (slides.length === 0) return null;

  return (
    <section className={className}>
      {title && (
        <h2 className="font-display text-3xl font-extrabold sm:text-4xl">
          {title}
        </h2>
      )}
      <div className="no-scrollbar mt-6 flex gap-3 overflow-x-auto pb-2">
        {slides.map((s) => (
          <figure
            key={s.id}
            className="group relative w-72 shrink-0 overflow-hidden rounded-card border border-line"
          >
            <Image
              src={s.file}
              alt={s.title}
              width={576}
              height={352}
              className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/95 to-transparent p-3">
              <p className="text-[11px] font-bold tracking-wider text-accent uppercase">
                {s.truck}
              </p>
              <p className="mt-0.5 text-xs text-ink-100">{s.title}</p>
            </div>
          </figure>
        ))}
      </div>
    </section>
  );
}

/** Фоновая секция с фото и оверлеем контента. */
export function PhotoSection({
  slides,
  children,
  className = '',
  height = 'min-h-[520px]',
}: {
  slides: VehicleImage[];
  children: React.ReactNode;
  className?: string;
  height?: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      6500,
    );
    return () => clearInterval(t);
  }, [slides.length]);

  if (slides.length === 0) return <>{children}</>;

  return (
    <section className={`relative overflow-hidden ${height} ${className}`}>
      {slides.map((s, i) => (
        <div
          key={s.id}
          aria-hidden={i !== index}
          className="absolute inset-0 transition-opacity duration-[1400ms]"
          style={{ opacity: i === index ? 1 : 0 }}
        >
          <Image
            src={s.file}
            alt={s.title}
            fill
            priority={i === 0}
            sizes="100vw"
            className="object-cover"
          />
        </div>
      ))}

      <div className="absolute inset-0 bg-gradient-to-r from-ink-950/90 via-ink-950/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/40" />

      <div className="container-app relative flex h-full items-center py-16">
        {children}
      </div>
    </section>
  );
}
