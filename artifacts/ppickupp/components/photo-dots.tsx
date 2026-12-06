import { useState } from 'react';

export function PhotoDots({ count, selected, onSelect }: {
  count: number;
  selected: number;
  onSelect: (index: number) => void;
}) {
  const [hoverStart, setHoverStart] = useState<number | null>(null);
  if (count < 2) return null;

  const visibleCount = Math.min(4, count);
  const first = Math.max(0, Math.min(selected - 1, count - visibleCount));

  return (
    <div className="pointer-events-none absolute inset-x-10 bottom-2 z-20 flex justify-center">
      <div
        role="group"
        aria-label="Выбор фото"
        className="pointer-events-auto flex max-w-full items-center"
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setHoverStart(first);
        }}
        onPointerLeave={() => setHoverStart(null)}
      >
        {Array.from({ length: visibleCount }, (_, offset) => (hoverStart ?? first) + offset).map((index) => (
          <button
            key={index}
            type="button"
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse' && event.buttons === 0) onSelect(index);
            }}
            onClick={() => onSelect(index)}
            aria-label={`Фото ${index + 1} из ${count}`}
            aria-pressed={selected === index}
            className="grid size-7 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
          >
            <span className={`size-2 rounded-full transition-colors ${selected === index ? 'scale-125 bg-accent' : 'bg-neutral-400 hover:bg-neutral-200'}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
