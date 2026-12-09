'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@/components/icons';
import { useCart } from '@/components/cart-provider';
import { formatPrice } from '@/lib/utils';
import { productsById } from '@/lib/products';
import { configuratorOptionMap, type ConfiguratorOption } from '@/lib/configurator';
import { ConfiguratorCanvas } from './configurator-canvas';
import { ConfiguratorOptions } from './configurator-options';
import { DEFAULT_IDS, normalizeIds, parseOpts, toggleId } from './config-state';
import s from './configurator.module.css';

const PRESETS: { id: string; name: string; meta: string; ids: string[] }[] = [
  { id: 'city', name: 'Город', meta: 'Роллета, пороги', ids: ['paint-steel', 'wheel-sport', 'roller-electric', 'steps'] },
  { id: 'work', name: 'Работа', meta: 'Крышка, фаркоп, защита', ids: ['paint-white', 'wheel-stock', 'cover-3', 'towbar', 'skid'] },
  { id: 'travel', name: 'Путешествие', meta: 'Стеклопластиковый кунг', ids: ['paint-moss', 'wheel-offroad', 'canopy-tour', 'lightbar', 'steps'] },
  { id: 'expedition', name: 'Экспедиция', meta: 'Полный комплект', ids: ['paint-bronze', 'wheel-offroad', 'canopy-exp', 'winch', 'lightbar', 'skid', 'towbar'] },
];

