'use client';

import { useRef, useState } from 'react';
import { usePhotoDrag } from './use-photo-drag';
import { usePhotoHover } from './use-photo-hover';
import { PhotoDots } from './photo-dots';
import { ProductPhoto } from './product-photo';

export function ProductGallery({ images, title, hoverPreview = false }: { images: string[]; title: string; hoverPreview?: boolean }) {
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const count = images.length;
  const { previewIndex, onPointerMove, clearPreview } = usePhotoHover(count, hoverPreview);
  const previewDrag = usePhotoDrag(count, step);
  const fullscreenDrag = usePhotoDrag(count, step);

  function step(direction: number) {
    setSelected((index) => (index + direction + count) % count);
  }

  return (
    <div className="min-w-0">
      <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-sunken">
        <button
          type="button"
          className="absolute inset-0 w-full touch-pan-y select-none cursor-zoom-in overflow-hidden active:cursor-grabbing focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
          aria-label="Открыть фото на весь экран"
          {...previewDrag}
          onPointerMove={onPointerMove}
          onPointerLeave={clearPreview}
          onClick={() => {
            if (previewIndex !== null) setSelected(previewIndex);
            clearPreview();
            dialog.current?.showModal();
          }}
        >
          <ProductPhoto
            src={images[previewIndex ?? selected]}
            alt={title}
            sizes="(min-width: 1024px) 50vw, 100vw"
            priority={selected === 0}
          />
        </button>
        <PhotoDots count={count} selected={selected} onSelect={setSelected} />
      </div>

      {count > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Выбрать миниатюру ${index + 1}`}
              aria-pressed={selected === index}
              className="relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-sunken aria-pressed:border-accent"
            >
              <ProductPhoto src={image} alt="" sizes="80px" zoom={false} />
            </button>
          ))}
        </div>
      )}

      <dialog
        ref={dialog}
        aria-label={`Фотографии товара: ${title}`}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-neutral-950 p-0 text-white"
        onKeyDown={(event) => {
          if (count < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          step(event.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        <button
          type="button"
          autoFocus
          aria-label="Закрыть просмотр фото"
          onClick={() => dialog.current?.close()}
          className="absolute top-3 right-3 z-30 grid size-11 place-items-center rounded-full bg-black/70 text-3xl leading-none focus-visible:outline-2 focus-visible:outline-white"
        >
          <span aria-hidden>×</span>
        </button>
        <div
          className="absolute inset-x-3 top-14 bottom-14 touch-pan-y select-none sm:inset-x-8"
          {...fullscreenDrag}
        >
          <ProductPhoto src={images[selected]} alt={title} sizes="100vw" zoom={false} />
        </div>
        <PhotoDots count={count} selected={selected} onSelect={setSelected} />
        <span className="sr-only" aria-live="polite">Фото {selected + 1} из {count}</span>
      </dialog>
    </div>
  );
}
