'use client';

import { useState } from 'react';
import { useCart } from './cart-provider';
import { Icon } from './icons';
import type { Product } from '@/lib/types';

export function AddToCartButton({ product }: { product: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <button
      onClick={() => {
        add({
          id: product.id,
          slug: product.slug,
          title: product.title,
          price: product.price,
          image: product.images[0] ?? '',
        });
        setAdded(true);
        setTimeout(() => setAdded(false), 1800);
      }}
      className="btn btn-accent w-full !py-3"
    >
      {added ? (
        <>
          <Icon.Check className="h-4 w-4" />
          Добавлено
        </>
      ) : (
        <>
          <Icon.Cart className="h-4 w-4" />
          В корзину
        </>
      )}
    </button>
  );
}
