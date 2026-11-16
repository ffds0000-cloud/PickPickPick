'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Icon } from '@/components/icons';
import { useCart } from '@/components/cart-provider';
import { formatPrice } from '@/lib/utils';
import {
  configuratorBaseName,
  configuratorDefaultPaint,
  configuratorDefaultWheel,
  configuratorOptionMap,
  isExclusiveGroup,
  type ConfiguratorOption,
} from '@/lib/configurator';
import { ConfiguratorCanvas } from './configurator-canvas';
import { ConfiguratorOptions } from './configurator-options';

export function Configurator() {
  const { add, setOpen } = useCart();

  const [selectedIds, setSelectedIds] = useState<string[]>([
    configuratorDefaultPaint,
    configuratorDefaultWheel,
  ]);
  const [resetSignal, setResetSignal] = useState(0);

  const selected = useMemo(
    () =>
      selectedIds
        .map((id) => configuratorOptionMap[id])
        .filter((o): o is ConfiguratorOption => Boolean(o)),
    [selectedIds],
  );

  const total = useMemo(
    () => selected.reduce((sum, o) => sum + o.price, 0),
    [selected],
  );

  const paintOption = selected.find((o) => o.category === 'paint');
  const paintColor = paintOption?.color ?? '#1d2226';

  /* Восстановление конфигурации из ссылки (?opts=...) */
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = new URLSearchParams(window.location.search).get('opts');
    if (!raw) return;
    const ids = raw
      .split(',')
      .map((s) => s.trim())
      .filter((id) => Boolean(configuratorOptionMap[id]));
    if (ids.length === 0) return;
    setSelectedIds(ids);
  }, []);

  /* Синхронизация состояния с адресной строкой — ссылку можно сохранить */
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('opts', selectedIds.join(','));
    window.history.replaceState(null, '', url.toString());
  }, [selectedIds]);

  const toggle = useCallback((option: ConfiguratorOption) => {
    setSelectedIds((prev) => {
      const has = prev.includes(option.id);

      if (isExclusiveGroup(option.group)) {
        // внутри группы активна только одна позиция
        const others = prev.filter((id) => {
          const o = configuratorOptionMap[id];
          return o && o.group !== option.group;
        });
        return has ? others : [...others, option.id];
      }

      return has ? prev.filter((id) => id !== option.id) : [...prev, option.id];
    });
  }, []);

  const addToCart = useCallback(() => {
    const names = selected.map((o) => o.name).join(', ');
    add({
      id: `config-${selectedIds.join('-')}`,
      slug: 'configurator',
      title: `Конфигурация: ${names}`,
      price: total,
      image: '',
    });
    setOpen(true);
  }, [add, selected, selectedIds, total, setOpen]);

  const reset = useCallback(() => {
    setSelectedIds([configuratorDefaultPaint, configuratorDefaultWheel]);
    setResetSignal((n) => n + 1);
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
      {/* ---------------- 3D ---------------- */}
      {/* min-w-0 обязателен: иначе grid-элемент не сжимается ниже
          содержимого, и на мобильном вся сцена уезжает за экран. */}
      <div className="min-w-0 overflow-hidden rounded-card border border-line bg-ink-950 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-elevated px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-accent" />
            <span className="font-display text-[11px] tracking-wider uppercase">
              Трёхмерная модель
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] text-muted sm:inline">
              {configuratorBaseName}
            </span>
            <button
              type="button"
              onClick={reset}
              className="btn btn-ghost !px-2.5 !py-1.5 !text-[11px]"
              title="Сбросить ракурс и опции"
            >
              <Icon.Close className="h-3.5 w-3.5 rotate-45" />
              Сброс
            </button>
          </div>
        </div>

        <div className="relative h-[320px] bg-ink-950 sm:h-[420px] lg:h-[520px]">
          <ConfiguratorCanvas
            selectedIds={selectedIds}
            paintColor={paintColor}
            resetSignal={resetSignal}
          />
        </div>

        {/* быстрый перечень выбранного */}
        <div className="border-t border-line bg-elevated px-4 py-3">
          <div className="flex flex-wrap gap-1.5">
            {selected.length === 0 ? (
              <span className="text-xs text-subtle">Ничего не выбрано</span>
            ) : (
              selected.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => toggle(o)}
                  className="chip"
                  data-active="true"
                  title="Убрать"
                >
                  {o.name}
                  <Icon.Close className="h-3 w-3" />
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ---------------- Панель опций ---------------- */}
      <div className="min-w-0 space-y-4">
        <ConfiguratorOptions selectedIds={selectedIds} onToggle={toggle} />

        {/* Итог */}
        <div className="overflow-hidden rounded-card border border-line bg-elevated shadow-card">
          <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <p className="section-label">Итог</p>
            <span className="text-[11px] text-muted">
              {selected.length}{' '}
              {selected.length === 1 ? 'позиция' : 'позиций'} выбрано
            </span>
          </header>

          <div className="px-4 py-4">
            <ul className="space-y-1.5">
              {selected.length === 0 ? (
                <li className="text-sm text-subtle">
                  Выберите позиции из списка — стоимость пересчитается сразу.
                </li>
              ) : (
                selected.map((o) => (
                  <li
                    key={o.id}
                    className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm"
                  >
                    <span className="min-w-0 break-words text-muted">{o.name}</span>
                    <span className="shrink-0 font-semibold">
                      {o.price === 0 ? '—' : formatPrice(o.price)}
                    </span>
                  </li>
                ))
              )}
            </ul>

            <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-3">
              <div>
                <p className="text-xs text-muted">Стоимость оснащения</p>
                <p className="mt-1 text-[11px] text-subtle">
                  Без доставки и установки
                </p>
              </div>
              <p className="font-display text-2xl leading-none font-extrabold">
                {formatPrice(total)}
              </p>
            </div>

            <button
              type="button"
              onClick={addToCart}
              className="btn btn-accent mt-4 w-full !py-3"
            >
              <Icon.Cart className="h-4 w-4" />
              Добавить в корзину
            </button>

            <p className="mt-2.5 text-[11px] leading-relaxed text-subtle">
              Комплектация фиксируется в корзине отдельной позицией. Менеджер
              уточнит совместимость с вашим кузовом и рассчитает установку.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
