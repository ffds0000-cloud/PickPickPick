'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Icon } from './icons';
import { ProductCard } from './product-card';
import type { Product } from '@/lib/types';

export function RelatedProductsCarousel({ products, vehicle }: { products: Product[]; vehicle: string }) {
  const track = useRef<HTMLUListElement>(null);
  const gesture = useRef<{ id: number; x: number; scrollLeft: number } | null>(null);
  const dragged = useRef(false);
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const update = () => setEdges({
      start: list.scrollLeft <= 1,
      end: list.scrollLeft + list.clientWidth >= list.scrollWidth - 1,
    });
    const resize = new ResizeObserver(update);
    resize.observe(list);
    list.addEventListener('scroll', update, { passive: true });
    update();

    return () => {
      resize.disconnect();
      list.removeEventListener('scroll', update);
    };
  }, []);

  function move(direction: number) {
    const list = track.current;
    const first = list?.children[0] as HTMLElement | undefined;
    const second = list?.children[1] as HTMLElement | undefined;
    if (!list || !first || !second) return;
    list.scrollBy({
      left: direction * (second.offsetLeft - first.offsetLeft),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  function startDrag(event: PointerEvent<HTMLUListElement>) {
    if (!event.isPrimary) return;
    dragged.current = false;
    const list = event.currentTarget;
    if (event.pointerType === 'touch' || event.button !== 0 ||
        (edges.start && edges.end) || (event.target as Element).closest('button')) return;
    gesture.current = { id: event.pointerId, x: event.clientX, scrollLeft: list.scrollLeft };
  }

  function drag(event: PointerEvent<HTMLUListElement>) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    const offset = event.clientX - start.x;
    const list = event.currentTarget;
    if (!dragged.current) {
      if (Math.abs(offset) < 6) return;
      dragged.current = true;
      list.dataset.dragging = 'true';
      list.setPointerCapture(event.pointerId);
    }
    list.scrollLeft = start.scrollLeft - offset;
  }

  function endDrag(event: PointerEvent<HTMLUListElement>) {
    if (gesture.current?.id !== event.pointerId) return;
    gesture.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  return (
    <div className="relative mt-5 min-w-0">
      {products.length > 1 && (
        <>
          <button type="button" className="btn btn-outline absolute left-1 top-1/2 z-30 h-11 w-11 -translate-y-1/2 !rounded-full !bg-elevated !p-0 shadow-card disabled:opacity-40"
            aria-label="Предыдущий товар" disabled={edges.start} onClick={() => move(-1)}>
            <Icon.Chevron className="h-5 w-5 rotate-180" />
          </button>
          <button type="button" className="btn btn-outline absolute right-1 top-1/2 z-30 h-11 w-11 -translate-y-1/2 !rounded-full !bg-elevated !p-0 shadow-card disabled:opacity-40"
            aria-label="Следующий товар" disabled={edges.end} onClick={() => move(1)}>
            <Icon.Chevron className="h-5 w-5" />
          </button>
        </>
      )}
      <ul
        ref={track}
        aria-label="Карусель похожих товаров"
        tabIndex={0}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onPointerLeave={(event) => {
          if (!dragged.current) endDrag(event);
        }}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (!dragged.current || event.detail === 0) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        className="flex snap-x snap-mandatory scroll-px-1 select-none gap-4 overflow-x-auto no-scrollbar px-1 pb-4 pt-1 data-[dragging=true]:cursor-grabbing data-[dragging=true]:snap-none"
      >
        {products.map((product) => (
          <li key={product.id} className="grid min-w-0 shrink-0 basis-[86%] snap-start sm:basis-[calc((100%_-_1rem)/2)] lg:basis-[calc((100%_-_2rem)/3)] xl:basis-[calc((100%_-_3rem)/4)]">
            <ProductCard product={product} vehicle={vehicle} carousel />
          </li>
        ))}
      </ul>
    </div>
  );
}
