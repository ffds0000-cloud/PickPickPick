'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

/**
 * Пикап на первом экране.
 *
 * Автомобиль стоит без рамки: крыша выравнивается по верхней точке
 * заголовка «Оснащение», низ упирается в нижнюю границу секции, а
 * задняя часть уходит за правый край окна — пикап выезжает из кадра
 * и занимает правую половину первого экрана.
 *
 * Все размеры считаются от измеренной геометрии, а не от фиксированных
 * отступов: иначе при другой вёрстке или шрифте крыша разъезжается
 * с заголовком.
 *
 * На мобильных раскладка обычная: машина стоит под текстом.
 */

/** Аспект вырезки: 1783 x 872. */
const ASPECT = 1783 / 872;

/**
 * Доля высоты вырезки, на которой находится линия крыши.
 *
 * В ассете самый верх — светодиодная балка на крыше, сама крыша
 * кабины идёт на 46 px ниже (46 / 872).
 */
const ROOF_RATIO = 46 / 872;

/** Зазор между надписями слева и передним бампером: 1 см в CSS-пикселях. */
const GAP_FROM_TEXT = 96 / 2.54;

/** Насколько низ машины уходит за нижнюю границу секции. */
const BOTTOM_OVERFLOW = 20;

export function HeroTruck() {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{
    top: number;
    left: number;
    height: number;
    width: number;
  } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // позиционирующий контекст — relative-родитель сетки
    const anchor = el.closest('.relative.grid');
    const section = anchor?.closest('section');
    const title = section?.querySelector('#hero-title');
    if (!anchor || !section || !title) return;

    const measure = () => {
      // на мобильных позиционирование не применяется
      if (window.innerWidth < 1024) {
        setBox(null);
        return;
      }

      const anchorRect = anchor.getBoundingClientRect();
      const sectionRect = section.getBoundingClientRect();
      const titleRect = title.getBoundingClientRect();

      // правый край надписей слева: меряем сами строки текста и плашки,
      // а не ширину колонки — блочный заголовок шире своего текста
      const copy = title.parentElement ?? title;
      const range = document.createRange();
      range.selectNodeContents(copy);
      let textRight = 0;
      for (const r of Array.from(range.getClientRects())) {
        if (r.width > 0) textRight = Math.max(textRight, r.right);
      }
      range.detach();

      // высота — от верха заголовка до низа секции
      const height = sectionRect.bottom - titleRect.top + BOTTOM_OVERFLOW;

      setBox({
        // крыша — на уровне верха заголовка
        top: Math.round(titleRect.top - anchorRect.top - ROOF_RATIO * height),
        // передний бампер — в 1 см от надписей
        left: Math.round(textRight - anchorRect.left + GAP_FROM_TEXT),
        height: Math.round(height),
        width: Math.round(height * ASPECT),
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    ro.observe(title);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const desktop = box !== null;

  return (
    <div
      ref={ref}
      className={
        desktop
          ? 'pointer-events-none absolute z-0'
          : 'relative z-0 mt-8 w-full'
      }
      style={
        desktop
          ? {
              top: `${box.top}px`,
              left: `${box.left}px`,
              width: `${box.width}px`,
              height: `${box.height}px`,
            }
          : undefined
      }
    >
      <Image
        src="/images/hero-truck-hero.png"
        alt="Пикап с установленным оснащением: силовой бампер, кунг, светодиодная балка на крыше, дуги и внедорожные шины"
        width={1783}
        height={872}
        priority
        sizes="(min-width: 1024px) 80vw, 100vw"
        className="h-full w-full object-contain object-bottom drop-shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
      />
    </div>
  );
}
