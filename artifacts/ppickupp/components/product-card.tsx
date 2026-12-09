'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { usePhotoDrag } from './use-photo-drag';
import { PhotoDots } from './photo-dots';
import { ProductPhoto } from './product-photo';
import type { Product } from '@/lib/types';
import { Icon } from './icons';
import { formatPrice } from '@/lib/utils';
import { useCart } from './cart-provider';
import { useAccount } from './account-provider';

export function ProductCard({ product, vehicle, carousel = false }: { product: Product; vehicle?: string; carousel?: boolean }) {
  const path = '/product/' + product.slug;
  const href = vehicle ? path + '?' + new URLSearchParams({ vehicle }) : path;
  const { add } = useCart();
  const { user, isWishlisted, toggleWishlist } = useAccount();
  const liked = isWishlisted(product.id);
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [previewPhoto, setPreviewPhoto] = useState<number | null>(null);
  const hoverStartX = useRef<number | null>(null);
  const photoCount = product.images.length;
  const activePhoto = previewPhoto ?? selectedPhoto;
  const photo = product.images[activePhoto] ?? product.images[0];
  const drag = usePhotoDrag(photoCount, (direction) => {
    setSelectedPhoto((index) => (index + direction + photoCount) % photoCount);
  });

  return (
    <article className="group relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-card border border-line bg-elevated shadow-card transition-shadow duration-200 hover:border-line-strong hover:shadow-lift">
      {/* visual */}
      <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-sunken">
        {photo ? (
          <Link
            href={href}
            tabIndex={-1}
            draggable={false}
            className={`absolute inset-0 z-[11] select-none ${carousel ? 'cursor-grab active:cursor-grabbing' : 'touch-pan-y'} ${!carousel && photoCount > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
            {...(!carousel ? drag : {})}
            onPointerEnter={(event) => {
              if (event.pointerType !== 'mouse' || event.buttons !== 0 || photoCount < 2) return;
              hoverStartX.current = event.clientX;
              setPreviewPhoto(1);
            }}
            onPointerMove={(event) => {
              if (event.pointerType !== 'mouse' || event.buttons !== 0 || photoCount < 2) return;
              if (hoverStartX.current !== null) {
                if (Math.abs(event.clientX - hoverStartX.current) < 4) return;
                hoverStartX.current = null;
              }
              const { left, width } = event.currentTarget.getBoundingClientRect();
              if (!width) return;
              const offset = (event.clientX - left) / width;
              setPreviewPhoto(Math.max(1, Math.min(photoCount - 1, 1 + Math.floor(offset * (photoCount - 1)))));
            }}
            onPointerLeave={() => {
              hoverStartX.current = null;
              setPreviewPhoto(null);
            }}
            onPointerDown={(event) => {
              if (carousel) return;
              if (event.isPrimary && event.button === 0 && previewPhoto !== null) {
                setSelectedPhoto(previewPhoto);
                setPreviewPhoto(null);
              }
              drag.onPointerDown(event);
            }}
          >
            <ProductPhoto
              src={photo}
              alt={product.title}
              sizes="(min-width: 1280px) 25vw, (min-width: 640px) 45vw, 100vw"
            />
          </Link>
        ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 200 110"
            className="h-3/5 w-3/5 text-steel/45 transition-transform duration-300 group-hover:scale-105"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M18 88h164" />
            <path d="M24 88V62c0-3 2-5 5-5h142c3 0 5 2 5 5v26" />
            <path d="M52 57v31M84 57v31M116 57v31M148 57v31" />
            <path d="M24 62h152v-9H24z" />
          </svg>
        </div>
        )}

        <PhotoDots count={photoCount} selected={activePhoto} onSelect={(index) => {
          setPreviewPhoto(null);
          setSelectedPhoto(index);
        }} />

        {product.badges.length > 0 && (
          <div className="absolute top-3 left-3 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-1">
            {product.badges.map((b) => (
              <span
                key={b}
                className="rounded-md bg-accent px-2 py-0.5 text-[10px] font-bold tracking-wide text-accent-fg uppercase"
              >
                {b}
              </span>
            ))}
          </div>
        )}

        {product.reviews > 0 && <div className="absolute right-3 bottom-14 flex items-center gap-1 rounded-md bg-elevated/90 px-1.5 py-1 text-[11px] font-semibold backdrop-blur">
          <Icon.Star className="h-3 w-3 text-accent" />
          {product.rating}
          <span className="font-normal text-subtle">({product.reviews})</span>
        </div>}

        {user && (
          <button
            onClick={() => toggleWishlist(product.id)}
            aria-label={liked ? 'Убрать из избранного' : 'В избранное'}
            title={liked ? 'Убрать из избранного' : 'В избранное'}
            className={`absolute right-3 bottom-3 z-20 grid h-8 w-8 place-items-center rounded-md border transition-colors ${
              liked
                ? 'border-accent bg-accent text-accent-fg'
                : 'border-line bg-elevated/90 text-muted backdrop-blur hover:border-accent hover:text-accent'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill={liked ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20s-7.5-4.7-9.3-9A5 5 0 0 1 12 6.6 5 5 0 0 1 21.3 11c-1.8 4.3-9.3 9-9.3 9Z" />
            </svg>
          </button>
        )}

        {!product.vehicleBrands && product.stock > 0 && product.stock <= 5 && (
          <div className="absolute bottom-3 left-3 rounded-md bg-rust px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
            Осталось {product.stock}
          </div>
        )}
      </div>

      {/* body */}
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold tracking-wider text-accent uppercase">
          {product.subcategory}
        </p>
        <h3 className="mt-1.5 break-words text-sm leading-snug font-semibold text-app">
          <Link href={href} className="after:absolute after:inset-0 after:z-10 after:content-[''] group-hover:text-accent focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-accent">
            {product.title}
          </Link>
        </h3>

        <p className="mt-2 hidden text-xs leading-relaxed text-muted lg:block">
          {product.summary}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2">
            {product.oldPrice ? (
              <span className="text-xs text-subtle line-through">
                {formatPrice(product.oldPrice)}
              </span>
            ) : null}
            <span className="ml-auto text-[11px] leading-4 text-muted">
              {product.stock > 0 ? 'В наличии' : 'Под заказ'}
            </span>
          </div>
          <p className="mt-1 font-display text-lg leading-none font-extrabold">
            {product.priceOnRequest ? 'Цена по запросу' : formatPrice(product.price)}
          </p>

          <div className="mt-3 flex h-12 gap-1.5">
            {product.priceOnRequest ? (
              <Link href="/contact" className="btn btn-accent relative z-20 min-w-0 flex-1 !px-2 !py-1 !text-xs !leading-tight">Уточнить цену</Link>
            ) : (
            <button
              onClick={() =>
                add({
                  id: product.id,
                  slug: product.slug,
                  title: product.title,
                  price: product.price,
                  image: product.images[0] ?? '',
                })
              }
              className="btn btn-accent relative z-20 min-w-0 flex-1 !px-2 !py-1 !text-xs !leading-tight"
            >
              <Icon.Cart className="h-3.5 w-3.5 shrink-0" />
              В корзину
            </button>
            )}
            <Link
              href={href}
              className="btn btn-outline relative z-20 !px-3 !py-2.5"
              aria-label="Подробнее"
            >
              <Icon.Arrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
