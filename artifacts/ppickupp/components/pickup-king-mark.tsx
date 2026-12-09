'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTheme } from './theme-provider';
import styles from './header.module.css';

export function PickupKingMark() {
  const { theme } = useTheme();
  return (
    <Link href="/" aria-label="Pickup King — тюнинг пикапов для любых задач" data-typography="brand"
      className={'inline-flex items-center gap-2 sm:gap-3 ' + styles.brand}>
      <Image
        src={theme === 'dark' ? '/images/pickup-king-logo-dark.webp' : '/images/pickup-king-logo-clear.webp'}
        alt=""
        width={330}
        height={329}
        unoptimized
        className={styles.brandLogo}
      />
      <span className={styles.brandCopy}>
        <span className={styles.brandWord}>ТЮНИНГ ПИКАПОВ</span>
        <span className={styles.brandCaption}>Для любых задач</span>
      </span>
    </Link>
  );
}