type Share = { kind: 'idle' } | { kind: 'ok' } | { kind: 'fallback'; url: string };

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export function Configurator() {
  const { add, setOpen } = useCart();
  const [selectedIds, setSelectedIds] = useState<string[]>(DEFAULT_IDS);
  const [restored, setRestored] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [share, setShare] = useState<Share>({ kind: 'idle' });
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // восстановление до первой синхронизации — иначе sync затрёт ?opts
  useEffect(() => {
    setSelectedIds(parseOpts(new URLSearchParams(window.location.search).get('opts')));
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    const url = new URL(window.location.href);
    url.searchParams.set('opts', selectedIds.join(','));
    window.history.replaceState(window.history.state, '', url.toString());
  }, [selectedIds, restored]);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const selected = useMemo(() => selectedIds.map((id) => configuratorOptionMap[id]).filter((o): o is ConfiguratorOption => Boolean(o)), [selectedIds]);
  const total = useMemo(() => selected.reduce((sum, o) => sum + (o.price ?? 0), 0), [selected]);
  const hasUnpricedOptions = selected.some((option) => option.price === null);
  const hasCatalogItems = selected.some((option) => option.catalogProductId && option.price !== null);
  const paintColor = selected.find((o) => o.category === 'paint')?.color ?? '#1d2226';
  const flash = (fn: () => void) => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(fn, 2600); };

  const toggle = useCallback((o: ConfiguratorOption) => { setSelectedIds((p) => toggleId(p, o)); setShare({ kind: 'idle' }); }, []);
  const reset = useCallback(() => { setSelectedIds(DEFAULT_IDS); setResetSignal((n) => n + 1); setShare({ kind: 'idle' }); }, []);
  const applyPreset = (ids: string[]) => { setSelectedIds(normalizeIds(ids)); setShare({ kind: 'idle' }); };

  const copyLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('opts', selectedIds.join(','));
    const href = url.toString();
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
      await navigator.clipboard.writeText(href);
      setShare({ kind: 'ok' });
      flash(() => setShare({ kind: 'idle' }));
    } catch {
      setShare({ kind: 'fallback', url: href });
    }
  };

  const addToCart = () => {
    for (const option of selected) {
      if (!option.catalogProductId || option.price === null) continue;
      const product = productsById[option.catalogProductId];
      add({ id: product.id, slug: product.slug, title: product.title, price: product.price, image: product.images[0] ?? '' });
    }
    setOpen(true);
    setAdded(true);
    flash(() => setAdded(false));
  };

  const extras = selected.filter((o) => o.category !== 'paint' && o.category !== 'diski');

  return (
    <div className={s.shell}>
      <section className={s.studio} aria-label="3D-студия">
        <div className={s.bar}>
          <div>
            <p className="section-label">3D-студия</p>
            <p className={s.title}>Great Wall Poer</p>
          </div>
          <button type="button" onClick={reset} className="btn btn-outline !px-3 !py-1.5 !text-xs" data-testid="button-reset">
            <Icon.Close className="h-3.5 w-3.5 rotate-45" /> Сбросить
          </button>
        </div>
        <div className={s.stage}>
          <span className={s.stageTag}><span className={s.dot} />Иллюстративная визуализация</span>
          <ConfiguratorCanvas selectedIds={selectedIds} paintColor={paintColor} resetSignal={resetSignal} />
        </div>
        <div className={s.presets} role="group" aria-label="Готовые сборки">
          {PRESETS.map((p) => (
            <button key={p.id} type="button" className={s.preset} data-active={sameSet(normalizeIds(p.ids), selectedIds)} onClick={() => applyPreset(p.ids)} data-testid={'preset-' + p.id}>
              <span className={s.presetName}>{p.name}</span>
              <span className={s.presetMeta}>{p.meta}</span>
            </button>
          ))}
        </div>
        <div className={s.chips}>
          {extras.length === 0 ? (
            <span className="text-xs text-muted">Дополнительное оснащение не выбрано — начните с готовой сборки или вкладок справа.</span>
          ) : (
            extras.map((o) => (
              <button key={o.id} type="button" onClick={() => toggle(o)} className="chip !text-xs" title="Убрать" data-testid={'chip-' + o.id}>
                {o.name} <Icon.Close className="h-3 w-3" />
              </button>
            ))
          )}
        </div>
      </section>

      <div className={s.panel + ' min-w-0 space-y-4'}>
        <ConfiguratorOptions selectedIds={selectedIds} onToggle={toggle} />

        <section className={s.card} aria-label="Итог">
          <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <p className="section-label">Итог</p>
            <span className="text-xs text-muted">Позиций: {selected.length}</span>
          </header>
          <div className="px-4 py-4">
            <ul className="space-y-1.5">
              {selected.map((o) => (
                <li key={o.id} className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 break-words text-muted">{o.name}</span>
                  <span className="shrink-0 font-semibold tabular-nums">{o.category === 'paint' ? 'Бесплатно' : o.price === null ? 'По запросу' : o.price === 0 ? 'Включено' : formatPrice(o.price)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-3">
              <div>
                <p className="text-xs text-muted">{hasUnpricedOptions ? 'Сумма позиций с ценой' : 'Сумма по каталогу'}</p>
                <p className="text-[11px] text-subtle">Без доставки и установки</p>
              </div>
              <p key={total} className={s.total + ' ' + s.bump} data-testid="text-total" aria-live="polite">{formatPrice(total)}</p>
            </div>
            <button type="button" onClick={addToCart} disabled={!hasCatalogItems} className="btn btn-accent mt-4 w-full !py-3" data-testid="button-add-cart">
              {added ? <Icon.Check className="h-4 w-4" /> : <Icon.Cart className="h-4 w-4" />}
              {added ? 'Добавлено в корзину' : 'Добавить в корзину'}
            </button>
            {hasUnpricedOptions && (
              <p className="mt-2 text-xs text-muted">Опции без цены можно показать менеджеру по ссылке на сборку.</p>
            )}
            <button type="button" onClick={copyLink} className="btn btn-outline mt-2 w-full !py-2.5" data-testid="button-share">
              {share.kind === 'ok' ? <Icon.Check className="h-4 w-4" /> : <Icon.Arrow className="h-4 w-4" />}
              {share.kind === 'ok' ? 'Ссылка скопирована' : 'Скопировать ссылку'}
            </button>
            <div className={s.status} role="status" aria-live="polite">
              {share.kind === 'fallback' && (
                <div className="mt-2">
                  <p>Не удалось скопировать автоматически. Скопируйте ссылку вручную:</p>
                  <input readOnly value={share.url} className={'field mt-1 ' + s.fallback} onFocus={(e) => e.currentTarget.select()} data-testid="input-share-url" />
                </div>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Цены — пример по каталогу; итоговую стоимость, совместимость с вашим кузовом и установку подтверждает менеджер.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
