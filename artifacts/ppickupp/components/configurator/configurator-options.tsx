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
import s from './configurator.module.css';

export type ConfiguratorOptionsProps = {
  selectedIds: string[];
  onToggle: (option: ConfiguratorOption) => void;
};

const CATEGORY_ORDER: ConfiguratorCategory[] = ['paint', 'diski', 'rollety', 'kungi', 'kryshki', 'dugi', 'yashchiki', 'oborudovanie'];

const HINTS: Partial<Record<ConfiguratorCategory, string>> = {
  diski: 'Один комплект дисков всегда установлен.',
  rollety: 'Роллета, кунг и крышка занимают кузов — выбирается одно.',
  kungi: 'Кунг заменяет роллету или крышку. Выбранная дуга снимается: она занимает то же место.',
  kryshki: 'Роллета, кунг и крышка занимают кузов — выбирается одно.',
  dugi: 'Доступна только DOUBLE GAN. Сначала выберите роллету; без роллеты, с кунгом или складной крышкой дуга не устанавливается.',
  yashchiki: 'Выберите левый, правый или два ящика одновременно. Повторное нажатие снимает выбранный вариант.',
  oborudovanie: 'Дополнительное оборудование включается независимо. Ящики выбираются в отдельном разделе «Ящики».',
};

const price = (p: number) => (p === 0 ? 'Включено' : '+' + formatPrice(p));

export function ConfiguratorOptions({ selectedIds, onToggle }: ConfiguratorOptionsProps) {
  const grouped = useMemo(
    () =>
      CATEGORY_ORDER.map((c) => ({ category: c, options: configuratorOptions.filter((o) => o.category === c && !o.legacy) })).filter(
        (g) => g.options.length > 0,
      ),
    [],
  );
  const [active, setActive] = useState<ConfiguratorCategory>('paint');
  const selected = new Set(selectedIds);
  const hasRoller = selected.has('roller-mech') || selected.has('roller-electric');
  const current = grouped.find((g) => g.category === active) ?? grouped[0];
  const paint = configuratorOptions.find((o) => o.category === 'paint' && selected.has(o.id));

  return (
    <div className={s.card}>
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <p className="section-label">Опции</p>
          <h2 className="font-display mt-1 text-base font-bold">Оснащение пикапа</h2>
        </div>
        <Icon.Wrench className="h-5 w-5 text-accent" />
      </header>

      <div role="tablist" aria-label="Категории оснащения" className={s.tabs}>
        {grouped.map((g) => {
          const count = g.options.filter((o) => selected.has(o.id)).length;
          return (
            <button key={g.category} type="button" role="tab" aria-selected={g.category === current.category} className={s.tab} onClick={() => setActive(g.category)} data-testid={'tab-' + g.category}>
              {configuratorCategoryLabels[g.category]}
              {count > 0 && <span className={s.badge}>{count}</span>}
            </button>
          );
        })}
      </div>

      {current.category === 'paint' ? (
        <div key="paint" role="tabpanel">
          <p className={s.hint}>
            Выбрано: <strong className="text-app">{paint?.name}</strong>
            {paint && paint.price > 0 && <> · +{formatPrice(paint.price)}</>}
          </p>
          <div className={s.swatches}>
            {current.options.map((o) => (
              <button key={o.id} type="button" aria-pressed={selected.has(o.id)} className={s.swatch} onClick={() => onToggle(o)} title={o.description} data-testid={'swatch-' + o.id}>
                <span className={s.chipColor} style={{ backgroundColor: o.color }} aria-hidden />
                <span className="text-xs font-semibold">{o.name}</span>
                <span className="text-[11px] text-muted">{price(o.price)}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div key={current.category} role="tabpanel">
          {HINTS[current.category] && <p className={s.hint}>{HINTS[current.category]}</p>}
          <div className={s.list + ' dark-scroll'}>
            {current.options.map((o) => {
              const on = selected.has(o.id);
              const radio = isExclusiveGroup(o.group);
              const disabled = o.group === 'dugi' && !hasRoller;
              return (
                <button key={o.id} type="button" aria-pressed={on} disabled={disabled} className={s.row + ' disabled:cursor-not-allowed disabled:opacity-50'} onClick={() => onToggle(o)} data-testid={'option-' + o.id}>
                  <span className={s.mark + ' ' + (radio ? s.radio : s.check)} aria-hidden>
                    {on ? <Icon.Check className="h-3.5 w-3.5" /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="text-sm font-semibold">{o.name}</span>
                      <span className="text-xs font-semibold text-accent">{price(o.price)}</span>
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted">{o.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
