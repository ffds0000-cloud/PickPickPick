'use client';

import { useState, type PointerEvent } from 'react';

export function usePhotoHover(count: number, enabled = true) {
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!enabled || count < 2 || event.pointerType !== 'mouse' || event.buttons !== 0) return;
    const { left, width } = event.currentTarget.getBoundingClientRect();
    if (!width) return;
    const index = Math.floor(((event.clientX - left) / width) * count);
    setPreviewIndex(Math.max(0, Math.min(count - 1, index)));
  }

  return { previewIndex, onPointerMove, clearPreview: () => setPreviewIndex(null) };
}
