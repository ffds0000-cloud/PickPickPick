import Image from 'next/image';
import type { ReactNode } from 'react';
import { premiumScenes, type PremiumScene } from '@/lib/premium-scenes';
import styles from './premium-hero.module.css';

/** Decorative editorial photography, separate from real product/project photos. */
export function PremiumBackdrop({
  scene,
  home = false,
}: {
  scene: PremiumScene;
  home?: boolean;
}) {
  const images = premiumScenes[scene];
  return (
    <div
      className={`${styles.backdrop} ${home ? styles.home : ''}`}
      aria-hidden="true"
    >
      <picture className={styles.visual}>
        <source media="(max-width: 639px)" srcSet={images.mobile} />
        <Image
          src={images.desktop}
          alt=""
          fill
          priority
          sizes="(max-width: 639px) 100vw, 72vw"
          className={styles.image}
        />
      </picture>
      <div className={styles.shade} />
      <div className={styles.lines} />
    </div>
  );
}

export function PremiumHero({
  scene,
  children,
  spacious = false,
}: {
  scene: PremiumScene;
  children: ReactNode;
  spacious?: boolean;
}) {
  return (
    <section className={`${styles.hero} ${spacious ? styles.spacious : ''}`}>
      <PremiumBackdrop scene={scene} />
      <div className={styles.content}>{children}</div>
      <div className={styles.edge} aria-hidden="true" />
    </section>
  );
}
