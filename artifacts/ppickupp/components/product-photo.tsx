'use client';

import Image from 'next/image';
import { useState } from 'react';

export function ProductPhoto({ src, alt, sizes, priority = false, zoom = true }: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  zoom?: boolean;
}) {
  const [aspectRatio, setAspectRatio] = useState<{ src: string; ratio: number }>();
  const ratio = aspectRatio?.src === src ? aspectRatio.ratio : 4 / 3;
  const fillWidth = zoom && ratio < 4 / 3;

  return (
    <>
      {zoom && !fillWidth && (
        <Image
          src={src}
          alt=""
          aria-hidden
          draggable={false}
          fill
          sizes={sizes}
          className="pointer-events-none scale-125 object-cover opacity-65 blur-xl"
          unoptimized
        />
      )}
      <Image
        src={src}
        alt={alt}
        draggable={false}
        fill
        sizes={sizes}
        className={fillWidth ? "object-cover" : "object-contain"}
        onLoad={zoom ? ({ currentTarget }) => {
          if (currentTarget.naturalHeight) {
            setAspectRatio({ src, ratio: currentTarget.naturalWidth / currentTarget.naturalHeight });
          }
        } : undefined}
        priority={priority}
        unoptimized
      />
    </>
  );
}
