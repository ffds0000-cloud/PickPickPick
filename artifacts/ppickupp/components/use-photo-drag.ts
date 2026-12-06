import { useRef, type MouseEvent, type PointerEvent } from 'react';

export function usePhotoDrag(count: number, onStep: (direction: number) => void) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const dragged = useRef(false);

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    dragged.current = false;
    if (count < 2) return;

    start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    const point = start.current;
    if (point?.id !== event.pointerId) return;
    start.current = null;

    const dx = event.clientX - point.x;
    const dy = event.clientY - point.y;
    dragged.current = Math.max(Math.abs(dx), Math.abs(dy)) >= 8;
    if (Math.abs(dx) >= 35 && Math.abs(dx) > Math.abs(dy)) onStep(dx < 0 ? 1 : -1);
  }

  return {
    onPointerDown,
    onPointerUp,
    onLostPointerCapture: () => { start.current = null; },
    onClickCapture: (event: MouseEvent<HTMLElement>) => {
      if (!dragged.current || event.detail === 0) return;
      dragged.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
