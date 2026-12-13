'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTheme } from './theme-provider';
import styles from './header.module.css';

export function PickupKingLogo({ className, light = false }: { className?: string; light?: boolean }) {
  const { theme } = useTheme();
  return (
    <Image
      src={light || theme === 'dark' ? '/images/pickup-king-logo-dark.webp' : '/images/pickup-king-logo-clear.webp'}
      alt=""
      width={330}
      height={329}
      unoptimized
      className={className}
    />
  );
}

export function PickupKingMark({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" aria-label="Pickup King — тюнинг пикапов для любых задач" data-typography="brand"
      className={'inline-flex items-center gap-2 sm:gap-3 ' + styles.brand}>
      <PickupKingLogo className={styles.brandLogo} light={light} />
      <span className={styles.brandCopy}>
        <span className={styles.brandWord}>ТЮНИНГ ПИКАПОВ</span>
        <span className={styles.brandCaption}>Для любых задач</span>
      </span>
    </Link>
  );
}
