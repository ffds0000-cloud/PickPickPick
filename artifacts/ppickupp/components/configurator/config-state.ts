import {
  configuratorDefaultPaint,
  configuratorDefaultWheel,
  configuratorOptionMap,
  isExclusiveGroup,
  type ConfiguratorOption,
} from '@/lib/configurator';

export const DEFAULT_IDS = [configuratorDefaultPaint, configuratorDefaultWheel];

/** Убирает неизвестные/повторы, оставляет последнюю позицию в исключающей группе, гарантирует цвет и диски. */
export function normalizeIds(input: readonly string[]): string[] {
  const seen = new Set<string>();
  const byGroup = new Map<string, string>();
  const order: string[] = [];
  for (const raw of input) {
    const id = raw.trim();
    if (!Object.hasOwn(configuratorOptionMap, id)) continue;
    const o = configuratorOptionMap[id];
    if (!o || seen.has(id)) continue;
    seen.add(id);
    if (isExclusiveGroup(o.group)) {
      const prev = byGroup.get(o.group);
      if (prev) order.splice(order.indexOf(prev), 1);
      byGroup.set(o.group, id);
    }
    // Canopies and roll bars overlap physically; the last requested wins.
    const isCanopy = o.geometry === 'canopy-exp' || o.geometry === 'canopy-tour';
    for (let i = order.length - 1; i >= 0; i--) {
      const other = configuratorOptionMap[order[i]];
      if ((isCanopy && other.group === 'dugi') ||
          (o.group === 'dugi' && (other.geometry === 'canopy-exp' || other.geometry === 'canopy-tour'))) {
        byGroup.delete(other.group);
        order.splice(i, 1);
      }
    }
    order.push(id);
  }
  if (!byGroup.has('paint')) order.unshift(configuratorDefaultPaint);
  if (!byGroup.has('diski')) order.splice(1, 0, configuratorDefaultWheel);
  return order;
}

export function parseOpts(raw: string | null): string[] {
  if (!raw) return [...DEFAULT_IDS];
  return normalizeIds(raw.split(','));
}

export function toggleId(prev: readonly string[], option: ConfiguratorOption): string[] {
  const has = prev.includes(option.id);
  if (option.group === 'paint' || option.group === 'diski') {
    if (has) return [...prev];
    return normalizeIds([...prev.filter((id) => configuratorOptionMap[id]?.group !== option.group), option.id]);
  }
  if (has) return prev.filter((id) => id !== option.id);
  if (isExclusiveGroup(option.group)) {
    return normalizeIds([...prev.filter((id) => configuratorOptionMap[id]?.group !== option.group), option.id]);
  }
  return normalizeIds([...prev, option.id]);
}
