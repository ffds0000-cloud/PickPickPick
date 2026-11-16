'use client';

import Link from 'next/link';
import type { Product } from '@/lib/types';
import { Icon } from './icons';
import { formatPrice } from '@/lib/utils';
import { useCart } from './cart-provider';
import { useAccount } from './account-provider';

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const { user, isWishlisted, toggleWishlist } = useAccount();
  const liked = isWishlisted(product.id);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-elevated shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift">
      {/* visual */}
      <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-sunken blueprint">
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

        <div className="absolute right-3 bottom-14 flex items-center gap-1 rounded-md bg-elevated/90 px-1.5 py-1 text-[11px] font-semibold backdrop-blur">
          <Icon.Star className="h-3 w-3 text-accent" />
          {product.rating}
          <span className="font-normal text-subtle">({product.reviews})</span>
        </div>

        {user && (
          <button
            onClick={() => toggleWishlist(product.id)}
            aria-label={liked ? 'Убрать из избранного' : 'В избранное'}
            title={liked ? 'Убрать из избранного' : 'В избранное'}
            className={`absolute right-3 bottom-3 grid h-8 w-8 place-items-center rounded-md border transition-colors ${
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

        {product.stock <= 5 && (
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
        <h3 className="mt-1.5 line-clamp-2 text-sm leading-snug font-semibold text-app">
          <Link href={`/product/${product.slug}`} className="hover:text-accent">
            {product.title}
          </Link>
        </h3>

        <p className="mt-2 text-xs leading-relaxed text-muted">
          {product.summary}
        </p>

        <div className="mt-3 flex flex-wrap gap-1">
          {product.compatible.slice(0, 3).map((c) => (
            <span
              key={c}
              className="rounded border border-line px-1.5 py-0.5 text-[10px] text-muted"
            >
              {c}
            </span>
          ))}
          {product.compatible.length > 3 && (
            <span className="rounded border border-line px-1.5 py-0.5 text-[10px] text-subtle">
              +{product.compatible.length - 3}
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              {product.oldPrice && (
                <p className="text-xs text-subtle line-through">
                  {formatPrice(product.oldPrice)}
                </p>
              )}
              <p className="font-display text-lg leading-none font-extrabold">
                {formatPrice(product.price)}
              </p>
            </div>
            <span className="text-[11px] text-muted">
              {product.stock > 0 ? 'В наличии' : 'Под заказ'}
            </span>
          </div>

          <div className="mt-3 flex gap-1.5">
            <button
              onClick={() =>
                add({
                  id: product.id,
                  slug: product.slug,
                  title: product.title,
                  price: product.price,
                  image: '',
                })
              }
              className="btn btn-accent flex-1 !py-2.5 !text-xs"
            >
              <Icon.Cart className="h-3.5 w-3.5" />
              В корзину
            </button>
            <Link
              href={`/product/${product.slug}`}
              className="btn btn-outline !px-3 !py-2.5"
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
