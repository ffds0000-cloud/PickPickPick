'use client';

import Image from 'next/image';

export function ProductPhoto({ src, alt, sizes, priority = false, zoom = true }: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  zoom?: boolean;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      draggable={false}
      fill
      sizes={sizes}
      className={zoom ? 'object-cover' : 'object-contain'}
      priority={priority}
    />
  );
}
