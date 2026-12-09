'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { metrikaId, trackGoal } from '@/lib/metrika';

const messengerHosts = new Set(['t.me', 'wa.me', 'max.ru', 'web.max.ru', 'api.whatsapp.com']);

export function YandexMetrika() {
  const pathname = usePathname();
  const previousUrl = useRef('');

  useEffect(() => {
    if (window.location.hostname !== 'pickupking.ru') return;

    if (!window.ym) {
      const queue: NonNullable<Window['ym']> = (...args) => (queue.a ??= []).push(args);
      queue.l = Date.now();
      window.ym = queue;
      const tag = document.createElement('script');
      tag.async = true;
      tag.src = `https://mc.yandex.ru/metrika/tag.js?id=${metrikaId}`;
      document.head.append(tag);
      window.ym(metrikaId, 'init', { defer: true, clickmap: false, trackLinks: false, webvisor: false });
    }

    const handleClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.protocol === 'tel:') trackGoal('phone_click');
      if (link.protocol === 'https:' && messengerHosts.has(link.hostname)) trackGoal('messenger_click');
    };
    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  useEffect(() => {
    if (!window.ym || !pathname) return;
    const url = window.location.origin + pathname;
    if (previousUrl.current === url) return;
    window.ym(metrikaId, 'hit', url, { referer: previousUrl.current || document.referrer });
    previousUrl.current = url;
  }, [pathname]);

  return null;
}
