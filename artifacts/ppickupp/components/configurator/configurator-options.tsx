'use client';

import { useMemo, useState } from 'react';
import { Icon } from '@/components/icons';
import { formatPrice } from '@/lib/utils';
import {
  configuratorCategoryLabels,
  configuratorOptions,
  isExclusiveGroup,
  type ConfiguratorCategory,
  type ConfiguratorOption,
} from '@/lib/configurator';

export type ConfiguratorOptionsProps = {
  /** id выбранных позиций. */
  selectedIds: string[];
  onToggle: (option: ConfiguratorOption) => void;
};

const CATEGORY_ORDER: ConfiguratorCategory[] = [
  'paint',
  'diski',
  'rollety',
  'kungi',
  'kryshki',
  'dugi',
  'oborudovanie',
];

function OptionRow({
  option,
  active,
  onToggle,
}: {
  option: ConfiguratorOption;
  active: boolean;
  onToggle: (option: ConfiguratorOption) => void;
}) {
  const exclusive = isExclusiveGroup(option.group);

  return (
    <button
      type="button"
      onClick={() => onToggle(option)}
      aria-pressed={active}
      className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
        active
          ? 'filled-button-motion border-accent bg-accent/[0.07]'
          : 'border-line bg-elevated hover:border-line-strong hover:bg-sunken'
      }`}
    >
      {/* цвет или чекбокс */}
      {option.color ? (
        <span
          aria-hidden
          className={`mt-0.5 h-7 w-7 shrink-0 rounded-md border-2 shadow-inner ${
            active ? 'border-accent' : 'border-line-strong'
          }`}
          style={{ backgroundColor: option.color }}
        />
      ) : (
        <span
          aria-hidden
          className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md border ${
            active
              ? 'border-accent bg-accent text-accent-fg'
              : 'border-line bg-sunken text-subtle'
          }`}
        >
          {active ? (
            <Icon.Check className="h-4 w-4" />
          ) : (
            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
          )}
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="text-sm leading-tight font-semibold text-app">
            {option.name}
          </span>
          <span className="shrink-0 text-xs font-semibold text-muted">
            {option.price === 0 ? '—' : `+${formatPrice(option.price)}`}
          </span>
        </span>
        <span className="mt-1 block text-xs leading-relaxed text-muted">
          {option.description}
        </span>
        {exclusive && active && (
          <span className="mt-1.5 inline-flex items-center gap-1 rounded border border-accent/40 bg-accent/10 px-1.5 py-0.5 text-[10px] font-semibold text-accent">
            <Icon.Check className="h-2.5 w-2.5" />
            Установлено
          </span>
        )}
      </span>
    </button>
  );
}

export function ConfiguratorOptions({
  selectedIds,
  onToggle,
}: ConfiguratorOptionsProps) {
  const grouped = useMemo(() => {
    const map = new Map<ConfiguratorCategory, ConfiguratorOption[]>();
    for (const cat of CATEGORY_ORDER) map.set(cat, []);
    for (const o of configuratorOptions) {
      const list = map.get(o.category);
      if (list) list.push(o);
    }
    return CATEGORY_ORDER.map((cat) => ({
      category: cat,
      options: map.get(cat) ?? [],
    })).filter((g) => g.options.length > 0);
  }, []);

  const [activeCategory, setActiveCategory] = useState<ConfiguratorCategory>(
    'paint',
  );

  const selected = new Set(selectedIds);
  const current =
    grouped.find((g) => g.category === activeCategory) ?? grouped[0];

  return (
    <div className="min-w-0 overflow-hidden rounded-card border border-line bg-elevated shadow-card">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <p className="section-label">Опции</p>
          <h2 className="font-display mt-1 text-base font-bold">
            Оснащение пикапа
          </h2>
        </div>
        <Icon.Wrench className="h-5 w-5 text-accent" />
      </header>

      {/* вкладки категорий */}
      <div
        role="tablist"
        aria-label="Категории оснащения"
        className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line bg-sunken px-2 py-2"
      >
        {grouped.map((g) => {
          const count = g.options.filter((o) => selected.has(o.id)).length;
          const active = g.category === current?.category;
          return (
            <button
              key={g.category}
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(g.category)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-accent text-accent-fg'
                  : 'text-muted hover:bg-elevated hover:text-app'
              }`}
            >
              {configuratorCategoryLabels[g.category]}
              {count > 0 && (
                <span
                  className={`grid min-h-6 min-w-6 place-items-center rounded-full px-1 text-[10px] ${
                    active
                      ? 'bg-accent-fg/25 text-accent-fg'
                      : 'bg-accent/20 text-accent'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* опции активной категории */}
      <div className="max-h-[26rem] overflow-y-auto p-3 dark-scroll">
        {current && (
          <div className="grid gap-2">
            {current.options.map((o) => (
              <OptionRow
                key={o.id}
                option={o}
                active={selected.has(o.id)}
                onToggle={onToggle}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
